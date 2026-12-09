import { money } from '../../pricing.js';
import { avatarImg, avatarSrc, DEFAULT_AVATAR } from '../../avatar.js';
import { getAllAppointments, getAllUsers, getProfessionals, getCategories, getServices } from '../../firebase.js';
import { ausenciasMarkup, initAusencias } from './AusenciasPanel.js';

export default async function HomeAdmin() {
  const [users, appointments, professionals, categories, services] = await Promise.all([
    getAllUsers(), getAllAppointments(), getProfessionals(), getCategories(), getServices()
  ]);

  // --- LÓGICA DE INICIO: MES PASADO POR DEFECTO ---
  const now = new Date();
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const defaultYear = lastMonthDate.getFullYear();
  const defaultMonth = (lastMonthDate.getMonth() + 1).toString().padStart(2, '0');

  const profOptions = (professionals || []).filter(p => p.name && p.name !== 'Gift Card')
    .map(p => p.name).sort((a, b) => a.localeCompare(b, 'es'))
    .map(n => '<option value="' + n.replace(/"/g, '&quot;') + '">' + n + '</option>').join('');

  // Guardamos datos globales para el filtrado
  window.adminGlobalData = { users, appointments, professionals, categories, services };

  // --- HELPERS ---
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isConfirmed = (a) => a.status === 'confirmado' || a.status === 'confirmed';
  const isCancelled = (a) => (a.status || '').toLowerCase().includes('canc');
  const isRealAppt = (a) => a.date && a.professional !== 'Gift Card';

  // Categoría real de un turno. Los turnos viejos cargados a mano quedaron guardados como "General";
  // acá (solo en pantalla, sin tocar la base) se les asigna la categoría que les corresponde:
  // 1) la del servicio en el catálogo, 2) por nombre del servicio, 3) la de la profesional.
  const normTxt = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const LEGACY_CATS = [[/descontract|relajante|sedativ|masaje/, 'Masajes'], [/access|reiki/, 'Terapias Holisticas'], [/manos y pies|manicur|pedicur/, 'Uñas']];
  const catByTitle = {};
  services.forEach(sv => { if (sv.title && sv.category && sv.category !== 'General') catByTitle[normTxt(sv.title)] = sv.category; });
  const effCategory = (a) => {
    const c = a.category;
    if (c && c !== 'General') return c;
    const t = normTxt(a.service);
    if (catByTitle[t]) return catByTitle[t];
    const legacy = LEGACY_CATS.find(([re]) => re.test(t));
    if (legacy) return legacy[1];
    const prof = professionals.find(p => p.name === a.professional);
    if (prof && (prof.categoriesAssigned || [])[0]) return prof.categoriesAssigned[0];
    return 'Sin categoría';
  };
  const daysBetween = (d1, d2) => Math.round((new Date(d2 + 'T12:00:00') - new Date(d1 + 'T12:00:00')) / 86400000);

  // Teléfono argentino -> formato wa.me (549 + área + número). Si no se puede normalizar, devuelve '' y no se muestra el botón.
  const waNumber = (phone) => {
    let d = String(phone || '').replace(/\D/g, '').replace(/^0+/, '');
    if (!d) return '';
    if (d.startsWith('54')) return d;
    const m = d.match(/^(\d{2,4})15(\d{6,8})$/);
    if (m && (m[1].length + m[2].length) === 10) d = m[1] + m[2];
    return d.length === 10 ? '549' + d : '';
  };
  // OJO: no usar wa.me. Ese enlace reemplaza todos los emojis por "�" al redirigir (se probó con 🎂, ✨ y ♥).
  // api.whatsapp.com/send es la misma pantalla de siempre ("Abrir aplicación" / "Continuar en WhatsApp Web"), sirve en celular y en computadora,
  // y recibe el texto en UTF-8 (encodeURIComponent), con los emojis intactos en los botones que abren el chat.
  const waLink = (phone, text) => {
    const num = waNumber(phone);
    return num ? `https://api.whatsapp.com/send/?phone=${num}&text=${encodeURIComponent(text)}&type=phone_number&app_absent=0` : '';
  };

  // Historial de visitas confirmadas por clienta (todas las profesionales), para nuevas/recurrentes y retorno.
  const visitsByUser = {};
  appointments.filter(a => isConfirmed(a) && a.userId && isRealAppt(a)).forEach(a => {
    (visitsByUser[a.userId] = visitsByUser[a.userId] || []).push(a.date);
  });
  Object.values(visitsByUser).forEach(list => list.sort());
  const firstVisit = (uid) => (visitsByUser[uid] || [])[0];

  // =====================================================================
  // WIDGETS GLOBALES (no dependen del mes seleccionado, se calculan 1 vez)
  // =====================================================================
  window.renderOrphanAlert = () => {
    const box = document.getElementById('orphan-services-alert');
    if (!box) return;
    const catNames = new Set(categories.filter(c => c.name).map(c => c.name));
    const orphans = services.filter(s => !s.category || !catNames.has(s.category) || !s.professionals || s.professionals.length === 0);

    if (orphans.length === 0) { box.style.display = 'none'; return; }
    box.style.display = 'flex';
    box.innerHTML = `
      <i class="material-icons" style="font-size: 26px;">warning</i>
      <div style="flex:1;">
        <b>${orphans.length}</b> servicio${orphans.length > 1 ? 's' : ''} sin categoría válida o sin staff asignado. No se ven en la web.
      </div>
      <a href="#admin/servicios" class="widget-link-btn">Revisar Catálogo <i class="material-icons" style="font-size:16px;">arrow_forward</i></a>
    `;
  };

  window.renderBirthdays = () => {
    const list = document.getElementById('birthdays-list');
    if (!list) return;
    const today = new Date(); today.setHours(0, 0, 0, 0);

    const upcoming = users.filter(u => u.birthdate).map(u => {
      const parts = (u.birthdate || '').split('-').map(Number);
      if (parts.length < 3) return null;
      const [, bm, bd] = parts;
      let next = new Date(today.getFullYear(), bm - 1, bd);
      if (next < today) next = new Date(today.getFullYear() + 1, bm - 1, bd);
      const diffDays = Math.round((next - today) / 86400000);
      return { u, diffDays };
    }).filter(Boolean).sort((a, b) => a.diffDays - b.diffDays).slice(0, 5);

    if (upcoming.length === 0) {
      list.innerHTML = `<div class="widget-empty">Todavía no hay fechas de nacimiento cargadas.</div>`;
      return;
    }

    list.innerHTML = upcoming.map(({ u, diffDays }) => {
      const msg = diffDays === 0
        ? `¡Feliz cumpleaños, ${u.name}! 🎂 Te deseamos un día hermoso de parte de todo el equipo de Studio By Lo 🌸`
        : `¡Hola ${u.name}! Se acerca tu cumpleaños 🎂 Desde Studio By Lo te mandamos un abrazo grande 🌸`;
      const link = waLink(u.phone, msg);
      return `
      <div class="widget-row">
        ${avatarImg(u.photoURL, 'widget-avatar')}
        <div style="flex:1; min-width:0;">
          <div class="widget-row-title">${esc(u.name)} ${esc(u.lastName || '')}</div>
          <div class="widget-row-sub">${esc(u.phone || u.email || '')}</div>
        </div>
        <span class="widget-badge ${diffDays === 0 ? 'badge-gold' : 'badge-soft'}">${diffDays === 0 ? '🎂 Hoy' : `en ${diffDays}d`}</span>
        ${link
          ? `<a href="${link}" target="_blank" rel="noopener" class="wa-btn" title="Saludar por WhatsApp"><i class="material-icons">chat</i> Saludar</a>`
          : `<span class="wa-btn wa-btn-off" title="Sin teléfono válido"><i class="material-icons">chat</i> Saludar</span>`}
      </div>`;
    }).join('');
  };

  window.renderAtRisk = () => {
    const list = document.getElementById('at-risk-list');
    if (!list) return;
    const apptsByUser = {};
    appointments.forEach(a => {
      if (!a.userId) return;
      const s = (a.status || '').toLowerCase();
      if (s.includes('canc') || !a.date) return;
      (apptsByUser[a.userId] = apptsByUser[a.userId] || []).push(a);
    });

    const todayMs = Date.now();
    const atRisk = Object.entries(apptsByUser)
      .filter(([, list]) => list.length >= 2)
      .map(([uid, list]) => {
        const lastDateStr = list.reduce((max, a) => (a.date > max ? a.date : max), '');
        const daysAgo = Math.round((todayMs - new Date(lastDateStr + 'T00:00:00').getTime()) / 86400000);
        return { uid, count: list.length, daysAgo };
      })
      .filter(x => x.daysAgo >= 45)
      .sort((a, b) => b.daysAgo - a.daysAgo)
      .slice(0, 5);

    if (atRisk.length === 0) {
      list.innerHTML = `<div class="widget-empty">Ninguna clienta recurrente está en riesgo. 🎉</div>`;
      return;
    }

    list.innerHTML = atRisk.map(({ uid, count, daysAgo }) => {
      const u = users.find(usr => usr.uid === uid) || { name: 'Clienta', lastName: '' };
      return `
        <div class="widget-row">
          ${avatarImg(u.photoURL, 'widget-avatar')}
          <div style="flex:1; min-width:0;">
            <div class="widget-row-title">${u.name} ${u.lastName || ''}</div>
            <div class="widget-row-sub">${count} visitas históricas</div>
          </div>
          <span class="widget-badge badge-warn">Hace ${daysAgo}d</span>
        </div>
      `;
    }).join('');
  };

  // --- VENTA CRUZADA (global): clientas activas que solo hacen una categoría ---
  window.renderCrossSell = () => {
    const box = document.getElementById('crosssell-list');
    if (!box) return;

    const catsByUser = {}; const lastByUser = {};
    appointments.filter(a => isConfirmed(a) && a.userId && isRealAppt(a) && effCategory(a) !== 'Sin categoría').forEach(a => {
      (catsByUser[a.userId] = catsByUser[a.userId] || new Set()).add(effCategory(a));
      if (!lastByUser[a.userId] || a.date > lastByUser[a.userId]) lastByUser[a.userId] = a.date;
    });

    const cutoffMs = Date.now() - 180 * 86400000;
    const usersByCat = {};
    Object.entries(catsByUser).forEach(([uid, set]) => set.forEach(c => (usersByCat[c] = usersByCat[c] || new Set()).add(uid)));

    const singlesByCat = {};
    Object.entries(catsByUser).forEach(([uid, set]) => {
      if (set.size !== 1) return;
      if (new Date(lastByUser[uid] + 'T12:00:00').getTime() < cutoffMs) return; // solo clientas con visita en los últimos 6 meses
      const c = Array.from(set)[0];
      (singlesByCat[c] = singlesByCat[c] || []).push(uid);
    });

    const topCats = Object.entries(usersByCat).sort((a, b) => b[1].size - a[1].size).map(e => e[0]);

    const rows = Object.entries(singlesByCat).sort((a, b) => b[1].length - a[1].length).slice(0, 6).map(([cat, uids]) => {
      let best = null; let bestN = 0;
      Object.keys(usersByCat).forEach(other => {
        if (other === cat) return;
        let n = 0; usersByCat[cat].forEach(uid => { if (usersByCat[other].has(uid)) n++; });
        if (n > bestN) { bestN = n; best = other; }
      });
      if (!best) best = topCats.find(c => c !== cat) || '';
      const pct = Math.round((bestN / usersByCat[cat].size) * 100);

      const people = uids.slice(0, 40).map(uid => {
        const u = users.find(x => x.uid === uid);
        if (!u) return '';
        const link = best ? waLink(u.phone, `¡Hola ${u.name}! Te escribimos de Studio By Lo 🌸 Vimos que venís por ${cat} y queríamos contarte que también hacemos ${best}. ¿Querés que te reservemos un turno?`) : '';
        return `<div class="widget-row">
          <div style="flex:1; min-width:0;"><div class="widget-row-title">${esc(u.name)} ${esc(u.lastName || '')}</div><div class="widget-row-sub">${esc(u.phone || 'Sin teléfono')}</div></div>
          ${link ? `<a href="${link}" target="_blank" rel="noopener" class="wa-btn"><i class="material-icons">chat</i> Escribir</a>` : ''}
        </div>`;
      }).join('');

      return `<details class="cross-row">
        <summary>
          <div style="flex:1; min-width:0;">
            <div class="widget-row-title">Solo ${esc(cat)} · ${uids.length} clienta${uids.length > 1 ? 's' : ''}</div>
            <div class="widget-row-sub">${best ? `Ofrecerles <b>${esc(best)}</b> — ${pct}% de las clientas de ${esc(cat)} ya la combinan` : 'Sin sugerencia todavía'}</div>
          </div>
          <i class="material-icons cross-chevron">expand_more</i>
        </summary>
        <div class="cross-body">${people}${uids.length > 40 ? `<div class="widget-empty">Mostrando 40 de ${uids.length}.</div>` : ''}</div>
      </details>`;
    }).join('');

    box.innerHTML = rows || `<div class="widget-empty">Todavía no hay clientas activas con una sola categoría.</div>`;
  };

  // --- PESTAÑAS ---
  window.setDashTab = (tab) => {
    document.querySelectorAll('.dash-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.dash-panel').forEach(p => { p.style.display = p.id === `tab-${tab}` ? 'block' : 'none'; });
    // Ausencias tiene sus propios filtros (período y profesional): se bloquean los de arriba para no confundir.
    const off = tab === 'ausencias';
    ['selectMonth', 'selectYear', 'selectProf'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.disabled = off;
      if (off) el.title = 'En Ausencias se usan los filtros de más abajo'; else el.removeAttribute('title');
    });
    const sc = document.getElementById('selectors-container');
    if (sc) sc.classList.toggle('selectors-off', off);
    if (off) initAusencias();
    if (typeof Chart !== 'undefined') {
      document.querySelectorAll(`#tab-${tab} canvas`).forEach(c => { const ch = Chart.getChart(c.id); if (ch) ch.resize(); });
    }
  };

  // Badge de tendencia vs. mes anterior. mode: 'pct' | 'pts' | 'abs'. inverse: true si bajar es bueno (ej. cancelaciones).
  const setTrend = (id, cur, prev, { mode = 'pct', inverse = false } = {}) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!prev && !cur) { el.style.display = 'none'; return; }
    if (!prev && mode === 'pct') {
      el.className = 'trend-badge trend-flat';
      el.innerHTML = `<i class="material-icons" style="font-size:14px;">remove</i> Sin datos del mes anterior`;
      el.style.display = 'inline-flex';
      return;
    }
    const diff = cur - prev;
    const sign = diff > 0 ? '+' : '';
    const label = mode === 'pct' ? `${sign}${Math.round((diff / prev) * 100)}%` : mode === 'pts' ? `${sign}${diff} pts` : `${sign}${diff}`;
    const good = inverse ? diff < 0 : diff > 0;
    const cls = diff === 0 ? 'trend-flat' : (good ? 'trend-up' : 'trend-down');
    const icon = diff === 0 ? 'remove' : (diff > 0 ? 'arrow_upward' : 'arrow_downward');
    el.className = `trend-badge ${cls}`;
    el.innerHTML = `<i class="material-icons" style="font-size:14px;">${icon}</i> ${label} vs. mes anterior`;
    el.style.display = 'inline-flex';
  };

  // --- FUNCIÓN GLOBAL DE ACTUALIZACIÓN (depende del mes y de la profesional seleccionados) ---
  window.updateStudioDashboard = () => {
    const selectedYear = document.getElementById('selectYear').value;
    const selectedMonth = document.getElementById('selectMonth').value;
    const profFilter = document.getElementById('selectProf').value;
    const periodStr = `${selectedYear}-${selectedMonth}`;
    const prevDate = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 2, 1);
    const prevPeriodStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const emptyDiv = document.getElementById('dashboard-empty');
    const monthBlocks = document.querySelectorAll('.month-block');
    const showMonth = (show) => {
      monthBlocks.forEach(b => { b.style.display = show ? '' : 'none'; });
      emptyDiv.style.display = show ? 'none' : 'block';
    };

    const targetDate = new Date(selectedYear, parseInt(selectedMonth) - 1);
    if (targetDate > new Date()) { showMonth(false); return; }

    const matchProf = (a) => profFilter === 'all' || a.professional === profFilter;
    const real = window.adminGlobalData.appointments.filter(a => isRealAppt(a) && matchProf(a));
    const monthAll = real.filter(a => a.date.startsWith(periodStr));
    const prevAll = real.filter(a => a.date.startsWith(prevPeriodStr));
    const monthAppts = monthAll.filter(isConfirmed);
    const prevAppts = prevAll.filter(isConfirmed);

    if (monthAppts.length === 0) { showMonth(false); return; }
    showMonth(true);

    // 1. Turnos confirmados
    document.getElementById('confirmed-count').innerText = monthAppts.length;
    setTrend('confirmed-trend', monthAppts.length, prevAppts.length);

    // 2. Clientas nuevas (su primer turno confirmado histórico cae en el mes)
    const newUidsOf = (appts, period) => new Set(appts.filter(a => a.userId && (firstVisit(a.userId) || '').startsWith(period)).map(a => a.userId));
    const monthUids = new Set(monthAppts.filter(a => a.userId).map(a => a.userId));
    const newUids = newUidsOf(monthAppts, periodStr);
    const prevNewUids = newUidsOf(prevAppts, prevPeriodStr);
    document.getElementById('new-clients').innerText = newUids.size;
    document.getElementById('new-clients-sub').innerText = `de ${monthUids.size} clienta${monthUids.size === 1 ? '' : 's'} atendida${monthUids.size === 1 ? '' : 's'}`;
    setTrend('new-trend', newUids.size, prevNewUids.size);

    // 3. Cancelaciones (sobre confirmados + cancelados del mes)
    const rate = (all) => {
      const canc = all.filter(isCancelled).length; const conf = all.filter(isConfirmed).length;
      return { canc, total: canc + conf, pct: (canc + conf) > 0 ? Math.round((canc / (canc + conf)) * 100) : 0 };
    };
    const cr = rate(monthAll); const prevCr = rate(prevAll);
    document.getElementById('cancel-rate').innerText = `${cr.pct}%`;
    document.getElementById('cancel-sub').innerText = `${cr.canc} de ${cr.total} turnos`;
    setTrend('cancel-trend', cr.pct, prevCr.pct, { mode: 'pts', inverse: true });

    // 4. Servicio estrella
    const srvCounts = {};
    monthAppts.forEach(a => { if (a.service) srvCounts[a.service] = (srvCounts[a.service] || 0) + 1; });
    const prevSrvCounts = {};
    prevAppts.forEach(a => { if (a.service) prevSrvCounts[a.service] = (prevSrvCounts[a.service] || 0) + 1; });
    let topSrv = '-'; let maxSrv = 0;
    for (const [s, c] of Object.entries(srvCounts)) { if (c > maxSrv) { maxSrv = c; topSrv = s; } }
    document.getElementById('star-service').innerText = topSrv;
    document.getElementById('star-count').innerText = `${maxSrv} turnos realizados`;
    setTrend('star-trend', maxSrv, prevSrvCounts[topSrv] || 0, { mode: 'abs' });

    // 5. Clienta VIP
    const clientCounts = {}; const clientServices = {};
    monthAppts.forEach(a => {
      if (a.userId) {
        clientCounts[a.userId] = (clientCounts[a.userId] || 0) + 1;
        if (!clientServices[a.userId]) clientServices[a.userId] = new Set();
        clientServices[a.userId].add(effCategory(a));
      }
    });
    let topUid = null; let maxC = 0;
    for (const [u, c] of Object.entries(clientCounts)) { if (c > maxC) { maxC = c; topUid = u; } }
    const vipUser = topUid ? window.adminGlobalData.users.find(usr => usr.uid === topUid) : null;
    if (vipUser) {
      document.getElementById('vip-name').innerText = `${vipUser.name} ${vipUser.lastName || ''}`;
      document.getElementById('vip-photo').src = avatarSrc(vipUser.photoURL);
      document.getElementById('vip-tags').innerHTML = Array.from(clientServices[topUid]).map(t => `<span class="vip-tag">${esc(t)}</span>`).join('');
      document.getElementById('vip-visits').innerText = `${maxC} visita${maxC === 1 ? '' : 's'} este mes`;
      setTrend('vip-trend', maxC, prevAppts.filter(a => a.userId === topUid).length, { mode: 'abs' });
    } else {
      document.getElementById('vip-name').innerText = 'Sin registros';
      document.getElementById('vip-photo').src = DEFAULT_AVATAR;
      document.getElementById('vip-tags').innerHTML = '';
      document.getElementById('vip-visits').innerText = '';
      document.getElementById('vip-trend').style.display = 'none';
    }

    // 6. Gráficos base
    const catData = {}; const daysData = Array(31).fill(0); const hoursData = {}; const profData = {};
    (window.adminGlobalData.professionals || []).forEach(p => { if (p.name !== 'Gift Card' && (profFilter === 'all' || p.name === profFilter)) profData[p.name] = 0; });

    monthAppts.forEach(a => {
      const ec = effCategory(a);
      catData[ec] = (catData[ec] || 0) + 1;
      const d = parseInt(a.date.split('-')[2]); if (d >= 1 && d <= 31) daysData[d - 1]++;
      if (a.time && a.time.includes(':')) { const h = a.time.split(':')[0]; hoursData[h] = (hoursData[h] || 0) + 1; }
      if (a.professional) profData[a.professional] = (profData[a.professional] || 0) + 1;
    });

    let cNo = 0, cWait = 0;
    monthAll.forEach(a => {
      const s = (a.status || '').toLowerCase();
      if (s.includes('canc')) cNo++;
      else if (!s.includes('conf')) cWait++;
    });

    const hLabels = Object.keys(hoursData).sort((a, b) => a - b);
    const profEntries = Object.entries(profData).sort((a, b) => b[1] - a[1]);

    // 7. Anticipación de reserva (días entre que reservó y el día del turno)
    const leadBuckets = [0, 0, 0, 0, 0]; // mismo día | 1-2 | 3-7 | 8-14 | 15+
    const leads = [];
    monthAppts.forEach(a => {
      if (!a.createdAt) return;
      const c = new Date(a.createdAt);
      if (isNaN(c)) return;
      const [yy, mm, dd] = a.date.split('-').map(Number);
      const lead = Math.max(0, Math.round((Date.UTC(yy, mm - 1, dd) - Date.UTC(c.getFullYear(), c.getMonth(), c.getDate())) / 86400000));
      leads.push(lead);
      leadBuckets[lead === 0 ? 0 : lead <= 2 ? 1 : lead <= 7 ? 2 : lead <= 14 ? 3 : 4]++;
    });
    const leadInfo = document.getElementById('lead-info');
    if (leads.length > 0) {
      const avg = (leads.reduce((s, x) => s + x, 0) / leads.length).toFixed(1).replace('.', ',');
      leadInfo.innerHTML = `Reservan en promedio con <b>${avg} días</b> de anticipación (${leads.length} turnos con dato).`;
    } else {
      leadInfo.innerHTML = 'Estos turnos no tienen fecha de reserva guardada.';
    }

    // 8. Nuevas vs recurrentes + retorno a 60 días
    const recurrentCount = monthUids.size - newUids.size;
    const todayStr = new Date().toISOString().split('T')[0];
    let returned = 0; let windowOpen = false;
    newUids.forEach(uid => {
      const visits = visitsByUser[uid] || [];
      const first = visits[0];
      if (daysBetween(first, todayStr) < 60) windowOpen = true;
      if (visits.some(d => d > first && daysBetween(first, d) <= 60)) returned++;
    });
    const retText = document.getElementById('ret-text');
    if (newUids.size === 0) {
      retText.innerHTML = 'No hubo clientas nuevas este mes.';
    } else {
      const pct = Math.round((returned / newUids.size) * 100);
      retText.innerHTML = `<b>${returned} de ${newUids.size}</b> clientas nuevas ya volvieron dentro de los 60 días (${pct}%).${windowOpen ? ' <span style="color:#94a3b8;">Para algunas todavía no pasaron los 60 días: el número puede subir.</span>' : ''}`;
    }

    // 9. Servicios: más y menos pedidos
    const catalog = (window.adminGlobalData.services || []).filter(s =>
      s.category !== 'Gift Card' && !s.isGiftCard && (profFilter === 'all' || (s.professionals || []).includes(profFilter)));
    const starTitles = new Set((window.adminGlobalData.services || []).filter(s => s.isNew).map(s => s.title));
    const starMark = (t) => starTitles.has(t) ? ' <i class="material-icons" title="Servicio destacado" style="font-size:15px; color:#f59e0b; vertical-align:-3px;">star</i>' : '';

    const topList = Object.entries(srvCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    document.getElementById('top-services').innerHTML = topList.map(([t, c], i) => {
      const delta = c - (prevSrvCounts[t] || 0);
      const dCls = delta > 0 ? 'badge-up' : delta < 0 ? 'badge-warn' : 'badge-soft';
      return `<div class="widget-row"><span class="rank-dot">${i + 1}</span>
        <div style="flex:1; min-width:0;"><div class="widget-row-title">${esc(t)}${starMark(t)}</div></div>
        <span class="widget-badge badge-soft">${c} turno${c === 1 ? '' : 's'}</span>
        <span class="widget-badge ${dCls}">${delta > 0 ? '▲ +' : delta < 0 ? '▼ ' : '= '}${delta}</span></div>`;
    }).join('') || '<div class="widget-empty">Sin datos.</div>';

    const lowList = catalog.map(s => ({ s, c: srvCounts[s.title] || 0 })).sort((a, b) => a.c - b.c || a.s.title.localeCompare(b.s.title)).slice(0, 5);
    document.getElementById('low-services').innerHTML = lowList.map(({ s, c }) => `
      <div class="widget-row">
        <div style="flex:1; min-width:0;"><div class="widget-row-title">${esc(s.title)}${starMark(s.title)}</div><div class="widget-row-sub">${esc(s.category || 'Sin categoría')}</div></div>
        <span class="widget-badge ${c === 0 ? 'badge-warn' : 'badge-soft'}">${c === 0 ? 'Sin turnos' : `${c} turno${c === 1 ? '' : 's'}`}</span>
      </div>`).join('') || '<div class="widget-empty">Sin datos.</div>';

    // Descuentos: solo cuentan los turnos que guardaron el dato (los anteriores a la actualización no lo tienen)
    const trackedAppts = monthAppts.filter(a => typeof a.hasDiscount === 'boolean');
    const discAppts = trackedAppts.filter(a => a.hasDiscount);
    const discPct = trackedAppts.length ? Math.round(discAppts.length * 100 / trackedAppts.length) : 0;
    const discSaved = discAppts.reduce((sum, a) => sum + (Number(a.savedAmount) || 0), 0);
    const discBySrv = {};
    discAppts.forEach(a => { discBySrv[a.service] = (discBySrv[a.service] || 0) + 1; });
    const discTop = Object.entries(discBySrv).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const untracked = monthAppts.length - trackedAppts.length;
    const discBox = document.getElementById('disc-stats');
    if (discBox) {
      discBox.innerHTML = trackedAppts.length === 0
        ? `<div class="widget-empty">Todavía no hay turnos de este mes con el descuento registrado. Se empieza a guardar con las reservas nuevas.</div>`
        : `<div class="disc-big">${discPct}%</div>
           <div class="disc-big-sub">de los turnos pidió un servicio con descuento<br><strong>${discAppts.length}</strong> con descuento · <strong>${trackedAppts.length - discAppts.length}</strong> sin descuento</div>
           <div class="widget-row" style="margin-top:12px;"><span class="widget-badge badge-up">Ahorro entregado</span><div style="flex:1;"></div><strong>${money(discSaved)}</strong></div>
           ${discTop.length ? `<div class="widget-row-sub" style="margin:10px 0 4px;">Servicios más pedidos con descuento</div>` + discTop.map(([t, c]) => `<div class="widget-row"><div style="flex:1; min-width:0;"><div class="widget-row-title">${esc(t)}</div></div><span class="widget-badge badge-soft">${c} turno${c === 1 ? '' : 's'}</span></div>`).join('') : ''}
           ${untracked > 0 ? `<div class="widget-row-sub" style="margin-top:10px;">${untracked} turno${untracked === 1 ? '' : 's'} de este mes son anteriores al registro de descuentos y no se cuentan.</div>` : ''}`;
    }

    if (window.drawStudioCharts) {
      window.drawStudioCharts({
        disc: { values: [discAppts.length, trackedAppts.length - discAppts.length] },
        cats: { labels: Object.keys(catData), values: Object.values(catData) },
        days: { values: daysData },
        hours: { labels: hLabels.map(h => h + ':00'), values: hLabels.map(h => hoursData[h]) },
        health: { values: [monthAppts.length, cNo, cWait] },
        occupancy: { labels: profEntries.map(e => e[0]), values: profEntries.map(e => e[1]) },
        lead: { labels: ['Mismo día', '1-2 días', '3-7 días', '8-14 días', '15+ días'], values: leadBuckets },
        clients: { values: [newUids.size, recurrentCount] }
      });
    }
  };

  // --- FUNCIÓN DE DIBUJO ORIGINAL (INMORTAL) ---
  window.drawStudioCharts = (data) => {
    const render = () => {
      const config = (type, labels, d, colors, isLine = false) => ({
        type,
        data: { labels, datasets: [{ data: d, backgroundColor: colors, borderColor: isLine ? '#ec4899' : 'transparent', fill: isLine, tension: 0.4, borderRadius: 10 }] },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: type !== 'bar' && type !== 'line', position: 'bottom', labels: { color: '#475569', font: { weight: 'bold', size: window.innerWidth < 600 ? 11 : 12 }, boxWidth: window.innerWidth < 600 ? 12 : 40, padding: window.innerWidth < 600 ? 10 : 14 } } },
          scales: isLine || type === 'bar' ? { y: { beginAtZero: true, grid: { display: false } }, x: { grid: { display: false } } } : {}
        }
      });

      if (Chart.getChart('c1')) Chart.getChart('c1').destroy();
      new Chart(document.getElementById('c1'), config('bar', Array.from({length:31},(_,i)=>i+1), data.days.values, '#4f46e5'));

      if (Chart.getChart('c2')) Chart.getChart('c2').destroy();
      new Chart(document.getElementById('c2'), config('line', data.hours.labels, data.hours.values, '#ec489922', true));

      if (Chart.getChart('c3')) Chart.getChart('c3').destroy();
      new Chart(document.getElementById('c3'), config('doughnut', data.cats.labels, data.cats.values, ['#6366f1','#ec4899','#10b981','#f59e0b','#3b82f6']));

      if (Chart.getChart('c4')) Chart.getChart('c4').destroy();
      new Chart(document.getElementById('c4'), config('pie', ['Éxito', 'Cancelados', 'Pendientes'], data.health.values, ['#10b981','#f43f5e','#f59e0b']));

      if (Chart.getChart('c5')) Chart.getChart('c5').destroy();
      const c5 = document.getElementById('c5');
      if (c5) {
        const barConfig = config('bar', data.occupancy.labels, data.occupancy.values, '#8b5cf6');
        barConfig.options.indexAxis = 'y';
        new Chart(c5, barConfig);
      }

      if (Chart.getChart('c6')) Chart.getChart('c6').destroy();
      const c6 = document.getElementById('c6');
      if (c6 && data.lead) new Chart(c6, config('bar', data.lead.labels, data.lead.values, '#0ea5e9'));

      if (Chart.getChart('c8')) Chart.getChart('c8').destroy();
      const c8 = document.getElementById('c8');
      if (c8 && data.disc) new Chart(c8, config('doughnut', ['Con descuento', 'Sin descuento'], data.disc.values, ['#ef4444', '#cbd5e1']));

      if (Chart.getChart('c7')) Chart.getChart('c7').destroy();
      const c7 = document.getElementById('c7');
      if (c7 && data.clients) new Chart(c7, config('doughnut', ['Nuevas', 'Recurrentes'], data.clients.values, ['#ec4899', '#6366f1']));
    };

    if (typeof Chart === 'undefined') {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/chart.js';
      s.onload = render;
      document.head.appendChild(s);
    } else { render(); }
  };

  return `
    <style>
      /* --- MAGIA PARA OCULTAR EL FOOTER SOLO EN EL ADMIN --- */
      header:not(.admin-topbar), footer, .footer, #footer, .site-footer { display: none !important; }

      /* --- ESTILOS GENERALES --- */
      .dash-container { font-family: 'Plus Jakarta Sans', sans-serif; padding-bottom: 60px; animation: fadeInUp 0.5s ease; width: 100%; box-sizing: border-box;}
      .glass-card {
        background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(15px); -webkit-backdrop-filter: blur(15px);
        border: 1px solid rgba(255, 255, 255, 0.4); border-radius: 28px; padding: 25px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.03); transition: all 0.3s ease;
        box-sizing: border-box; width: 100%; position: relative;
      }
      .glass-card:hover { transform: translateY(-5px); background: rgba(255, 255, 255, 0.9); box-shadow: 0 15px 40px rgba(0,0,0,0.06); }
      .metric-label { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #64748b; letter-spacing: 1px; }
      .metric-title { font-size: 1.8rem; font-weight: 900; background: linear-gradient(90deg, #4f46e5, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 5px 0; }
      .vip-tag { background: #eef2ff; color: #4f46e5; padding: 4px 10px; border-radius: 12px; font-size: 0.7rem; font-weight: 800; margin-right: 5px; display: inline-block; margin-bottom: 5px; }

      /* --- Íconos insignia para las tarjetas KPI --- */
      .kpi-icon { width: 46px; height: 46px; border-radius: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-bottom: 14px; }
      .kpi-icon i { font-size: 24px; }
      .kpi-icon.ic-revenue { background: linear-gradient(135deg, #d1fae5, #a7f3d0); color: #059669; }
      .kpi-icon.ic-turnos { background: linear-gradient(135deg, #e0e7ff, #c7d2fe); color: #4f46e5; }
      .kpi-icon.ic-star { background: linear-gradient(135deg, #fce7f3, #fbcfe8); color: #db2777; }
      .kpi-icon.ic-new { background: linear-gradient(135deg, #cffafe, #a5f3fc); color: #0e7490; }
      .kpi-icon.ic-cancel { background: linear-gradient(135deg, #fee2e2, #fecaca); color: #b91c1c; }
      .kpi-icon.ic-vip { background: linear-gradient(135deg, #fef3c7, #fde68a); color: #b45309; }
      .kpi-value { font-size: 1.6rem; font-weight: 900; color: #0f172a; margin: 2px 0; }
      .trend-badge { display: none; align-items: center; gap: 4px; font-size: 0.7rem; font-weight: 800; padding: 4px 10px; border-radius: 10px; margin-top: 6px; }
      .trend-up { background: #dcfce7; color: #15803d; }
      .trend-down { background: #fee2e2; color: #b91c1c; }
      .trend-flat { background: #f1f5f9; color: #64748b; }
      .badge-up { background: #dcfce7; color: #15803d; }

      /* --- Pestañas --- */
      .dash-tabs { display: flex; gap: 8px; margin-bottom: 22px; overflow-x: auto; padding-bottom: 4px; }
      .dash-tab { border: 1px solid #e2e8f0; background: rgba(255,255,255,0.8); color: #64748b; font-family: inherit; font-weight: 800; font-size: 0.9rem; padding: 10px 20px; border-radius: 16px; cursor: pointer; white-space: nowrap; transition: 0.2s; }
      .dash-tab:hover { border-color: #c7d2fe; color: #4f46e5; }
      .dash-tab.active { background: #1e293b; border-color: #1e293b; color: #fff; }
      .dash-tab:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 2px; }
      .dash-panel { display: none; }
      .dash-panel.first { display: block; }

      /* --- Botón WhatsApp y listas --- */
      .wa-btn { display: inline-flex; align-items: center; gap: 4px; background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; font-size: 0.72rem; font-weight: 800; padding: 6px 10px; border-radius: 10px; text-decoration: none; white-space: nowrap; }
      .wa-btn i { font-size: 15px; }
      .wa-btn:hover { background: #bbf7d0; }
      .wa-btn-off { background: #f1f5f9; color: #94a3b8; border-color: #e2e8f0; cursor: not-allowed; }
      .wa-btn-off:hover { background: #f1f5f9; }
      .rank-dot { width: 26px; height: 26px; border-radius: 50%; background: #eef2ff; color: #4f46e5; font-size: 0.75rem; font-weight: 900; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .cross-row { border-bottom: 1px solid #f1f5f9; }
      .cross-row:last-child { border-bottom: none; }
      .cross-row summary { display: flex; align-items: center; gap: 10px; padding: 12px 0; cursor: pointer; list-style: none; }
      .cross-row summary::-webkit-details-marker { display: none; }
      .cross-chevron { color: #94a3b8; transition: transform 0.2s; }
      .cross-row[open] .cross-chevron { transform: rotate(180deg); }
      .cross-body { max-height: 260px; overflow-y: auto; padding: 0 0 8px 8px; }
      .lead-info { color: #64748b; font-size: 0.85rem; font-weight: 600; margin-top: 6px; }

      /* --- Banner de alerta de servicios huérfanos --- */
      .orphan-banner { display: none; align-items: center; gap: 14px; background: linear-gradient(90deg, #fff7ed, #fff1e6); border: 1px solid #fed7aa; color: #9a3412; padding: 16px 20px; border-radius: 20px; margin-bottom: 20px; font-weight: 700; font-size: 0.9rem; box-shadow: 0 4px 15px rgba(194, 65, 12, 0.08); }
      .widget-link-btn { background: #fff; color: #c2410c; border: 1px solid #fed7aa; padding: 8px 14px; border-radius: 12px; font-weight: 800; font-size: 0.8rem; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }

      /* --- Widgets de listas (cumpleaños / clientas en riesgo) --- */
      .widget-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
      .widget-row:last-child { border-bottom: none; }
      .widget-avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.06); flex-shrink: 0; }
      .widget-row-title { font-weight: 800; font-size: 0.88rem; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .widget-row-sub { font-size: 0.72rem; color: #94a3b8; font-weight: 600; }
      .widget-badge { font-size: 0.68rem; font-weight: 900; padding: 5px 10px; border-radius: 10px; white-space: nowrap; }
      .badge-soft { background: #eef2ff; color: #4f46e5; }
      .badge-gold { background: #fef3c7; color: #b45309; }
      .badge-warn { background: #fee2e2; color: #b91c1c; }
      .disc-big { font-size: 3rem; font-weight: 900; color: #ef4444; line-height: 1; margin-top: 6px; }
      .disc-big-sub { color: #64748b; font-weight: 600; font-size: 0.88rem; margin-top: 6px; line-height: 1.5; }
      .widget-empty { color: #94a3b8; font-size: 0.85rem; font-weight: 600; padding: 15px 0; text-align: center; }
      .widget-card-title { display: flex; align-items: center; gap: 8px; font-weight: 900; color: #1e293b; font-size: 1.05rem; margin-bottom: 12px; }

      /* Grillas fluidas */
      .grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 18px; margin-bottom: 25px; }
      .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 20px; margin-bottom: 25px; }
      .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 20px; }
      .grid-4 > *, .grid-3 > *, .grid-2 > * { min-width: 0; }
      .chart-h { height: 250px; position: relative; margin-top: 15px; width: 100%; min-width: 0; overflow: hidden; }
      .chart-h canvas { max-width: 100%; }

      /* Estilos para el selector */
      .selector-mes {
        background: rgba(255,255,255,0.9); border: 1px solid #e2e8f0; border-radius: 18px; padding: 10px 20px;
        font-weight: 800; font-size: 0.9rem; color: #4f46e5; cursor: pointer; outline: none; transition: 0.3s;
      }
      .selector-mes:hover { border-color: #4f46e5; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.1); }
      /* Flecha propia, centrada en vertical: la nativa queda pegada al borde y desalineada */
      .selector-mes {
        -webkit-appearance: none; appearance: none; line-height: 1.2; min-height: 44px; box-sizing: border-box;
        padding: 10px 44px 10px 20px;
        background-color: rgba(255,255,255,0.9);
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%234f46e5' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 18px center; background-size: 14px;
      }
      .selector-mes:focus-visible { border-color: #4f46e5; box-shadow: 0 0 0 3px #c7d2fe; }
      .selector-mes:disabled { opacity: 0.45; cursor: not-allowed; background-color: #f1f5f9; color: #94a3b8; box-shadow: none; border-color: #e2e8f0; }
      .selector-mes:disabled { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); }
      .selectors-note { display: none; font-size: 0.72rem; font-weight: 700; color: #94a3b8; max-width: 190px; line-height: 1.3; }
      .selectors-off .selectors-note { display: block; }

      @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

      /* --- RESPONSIVE MOBILE --- */
      @media (max-width: 768px) {
        .dash-container { padding: 10px; padding-bottom: 80px; }
        .dash-tabs { flex-wrap: wrap; overflow: visible; }
        .dash-tab { flex: 1 1 auto; text-align: center; padding: 10px 14px; font-size: 0.85rem; }
        .grid-4, .grid-3, .grid-2 { grid-template-columns: minmax(0, 1fr); /* 1 sola columna que puede achicarse */ }
        .header-admin { flex-direction: column; align-items: flex-start !important; gap: 15px; }
        .header-admin h1 { font-size: 1.6rem !important; }
        .selectors-container { width: 100%; display: flex; flex-direction: column; background: transparent !important; padding: 0 !important; }
        .selector-mes { width: 100%; padding: 12px 44px 12px 20px; font-size: 1rem; text-align: left; }
        .selectors-note { max-width: none; }
        .chart-h { height: 220px; } /* Ajuste de altura para que entren mejor en pantalla */
        .glass-card { padding: 15px; border-radius: 20px; }
        .avatar-vip-container { flex-direction: column; text-align: center; }
        .orphan-banner { flex-direction: column; align-items: flex-start; }
      }
    </style>

    <div class="dash-container">

      <div class="header-admin" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 15px;">
        <div>
          <h1 style="font-weight: 900; color: #1e293b; margin:0;">Dashboard Estratégico</h1>
          <p style="margin: 4px 0 0 0; color: #94a3b8; font-weight: 600; font-size: 0.9rem;">Resumen de rendimiento, agenda y clientas del estudio</p>
        </div>

        <div class="selectors-container" id="selectors-container" style="display: flex; gap: 10px; align-items: center; background: rgba(255,255,255,0.5); padding: 8px; border-radius: 24px; backdrop-filter: blur(5px);">
          <span class="selectors-note" id="selectors-note">Ausencias usa sus propios filtros, justo debajo.</span>
          <select id="selectMonth" class="selector-mes" onchange="window.updateStudioDashboard()">
            <option value="01">Enero</option><option value="02">Febrero</option><option value="03">Marzo</option>
            <option value="04">Abril</option><option value="05">Mayo</option><option value="06">Junio</option>
            <option value="07">Julio</option><option value="08">Agosto</option><option value="09">Septiembre</option>
            <option value="10">Octubre</option><option value="11">Noviembre</option><option value="12">Diciembre</option>
          </select>
          <select id="selectYear" class="selector-mes" onchange="window.updateStudioDashboard()">
            <option value="2025">2025</option><option value="2026">2026</option>
          </select>
          <select id="selectProf" class="selector-mes" onchange="window.updateStudioDashboard()" aria-label="Filtrar por profesional">
            <option value="all">Todas las profesionales</option>
            ${profOptions}
          </select>
        </div>
      </div>

      <div id="orphan-services-alert" class="orphan-banner"></div>

      <div class="dash-tabs" role="tablist" aria-label="Secciones del dashboard">
        <button type="button" class="dash-tab active" role="tab" data-tab="resumen" onclick="window.setDashTab('resumen')">Resumen</button>
        <button type="button" class="dash-tab" role="tab" data-tab="agenda" onclick="window.setDashTab('agenda')">Agenda</button>
        <button type="button" class="dash-tab" role="tab" data-tab="clientas" onclick="window.setDashTab('clientas')">Clientas</button>
        <button type="button" class="dash-tab" role="tab" data-tab="servicios" onclick="window.setDashTab('servicios')">Servicios</button>
        <button type="button" class="dash-tab" role="tab" data-tab="ausencias" onclick="window.setDashTab('ausencias')">Ausencias</button>
      </div>

      <div id="dashboard-empty" style="display: none; text-align: center; padding: 60px 20px; margin-bottom: 25px;" class="glass-card">
          <i class="material-icons" style="font-size: 60px; color: #94a3b8; margin-bottom: 20px;">history_toggle_off</i>
          <h2 style="color: #64748b; font-weight: 800; font-size: 1.5rem;">Todavía no se cargaron datos para este período</h2>
          <p style="color: #94a3b8;">Intentá seleccionar otro mes o profesional.</p>
      </div>

      <!-- ===== RESUMEN ===== -->
      <div id="tab-resumen" class="dash-panel first">
        <div class="grid-2" style="margin-bottom: 25px;">
          <div class="glass-card">
            <div class="widget-card-title"><i class="material-icons" style="color:#db2777;">cake</i> Cumpleaños Próximos</div>
            <div id="birthdays-list"></div>
          </div>
          <div class="glass-card">
            <div class="widget-card-title"><i class="material-icons" style="color:#b91c1c;">favorite_border</i> Clientas en Riesgo</div>
            <div id="at-risk-list"></div>
          </div>
        </div>

        <div class="month-block">
          <div class="grid-4">
            <div class="glass-card">
              <div class="kpi-icon ic-turnos"><i class="material-icons">event_available</i></div>
              <div class="metric-label">Turnos Confirmados</div>
              <div id="confirmed-count" class="kpi-value">0</div>
              <span id="confirmed-trend" class="trend-badge"></span>
            </div>

            <div class="glass-card">
              <div class="kpi-icon ic-new"><i class="material-icons">person_add</i></div>
              <div class="metric-label">Clientas Nuevas</div>
              <div id="new-clients" class="kpi-value">0</div>
              <div id="new-clients-sub" style="color: #64748b; font-weight: 700; font-size: 0.8rem;"></div>
              <span id="new-trend" class="trend-badge"></span>
            </div>

            <div class="glass-card">
              <div class="kpi-icon ic-cancel"><i class="material-icons">event_busy</i></div>
              <div class="metric-label">Cancelaciones</div>
              <div id="cancel-rate" class="kpi-value">0%</div>
              <div id="cancel-sub" style="color: #64748b; font-weight: 700; font-size: 0.8rem;"></div>
              <span id="cancel-trend" class="trend-badge"></span>
            </div>

            <div class="glass-card">
              <div class="kpi-icon ic-star"><i class="material-icons">star</i></div>
              <div class="metric-label">Servicio Estrella</div>
              <div id="star-service" style="font-size: 1.15rem; font-weight: 900; color: #1e293b; margin: 2px 0;">Cargando...</div>
              <div id="star-count" style="color: #64748b; font-weight: 700; font-size: 0.8rem;">...</div>
              <span id="star-trend" class="trend-badge"></span>
            </div>

            <div class="glass-card avatar-vip-container" style="display: flex; align-items: center; gap: 14px;">
              <img id="vip-photo" src="${DEFAULT_AVATAR}" alt="" referrerpolicy="no-referrer" onerror="window.__avatarFallback(this)" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 3px solid #fff; box-shadow: 0 5px 15px rgba(0,0,0,0.1); flex-shrink:0;">
              <div style="min-width:0;">
                <div class="metric-label">Clienta VIP</div>
                <div id="vip-name" style="font-size: 1.05rem; font-weight: 900; color: #1e293b; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Cargando...</div>
                <div id="vip-visits" style="color: #64748b; font-weight: 700; font-size: 0.8rem;"></div>
                <div id="vip-tags" style="margin-top:5px;"></div>
                <span id="vip-trend" class="trend-badge"></span>
              </div>
            </div>
          </div>

          <div class="grid-2">
            <div class="glass-card">
              <div class="metric-label">Tráfico Diario (1-31)</div>
              <div class="chart-h"><canvas id="c1"></canvas></div>
            </div>
            <div class="glass-card">
              <div class="metric-label">Interés por Categoría</div>
              <div class="chart-h"><canvas id="c3"></canvas></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== AGENDA ===== -->
      <div id="tab-agenda" class="dash-panel">
        <div class="month-block">
          <div class="grid-2">
            <div class="glass-card">
              <div class="metric-label">Demanda Horaria</div>
              <div class="chart-h"><canvas id="c2"></canvas></div>
            </div>
            <div class="glass-card">
              <div class="metric-label">Salud de Agenda</div>
              <div class="chart-h"><canvas id="c4"></canvas></div>
            </div>
            <div class="glass-card">
              <div class="metric-label">Anticipación de Reserva</div>
              <div id="lead-info" class="lead-info"></div>
              <div class="chart-h"><canvas id="c6"></canvas></div>
            </div>
            <div class="glass-card">
              <div class="metric-label">Ocupación por Profesional</div>
              <div class="chart-h"><canvas id="c5"></canvas></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== CLIENTAS ===== -->
      <div id="tab-clientas" class="dash-panel">
        <div class="grid-2">
          <div class="glass-card month-block">
            <div class="metric-label">Nuevas vs. Recurrentes</div>
            <div id="ret-text" class="lead-info"></div>
            <div class="chart-h"><canvas id="c7"></canvas></div>
          </div>
          <div class="glass-card">
            <div class="widget-card-title"><i class="material-icons" style="color:#0ea5e9;">swap_horiz</i> Oportunidades de Venta Cruzada</div>
            <div class="widget-row-sub" style="margin-bottom: 8px;">Clientas con visita en los últimos 6 meses que solo hacen una categoría. No depende del mes ni de la profesional elegidos.</div>
            <div id="crosssell-list"></div>
          </div>
        </div>
      </div>

      <!-- ===== AUSENCIAS (bloqueos de agenda) ===== -->
      <div id="tab-ausencias" class="dash-panel">${ausenciasMarkup()}</div>

      <!-- ===== SERVICIOS ===== -->
      <div id="tab-servicios" class="dash-panel">
        <div class="month-block">
          <div class="grid-2">
            <div class="glass-card">
              <div class="widget-card-title"><i class="material-icons" style="color:#059669;">trending_up</i> Más Pedidos del Mes</div>
              <div id="top-services"></div>
            </div>
            <div class="glass-card">
              <div class="widget-card-title"><i class="material-icons" style="color:#b45309;">trending_down</i> Menos Pedidos del Mes</div>
              <div class="widget-row-sub" style="margin-bottom: 8px;">Buenos candidatos para destacar con la estrellita o armar una promo.</div>
              <div id="low-services"></div>
            </div>
          </div>

          <div class="glass-card" style="margin-top: 20px;">
            <div class="widget-card-title"><i class="material-icons" style="color:#ef4444;">local_offer</i> Turnos con y sin descuento</div>
            <div class="widget-row-sub" style="margin-bottom: 8px;">Cuenta los turnos que guardaron si se reservaron con descuento (desde que se empezó a registrar).</div>
            <div class="grid-2">
              <div class="chart-h"><canvas id="c8"></canvas></div>
              <div id="disc-stats"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
         style="display:none;"
         onload='
           setTimeout(() => {
             document.getElementById("selectMonth").value = "${defaultMonth}";
             document.getElementById("selectYear").value = "${defaultYear}";
             window.updateStudioDashboard();
             window.renderOrphanAlert();
             window.renderBirthdays();
             window.renderAtRisk();
             window.renderCrossSell();
           }, 100);
         '>
  `;
}
