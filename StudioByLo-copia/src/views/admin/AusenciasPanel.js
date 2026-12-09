import { money } from '../../pricing.js';
import { helpBtn, openHelp } from './ausenciasHelp.js';
import { getBlockedSchedules, getAttendanceLog } from '../../firebase.js';
import { openRegistro, voidRegistro } from './ausenciasRegistro.js';
import {
  LOG_TYPE, analyzeBlocks, summarize, patternAlerts, revenueImpact, conflictsUpcoming,
  addDaysStr, dayOf, DAY_NAMES, KIND_LABEL
} from '../../blockStats.js';

// Pestaña "Ausencias" del dashboard (solo admin). Lee los bloqueos de agenda y no escribe nada en la base.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtH = (min) => {
  const m = Math.round(min); const h = Math.floor(m / 60), r = m % 60;
  if (!m) return '0 h';
  return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`;
};
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // lunes a domingo
const fmtDate = (d) => { const [y, m, dd] = d.split('-'); return `${DAY_NAMES[dayOf(d)].slice(0, 3)} ${dd}/${m}`; };

const S = { loaded: false, list: [], voided: [], today: '', period: 'month', prof: 'all', calMonth: '', selDay: '' };

const periodRange = () => {
  const t = S.today, d = new Date(t + 'T12:00:00');
  const first = (y, m) => `${y}-${pad(m + 1)}-01`;
  const lastOf = (y, m) => ymd(new Date(y, m + 1, 0));
  switch (S.period) {
    case 'prev': { const p = new Date(d.getFullYear(), d.getMonth() - 1, 1); return { from: first(p.getFullYear(), p.getMonth()), to: lastOf(p.getFullYear(), p.getMonth()), label: `${MONTHS[p.getMonth()]} ${p.getFullYear()}` }; }
    case '30': return { from: addDaysStr(t, -29), to: t, label: 'últimos 30 días' };
    case '90': return { from: addDaysStr(t, -89), to: t, label: 'últimos 90 días' };
    case 'year': return { from: `${d.getFullYear()}-01-01`, to: t, label: `${d.getFullYear()}` };
    case 'all': { const ds = S.list.filter(b => b.past).map(b => b.date).sort(); return { from: ds[0] || t, to: t, label: 'todo el historial' }; }
    default: return { from: first(d.getFullYear(), d.getMonth()), to: t, label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}` };
  }
};
// Período anterior de la misma duración, para comparar. En "todo el historial" no hay comparación.
const prevRange = (r) => {
  if (S.period === 'all') return null;
  if (S.period === 'prev' || S.period === 'month') {
    const base = new Date(r.from + 'T12:00:00'); const p = new Date(base.getFullYear(), base.getMonth() - 1, 1);
    const full = S.period === 'month' ? Math.round((new Date(r.to + 'T12:00:00') - base) / 86400000) : null;
    const from = ymd(p); const end = ymd(new Date(p.getFullYear(), p.getMonth() + 1, 0));
    return { from, to: full === null ? end : (addDaysStr(from, full) > end ? end : addDaysStr(from, full)) };
  }
  const days = Math.round((new Date(r.to + 'T12:00:00') - new Date(r.from + 'T12:00:00')) / 86400000) + 1;
  return { from: addDaysStr(r.from, -days), to: addDaysStr(r.from, -1) };
};

const trendHtml = (cur, prev, unit) => {
  if (prev === null || prev === undefined) return '';
  const diff = cur - prev;
  if (!diff) return `<span class="aus-trend flat">= igual que antes</span>`;
  const txt = unit === 'h' ? fmtH(Math.abs(diff)) : Math.abs(diff);
  return `<span class="aus-trend ${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲ +' : '▼ −'}${txt} vs. período anterior</span>`;
};

const kpi = (icon, color, label, value, extra = '', help = '') => `
  <div class="glass-card aus-kpi">${help ? helpBtn(help) : ''}
    <div class="kpi-icon" style="background:${color}1f;color:${color};"><i class="material-icons">${icon}</i></div>
    <div class="metric-label">${label}</div>
    <div class="kpi-value">${value}</div>${extra}
  </div>`;

// Escala del eje vertical: "12 h", "6 h", "0" (si no hay datos, solo el cero).
const fmtAxis = (min) => {
  if (!min || min < 6) return '0';
  const h = min / 60;
  return String(h >= 10 ? Math.round(h) : Math.round(h * 10) / 10).replace('.', ',') + ' h';
};
// Cada columna lleva su cartel (data-aus-tip): sale al pasar el mouse, al enfocar con teclado y al tocar con el dedo.
const bars = (rows, maxVal, color, fmt) => rows.map(r => `
  <div class="aus-vbar" tabindex="0" role="img" data-aus-tip="${esc(r.tip || r.label)}" aria-label="${esc(String(r.tip || r.label).replace(/\n/g, ', '))}">
    <div class="aus-vbar-val">${r.value ? esc(fmt(r.value)) : ''}</div>
    <div class="aus-vbar-track"><span style="height:${maxVal ? Math.max(r.value ? 4 : 0, Math.round(r.value / maxVal * 100)) : 0}%;background:${color};"></span></div>
    <div class="aus-vbar-lab">${esc(r.label)}</div>
  </div>`).join('');
const chart = (rows, maxVal, color, fmt, dense = false) => `
  <div class="aus-chart">
    <div class="aus-yl"><span>${fmtAxis(maxVal)}</span><span>${fmtAxis(maxVal / 2)}</span><span>0</span></div>
    <div class="aus-grid"><i></i><i></i><i></i></div>
    <div class="aus-vbars${dense ? ' dense' : ''}">${bars(rows, maxVal, color, fmt)}</div>
  </div>`;

