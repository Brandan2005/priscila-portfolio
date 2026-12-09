import { db, getCurrentUser } from '../../firebase.js';
import { ref, onValue, get, update } from 'firebase/database';
import { servicesWithoutStaff } from '../../serviceStaff.js';

// =====================================================================
// CAMPANITA DE ALERTAS (panel admin)
// Avisa cuando alguien hace un bloqueo de agenda (por ejemplo, desde el panel de empleadas):
//  - aparece una alerta arriba a la derecha en el momento
//  - la campanita muestra el punto rojo hasta que se abre; al abrirla, todo queda como visto
//  - cada aviso dice quién bloqueó, a quién, qué horario, el motivo y a qué hora se hizo
// Lo que ya "vio" cada administradora se guarda en su propia ficha (users/<uid>/alertsSeenAt).
// También avisa cuando una categoría queda con servicios sin ninguna profesional activa en Staff (por ejemplo, si alguien se fue):
// esos servicios no se muestran a las clientas, y desde acá se puede asignar otra profesional u ocultar la categoría.
// Otros avisos del catálogo, para que no queden espacios vacíos:
//  - servicios sin categoría (o con una categoría que fue borrada o renombrada)
//  - categorías visibles que no tienen ningún servicio
//  - profesionales sin servicios (por ejemplo una nueva): lleva al Catálogo para tildar lo que hace
// =====================================================================

const A = {
  items: [], unsub: null, seenAt: 0, uid: null, ready: false, starting: false, known: new Set(), newIds: new Set(),
  // servicios sin profesional
  unsubs: [], data: { services: null, professionals: null, categories: null }, issues: [], issueSigs: null, seenIssues: {}, newIssueKeys: new Set()
};
const MAX_ITEMS = 25;
const WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');

const whenLabel = (ms) => {
  const d = new Date(ms); const now = new Date();
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const y = new Date(now); y.setDate(y.getDate() - 1);
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (Date.now() - ms < 60000) return 'hace un momento';
  if (sameDay(d, now)) return `hoy a las ${time}`;
  if (sameDay(d, y)) return `ayer a las ${time}`;
  return `${d.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '')} a las ${time}`;
};
const dayLabel = (s) => parseDate(s).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '');
const parseDate = (s) => new Date(s + 'T12:00:00');

const toItem = (id, b) => {
  const at = Date.parse(b.createdAt || '');
  if (!b.date || isNaN(at)) return null;
  const full = !!b.isFullDay || (!b.startTime && !b.endTime);
  const prof = (b.professional === 'Todas' || !b.professional) ? 'Todos' : b.professional;
  return {
    id, at, createdByUid: b.createdByUid || null,
    who: b.createdByName || '', role: b.createdByRole || '',
    prof, category: b.category && b.category !== 'Todas' ? b.category : '',
    date: b.date, full, start: b.startTime || '', end: b.endTime || '', reason: b.reason || ''
  };
};

