import { db, auth, getUserProfile, getAllAppointments, resolveProfessionalColor } from '../../firebase.js';
import { ref, onValue, push, update, remove } from 'firebase/database';

// =====================================================================
// AGENDA BLOQUEADA (panel admin). Usa los mismos bloqueos que el panel de
// empleadas (nodo `blocked_schedules`), así que lo que se cargue acá se
// respeta en la web de reservas y viceversa.
// =====================================================================

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseD = (s) => new Date(s + 'T12:00:00');
const todayStr = () => ymd(new Date());
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const toMin = (t) => { if (!t) return 0; const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtLong = (s) => cap(parseD(s).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }));
const fmtShort = (s) => parseD(s).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '');

const S = { blocks: [], profFilter: 'all', tab: 'upcoming', view: 'list', calMonth: null, dayFilter: null, unsub: null, appts: null };
const ALL_COLOR = '#ef4444';

const getProfs = () => (window.currentProfsList || [])
  .filter(p => p.name && p.name !== 'Gift Card')
  .sort((a, b) => a.name.localeCompare(b.name, 'es'));
const colorOf = (name) => {
  if (!name || name === 'Todos') return ALL_COLOR;
  const list = window.currentProfsList || [];
  const p = list.find(x => x.name === name);
  return p ? resolveProfessionalColor(p, list) : '#64748b';
};

const normalize = (id, b) => ({
  id,
  date: b.date,
  professional: (b.professional === 'Todas' || !b.professional) ? 'Todos' : b.professional,
  category: b.category || 'Todas',
  isFullDay: !!b.isFullDay || (!b.startTime && !b.endTime),
  startTime: b.startTime || '',
  endTime: b.endTime || '',
  reason: b.reason || 'Bloqueo administrativo'
});

const visibleBlocks = () => {
  const today = todayStr();
  let list = S.blocks.filter(b => S.profFilter === 'all' || b.professional === S.profFilter || b.professional === 'Todos');
  if (S.dayFilter) return list.filter(b => b.date === S.dayFilter).sort(sortAsc);
  if (S.view === 'list') {
    list = S.tab === 'upcoming' ? list.filter(b => b.date >= today) : list.filter(b => b.date < today);
    return list.sort(S.tab === 'upcoming' ? sortAsc : (a, b) => sortAsc(b, a));
  }
  // Calendario: la lista de abajo muestra los bloqueos del mes que se está viendo
  if (S.calMonth) {
    const prefix = `${S.calMonth.getFullYear()}-${pad(S.calMonth.getMonth() + 1)}`;
    list = list.filter(b => b.date.startsWith(prefix));
  }
  return list.sort(sortAsc);
};
const sortAsc = (a, b) => (a.date + (a.isFullDay ? '00:00' : a.startTime)).localeCompare(b.date + (b.isFullDay ? '00:00' : b.startTime));

// ---------------------------------------------------------------- render
const chip = (name) => {
  const c = colorOf(name);
  const label = name === 'Todos' ? 'Todo el equipo' : name;
  return `<span class="bk-chip" style="--c:${c}"><i></i>${esc(label)}</span>`;
};

const timeline = (b) => {
  const start = 8 * 60, span = 14 * 60;
  const s = b.isFullDay ? start : Math.max(start, toMin(b.startTime));
  const e = b.isFullDay ? start + span : Math.min(start + span, toMin(b.endTime));
  const left = ((s - start) / span) * 100, width = Math.max(3, ((e - s) / span) * 100);
  return `<div class="bk-bar" aria-hidden="true"><span style="left:${left}%;width:${width}%;background:${colorOf(b.professional)}"></span></div>`;
};

const rowHtml = (b) => `
  <div class="bk-row" style="--c:${colorOf(b.professional)}">
    <div class="bk-row-main">
      <div class="bk-row-top">${chip(b.professional)}${b.category !== 'Todas' ? `<span class="bk-cat">${esc(b.category)}</span>` : ''}</div>
      <div class="bk-when">${b.isFullDay ? '<b>Todo el día</b>' : `<b>${esc(b.startTime)} – ${esc(b.endTime)}</b>`}<span class="bk-why">· ${esc(b.reason)}</span></div>
      ${timeline(b)}
    </div>
    <button type="button" class="bk-del" aria-label="Eliminar bloqueo" title="Eliminar bloqueo" onclick="window.blkDelete('${esc(b.id)}')"><i class="material-icons">delete_outline</i></button>
  </div>`;

const dayLabel = (date) => {
  const t = todayStr();
  if (date === t) return `Hoy · ${fmtLong(date)}`;
  if (date === addDays(t, 1)) return `Mañana · ${fmtLong(date)}`;
  return fmtLong(date);
};