// --- Cartel flotante único (reemplaza al "title" nativo, que no aparece en el teléfono) ---
let tipEl = null, tipFor = null;
const hideTip = () => { if (tipEl) tipEl.style.display = 'none'; tipFor = null; };
const showTip = (el) => {
  const txt = el.getAttribute('data-aus-tip');
  if (!txt) return hideTip();
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.id = 'aus-tip'; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl); }
  tipFor = el;
  const lines = txt.split('\n');
  tipEl.innerHTML = lines.map((l, i) => i === 0 ? `<b>${esc(l)}</b>` : `<span>${esc(l)}</span>`).join('');
  tipEl.style.display = 'block';
  const anchor = el.querySelector('.aus-vbar-track span') || el;
  const r = anchor.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  let left = r.left + r.width / 2 - w / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
  let top = r.top - h - 8;
  if (top < 8) top = Math.min(r.bottom + 8, window.innerHeight - h - 8);
  tipEl.style.left = left + 'px'; tipEl.style.top = top + 'px';
};
const bindTips = () => {
  if (window.__ausTipsBound) return;
  window.__ausTipsBound = true;
  const tipTarget = (e) => (e.target && e.target.closest) ? e.target.closest('[data-aus-tip]') : null;
  document.addEventListener('mouseover', (e) => { const el = tipTarget(e); if (el) showTip(el); else if (tipFor) hideTip(); });
  document.addEventListener('focusin', (e) => { const el = tipTarget(e); if (el) showTip(el); });
  document.addEventListener('focusout', hideTip);
  document.addEventListener('click', (e) => { const el = tipTarget(e); if (el) showTip(el); else hideTip(); }); // en el teléfono: tocar una barra la muestra, tocar afuera la oculta
  document.addEventListener('scroll', hideTip, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });
};

function chips(b) {
  const chip = (cls, text, key) => `<button type="button" class="aus-chip ${cls}" data-help="${key}" onclick="window.ausHelp(this.dataset.help, this)" aria-label="${esc(text)}: ver qué significa">${text}</button>`;
  const out = [chip('k-' + b.kind, esc(KIND_LABEL[b.kind] || b.kind), 'kinds')];
  if (b.source === 'registro') out.unshift(chip('reg', 'Registrado · ' + esc(LOG_TYPE[b.logType] || ''), 'register'));
  if (b.team || b.source === 'registro') return out.join('');
  if (b.lateCandidate) out.push(chip('late', 'Posible llegada tarde', 'late'));
  if (b.leadDays !== null && b.kind !== 'sin-impacto') {
    out.push(b.lastMinute ? chip('last', 'Último momento', 'notice') : chip('plan', `Planificado · ${b.leadDays} días antes`, 'notice'));
  }
  return out.join('');
}
const when = (b) => b.full ? 'Todo el día' : b.startTime ? `${esc(b.startTime)} – ${esc(b.endTime)}` : 'Sin horario';

function blockRow(b, withProf = true) {
  const lost = b.team || b.closure ? '' : `<b>${b.lostMin ? fmtH(b.lostMin) : '—'}</b>`;
  return `
    <div class="aus-row">
      <div class="aus-row-top"><span class="aus-date">${esc(fmtDate(b.date))}</span>${withProf ? `<span class="aus-who">${b.team ? 'Todo el equipo' : esc(b.prof)}</span>` : ''}<span class="aus-when">${when(b)}</span>${lost}</div>
      <div class="aus-row-chips">${chips(b)}</div>
      <div class="aus-row-why">${b.source === 'registro' ? (b.hasReason ? esc(b.reason) + ' · ' : '') + 'Registrado por ' + esc(b.createdByName || 'administración') : (b.hasReason ? esc(b.reason) : '<i>Sin motivo</i>') + (b.createdByRole === 'empleado' ? ' · cargado desde el panel de empleada' : '')}</div>
      ${b.source === 'registro' ? `<button type="button" class="aus-void" data-id="${esc(b.logId)}" onclick="window.ausVoid(this.dataset.id)"><i class="material-icons">block</i> Anular registro</button>` : ''}
    </div>`;
}