const issueKey = (cat) => String(cat).replace(/[.#$/\[\]]/g, '_');
const isIssueUnseen = (it) => A.seenIssues[it.key] !== it.sig;
const unreadCount = () => A.items.filter(i => i.at > A.seenAt).length + A.issues.filter(isIssueUnseen).length;

const norm = (s) => String(s || '').trim().toLowerCase();

// Avisos del catálogo. Cada uno tiene una clave estable (key) y una firma (sig): si la firma cambia, vuelve a marcarse como nuevo.
const computeIssues = () => {
  const { services, professionals, categories } = A.data;
  if (!services || !professionals || !categories) return null;
  const profs = Object.entries(professionals).map(([id, p]) => ({ id, ...p }));
  const svcs = Object.entries(services).map(([id, v]) => ({ id, ...v }));
  const cats = Object.entries(categories).map(([id, c]) => ({ id, ...c }));
  const hidden = (c) => c && (c.visible === false || c.isHidden === true);
  const out = [];

  // 1) servicios cuyas profesionales ya no están en Staff
  const byCat = {};
  servicesWithoutStaff(svcs, profs).forEach(sv => { const c = (sv.category || '').trim(); if (c) (byCat[c] = byCat[c] || []).push(sv); });
  Object.entries(byCat).forEach(([category, list]) => {
    const cat = cats.find(c => (c.name || '').trim() === category);
    if (hidden(cat)) return; // ya está oculta: no molesta
    const missing = [...new Set(list.flatMap(sv => Array.isArray(sv.professionals) ? sv.professionals : []))];
    out.push({ type: 'staff', key: issueKey(category), sig: String(list.length), category, catId: cat ? cat.id : null, ids: list.map(sv => sv.id), titles: list.map(sv => sv.title || 'Servicio'), missing });
  });

  // 2) servicios sin categoría, o con una categoría que ya no existe (borrada o renombrada)
  if (cats.length) {
    const known = new Set(cats.map(c => (c.name || '').trim()));
    const lost = {};
    svcs.forEach(sv => { const c = (sv.category || '').trim(); if (!c || !known.has(c)) (lost[c] = lost[c] || []).push(sv); });
    Object.entries(lost).forEach(([category, list]) => out.push({ type: 'nocat', key: issueKey('sincat_' + (category || 'vacia')), sig: String(list.length), category, ids: list.map(sv => sv.id), titles: list.map(sv => sv.title || 'Servicio') }));
  }

  if (svcs.length) {
    // 3) categorías visibles sin ningún servicio
    const used = new Set(svcs.map(sv => (sv.category || '').trim()));
    cats.forEach(c => { const n = (c.name || '').trim(); if (n && !hidden(c) && !used.has(n)) out.push({ type: 'emptycat', key: issueKey('catvacia_' + n), sig: '0', category: n, catId: c.id }); });

    // 4) profesionales que no figuran en ningún servicio (una nueva, por ejemplo)
    const staffed = new Set(svcs.flatMap(sv => (Array.isArray(sv.professionals) ? sv.professionals : []).map(norm)));
    profs.forEach(p => { if (p.name && !staffed.has(norm(p.name))) out.push({ type: 'newpro', key: issueKey('pro_' + p.id), sig: (p.categoriesAssigned || []).join('|'), name: p.name, cats: (p.categoriesAssigned || []).filter(Boolean) }); });
  }

  const order = { staff: 0, nocat: 1, emptycat: 2, newpro: 3 };
  return out.sort((a, b) => (order[a.type] - order[b.type]) || String(a.category || a.name).localeCompare(String(b.category || b.name)));
};

const titleOf = (i) => {
  const who = i.who ? esc(i.who) : (i.role === 'admin' ? 'Administración' : 'Alguien del equipo');
  const target = i.prof === 'Todos' ? '<b>toda la agenda</b> (todas las profesionales)' : `la agenda de <b>${esc(i.prof)}</b>`;
  return `<b>${who}</b> bloqueó ${target}`;
};
const detailOf = (i) => `${esc(dayLabel(i.date))} · ${i.full ? 'todo el día' : `${esc(i.start)} a ${esc(i.end)}`}${i.category ? ` · ${esc(i.category)}` : ''}${i.reason ? ` · “${esc(i.reason)}”` : ''}`;
const sourceOf = (i) => i.role === 'admin' ? 'Panel admin' : (i.role ? 'Panel de empleadas' : '');

// ---------------------------------------------------------------- estilos
const injectStyles = () => {
  if (document.getElementById('admin-alerts-style')) return;
  const st = document.createElement('style');
  st.id = 'admin-alerts-style';
  st.textContent = `
    #admin-bell-slot { position: relative; margin-left: auto; margin-right: 14px; }
    .bell-btn { position: relative; width: 44px; height: 44px; border-radius: 14px; border: 1px solid #e2e8f0; background: #fff; color: #334155; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: .2s; }
    .bell-btn:hover { background: #f8fafc; transform: translateY(-1px); }
    .bell-btn:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 2px; }
    .bell-btn.ring i { animation: bellRing 1s ease; transform-origin: 50% 0; }
    @keyframes bellRing { 0%,100% { transform: rotate(0); } 15% { transform: rotate(16deg); } 30% { transform: rotate(-14deg); } 45% { transform: rotate(10deg); } 60% { transform: rotate(-8deg); } 75% { transform: rotate(4deg); } }
    .bell-dot { position: absolute; top: -5px; right: -5px; min-width: 20px; height: 20px; padding: 0 5px; box-sizing: border-box; border-radius: 99px; background: #ef4444; color: #fff; font-size: 11px; font-weight: 900; display: none; align-items: center; justify-content: center; border: 2px solid #fff; font-family: inherit; }
    .bell-dot.show { display: inline-flex; }
    .bell-panel { position: absolute; top: 54px; right: 0; width: 380px; max-width: calc(100vw - 24px); max-height: 70vh; overflow-y: auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 20px; box-shadow: 0 25px 60px rgba(15,23,42,.22); z-index: 4000; display: none; font-family: 'Plus Jakarta Sans', sans-serif; }
    .bell-panel.open { display: block; animation: bellPop .18s ease; }
    @keyframes bellPop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
    .bell-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 18px 10px; position: sticky; top: 0; background: #fff; border-bottom: 1px solid #f1f5f9; }
    .bell-head b { font-size: 1rem; color: #1e293b; font-weight: 900; }
    .bell-head span { font-size: .75rem; color: #94a3b8; font-weight: 700; }
    .bell-item { display: flex; gap: 12px; padding: 14px 18px; border-bottom: 1px solid #f1f5f9; }
    .bell-item.is-new { background: #fef2f2; }
    .bell-ic { width: 38px; height: 38px; border-radius: 12px; background: #fee2e2; color: #b91c1c; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .bell-ic i { font-size: 20px; }
    .bell-txt { min-width: 0; font-size: .85rem; color: #334155; line-height: 1.45; }
    .bell-detail { color: #64748b; font-weight: 600; margin-top: 2px; overflow-wrap: anywhere; }
    .bell-meta { margin-top: 5px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: .72rem; color: #94a3b8; font-weight: 700; }
    .bell-tag { background: #eef2ff; color: #4338ca; padding: 2px 8px; border-radius: 8px; font-weight: 800; }
    .bell-new-tag { background: #ef4444; color: #fff; padding: 2px 8px; border-radius: 8px; font-weight: 900; }
    .bell-empty { text-align: center; padding: 34px 20px; color: #94a3b8; font-size: .9rem; }
    .bell-empty i { font-size: 40px; color: #cbd5e1; display: block; margin-bottom: 6px; }
    .bell-foot { padding: 12px 18px 16px; position: sticky; bottom: 0; background: #fff; }
    .bell-foot button { width: 100%; border: none; background: #1e293b; color: #fff; padding: 12px; border-radius: 14px; font-weight: 800; cursor: pointer; font-family: inherit; display: flex; align-items: center; justify-content: center; gap: 6px; }
    .bell-sec { padding: 10px 18px 6px; font-size: .7rem; font-weight: 900; letter-spacing: .06em; text-transform: uppercase; color: #94a3b8; background: #f8fafc; border-bottom: 1px solid #f1f5f9; }
    .bell-ic.warn { background: #fef3c7; color: #b45309; }
    .bell-item.is-new.bell-issue { background: #fffbeb; }
    .bell-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .bell-actions button, .bell-assign button { border: 1px solid #e2e8f0; background: #fff; color: #334155; padding: 7px 12px; border-radius: 10px; font-weight: 800; font-size: .78rem; cursor: pointer; font-family: inherit; }
    .bell-actions button:hover, .bell-assign button:hover { background: #f1f5f9; }
    .bell-actions button.primary, .bell-assign button.primary { background: #4f46e5; border-color: #4f46e5; color: #fff; }
    .bell-actions button.primary:hover, .bell-assign button.primary:hover { background: #4338ca; }
    .bell-actions button:disabled, .bell-assign button:disabled { opacity: .55; cursor: wait; }
    .bell-assign { margin-top: 10px; padding: 10px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; display: none; }
    .bell-assign.open { display: block; }
    .bell-assign select { width: 100%; padding: 9px 10px; border-radius: 10px; border: 1px solid #cbd5e1; font-family: inherit; font-size: .85rem; margin: 6px 0 8px; background: #fff; }
    .bell-assign .hint { font-size: .72rem; color: #64748b; font-weight: 600; margin-top: 6px; }
    .a-toast.warn { border-color: #fde68a; border-left-color: #f59e0b; }
    .a-toast.warn .bell-ic { background: #fef3c7; color: #b45309; }
    #admin-toasts { position: fixed; top: 76px; right: 18px; z-index: 5000; display: flex; flex-direction: column; gap: 10px; width: 360px; max-width: calc(100vw - 28px); pointer-events: none; }
    .a-toast { pointer-events: auto; background: #fff; border: 1px solid #fecaca; border-left: 6px solid #ef4444; border-radius: 16px; box-shadow: 0 18px 44px rgba(15,23,42,.22); padding: 14px 14px 14px 16px; display: flex; gap: 12px; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; animation: toastIn .35s cubic-bezier(.18,.89,.32,1.28); }
    .a-toast.out { animation: toastOut .25s ease forwards; }
    @keyframes toastIn { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: none; } }
    @keyframes toastOut { to { opacity: 0; transform: translateX(40px); } }
    .a-toast .bell-ic { background: #fee2e2; }
    .a-toast-x { border: none; background: transparent; color: #94a3b8; cursor: pointer; align-self: flex-start; padding: 2px; border-radius: 8px; display: flex; }
    .a-toast-x:hover { color: #475569; background: #f1f5f9; }
    @media (max-width: 900px) {
      #admin-bell-slot { margin-left: auto; margin-right: 10px; }
      .admin-topbar .admin-mobile-toggle { margin-right: 0; }
      .bell-panel { position: fixed; top: 70px; right: 12px; left: 12px; width: auto; max-width: none; }
      #admin-toasts { top: 70px; right: 12px; left: 12px; width: auto; max-width: none; }
    }
    @media (prefers-reduced-motion: reduce) { .bell-btn.ring i, .a-toast, .bell-panel.open { animation: none; } }
  `;
  document.head.appendChild(st);
};

// ---------------------------------------------------------------- dibujo
const slotHtml = () => `
  <button type="button" id="admin-bell" class="bell-btn" aria-label="Alertas" aria-haspopup="true" aria-expanded="false" onclick="window.toggleAdminBell(event)">
    <i class="material-icons">notifications</i><span id="admin-bell-dot" class="bell-dot" aria-live="polite"></span>
  </button>
  <div id="admin-bell-panel" class="bell-panel" role="region" aria-label="Alertas de bloqueos"></div>`;

const renderBadge = () => {
  const dot = document.getElementById('admin-bell-dot'); if (!dot) return;
  const n = unreadCount();
  dot.textContent = n > 9 ? '9+' : String(n);
  dot.classList.toggle('show', n > 0);
  const btn = document.getElementById('admin-bell');
  if (btn) btn.setAttribute('aria-label', n > 0 ? `Alertas: ${n} sin ver` : 'Alertas');
};

const ISSUE_ICON = { staff: 'person_off', nocat: 'label_off', emptycat: 'inventory_2', newpro: 'person_add' };
const listOf = (it) => { const n = it.ids.length; return it.titles.slice(0, 3).map(esc).join(', ') + (n > 3 ? ` y ${n - 3} más` : ''); };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const issueTexts = (it) => {
  if (it.type === 'staff') return {
    title: `<b>${esc(it.category)}</b>: ${plural(it.ids.length, 'servicio sin profesional asignada', 'servicios sin profesional asignada')}`,
    detail: `${it.missing.length ? `Estaban asignados a ${it.missing.map(esc).join(', ')}, que ya no está en Staff. ` : ''}Mientras tanto <b>no se muestran a las clientas</b>.`, extra: listOf(it)
  };
  if (it.type === 'nocat') return {
    title: it.category ? `<b>${plural(it.ids.length, 'servicio en una categoría que ya no existe', 'servicios en una categoría que ya no existe')}</b>` : `<b>${plural(it.ids.length, 'servicio sin categoría', 'servicios sin categoría')}</b>`,
    detail: `${it.category ? `Figuran en “${esc(it.category)}”, que fue borrada o renombrada. ` : ''}Mientras no tengan una categoría válida <b>no se muestran a las clientas</b>.`, extra: listOf(it)
  };
  if (it.type === 'emptycat') return {
    title: `<b>${esc(it.category)}</b>: categoría sin servicios`,
    detail: 'Está visible pero todavía no tiene ningún servicio. Agregá servicios o, si no se va a usar, ocultala.', extra: ''
  };
  return {
    title: `<b>${esc(it.name)}</b>: sin servicios asignados`,
    detail: it.cats.length ? `Tiene asignadas las categorías ${it.cats.map(esc).join(', ')}. ¿Qué servicios hace?` : 'Todavía no tiene categorías ni servicios. Primero asignale sus categorías en Staff & Horarios.', extra: ''
  };
};

const issueActions = (it, i) => {
  if (it.type === 'staff') return `
    <button type="button" class="primary" onclick="window.alertAssignToggle(${i})">Asignar profesional</button>
    ${it.catId ? `<button type="button" onclick="window.alertHideCategory(${i})">Ocultar categoría</button>` : ''}`;
  if (it.type === 'nocat') return `<button type="button" class="primary" onclick="window.alertAssignToggle(${i})">Elegir categoría</button><button type="button" onclick="window.alertGoCatalog()">Ir al Catálogo</button>`;
  if (it.type === 'emptycat') return `<button type="button" class="primary" onclick="window.alertGoCatalog()">Ir al Catálogo</button><button type="button" onclick="window.alertHideCategory(${i})">Ocultar categoría</button>`;
  return it.cats.length
    ? `<button type="button" class="primary" onclick="window.alertAssignServices(${i})">Asignar servicios</button><button type="button" onclick="window.alertGoStaff()">Ver Staff</button>`
    : `<button type="button" class="primary" onclick="window.alertGoStaff()">Ir a Staff &amp; Horarios</button>`;
};

const issueForm = (it, i) => {
  const profNames = (A.data.professionals ? Object.values(A.data.professionals) : []).map(p => p.name).filter(Boolean).sort((a, b) => a.localeCompare(b));
  if (it.type === 'staff') { const n = it.ids.length; return `
    <div class="bell-assign" id="bell-assign-${i}">
      <b style="font-size:.8rem;">¿Quién hace estos servicios?</b>
      <select id="bell-assign-sel-${i}"><option value="">Elegí una profesional…</option>${profNames.map(nm => `<option value="${esc(nm)}">${esc(nm)}</option>`).join('')}</select>
      <button type="button" class="primary" onclick="window.alertAssign(${i})">Asignar a ${n === 1 ? 'el servicio' : 'los ' + n + ' servicios'}</button>
      <div class="hint">Si esa profesional no tiene la categoría ${esc(it.category)} en Staff &amp; Horarios, se la agrego para que pueda recibir turnos.</div>
    </div>`; }
  if (it.type === 'nocat') { const catNames = (A.data.categories ? Object.values(A.data.categories) : []).map(c => (c.name || '').trim()).filter(Boolean).sort((a, b) => a.localeCompare(b)); const n = it.ids.length; return `
    <div class="bell-assign" id="bell-assign-${i}">
      <b style="font-size:.8rem;">¿En qué categoría van?</b>
      <select id="bell-assign-sel-${i}"><option value="">Elegí una categoría…</option>${catNames.map(nm => `<option value="${esc(nm)}">${esc(nm)}</option>`).join('')}</select>
      <button type="button" class="primary" onclick="window.alertFixCategory(${i})">Pasar ${n === 1 ? 'el servicio' : 'los ' + n + ' servicios'} a esa categoría</button>
    </div>`; }
  return '';
};

const issueHtml = (it, i) => {
  const t = issueTexts(it);
  return `
    <div class="bell-item bell-issue ${A.newIssueKeys.has(it.key) ? 'is-new' : ''}" data-key="${esc(it.key)}">
      <div class="bell-ic warn"><i class="material-icons">${ISSUE_ICON[it.type]}</i></div>
      <div class="bell-txt" style="flex:1;">
        <div>${t.title}</div>
        <div class="bell-detail">${t.detail}</div>
        ${t.extra ? `<div class="bell-detail" style="font-weight:500;">${t.extra}</div>` : ''}
        <div class="bell-meta">${A.newIssueKeys.has(it.key) ? '<span class="bell-new-tag">NUEVO</span>' : ''}<span class="bell-tag">${it.type === 'newpro' ? 'Staff' : 'Catálogo'}</span></div>
        <div class="bell-actions">${issueActions(it, i)}</div>
        ${issueForm(it, i)}
      </div>
    </div>`;
};

const renderPanel = () => {
  const panel = document.getElementById('admin-bell-panel'); if (!panel) return;
  const list = A.items;
  A.rendered = A.issues.slice();
  panel.innerHTML = `
    <div class="bell-head"><b>Alertas</b><span></span></div>
    ${A.rendered.length ? `<div class="bell-sec">Para resolver</div>${A.rendered.map(issueHtml).join('')}` : ''}
    <div class="bell-sec">Bloqueos de agenda · últimos 30 días</div>
    ${list.length ? list.map(i => `
      <div class="bell-item ${A.newIds.has(i.id) ? 'is-new' : ''}">
        <div class="bell-ic"><i class="material-icons">event_busy</i></div>
        <div class="bell-txt">
          <div>${titleOf(i)}</div>
          <div class="bell-detail">${detailOf(i)}</div>
          <div class="bell-meta">${A.newIds.has(i.id) ? '<span class="bell-new-tag">NUEVO</span>' : ''}<span>${esc(whenLabel(i.at))}</span>${sourceOf(i) ? `<span class="bell-tag">${sourceOf(i)}</span>` : ''}</div>
        </div>
      </div>`).join('') : `<div class="bell-empty"><i class="material-icons">notifications_none</i>Todavía no hay bloqueos.<br>Acá vas a ver cuando alguien bloquee la agenda.</div>`}
    <div class="bell-foot"><button type="button" onclick="window.openBlockedFromBell()"><i class="material-icons" style="font-size:18px;">event_busy</i> Ver agenda bloqueada</button></div>`;
};

const persistSeen = async () => {
  const now = Date.now(); A.seenAt = now;
  try { localStorage.setItem(`adminAlertsSeen_${A.uid}`, String(now)); } catch (e) { /* sin almacenamiento */ }
  const seenIssues = {}; A.issues.forEach(it => { seenIssues[it.key] = it.sig; }); A.seenIssues = seenIssues;
  try { localStorage.setItem(`adminAlertsSeenIssues_${A.uid}`, JSON.stringify(seenIssues)); } catch (e) { /* sin almacenamiento */ }
  try { await update(ref(db, `users/${A.uid}`), { alertsSeenAt: now, alertsSeenIssues: seenIssues }); } catch (e) { /* queda guardado en este navegador */ }
};

const showToast = ({ icon, title, detail, meta, warn }) => {
  let box = document.getElementById('admin-toasts');
  if (!box) { box = document.createElement('div'); box.id = 'admin-toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  while (box.children.length >= 3) box.firstElementChild.remove();
  const el = document.createElement('div'); el.className = 'a-toast' + (warn ? ' warn' : ''); el.setAttribute('role', 'status');
  el.innerHTML = `<div class="bell-ic"><i class="material-icons">${icon}</i></div>
    <div class="bell-txt" style="flex:1;"><div>${title}</div><div class="bell-detail">${detail}</div><div class="bell-meta">${meta}</div></div>
    <button type="button" class="a-toast-x" aria-label="Cerrar alerta"><i class="material-icons" style="font-size:18px;">close</i></button>`;
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); };
  el.querySelector('.a-toast-x').addEventListener('click', (e) => { e.stopPropagation(); close(); });
  el.addEventListener('click', () => { close(); window.toggleAdminBell(null, true); });
  box.appendChild(el);
  setTimeout(close, 9000);
};
const toast = (i) => showToast({ icon: 'event_busy', title: titleOf(i), detail: detailOf(i), meta: `<span>${esc(whenLabel(i.at))}</span>${sourceOf(i) ? `<span class="bell-tag">${sourceOf(i)}</span>` : ''}` });
const toastIssue = (it) => { const t = issueTexts(it); showToast({ icon: ISSUE_ICON[it.type], warn: true, title: t.title, detail: t.detail, meta: `<span class="bell-tag">${it.type === 'newpro' ? 'Staff' : 'Catálogo'}</span>` }); };

// ---------------------------------------------------------------- carga y novedades
const onData = (snap) => {
  const data = snap.val() || {};
  const now = Date.now();
  const items = Object.entries(data).map(([id, b]) => toItem(id, b)).filter(Boolean)
    .filter(i => now - i.at < WINDOW_MS && i.createdByUid !== A.uid)
    .sort((a, b) => b.at - a.at).slice(0, MAX_ITEMS);
  const fresh = A.ready ? items.filter(i => !A.known.has(i.id)) : [];
  items.forEach(i => A.known.add(i.id));
  A.items = items;
  A.ready = true;
  renderBadge();
  const open = document.getElementById('admin-bell-panel')?.classList.contains('open');
  if (open) { fresh.forEach(i => A.newIds.add(i.id)); renderPanel(); persistSeen().then(renderBadge); }
  else if (fresh.length) {
    const btn = document.getElementById('admin-bell');
    if (btn) { btn.classList.remove('ring'); void btn.offsetWidth; btn.classList.add('ring'); }
    fresh.slice(0, 3).forEach(toast);
  }
};

const ringBell = () => { const btn = document.getElementById('admin-bell'); if (btn) { btn.classList.remove('ring'); void btn.offsetWidth; btn.classList.add('ring'); } };

const onIssuesData = () => {
  const issues = computeIssues();
  if (!issues) return;
  const fresh = A.issueSigs ? issues.filter(it => A.issueSigs[it.key] !== it.sig) : [];
  A.issueSigs = Object.fromEntries(issues.map(it => [it.key, it.sig]));
  A.issues = issues;
  renderBadge();
  const open = document.getElementById('admin-bell-panel')?.classList.contains('open');
  if (open) {
    // no se pisa la lista si hay un selector de profesional abierto
    const typing = document.querySelector('#admin-bell-panel .bell-assign.open');
    fresh.forEach(it => A.newIssueKeys.add(it.key));
    if (!typing) renderPanel();
    persistSeen().then(renderBadge);
  } else if (fresh.length) { ringBell(); fresh.slice(0, 2).forEach(toastIssue); }
};

const closePanel = () => {
  const panel = document.getElementById('admin-bell-panel'); const btn = document.getElementById('admin-bell');
  if (panel) panel.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  A.newIds = new Set(); A.newIssueKeys = new Set();
};

window.toggleAdminBell = (ev, forceOpen) => {
  if (ev) ev.stopPropagation();
  const panel = document.getElementById('admin-bell-panel'); const btn = document.getElementById('admin-bell');
  if (!panel || !btn) return;
  const willOpen = forceOpen === true ? true : !panel.classList.contains('open');
  if (!willOpen) return closePanel();
  document.querySelectorAll('.a-toast').forEach(t => t.remove()); // los avisos flotantes ya no hacen falta: se ve la lista
  A.newIds = new Set(A.items.filter(i => i.at > A.seenAt).map(i => i.id)); // lo no visto se marca "NUEVO" mientras está abierta
  A.newIssueKeys = new Set(A.issues.filter(isIssueUnseen).map(it => it.key));
  renderPanel();
  panel.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
  persistSeen().then(renderBadge); // al abrir, queda todo como visto
};

const currentIssue = (rendered) => (rendered && A.issues.find(it => it.key === rendered.key)) || null;
const feedback = (title, msg, type) => { try { if (window.showPremiumAlert) return window.showPremiumAlert(title, msg, type); } catch (e) { /* sigue */ } alert(msg); };

window.alertAssignToggle = (i) => { document.getElementById(`bell-assign-${i}`)?.classList.toggle('open'); };

window.alertAssign = async (i) => {
  const it = currentIssue(A.rendered?.[i]); if (!it) return renderPanel();
  const name = document.getElementById(`bell-assign-sel-${i}`)?.value;
  if (!name) return feedback('Falta elegir', 'Elegí una profesional de la lista.', 'error');
  const prof = Object.entries(A.data.professionals || {}).map(([id, p]) => ({ id, ...p })).find(p => p.name === name);
  if (!prof) return feedback('No encontrada', 'Esa profesional ya no está en Staff.', 'error');
  const n = it.ids.length;
  if (!confirm(`¿Asignar a ${name} ${n === 1 ? 'el servicio' : 'los ' + n + ' servicios'} de ${it.category}?\n\nDeja de aparecer esta alerta y las clientas vuelven a ver ${n === 1 ? 'el servicio' : 'los servicios'}.`)) return;
  const updates = {};
  const at = new Date().toISOString();
  it.ids.forEach((id, k) => {
    updates[`services/${id}/professionals`] = [name];
    // queda anotado quién estaba antes y quién la reemplaza (historial del servicio)
    const before = A.data.services?.[id]?.professionals;
    updates[`services/${id}/staffHistory/${Date.now()}_${k}`] = { from: Array.isArray(before) ? before : [], to: [name], at, by: A.uid };
  });
  const cats = Array.isArray(prof.categoriesAssigned) ? prof.categoriesAssigned : [];
  if (!cats.includes(it.category)) updates[`professionals/${prof.id}/categoriesAssigned`] = [...cats, it.category];
  const btns = document.querySelectorAll(`#bell-assign-${i} button`); btns.forEach(b => { b.disabled = true; });
  try { await update(ref(db), updates); renderPanel(); feedback('Listo', `${name} quedó asignada a ${n === 1 ? 'el servicio' : 'los ' + n + ' servicios'} de ${it.category}.`, 'success'); }
  catch (e) { btns.forEach(b => { b.disabled = false; }); feedback('Error', 'No se pudo guardar. Probá de nuevo.', 'error'); }
};

window.alertHideCategory = async (i) => {
  const it = currentIssue(A.rendered?.[i]); if (!it || !it.catId) return renderPanel();
  if (!confirm(`¿Ocultar la categoría ${it.category}?\n\nNo se mostrará a las clientas. Podés volver a mostrarla cuando quieras desde Catálogo > Categorías.`)) return;
  try { await update(ref(db), { [`categories/${it.catId}/visible`]: false }); feedback('Categoría oculta', `${it.category} ya no se muestra a las clientas.`, 'success'); }
  catch (e) { feedback('Error', 'No se pudo guardar. Probá de nuevo.', 'error'); }
};

window.alertFixCategory = async (i) => {
  const it = currentIssue(A.rendered?.[i]); if (!it || it.type !== 'nocat') return renderPanel();
  const cat = document.getElementById(`bell-assign-sel-${i}`)?.value;
  if (!cat) return feedback('Falta elegir', 'Elegí una categoría de la lista.', 'error');
  const n = it.ids.length;
  if (!confirm(`¿Pasar ${n === 1 ? 'el servicio' : 'los ' + n + ' servicios'} a la categoría ${cat}?`)) return;
  const updates = {}; it.ids.forEach(id => { updates[`services/${id}/category`] = cat; });
  const btns = document.querySelectorAll(`#bell-assign-${i} button`); btns.forEach(b => { b.disabled = true; });
  try { await update(ref(db), updates); renderPanel(); feedback('Listo', `${n === 1 ? 'El servicio quedó' : 'Los ' + n + ' servicios quedaron'} en ${cat}.`, 'success'); }
  catch (e) { btns.forEach(b => { b.disabled = false; }); feedback('Error', 'No se pudo guardar. Probá de nuevo.', 'error'); }
};

const goTo = (hash) => { closePanel(); if (window.location.hash !== hash) window.location.hash = hash; };
window.alertGoCatalog = () => goTo('#admin/servicios');
window.alertGoStaff = () => goTo('#admin/horarios');
// Lleva al Catálogo con el modo "asignar servicios a <profesional>" ya activado
window.alertAssignServices = (i) => {
  const it = A.rendered?.[i]; if (!it || it.type !== 'newpro') return;
  window.__assignPending = it.name;
  if (typeof window.startAssignMode === 'function' && document.getElementById('srvs-tbody')) { closePanel(); window.startAssignMode(it.name); }
  else goTo('#admin/servicios');
};

window.openBlockedFromBell = () => {
  closePanel();
  window.location.hash = '#admin/horarios';
  let tries = 0;
  const t = setInterval(() => {
    if (typeof window.openBlockedAgenda === 'function' && document.getElementById('blkModal')) { clearInterval(t); window.openBlockedAgenda(); }
    else if (++tries > 30) clearInterval(t);
  }, 150);
};

// Se llama cada vez que se dibuja el panel admin (el encabezado se vuelve a crear en cada navegación)
export async function initAdminAlerts() {
  const slot = document.getElementById('admin-bell-slot');
  const user = getCurrentUser();
  if (!slot || !user) return;
  injectStyles();
  slot.innerHTML = slotHtml();
  if (!document.__adminBellClose) {
    document.__adminBellClose = true;
    document.addEventListener('click', (e) => { if (!e.target.closest('#admin-bell-slot')) closePanel(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
  }
  if ((A.unsub || A.starting) && A.uid === user.uid) { renderBadge(); return; } // ya está escuchando: solo se redibuja la campanita

  if (A.unsub) A.unsub();
  A.unsubs.forEach(u => u()); A.unsubs = [];
  A.starting = true; window.__adminAlertsActive = true;
  A.uid = user.uid; A.ready = false; A.known = new Set(); A.items = [];
  A.data = { services: null, professionals: null, categories: null }; A.issues = []; A.issueSigs = null; A.seenIssues = {};
  // Lo que ya vio esta administradora (en su ficha; si no se puede leer, en este navegador). La primera vez no se acumulan avisos viejos.
  let seen = 0;
  try { seen = Number((await get(ref(db, `users/${A.uid}/alertsSeenAt`))).val()) || 0; } catch (e) { /* sigue */ }
  if (!seen) { try { seen = Number(localStorage.getItem(`adminAlertsSeen_${A.uid}`)) || 0; } catch (e) { /* sigue */ } }
  A.seenAt = seen;
  let seenIssues = null;
  try { seenIssues = (await get(ref(db, `users/${A.uid}/alertsSeenIssues`))).val(); } catch (e) { /* sigue */ }
  if (!seenIssues) { try { seenIssues = JSON.parse(localStorage.getItem(`adminAlertsSeenIssues_${A.uid}`) || 'null'); } catch (e) { /* sigue */ } }
  A.seenIssues = seenIssues || {};
  const firstTime = !seen;
  if (firstTime) await persistSeen();
  A.unsubs = ['services', 'professionals', 'categories'].map(k => onValue(ref(db, k), (snap) => { A.data[k] = snap.val() || {}; onIssuesData(); }));
  A.unsub = onValue(ref(db, 'blocked_schedules'), onData);
  A.starting = false;
}

export function stopAdminAlerts() {
  if (A.unsub) { A.unsub(); A.unsub = null; }
  A.unsubs.forEach(u => u()); A.unsubs = [];
  A.ready = false; A.starting = false; window.__adminAlertsActive = false;
  document.getElementById('admin-toasts')?.remove();
}