const renderStats = () => {
  const today = todayStr();
  const scope = S.blocks.filter(b => S.profFilter === 'all' || b.professional === S.profFilter || b.professional === 'Todos');
  const upcoming = scope.filter(b => b.date >= today);
  const fullDays = new Set(upcoming.filter(b => b.isFullDay).map(b => b.date + b.professional)).size;
  const todayN = scope.filter(b => b.date === today).length;
  document.getElementById('bk-stats').innerHTML = `
    <div class="bk-stat"><b>${upcoming.length}</b><span>bloqueos próximos</span></div>
    <div class="bk-stat"><b>${fullDays}</b><span>días completos</span></div>
    <div class="bk-stat ${todayN ? 'is-hot' : ''}"><b>${todayN}</b><span>${todayN ? 'bloqueos hoy' : 'sin bloqueos hoy'}</span></div>`;
};

const renderFilters = () => {
  const items = [{ n: 'all', label: 'Todas' }, ...getProfs().map(p => ({ n: p.name, label: p.name }))];
  document.getElementById('bk-filters').innerHTML = items.map(i => `
    <button type="button" class="bk-pill ${S.profFilter === i.n ? 'active' : ''}" data-p="${esc(i.n)}" onclick="window.blkSetProfFilter(this.dataset.p)" style="--c:${i.n === 'all' ? '#4f46e5' : colorOf(i.n)}">
      ${i.n === 'all' ? '' : '<i></i>'}${esc(i.label)}
    </button>`).join('');
};

const renderList = () => {
  const list = visibleBlocks();
  let head = '';
  if (S.dayFilter) {
    head = `<div class="bk-dayhead"><div><b>${esc(fmtLong(S.dayFilter))}</b><span>${list.length ? `${list.length} bloqueo${list.length > 1 ? 's' : ''}` : 'Sin bloqueos este día'}</span></div>
      <div class="bk-dayhead-actions"><button type="button" class="bk-btn ghost" onclick="window.blkOpenForm('${S.dayFilter}')"><i class="material-icons">add</i> Bloquear este día</button>
      <button type="button" class="bk-btn ghost" onclick="window.blkPickDay(null)">Ver todo</button></div></div>`;
  } else if (S.view === 'list') {
    head = `<div class="bk-tabs" role="tablist">
      <button type="button" class="${S.tab === 'upcoming' ? 'active' : ''}" onclick="window.blkSetTab('upcoming')">Próximos</button>
      <button type="button" class="${S.tab === 'past' ? 'active' : ''}" onclick="window.blkSetTab('past')">Pasados</button></div>`;
  }
  if (!list.length) {
    document.getElementById('bk-list').innerHTML = head + (S.dayFilter ? '' : `
      <div class="bk-empty"><i class="material-icons">event_available</i>
        <b>${S.tab === 'past' && S.view === 'list' ? 'No hay bloqueos pasados' : 'No hay bloqueos cargados'}</b>
        <span>${S.profFilter === 'all' ? 'Toda la agenda está disponible.' : `La agenda de ${esc(S.profFilter)} está disponible.`}</span></div>`);
    return;
  }
  const groups = {};
  list.forEach(b => (groups[b.date] = groups[b.date] || []).push(b));
  document.getElementById('bk-list').innerHTML = head + Object.keys(groups).map(date => `
    <section class="bk-group"><h4 class="${date === todayStr() ? 'is-today' : ''}">${esc(dayLabel(date))}</h4>${groups[date].map(rowHtml).join('')}</section>`).join('');
};