function render() {
  const root = document.getElementById('aus-root');
  if (!root) return;
  hideTip();
  bindTips();
  const r = periodRange(), pr = prevRange(r);
  const sm = summarize(S.list, r.from, r.to, S.prof);
  // Solo se compara si el período anterior ya tenía bloqueos cargados; si no, el "aumento" sería engañoso.
  const psm0 = pr ? summarize(S.list, pr.from, pr.to, S.prof) : null;
  const psm = psm0 && S.list.some(b => b.date < r.from) ? psm0 : null;
  const gd = window.adminGlobalData || {};
  const profs = gd.professionals || [], appts = gd.appointments || [];
  const rev = revenueImpact(sm.mine, profs, appts, S.today);
  const conflicts = conflictsUpcoming(S.list, appts, S.today).filter(c => S.prof === 'all' || c.block.team || c.block.prof === S.prof);
  const alerts = patternAlerts(S.list, S.today).filter(a => S.prof === 'all' || a.prof === S.prof);

  const hasAny = S.list.length > 0;
  if (!hasAny) { root.innerHTML = `<div class="glass-card"><div class="widget-empty">Todavía no hay bloqueos de agenda cargados.</div></div>`; return; }

  // --- 1. alertas
  const alertsHtml = alerts.length ? `
    <div class="aus-alerts"><div class="aus-alerts-head"><span>Alertas</span>${helpBtn('alerts')}</div>${alerts.map(a => `<div class="aus-alert ${a.level}"><i class="material-icons">${a.level === 'warn' ? 'notifications_active' : 'insights'}</i><span>${esc(a.text)}</span></div>`).join('')}</div>` : '';

  // --- 2. resumen
  const kpis = `
    <div class="grid-4">
      ${kpi('hourglass_bottom', '#e11d48', 'Tiempo perdido', fmtH(sm.totalMin), trendHtml(sm.totalMin, psm ? psm.totalMin : null, 'h'), 'time')}
      ${kpi('event_busy', '#7c3aed', 'Días completos perdidos', sm.fullDays, trendHtml(sm.fullDays, psm ? psm.fullDays : null, 'n'), 'days')}
      ${kpi('schedule', '#d97706', 'Posibles llegadas tarde', sm.late, trendHtml(sm.late, psm ? psm.late : null, 'n') + '<div class="aus-note">Deducidas de los bloqueos</div>', 'late')}
      ${kpi('alarm', '#ea580c', 'Llegadas tarde registradas', sm.lateConfirmed, trendHtml(sm.lateConfirmed, psm ? psm.lateConfirmed : null, 'n') + '<div class="aus-note">Cargadas por administración</div>', 'register')}
      ${kpi('person_off', '#be123c', 'Faltas registradas', sm.absences, (sm.noNotice ? `<div class="aus-note"><b>${sm.noNotice}</b> sin avisar</div>` : '<div class="aus-note">Cargadas por administración</div>'), 'register')}
      ${kpi('storefront', '#0891b2', 'Cierres del salón', sm.closures, '<div class="aus-note">No cuentan contra nadie</div>', 'closures')}
    </div>`;

  // --- 3. ranking
  const maxRank = Math.max(1, ...sm.ranking.map(x => x.totalMin));
  const rankHtml = sm.ranking.length ? sm.ranking.map((x, i) => `
    <button type="button" class="aus-rank ${S.prof === x.prof ? 'sel' : ''}" onclick="window.ausSetProf(this.dataset.p)" data-p="${esc(x.prof)}" data-aus-tip="${esc(`${x.prof}\nTotal: ${fmtH(x.totalMin)}\nDías completos: ${fmtH(x.dayMin)} (${x.days})\nTramos sueltos: ${fmtH(x.partMin)}`)}" aria-label="Ver el detalle de ${esc(x.prof)}">
      <span class="aus-rank-n">${i + 1}</span>
      <span class="aus-rank-main">
        <span class="aus-rank-name">${esc(x.prof)}<small>${fmtH(x.totalMin)}</small></span>
        <span class="aus-rank-bar"><i class="d" style="width:${x.dayMin / maxRank * 100}%"></i><i class="p" style="width:${x.partMin / maxRank * 100}%"></i></span>
        <span class="aus-rank-sub">${x.days} día${x.days === 1 ? '' : 's'} completo${x.days === 1 ? '' : 's'} · ${x.blocks} bloqueo${x.blocks === 1 ? '' : 's'}${x.lateConf ? ` · ${x.lateConf} tarde registrada${x.lateConf === 1 ? '' : 's'}` : ''}${x.absent ? ` · ${x.absent} falta${x.absent === 1 ? '' : 's'} registrada${x.absent === 1 ? '' : 's'}${x.noNotice ? ` (${x.noNotice} sin avisar)` : ''}` : ''}${x.late ? ` · ${x.late} posible${x.late === 1 ? '' : 's'} tarde` : ''}${x.lastMinute ? ` · ${x.lastMinute} de último momento` : ''}</span>
      </span>
    </button>`).join('') : `<div class="widget-empty">Sin ausencias en este período.</div>`;

  // --- 4. calendario de calor
  // Meses navegables: del primero con bloqueos cargados al último (hoy o el último bloqueo programado).
  const allDates = S.list.map(b => b.date).sort();
  const minMonth = (allDates[0] || S.today).slice(0, 7);
  const maxMonth = [S.today.slice(0, 7), (allDates[allDates.length - 1] || S.today).slice(0, 7)].sort().pop();
  if (S.calMonth < minMonth) S.calMonth = minMonth;
  if (S.calMonth > maxMonth) S.calMonth = maxMonth;
  const [cy, cm] = S.calMonth.split('-').map(Number);
  const mFirst = `${cy}-${pad(cm)}-01`, mLast = ymd(new Date(cy, cm, 0));
  const msm = summarize(S.list, mFirst, mLast, S.prof);
  const maxDay = Math.max(1, ...Object.values(msm.byDate));
  const monthAll = S.list.filter(b => b.date >= mFirst && b.date <= mLast && (S.prof === 'all' || b.prof === S.prof || b.team));
  const closureDates = new Set(monthAll.filter(b => b.closure).map(b => b.date));
  const futureDates = new Set(monthAll.filter(b => !b.past).map(b => b.date));
  const offset = (new Date(cy, cm - 1, 1).getDay() + 6) % 7;
  const tipByDay = {};
  const minByDayProf = {};
  msm.mine.forEach(b => { const k = b.date + '|' + b.prof; minByDayProf[k] = (minByDayProf[k] || 0) + b.lostMin; });
  Object.entries(minByDayProf).forEach(([k, m]) => { const [d, who] = k.split('|'); (tipByDay[d] = tipByDay[d] || []).push(`${who}: ${fmtH(m)}`); });
  monthAll.filter(b => !b.past && !b.team).forEach(b => { (tipByDay[b.date] = tipByDay[b.date] || []).push(`${b.prof}: ${b.full ? 'todo el día' : b.startTime + '–' + b.endTime} (programado)`); });
  let cells = Array(offset).fill('<span class="aus-cell empty"></span>').join('');
  for (let d = 1; d <= new Date(cy, cm, 0).getDate(); d++) {
    const ds = `${cy}-${pad(cm)}-${pad(d)}`, min = msm.byDate[ds] || 0;
    const a = min ? 0.18 + 0.72 * (min / maxDay) : 0;
    const cls = [closureDates.has(ds) ? 'closure' : '', futureDates.has(ds) ? 'future' : '', S.selDay === ds ? 'sel' : '', ds === S.today ? 'today' : ''].join(' ');
    cells += `<button type="button" class="aus-cell ${cls}" data-d="${ds}" onclick="window.ausPickDay(this.dataset.d)" style="${min ? `background:rgba(225,29,72,${a.toFixed(2)});color:${a > 0.55 ? '#fff' : '#881337'};` : ''}" ${(tipByDay[ds] || closureDates.has(ds)) ? `data-aus-tip="${esc([fmtDate(ds) + (min ? ' · ' + fmtH(min) + ' perdidas' : ''), closureDates.has(ds) ? 'Cierre del salón' : '', ...(tipByDay[ds] || [])].filter(Boolean).join('\n'))}"` : ''}><span>${d}</span>${closureDates.has(ds) ? '<em>cierre</em>' : futureDates.has(ds) && !min ? '<em>prog.</em>' : ''}</button>`;
  }
  const dayList = S.selDay ? S.list.filter(b => b.date === S.selDay && (S.prof === 'all' || b.prof === S.prof || b.team)) : [];
  const monthLine = (() => {
    const bits = [];
    if (msm.totalMin) bits.push(`<b>${fmtH(msm.totalMin)}</b> perdidas`);
    if (msm.fullDays) bits.push(`${msm.fullDays} día${msm.fullDays === 1 ? '' : 's'} completo${msm.fullDays === 1 ? '' : 's'}`);
    if (msm.late) bits.push(`${msm.late} posible${msm.late === 1 ? '' : 's'} llegada${msm.late === 1 ? '' : 's'} tarde`);
    if (msm.closures) bits.push(`${msm.closures} cierre${msm.closures === 1 ? '' : 's'} del salón`);
    const upcoming = monthAll.filter(b => !b.past).length;
    if (bits.length) return `<div class="aus-monthline">${MONTHS[cm - 1]}: ${bits.join(' · ')}${upcoming ? ` · ${upcoming} programado${upcoming === 1 ? '' : 's'}` : ''}</div>`;
    if (upcoming) return `<div class="aus-monthline">${MONTHS[cm - 1]}: solo hay bloqueos programados (${upcoming}).</div>`;
    return `<div class="aus-monthline ok">${MONTHS[cm - 1]}: sin bloqueos${S.prof === 'all' ? '' : ' de ' + esc(S.prof)}.</div>`;
  })();
  const firstFmt = allDates[0] ? allDates[0].split('-').reverse().join('/') : '';
  const dayHtml = S.selDay ? `<div class="aus-dayhead">${esc(fmtDate(S.selDay))}${S.selDay > S.today ? ' · programado' : ''}</div>${dayList.length ? dayList.map(b => blockRow(b)).join('') : '<div class="widget-empty">Sin bloqueos ese día.</div>'}` : `<div class="aus-note" style="margin-top:10px;">Tocá un día para ver quién estuvo bloqueada y por qué.</div>`;

  // --- 5 y 6. días de la semana y franjas horarias
  const maxWd = Math.max(1, ...sm.weekday);
  const wdChart = chart(WEEK_ORDER.map(i => ({ label: DAY_NAMES[i].slice(0, 3), value: sm.weekday[i], tip: sm.weekday[i] ? `${DAY_NAMES[i]}\n${fmtH(sm.weekday[i])} perdidas en total\n(suma de todas las profesionales)` : `${DAY_NAMES[i]}\nSin bloqueos` })), maxWd, '#6366f1', fmtH);
  const hours = []; for (let h = 8; h <= 21; h++) hours.push(h);
  const maxHr = Math.max(1, ...hours.map(h => sm.hourly[h] || 0));
  const hrChart = chart(hours.map(h => ({ label: `${h}`, value: sm.hourly[h] || 0, tip: sm.hourly[h] ? `${h}:00 a ${h + 1}:00\n${fmtH(sm.hourly[h])} bloqueadas en total\n(suma de todas las profesionales)` : `${h}:00 a ${h + 1}:00\nSin bloqueos` })), maxHr, '#ec4899', fmtH, true);
  const topHour = hours.reduce((best, h) => (sm.hourly[h] || 0) > (sm.hourly[best] || 0) ? h : best, 8);
  const hrNote = sm.totalMin ? `La franja con más tiempo bloqueado es de ${topHour} a ${topHour + 1} h (acumulado de todas las profesionales).` : 'Sin datos en este período.';

  // --- 7. impacto
  const revRows = Object.entries(rev.byProf).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const confHtml = conflicts.length ? `
    <div class="aus-dayhead" style="margin-top:14px;">Turnos ya reservados dentro de bloqueos próximos (${conflicts.length})</div>
    ${conflicts.slice(0, 8).map(c => `<div class="aus-conf"><b>${esc(fmtDate(c.appt.date))} ${esc(c.appt.time)}</b> · ${esc(c.appt.professional)} · ${esc(c.appt.service || '')}</div>`).join('')}
    ${conflicts.length > 8 ? `<div class="aus-note">…y ${conflicts.length - 8} más</div>` : ''}` : `<div class="aus-note" style="margin-top:14px;">No hay turnos reservados que choquen con bloqueos próximos.</div>`;

  // --- 8. historial
  const voidedInRange = S.voided.filter(l => l.date >= r.from && l.date <= r.to && (S.prof === 'all' || l.prof === S.prof)).sort((a, b) => b.date.localeCompare(a.date));
  const voidedHtml = voidedInRange.length ? `<details class="aus-voided"><summary>Registros anulados (${voidedInRange.length})</summary>${voidedInRange.map(l => `<div class="aus-row aus-row-void"><div class="aus-row-top"><span class="aus-date">${esc(fmtDate(l.date))}</span><span class="aus-who">${esc(l.prof)}</span><span class="aus-when">${esc(LOG_TYPE[l.type] || '')}</span></div><div class="aus-row-why">Anulado por ${esc(l.voidedByName || 'administración')} · no cuenta en ningún número${l.note ? ' · ' + esc(l.note) : ''}</div></div>`).join('')}</details>` : '';
  const hist = sm.range.filter(b => b.kind !== 'solapado').sort((a, b) => b.date.localeCompare(a.date));
  const histHtml = hist.length ? hist.slice(0, 60).map(b => blockRow(b, S.prof === 'all')).join('') + (hist.length > 60 ? `<div class="aus-note">Mostrando los 60 más recientes de ${hist.length}.</div>` : '') : `<div class="widget-empty">Sin bloqueos en este período.</div>`;

  root.innerHTML = `
    ${alertsHtml}
    ${kpis}
    <div class="grid-2">
      <div class="glass-card aus-flat">
        <div class="widget-card-title"><i class="material-icons" style="color:#e11d48;">leaderboard</i> Ranking de tiempo perdido${helpBtn('ranking')}</div>
        <div class="aus-note" style="margin-bottom:8px;"><i class="aus-dot d"></i> días completos <i class="aus-dot p"></i> tramos sueltos · tocá una profesional para filtrar</div>
        ${rankHtml}
      </div>
      <div class="glass-card aus-flat">
        <div class="widget-card-title"><i class="material-icons" style="color:#e11d48;">calendar_month</i> Calendario de calor${helpBtn('calendar')}</div>
        <div class="aus-calnav">
          <button type="button" onclick="window.ausMonth(-1)" aria-label="Mes anterior"${S.calMonth <= minMonth ? ' disabled' : ''}><i class="material-icons">chevron_left</i></button>
          <b>${MONTHS[cm - 1]} ${cy}</b>
          <button type="button" onclick="window.ausMonth(1)" aria-label="Mes siguiente"${S.calMonth >= maxMonth ? ' disabled' : ''}><i class="material-icons">chevron_right</i></button>
        </div>
        ${monthLine}
        <div class="aus-cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span class="aus-wd">${x}</span>`).join('')}${cells}</div>
        <div class="aus-note" style="margin-top:8px;">Más oscuro = más tiempo perdido ese día. “cierre” = salón cerrado, “prog.” = bloqueo programado.${firstFmt ? ` Hay bloqueos cargados desde el ${firstFmt}; antes de esa fecha no hay registros.` : ''}</div>
        ${dayHtml}
      </div>
    </div>
    <div class="grid-2" style="margin-top:20px;">
      <div class="glass-card aus-flat">
        <div class="widget-card-title"><i class="material-icons" style="color:#6366f1;">view_week</i> Días de la semana más afectados${helpBtn('weekday')}</div>
        ${wdChart}
      </div>
      <div class="glass-card aus-flat">
        <div class="widget-card-title"><i class="material-icons" style="color:#ec4899;">schedule</i> Franjas horarias bloqueadas${helpBtn('hours')}</div>
        ${hrChart}
        <div class="aus-note">${esc(hrNote)}</div>
      </div>
    </div>
    <div class="glass-card aus-flat" style="margin-top:20px;">
      <div class="widget-card-title"><i class="material-icons" style="color:#059669;">payments</i> Impacto en turnos e ingresos${helpBtn('impact')}</div>
      <div class="aus-impact">
        <div><div class="metric-label">Ingresos que no se pudieron vender (estimado)</div><div class="kpi-value">${money(rev.total)}</div>
          <div class="aus-note">Tiempo perdido × lo que cada profesional facturó por hora disponible en los 90 días anteriores. Es una estimación, no un dato registrado.</div></div>
        <div>${revRows.length ? revRows.map(([n, v]) => `<div class="widget-row"><div class="widget-row-title" style="flex:1;">${esc(n)}</div><b>${money(Math.round(v))}</b></div>`).join('') : '<div class="widget-empty">Sin datos.</div>'}</div>
      </div>
      ${confHtml}
    </div>
    <div class="glass-card aus-flat" style="margin-top:20px;">
      <div class="widget-card-title"><i class="material-icons" style="color:#4f46e5;">history</i> Detalle ${S.prof === 'all' ? 'de bloqueos' : 'de ' + esc(S.prof)} · ${esc(r.label)}${helpBtn('detail')}</div>
      ${histHtml}
      ${voidedHtml}
    </div>
    <div class="aus-foot">
      <b>Cómo se calcula.</b> El tiempo perdido se mide dentro del horario real de cada profesional ese día (no en 24 h). Un bloqueo en un día que no trabaja, o fuera de su horario, no suma.
      Si bloquea todo el equipo, o todas las que trabajan ese día, se toma como cierre del salón (feriado) y no cuenta contra nadie; si trabaja al menos una, es ausencia de esa persona.
      “Posible llegada tarde” es un bloqueo que arranca con el horario de la profesional y se cargó sobre la hora (o dice “tarde/llega”). “Bloqueo administrativo” se muestra como “Sin motivo”. Solo se cuenta lo que ya pasó.
    </div>`;
}

function controlsHtml(profs) {
  const names = profs.filter(p => p.name && p.name !== 'Gift Card').map(p => p.name).sort((a, b) => a.localeCompare(b, 'es'));
  return `
    <div class="aus-controls">
      <select id="aus-period" class="selector-mes" onchange="window.ausSetPeriod(this.value)" aria-label="Período">
        <option value="month">Este mes</option><option value="prev">Mes anterior</option><option value="30">Últimos 30 días</option>
        <option value="90">Últimos 90 días</option><option value="year">Este año</option><option value="all">Todo el historial</option>
      </select>
      <select id="aus-prof" class="selector-mes" onchange="window.ausSetProf(this.value)" aria-label="Profesional">
        <option value="all">Todas las profesionales</option>${names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}
      </select>
      <button type="button" class="aus-reg-btn" onclick="window.ausReg(this)"><i class="material-icons">edit_calendar</i> Registrar llegada tarde o falta</button>
      <button type="button" class="aus-guide" data-help="general" onclick="window.ausHelp(this.dataset.help, this)"><i class="material-icons">help_outline</i> Cómo leer esta pantalla</button>
    </div>`;
}

export function ausenciasMarkup() {
  S.loaded = false; // el dashboard se vuelve a dibujar: hay que volver a leer y pintar los controles
  return `
    <style>
      .aus-controls { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
      .aus-flat:hover { transform: none; }
      .aus-kpi .kpi-value { font-variant-numeric: tabular-nums; }
      .aus-note { font-size: 0.72rem; color: #94a3b8; font-weight: 600; margin-top: 6px; }
      .aus-trend { display: inline-block; font-size: 0.7rem; font-weight: 800; padding: 3px 9px; border-radius: 10px; margin-top: 4px; }
      .aus-trend.up { background: #fee2e2; color: #b91c1c; } .aus-trend.down { background: #dcfce7; color: #15803d; } .aus-trend.flat { background: #f1f5f9; color: #64748b; }
      .aus-alerts { display: grid; gap: 8px; margin-bottom: 20px; }
      .aus-alert { display: flex; gap: 10px; align-items: center; padding: 12px 16px; border-radius: 16px; font-size: 0.85rem; font-weight: 700; }
      .aus-alert.warn { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; } .aus-alert.info { background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe; }
      .aus-rank { display: flex; gap: 12px; width: 100%; text-align: left; background: none; border: 0; border-bottom: 1px solid #f1f5f9; padding: 10px 6px; cursor: pointer; font-family: inherit; border-radius: 12px; }
      .aus-rank:hover, .aus-rank.sel { background: #fff1f2; }
      .aus-rank:focus-visible, .aus-cell:focus-visible, .aus-calnav button:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 2px; }
      .aus-rank-n { width: 24px; height: 24px; border-radius: 50%; background: #f1f5f9; color: #64748b; font-weight: 900; font-size: 0.75rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; }
      .aus-rank-main { flex: 1; min-width: 0; display: block; }
      .aus-rank-name { display: flex; justify-content: space-between; gap: 8px; font-weight: 800; color: #1e293b; font-size: 0.9rem; }
      .aus-rank-name small { color: #be123c; font-weight: 900; font-size: 0.85rem; }
      .aus-rank-bar { display: flex; height: 10px; background: #f1f5f9; border-radius: 6px; overflow: hidden; margin: 6px 0 4px; }
      .aus-rank-bar i.d, .aus-dot.d { background: #be123c; } .aus-rank-bar i.p, .aus-dot.p { background: #fda4af; }
      .aus-rank-sub { display: block; font-size: 0.72rem; color: #94a3b8; font-weight: 600; }
      .aus-dot { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin: 0 3px 0 8px; }
      .aus-calnav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; color: #1e293b; }
      .aus-monthline { font-size: 0.85rem; font-weight: 700; color: #475569; background: #fff1f2; border-radius: 12px; padding: 8px 12px; margin-bottom: 10px; line-height: 1.4; }
      .aus-monthline b { color: #be123c; font-weight: 900; } .aus-monthline.ok { background: #f0fdf4; color: #166534; }
      .aus-calnav button:disabled { opacity: 0.3; cursor: not-allowed; }
      .aus-calnav button { border: 1px solid #e2e8f0; background: #fff; border-radius: 12px; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #475569; }
      .aus-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
      .aus-wd { text-align: center; font-size: 0.68rem; font-weight: 800; color: #94a3b8; padding-bottom: 2px; }
      .aus-cell { aspect-ratio: 1; min-height: 38px; border: 1px solid #f1f5f9; background: #fff; border-radius: 10px; font-family: inherit; font-weight: 800; font-size: 0.8rem; color: #475569; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0; line-height: 1.1; }
      .aus-cell.empty { border: 0; background: none; cursor: default; }
      .aus-cell em { font-style: normal; font-size: 0.5rem; font-weight: 800; text-transform: uppercase; opacity: 0.8; }
      .aus-cell.closure { background: #e0f2fe; border-color: #7dd3fc; color: #075985; }
      .aus-cell.future { border-style: dashed; border-color: #a5b4fc; }
      .aus-cell.today { box-shadow: inset 0 0 0 2px #4f46e5; }
      .aus-cell.sel { outline: 3px solid #1e293b; outline-offset: 1px; }
      .aus-dayhead { font-weight: 900; color: #1e293b; font-size: 0.9rem; margin: 14px 0 6px; }
      .aus-chart { position: relative; padding-left: 42px; height: 200px; margin-top: 10px; }
      .aus-yl { position: absolute; left: 0; top: 14px; bottom: 22px; width: 36px; display: flex; flex-direction: column; justify-content: space-between; text-align: right; font-size: 0.65rem; font-weight: 800; color: #94a3b8; line-height: 1; }
      .aus-yl span:first-child { transform: translateY(-50%); } .aus-yl span:last-child { transform: translateY(50%); }
      .aus-grid { position: absolute; left: 42px; right: 0; top: 14px; bottom: 22px; display: flex; flex-direction: column; justify-content: space-between; pointer-events: none; }
      .aus-grid i { border-top: 1px dashed #e2e8f0; }
      .aus-vbar:hover .aus-vbar-track span, .aus-vbar:focus-visible .aus-vbar-track span { filter: brightness(0.88); }
      .aus-vbar { cursor: default; border-radius: 8px; outline-offset: 2px; } .aus-vbar:hover { background: rgba(99, 102, 241, 0.06); }
      #aus-tip { display: none; position: fixed; z-index: 10070; max-width: 260px; padding: 9px 12px; border-radius: 12px; background: #1e293b; color: #fff; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.78rem; line-height: 1.4; box-shadow: 0 8px 24px rgba(15,23,42,.3); pointer-events: none; }
      #aus-tip b { display: block; font-weight: 800; margin-bottom: 2px; } #aus-tip span { display: block; color: #cbd5e1; font-weight: 600; }
      .aus-vbars { position: relative; z-index: 1; display: flex; align-items: flex-end; gap: 8px; height: 100%; }
      .aus-vbars.dense { gap: 3px; }
      .aus-vbar { flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; align-items: center; }
      .aus-vbar-val { font-size: 0.6rem; font-weight: 800; color: #64748b; height: 14px; white-space: nowrap; overflow: hidden; }
      .aus-vbars.dense .aus-vbar-val { visibility: hidden; }
      .aus-vbar-track { flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; }
      .aus-vbar-track span { width: 70%; max-width: 38px; border-radius: 8px 8px 0 0; }
      .aus-vbar-lab { font-size: 0.7rem; font-weight: 800; color: #64748b; height: 22px; line-height: 22px; }
      .aus-impact { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 20px; }
      .aus-conf { font-size: 0.8rem; color: #475569; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
      .aus-row { padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
      .aus-row:last-child { border-bottom: 0; }
      .aus-row-top { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; font-size: 0.85rem; color: #1e293b; }
      .aus-date { font-weight: 900; } .aus-who { font-weight: 800; color: #4f46e5; } .aus-when { color: #64748b; font-weight: 700; }
      .aus-row-top b { margin-left: auto; color: #be123c; font-weight: 900; }
      .aus-row-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 2px; }
      .aus-row-why { font-size: 0.78rem; color: #64748b; font-weight: 600; }
      .aus-chip { font-size: 0.66rem; font-weight: 800; padding: 3px 9px; border-radius: 10px; background: #f1f5f9; color: #475569; }
      .aus-chip.k-dia { background: #ffe4e6; color: #9f1239; } .aus-chip.k-inicio { background: #fef3c7; color: #92400e; }
      .aus-chip.k-cierre, .aus-chip.k-cierre-parcial { background: #e0f2fe; color: #075985; }
      .aus-chip.late { background: #ffedd5; color: #9a3412; } .aus-chip.last { background: #fef9c3; color: #854d0e; } .aus-chip.plan { background: #dcfce7; color: #166534; }
      .aus-foot { margin-top: 20px; font-size: 0.75rem; color: #94a3b8; font-weight: 600; line-height: 1.55; padding: 0 6px; }
      .aus-foot b { color: #64748b; }
      .aus-kpi { padding-right: 60px; }
      .aus-info { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; border: 0; background: transparent; color: #6366f1; cursor: pointer; padding: 0; margin: -6px -6px -6px auto; flex-shrink: 0; -webkit-tap-highlight-color: transparent; }
      .aus-info i { font-size: 22px; }
      .aus-info:hover { background: #eef2ff; } .aus-info:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 1px; }
      .aus-kpi .aus-info { position: absolute; top: 14px; right: 14px; margin: 0; }
      .aus-reg-btn { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 20px; border-radius: 18px; border: 0; background: #1e293b; color: #fff; font-family: inherit; font-weight: 800; font-size: 0.9rem; cursor: pointer; box-shadow: 0 6px 16px rgba(30,41,59,.2); }
      .aus-reg-btn i { font-size: 20px; } .aus-reg-btn:hover { background: #0f172a; } .aus-reg-btn:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 2px; }
      .aus-chip.reg { background: #1e293b; color: #fff; }
      .aus-void { margin-top: 8px; display: inline-flex; align-items: center; gap: 4px; min-height: 36px; padding: 0 12px; border-radius: 12px; border: 1px solid #fecdd3; background: #fff1f2; color: #be123c; font-family: inherit; font-weight: 800; font-size: 0.75rem; cursor: pointer; }
      .aus-void i { font-size: 16px; }
      .aus-voided { margin-top: 14px; border-top: 1px dashed #e2e8f0; padding-top: 10px; } .aus-voided summary { cursor: pointer; font-weight: 800; font-size: 0.8rem; color: #64748b; min-height: 36px; display: flex; align-items: center; }
      .aus-row-void { opacity: 0.6; }
      .aus-form { display: grid; gap: 4px; padding-top: 6px; }
      .aus-f-lab { font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin: 12px 0 4px; display: block; }
      .aus-f { width: 100%; box-sizing: border-box; min-height: 48px; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; font-family: inherit; font-size: 16px; font-weight: 700; color: #1e293b; }
      .aus-f:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px #c7d2fe; }
      select.aus-f { -webkit-appearance: none; appearance: none; padding-right: 40px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%234f46e5' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 16px center; }
      .aus-seg { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .aus-seg.three { grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); }
      .aus-seg-opt { display: block; cursor: pointer; position: relative; }
      .aus-seg-opt input { position: absolute; opacity: 0; pointer-events: none; }
      .aus-seg-opt span { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; text-align: center; min-height: 56px; padding: 8px 6px; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; font-weight: 800; font-size: 0.8rem; color: #475569; line-height: 1.2; }
      .aus-seg-opt span i { font-size: 20px; color: #94a3b8; }
      .aus-seg-opt input:checked + span { border-color: #1e293b; background: #1e293b; color: #fff; } .aus-seg-opt input:checked + span i { color: #fff; }
      .aus-seg-opt input:focus-visible + span { outline: 3px solid #c7d2fe; outline-offset: 2px; }
      .aus-range { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .aus-hint { margin-top: 12px; } .aus-hint p { margin: 0 0 6px; font-size: 0.85rem; line-height: 1.45; color: #475569; background: #eef2ff; border-radius: 12px; padding: 9px 12px; font-weight: 600; }
      .aus-err { color: #be123c; font-weight: 800; font-size: 0.85rem; min-height: 0; margin-top: 6px; }
      .aus-f-actions { display: grid; grid-template-columns: 1fr 2fr; gap: 10px; }
      .aus-f-cancel { min-height: 48px; border-radius: 16px; border: 1px solid #e2e8f0; background: #fff; color: #475569; font-family: inherit; font-weight: 800; font-size: 1rem; cursor: pointer; }
      .aus-h-ok:disabled { opacity: .6; cursor: wait; }
      @media (max-width: 640px) { .aus-reg-btn { width: 100%; justify-content: center; } .aus-seg:not(.three) { grid-template-columns: 1fr 1fr 1fr; } }
      .aus-guide { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 18px; border-radius: 18px; border: 1px dashed #a5b4fc; background: #eef2ff; color: #4338ca; font-family: inherit; font-weight: 800; font-size: 0.85rem; cursor: pointer; }
      .aus-guide i { font-size: 20px; } .aus-guide:hover { background: #e0e7ff; }
      .aus-alerts-head { display: flex; align-items: center; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; }
      button.aus-chip { border: 0; font-family: inherit; cursor: pointer; min-height: 28px; text-align: left; }
      button.aus-chip::after { content: ' ⓘ'; opacity: 0.55; }
      button.aus-chip:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 1px; }
      .aus-h-ov { position: fixed; inset: 0; z-index: 10050; background: rgba(15, 23, 42, 0.55); display: flex; align-items: center; justify-content: center; padding: 16px; animation: ausFade .18s ease; }
      .aus-h-sheet { background: #fff; width: 100%; max-width: 540px; max-height: 86vh; border-radius: 28px; display: flex; flex-direction: column; box-shadow: 0 25px 60px rgba(0,0,0,.3); animation: ausPop .2s ease; font-family: 'Plus Jakarta Sans', sans-serif; overflow: hidden; }
      body.aus-help-lock #admin-content-area { overflow: hidden !important; }
      .aus-h-ov, .aus-h-body { overscroll-behavior: contain; }
      .aus-h-grab { display: none; width: 44px; height: 5px; border-radius: 3px; background: #cbd5e1; margin: 10px auto 0; }
      .aus-h-head { display: flex; align-items: center; gap: 10px; padding: 20px 20px 12px 24px; border-bottom: 1px solid #f1f5f9; }
      .aus-h-head > i { color: #6366f1; font-size: 26px; }
      .aus-h-head h3 { margin: 0; flex: 1; font-size: 1.15rem; font-weight: 900; color: #1e293b; line-height: 1.25; }
      .aus-h-x { width: 44px; height: 44px; border-radius: 50%; border: 0; background: #f1f5f9; color: #475569; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .aus-h-body { overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 8px 24px 12px; flex: 1; }
      .aus-h-sec { margin: 14px 0 18px; }
      .aus-h-sec h4 { display: flex; align-items: center; gap: 6px; margin: 0 0 6px; font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; color: #64748b; }
      .aus-h-sec h4 i { font-size: 16px; }
      .aus-h-sec p, .aus-h-sec li { font-size: 0.98rem; line-height: 1.6; color: #334155; font-weight: 500; margin: 0; }
      .aus-h-sec ul { margin: 0; padding-left: 20px; display: grid; gap: 6px; }
      .aus-h-sec b { color: #0f172a; font-weight: 800; }
      .aus-h-sec.t-ex { background: #f5f3ff; border-radius: 16px; padding: 12px 14px; } .aus-h-sec.t-ex h4 { color: #6d28d9; }
      .aus-h-sec.t-warn { background: #fffbeb; border-radius: 16px; padding: 12px 14px; } .aus-h-sec.t-warn h4 { color: #b45309; }
      .aus-h-foot { padding: 12px 24px calc(16px + env(safe-area-inset-bottom)); border-top: 1px solid #f1f5f9; }
      .aus-h-ok { width: 100%; min-height: 48px; border: 0; border-radius: 16px; background: #1e293b; color: #fff; font-family: inherit; font-weight: 800; font-size: 1rem; cursor: pointer; }
      @keyframes ausFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes ausPop { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: none; } }
      @keyframes ausUp { from { transform: translateY(100%); } to { transform: none; } }
      @media (max-width: 640px) {
        .aus-h-ov { align-items: flex-end; padding: 0; }
        .aus-h-sheet { max-width: none; max-height: 88vh; border-radius: 28px 28px 0 0; animation: ausUp .25s ease; }
        .aus-h-grab { display: block; }
        .aus-guide { width: 100%; justify-content: center; }
      }
    </style>
    <div id="aus-controls-slot"></div>
    <div id="aus-root"><div class="glass-card"><div class="widget-empty">Cargando bloqueos…</div></div></div>
  `;
}

const bind = () => {
  window.ausHelp = (key, el) => openHelp(key, el);
  window.ausReg = (el) => openRegistro({
    professionals: (window.adminGlobalData || {}).professionals || [], list: S.list, today: S.today,
    preProf: S.prof !== 'all' ? S.prof : '', from: el,
    onSaved: async () => { await loadData(); render(); }
  });
  window.ausVoid = (id) => window.showPremiumConfirm('Anular registro', 'El registro deja de contar en los números, pero queda guardado como anulado. ¿Anularlo?', 'Anular', async () => {
    try { await voidRegistro(id); await loadData(); render(); }
    catch (e) { window.showPremiumAlert('Error', 'No se pudo anular el registro. Probá de nuevo.', 'error'); }
  });
  window.ausSetPeriod = (v) => { S.period = v; S.selDay = ''; syncMonth(); render(); };
  window.ausSetProf = (v) => { S.prof = v; const sel = document.getElementById('aus-prof'); if (sel) sel.value = v; render(); };
  window.ausMonth = (n) => { const [y, m] = S.calMonth.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); S.calMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; S.selDay = ''; render(); }; // render() recorta al primer/último mes con bloqueos
  window.ausPickDay = (d) => { S.selDay = S.selDay === d ? '' : d; render(); };
};
const syncMonth = () => { S.calMonth = periodRange().to.slice(0, 7); };

// Lee bloqueos y registros de asistencia y recalcula todo. Se usa al abrir la pestaña y después de guardar o anular un registro.
async function loadData() {
  const gd = window.adminGlobalData || {};
  const [blocks, logs] = await Promise.all([getBlockedSchedules(), getAttendanceLog()]);
  S.voided = logs.filter(l => l.voided);
  S.list = analyzeBlocks(blocks, gd.professionals || [], S.today, logs);
}

export async function initAusencias() {
  const slot = document.getElementById('aus-controls-slot');
  const gd = window.adminGlobalData || {};
  if (!slot) return;
  // Si ya se cargó, solo se repinta; si no, se leen los bloqueos una vez al abrir la pestaña.
  if (!S.loaded) {
    S.today = ymd(new Date());
    await loadData();
    S.loaded = true;
    slot.innerHTML = controlsHtml(gd.professionals || []);
    bind();
    syncMonth();
  }
  render();
}