const renderCalendar = () => {
  if (!S.calMonth) { const n = new Date(); S.calMonth = new Date(n.getFullYear(), n.getMonth(), 1); }
  const y = S.calMonth.getFullYear(), m = S.calMonth.getMonth();
  const first = new Date(y, m, 1);
  const offset = (first.getDay() + 6) % 7; // semana desde el lunes
  const days = new Date(y, m + 1, 0).getDate();
  const scope = S.blocks.filter(b => S.profFilter === 'all' || b.professional === S.profFilter || b.professional === 'Todos');
  const byDate = {}; scope.forEach(b => (byDate[b.date] = byDate[b.date] || []).push(b));
  const today = todayStr();
  let cells = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<div class="bk-cal-h">${d}</div>`).join('');
  for (let i = 0; i < offset; i++) cells += '<div class="bk-cal-c empty"></div>';
  for (let d = 1; d <= days; d++) {
    const date = `${y}-${pad(m + 1)}-${pad(d)}`;
    const bl = byDate[date] || [];
    const fullAll = bl.some(b => b.professional === 'Todos' && b.isFullDay);
    const dots = [...new Set(bl.map(b => colorOf(b.professional)))].slice(0, 4).map(c => `<i style="background:${c}"></i>`).join('');
    cells += `<button type="button" class="bk-cal-c ${bl.length ? 'has' : ''} ${fullAll ? 'full' : ''} ${date === today ? 'today' : ''} ${S.dayFilter === date ? 'sel' : ''}" onclick="window.blkPickDay('${date}')" aria-label="${esc(fmtLong(date))}${bl.length ? ', ' + bl.length + ' bloqueos' : ''}">
      <span>${d}</span><div class="bk-dots">${dots}</div></button>`;
  }
  document.getElementById('bk-cal').innerHTML = `
    <div class="bk-calnav"><button type="button" class="bk-icon" aria-label="Mes anterior" onclick="window.blkCalNav(-1)"><i class="material-icons">chevron_left</i></button>
      <b>${esc(cap(S.calMonth.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })))}</b>
      <button type="button" class="bk-icon" aria-label="Mes siguiente" onclick="window.blkCalNav(1)"><i class="material-icons">chevron_right</i></button></div>
    <div class="bk-calgrid">${cells}</div>
    <div class="bk-legend">${S.profFilter === 'all' ? getProfs().map(p => `<span class="bk-chip" style="--c:${colorOf(p.name)}"><i></i>${esc(p.name)}</span>`).join('') : ''}<span class="bk-chip" style="--c:${ALL_COLOR}"><i></i>Todo el equipo</span></div>`;
};

const render = () => {
  if (!document.getElementById('bk-list')) return;
  renderStats(); renderFilters();
  document.getElementById('bk-cal').style.display = S.view === 'cal' ? 'block' : 'none';
  document.querySelectorAll('.bk-seg button').forEach(b => b.classList.toggle('active', b.dataset.v === S.view));
  if (S.view === 'cal') renderCalendar();
  renderList();
};

// ---------------------------------------------------------------- acciones (main)
const showScreen = (name) => {
  document.getElementById('bk-main').style.display = name === 'main' ? 'block' : 'none';
  document.getElementById('bk-form-view').style.display = name === 'form' ? 'block' : 'none';
  const box = document.getElementById('blkModal').firstElementChild; if (box) box.scrollTop = 0;
};

const attach = () => {
  if (S.unsub) S.unsub();
  S.unsub = onValue(ref(db, 'blocked_schedules'), (snap) => {
    const data = snap.val() || {};
    S.blocks = Object.entries(data).map(([id, b]) => normalize(id, b)).filter(b => b.date);
    render();
  });
};

const initWindow = () => {
  window.openBlockedAgenda = () => {
    S.profFilter = 'all'; S.tab = 'upcoming'; S.view = 'list'; S.dayFilter = null;
    document.getElementById('blkModal').style.display = 'flex';
    showScreen('main'); render(); attach();
  };
  window.closeBlockedAgenda = () => {
    document.getElementById('blkModal').style.display = 'none';
    if (S.unsub) { S.unsub(); S.unsub = null; }
  };
  window.blkSetProfFilter = (p) => { S.profFilter = p; render(); };
  window.blkSetTab = (t) => { S.tab = t; render(); };
  window.blkSetView = (v) => { S.view = v; S.dayFilter = null; render(); };
  window.blkCalNav = (delta) => { S.calMonth = new Date(S.calMonth.getFullYear(), S.calMonth.getMonth() + delta, 1); render(); };
  window.blkPickDay = (d) => { S.dayFilter = (d && S.dayFilter === d) ? null : d; render(); };
  window.blkDelete = (id) => {
    const b = S.blocks.find(x => x.id === id);
    const who = b ? (b.professional === 'Todos' ? 'todo el equipo' : b.professional) : '';
    window.showPremiumConfirm('Eliminar bloqueo', b ? `¿Liberar ${esc(fmtShort(b.date))} (${b.isFullDay ? 'todo el día' : esc(b.startTime) + ' a ' + esc(b.endTime)}) de ${esc(who)}? Esa agenda volverá a estar disponible para reservar.` : '¿Eliminar este bloqueo?', 'Eliminar', async () => {
      try { await remove(ref(db, `blocked_schedules/${id}`)); }
      catch (e) { window.showPremiumAlert('Error', 'No se pudo eliminar el bloqueo.', 'error'); }
    });
  };
};

// ---------------------------------------------------------------- formulario
const val = (id) => document.getElementById(id).value;

const computeDates = () => {
  const from = val('blk-from'); if (!from) return [];
  const repeat = document.getElementById('blk-repeat').checked;
  const dates = [];
  if (repeat) {
    const until = val('blk-until') || from;
    for (let d = from; d <= until && dates.length < 120; d = addDays(d, 7)) dates.push(d);
  } else {
    const to = val('blk-to') || from;
    for (let d = from; d <= to && dates.length < 120; d = addDays(d, 1)) dates.push(d);
  }
  return dates;
};

const apptDur = (a) => {
  if (Number(a.durationMinutes) > 0) return Number(a.durationMinutes);
  if (Number(a.duration) > 0) return Number(a.duration);
  const s = String(a.duration || '').toLowerCase();
  if (s.includes('h')) { const [h, m] = s.split('h'); return (parseFloat(h) || 0) * 60 + (parseFloat(m) || 0) || 60; }
  return parseInt(s) > 0 ? parseInt(s) : 60;
};

const findConflicts = (dates) => {
  if (!S.appts) return [];
  const prof = val('blk-prof'), cat = val('blk-cat');
  const full = document.querySelector('input[name="blk-type"]:checked').value === 'full';
  const s = toMin(val('blk-start')), e = toMin(val('blk-end'));
  const set = new Set(dates);
  return S.appts.filter(a => set.has(a.date) && a.time && a.status !== 'cancelado' && a.professional !== 'Gift Card'
    && (prof === 'Todos' || a.professional === prof)
    && (cat === 'Todas' || a.category === cat)
    && (full || (toMin(a.time) < e && s < toMin(a.time) + apptDur(a))))
    .sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
};

window.blkRefresh = () => {
  const dates = computeDates();
  const prof = val('blk-prof');
  const full = document.querySelector('input[name="blk-type"]:checked').value === 'full';
  document.getElementById('blk-range-row').style.display = document.getElementById('blk-repeat').checked ? 'none' : 'grid';
  document.getElementById('blk-until-row').style.display = document.getElementById('blk-repeat').checked ? 'block' : 'none';
  document.getElementById('blk-times').style.display = full ? 'none' : 'grid';
  const box = document.getElementById('blk-summary');
  if (!dates.length) { box.innerHTML = '<div class="bk-sum muted">Elegí la fecha para ver el resumen.</div>'; return; }
  const who = prof === 'Todos' ? 'todo el equipo' : prof;
  const when = full ? 'todo el día' : `de ${val('blk-start')} a ${val('blk-end')}`;
  const conflicts = findConflicts(dates);
  box.innerHTML = `<div class="bk-sum"><i class="material-icons">info</i><span>Se crearán <b>${dates.length} bloqueo${dates.length > 1 ? 's' : ''}</b> para <b>${esc(who)}</b>, ${when}${dates.length === 1 ? ` el <b>${esc(fmtShort(dates[0]))}</b>` : `, del <b>${esc(fmtShort(dates[0]))}</b> al <b>${esc(fmtShort(dates[dates.length - 1]))}</b>`}.</span></div>
    ${conflicts.length ? `<div class="bk-sum warn"><i class="material-icons">warning</i><div><b>Ojo: ya hay ${conflicts.length} turno${conflicts.length > 1 ? 's' : ''} en ese horario.</b> El bloqueo no los cancela; hay que moverlos o avisarles.
      <ul>${conflicts.slice(0, 5).map(a => `<li>${esc(fmtShort(a.date))} ${esc(a.time)} · ${esc(a.service)} (${esc(a.professional)})</li>`).join('')}${conflicts.length > 5 ? `<li>…y ${conflicts.length - 5} más</li>` : ''}</ul></div></div>` : ''}`;
};

window.blkOnProfChange = () => {
  const prof = val('blk-prof');
  const sel = document.getElementById('blk-cat');
  if (prof === 'Todos') {
    sel.innerHTML = '<option value="Todas">Todas las categorías</option>'; sel.disabled = true;
  } else {
    const p = getProfs().find(x => x.name === prof);
    const cats = (p && p.categoriesAssigned) || [];
    sel.innerHTML = `<option value="Todas">Todas las categorías de ${esc(prof)}</option>` + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    sel.disabled = false;
  }
  window.blkRefresh();
};

window.blkQuickReason = (t) => { document.getElementById('blk-reason').value = t; };

window.blkOpenForm = async (prefillDate) => {
  const profSel = document.getElementById('blk-prof');
  profSel.innerHTML = '<option value="Todos">Todo el equipo (salón cerrado / feriado)</option>' + getProfs().map(p => `<option value="${esc(p.name)}">${esc(p.name)}</option>`).join('');
  profSel.value = (S.profFilter !== 'all') ? S.profFilter : 'Todos';
  document.getElementById('blk-form').reset();
  profSel.value = (S.profFilter !== 'all') ? S.profFilter : 'Todos';
  document.getElementById('blk-from').value = prefillDate || todayStr();
  document.getElementById('blk-from').min = todayStr();
  window.blkOnProfChange();
  showScreen('form');
  S.appts = null;
  try { S.appts = await getAllAppointments(); } catch (e) { S.appts = []; }
  window.blkRefresh();
};

window.blkBack = () => showScreen('main');

window.blkSave = async () => {
  const dates = computeDates();
  const prof = val('blk-prof'), cat = val('blk-cat');
  const full = document.querySelector('input[name="blk-type"]:checked').value === 'full';
  const startTime = val('blk-start'), endTime = val('blk-end');
  if (!val('blk-from')) return window.showPremiumAlert('Falta la fecha', 'Elegí desde qué día se bloquea.', 'warning');
  if (document.getElementById('blk-repeat').checked && val('blk-until') && val('blk-until') < val('blk-from')) return window.showPremiumAlert('Fechas inválidas', 'La fecha final de la repetición no puede ser anterior al inicio.', 'warning');
  if (!document.getElementById('blk-repeat').checked && val('blk-to') && val('blk-to') < val('blk-from')) return window.showPremiumAlert('Fechas inválidas', 'La fecha "hasta" no puede ser anterior a "desde".', 'warning');
  if (!full && (!startTime || !endTime || toMin(endTime) <= toMin(startTime))) return window.showPremiumAlert('Horario inválido', 'La hora de fin tiene que ser posterior a la de inicio.', 'warning');
  if (!dates.length) return window.showPremiumAlert('Sin fechas', 'No hay fechas para bloquear.', 'warning');

  const reason = val('blk-reason').trim() || 'Bloqueo administrativo';
  const run = async () => {
    const btn = document.getElementById('blk-save-btn'); btn.disabled = true;
    try {
      const me = auth.currentUser; let myName = (me && me.displayName) || 'Administración';
      try { const prof = me ? await getUserProfile(me.uid) : null; if (prof && prof.name) myName = `${prof.name} ${prof.lastName || ''}`.trim(); } catch (e) { /* queda el nombre por defecto */ }
      const updates = {};
      dates.forEach(date => {
        updates[push(ref(db, 'blocked_schedules')).key] = {
          date, professional: prof, category: cat, reason, isFullDay: full,
          startTime: full ? null : startTime, endTime: full ? null : endTime,
          createdAt: new Date().toISOString(), createdBy: 'admin',
          createdByUid: me ? me.uid : null, createdByName: myName, createdByRole: 'admin'
        };
      });
      await update(ref(db, 'blocked_schedules'), updates);
      showScreen('main');
      window.showPremiumAlert('Agenda bloqueada', `Se ${dates.length > 1 ? 'crearon ' + dates.length + ' bloqueos' : 'creó el bloqueo'}. Ya no se pueden reservar esos horarios.`, 'success');
    } catch (e) {
      window.showPremiumAlert('Error', 'No se pudo guardar el bloqueo. Probá de nuevo.', 'error');
    }
    btn.disabled = false;
  };
  const conflicts = findConflicts(dates);
  if (conflicts.length) {
    window.showPremiumConfirm('Hay turnos en ese horario', `Ya hay ${conflicts.length} turno${conflicts.length > 1 ? 's' : ''} cargado${conflicts.length > 1 ? 's' : ''}. El bloqueo no los cancela. ¿Bloquear igual?`, 'Bloquear igual', run);
  } else run();
};

// ---------------------------------------------------------------- estilos y marcado
export const blockedAgendaStyles = `
  .btn-blocked { background: #fff; color: #b91c1c; padding: 12px 22px; border-radius: 20px; border: 1.5px solid #fecaca; font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 8px; font-family: inherit; transition: .2s; }
  .btn-blocked:hover { background: #fef2f2; transform: translateY(-1px); }
  .btn-blocked:focus-visible, .bk-btn:focus-visible, .bk-pill:focus-visible, .bk-cal-c:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 2px; }
  .top-actions { display: flex; gap: 12px; flex-wrap: wrap; }
  .bk-modal { background: #f8fafc; border-radius: 28px; width: 95%; max-width: 880px; max-height: 92vh; overflow-y: auto; box-shadow: 0 30px 70px rgba(0,0,0,.28); animation: modalPop .3s cubic-bezier(.18,.89,.32,1.28); font-family: 'Plus Jakarta Sans', sans-serif; }
  .bk-head { position: sticky; top: 0; z-index: 3; background: #fff; display: flex; align-items: center; gap: 14px; padding: 22px 28px; border-bottom: 1px solid #f1f5f9; border-radius: 28px 28px 0 0; }
  .bk-head-ic { width: 46px; height: 46px; border-radius: 14px; background: linear-gradient(135deg, #fca5a5, #ef4444); display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 16px rgba(239,68,68,.3); flex-shrink: 0; }
  .bk-head-ic i { color: #fff; font-size: 24px; }
  .bk-head h2 { margin: 0; font-size: 1.25rem; font-weight: 900; color: #1e293b; }
  .bk-head p { margin: 2px 0 0; font-size: .8rem; color: #94a3b8; font-weight: 600; }
  .bk-head-actions { margin-left: auto; display: flex; gap: 8px; align-items: center; }
  .bk-btn { border: none; background: #1e293b; color: #fff; padding: 11px 18px; border-radius: 14px; font-weight: 800; font-size: .85rem; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-family: inherit; }
  .bk-btn.ghost { background: #fff; color: #334155; border: 1px solid #e2e8f0; }
  .bk-btn.danger { background: #ef4444; }
  .bk-btn i { font-size: 18px; }
  .bk-icon { border: none; background: #f1f5f9; width: 38px; height: 38px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; color: #475569; }
  .bk-body { padding: 22px 28px 30px; }
  .bk-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 18px; }
  .bk-stat { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; }
  .bk-stat b { font-size: 1.6rem; font-weight: 900; color: #1e293b; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .bk-stat span { font-size: .75rem; font-weight: 700; color: #94a3b8; }
  .bk-stat.is-hot { background: #fef2f2; border-color: #fecaca; } .bk-stat.is-hot b { color: #b91c1c; }
  .bk-toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .bk-filters { display: flex; flex-wrap: wrap; gap: 8px; }
  .bk-pill { border: 1.5px solid #e2e8f0; background: #fff; color: #475569; padding: 7px 14px; border-radius: 999px; font-weight: 800; font-size: .8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; font-family: inherit; transition: .15s; }
  .bk-pill i { width: 9px; height: 9px; border-radius: 50%; background: var(--c); }
  .bk-pill.active { background: var(--c); border-color: var(--c); color: #fff; } .bk-pill.active i { background: #fff; }
  .bk-seg { display: inline-flex; background: #e2e8f0; border-radius: 12px; padding: 3px; }
  .bk-seg button { border: none; background: transparent; padding: 7px 14px; border-radius: 9px; font-weight: 800; font-size: .8rem; color: #64748b; cursor: pointer; font-family: inherit; display: inline-flex; gap: 5px; align-items: center; }
  .bk-seg button.active { background: #fff; color: #1e293b; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
  .bk-seg i { font-size: 17px; }
  .bk-tabs { display: inline-flex; gap: 6px; margin-bottom: 12px; }
  .bk-tabs button { border: none; background: transparent; font-weight: 800; color: #94a3b8; padding: 6px 12px; border-radius: 10px; cursor: pointer; font-family: inherit; }
  .bk-tabs button.active { background: #e0e7ff; color: #4338ca; }
  .bk-group h4 { margin: 18px 0 8px; font-size: .78rem; text-transform: uppercase; letter-spacing: .6px; color: #64748b; font-weight: 900; }
  .bk-group h4.is-today { color: #b91c1c; }
  .bk-row { background: #fff; border: 1px solid #e2e8f0; border-left: 6px solid var(--c); border-radius: 16px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
  .bk-row-main { flex: 1; min-width: 0; }
  .bk-row-top { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 4px; }
  .bk-chip { display: inline-flex; align-items: center; gap: 6px; font-size: .78rem; font-weight: 800; color: #334155; background: #f8fafc; border: 1px solid #e2e8f0; padding: 3px 10px; border-radius: 999px; }
  .bk-chip i { width: 9px; height: 9px; border-radius: 50%; background: var(--c); }
  .bk-cat { font-size: .72rem; font-weight: 800; color: #6d28d9; background: #f5f3ff; padding: 3px 9px; border-radius: 8px; }
  .bk-when { font-size: .92rem; color: #1e293b; } .bk-when b { font-weight: 900; font-variant-numeric: tabular-nums; }
  .bk-why { color: #64748b; font-weight: 600; margin-left: 6px; overflow-wrap: anywhere; }
  .bk-bar { position: relative; height: 6px; background: #f1f5f9; border-radius: 99px; margin-top: 8px; overflow: hidden; }
  .bk-bar span { position: absolute; top: 0; bottom: 0; border-radius: 99px; opacity: .85; }
  .bk-del { border: 1px solid #fecaca; background: #fff5f5; color: #ef4444; width: 40px; height: 40px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .bk-del:hover { background: #fee2e2; } .bk-del:focus-visible { outline: 3px solid #fecaca; outline-offset: 2px; }
  .bk-empty { text-align: center; padding: 46px 20px; color: #94a3b8; display: flex; flex-direction: column; gap: 4px; align-items: center; }
  .bk-empty i { font-size: 44px; color: #86efac; } .bk-empty b { color: #475569; }
  .bk-dayhead { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 16px; padding: 12px 16px; margin: 4px 0 12px; }
  .bk-dayhead b { display: block; color: #3730a3; } .bk-dayhead span { font-size: .8rem; color: #6366f1; font-weight: 700; }
  .bk-dayhead-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .bk-cal { background: #fff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 16px; margin-bottom: 14px; }
  .bk-calnav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; } .bk-calnav b { font-weight: 900; color: #1e293b; }
  .bk-calgrid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
  .bk-cal-h { text-align: center; font-size: .7rem; font-weight: 900; color: #94a3b8; padding: 4px 0; }
  .bk-cal-c { border: 1px solid #f1f5f9; background: #f8fafc; border-radius: 12px; min-height: 52px; padding: 5px 4px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; font-family: inherit; font-weight: 800; font-size: .85rem; color: #334155; }
  .bk-cal-c.empty { background: transparent; border-color: transparent; cursor: default; }
  .bk-cal-c.has { background: #fff; border-color: #e2e8f0; }
  .bk-cal-c.full { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
  .bk-cal-c.today { box-shadow: inset 0 0 0 2px #4f46e5; }
  .bk-cal-c.sel { background: #e0e7ff; border-color: #6366f1; }
  .bk-dots { display: flex; gap: 3px; flex-wrap: wrap; justify-content: center; } .bk-dots i { width: 8px; height: 8px; border-radius: 50%; }
  .bk-legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
  .bk-form label.bk-lbl { display: block; font-size: .7rem; font-weight: 900; color: #94a3b8; text-transform: uppercase; letter-spacing: .6px; margin: 16px 0 6px; }
  .bk-form select, .bk-form input[type="date"], .bk-form input[type="time"], .bk-form input[type="text"] { width: 100%; box-sizing: border-box; padding: 13px 14px; border-radius: 14px; border: 2px solid #eef1f6; background: #fff; font-weight: 700; font-family: inherit; color: #1e293b; }
  .bk-form select:focus, .bk-form input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 4px rgba(79,70,229,.1); }
  .bk-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .bk-type { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .bk-type label { position: relative; cursor: pointer; }
  .bk-type input { position: absolute; opacity: 0; }
  .bk-type span { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 13px; border-radius: 14px; border: 2px solid #e2e8f0; background: #fff; font-weight: 800; color: #64748b; }
  .bk-type input:checked + span { border-color: #ef4444; background: #fef2f2; color: #b91c1c; }
  .bk-type input:focus-visible + span { outline: 3px solid #c7d2fe; outline-offset: 2px; }
  .bk-check { display: flex; align-items: center; gap: 10px; font-weight: 800; color: #334155; cursor: pointer; margin-top: 16px; }
  .bk-check input { width: 20px; height: 20px; accent-color: #4f46e5; }
  .bk-quick { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .bk-quick button { border: 1px solid #e2e8f0; background: #fff; border-radius: 999px; padding: 5px 12px; font-weight: 700; font-size: .78rem; color: #475569; cursor: pointer; font-family: inherit; }
  .bk-sum { display: flex; gap: 10px; align-items: flex-start; background: #eef2ff; border: 1px solid #c7d2fe; color: #3730a3; border-radius: 14px; padding: 12px 14px; margin-top: 14px; font-size: .88rem; line-height: 1.45; }
  .bk-sum.muted { background: #f1f5f9; border-color: #e2e8f0; color: #94a3b8; }
  .bk-sum.warn { background: #fffbeb; border-color: #fde68a; color: #92400e; }
  .bk-sum ul { margin: 6px 0 0; padding-left: 18px; }
  .bk-actions { display: flex; gap: 12px; margin-top: 24px; }
  .bk-actions .bk-btn { flex: 1; justify-content: center; padding: 15px; } .bk-actions .bk-btn.primary { flex: 2; background: #ef4444; }
  @media (max-width: 640px) {
    .btn-blocked { width: 100%; justify-content: center; }
    .top-actions { width: 100%; }
    .bk-head { padding: 16px; flex-wrap: wrap; } .bk-body { padding: 16px; }
    .bk-stats { gap: 8px; } .bk-stat { padding: 10px; } .bk-stat b { font-size: 1.3rem; }
    .bk-two { grid-template-columns: 1fr; }
    .bk-cal-c { min-height: 46px; }
  }
  @media (prefers-reduced-motion: reduce) { .bk-modal { animation: none; } }
`;

export const blockedAgendaMarkup = `
  <div id="blkModal" class="modal-prof-overlay" onclick="if(event.target == this) window.closeBlockedAgenda()">
    <div class="bk-modal" role="dialog" aria-modal="true" aria-labelledby="bk-title">
      <div id="bk-main">
        <div class="bk-head">
          <div class="bk-head-ic"><i class="material-icons">event_busy</i></div>
          <div><h2 id="bk-title">Agenda bloqueada</h2><p>Días y horarios en los que no se pueden reservar turnos</p></div>
          <div class="bk-head-actions">
            <button type="button" class="bk-btn danger" onclick="window.blkOpenForm()"><i class="material-icons">add</i> Bloquear</button>
            <button type="button" class="bk-icon" aria-label="Cerrar" onclick="window.closeBlockedAgenda()"><i class="material-icons">close</i></button>
          </div>
        </div>
        <div class="bk-body">
          <div id="bk-stats" class="bk-stats"></div>
          <div class="bk-toolbar">
            <div id="bk-filters" class="bk-filters"></div>
            <div class="bk-seg" role="group" aria-label="Vista">
              <button type="button" data-v="list" onclick="window.blkSetView('list')"><i class="material-icons">view_agenda</i> Lista</button>
              <button type="button" data-v="cal" onclick="window.blkSetView('cal')"><i class="material-icons">calendar_month</i> Calendario</button>
            </div>
          </div>
          <div id="bk-cal" style="display:none;"></div>
          <div id="bk-list"></div>
        </div>
      </div>

      <div id="bk-form-view" style="display:none;">
        <div class="bk-head">
          <button type="button" class="bk-icon" aria-label="Volver" onclick="window.blkBack()"><i class="material-icons">arrow_back</i></button>
          <div><h2>Nuevo bloqueo</h2><p>Elegí a quién, cuándo y por qué</p></div>
        </div>
        <form id="blk-form" class="bk-body bk-form" onsubmit="event.preventDefault(); window.blkSave();">
          <label class="bk-lbl" for="blk-prof">¿A quién se bloquea?</label>
          <select id="blk-prof" onchange="window.blkOnProfChange()"></select>
          <label class="bk-lbl" for="blk-cat">Categoría</label>
          <select id="blk-cat" onchange="window.blkRefresh()"></select>

          <label class="bk-lbl">¿Cuánto tiempo?</label>
          <div class="bk-type">
            <label><input type="radio" name="blk-type" value="full" checked onchange="window.blkRefresh()"><span><i class="material-icons">today</i> Todo el día</span></label>
            <label><input type="radio" name="blk-type" value="range" onchange="window.blkRefresh()"><span><i class="material-icons">schedule</i> Franja horaria</span></label>
          </div>
          <div id="blk-times" class="bk-two" style="display:none; margin-top:12px;">
            <div><label class="bk-lbl" for="blk-start" style="margin-top:0">Desde</label><input type="time" id="blk-start" value="13:00" onchange="window.blkRefresh()"></div>
            <div><label class="bk-lbl" for="blk-end" style="margin-top:0">Hasta</label><input type="time" id="blk-end" value="15:00" onchange="window.blkRefresh()"></div>
          </div>

          <label class="bk-lbl" for="blk-from">Fecha</label>
          <div id="blk-range-row" class="bk-two">
            <div><input type="date" id="blk-from" onchange="window.blkRefresh()" aria-label="Desde"></div>
            <div><input type="date" id="blk-to" onchange="window.blkRefresh()" aria-label="Hasta (opcional, para varios días)" title="Hasta (opcional, para varios días)"></div>
          </div>
          <div style="font-size:.74rem; color:#94a3b8; font-weight:600; margin-top:6px;">Para un solo día, dejá "hasta" vacío. Para vacaciones o varios días, elegí el último día.</div>
          <label class="bk-check"><input type="checkbox" id="blk-repeat" onchange="window.blkRefresh()"> Repetir todas las semanas (mismo día)</label>
          <div id="blk-until-row" style="display:none;"><label class="bk-lbl" for="blk-until">Repetir hasta</label><input type="date" id="blk-until" onchange="window.blkRefresh()"></div>

          <label class="bk-lbl" for="blk-reason">Motivo</label>
          <input type="text" id="blk-reason" maxlength="80" placeholder="Ej: Vacaciones, Curso, Feriado">
          <div class="bk-quick">
            ${['Vacaciones', 'Curso', 'Feriado', 'Trámite', 'Enfermedad', 'Reunión'].map(t => `<button type="button" onclick="window.blkQuickReason('${t}')">${t}</button>`).join('')}
          </div>

          <div id="blk-summary"></div>
          <div class="bk-actions">
            <button type="button" class="bk-btn ghost" onclick="window.blkBack()">Cancelar</button>
            <button type="submit" id="blk-save-btn" class="bk-btn primary"><i class="material-icons">block</i> Guardar bloqueo</button>
          </div>
        </form>
      </div>
    </div>
  </div>`;

export function setupBlockedAgenda() { initWindow(); }
