// Cálculo de ausencias a partir de los bloqueos de agenda (blocked_schedules).
// Todo se deduce de lo que ya está cargado: no se escribe nada en la base.
//
// Reglas (acordadas con la dueña):
//  - Si bloquea TODO el equipo (o todas las que trabajan ese día) es un cierre del salón / feriado: no cuenta contra nadie.
//  - Si trabaja al menos una, el bloqueo es de la persona: un día completo es "día perdido" de esa profesional.
//  - El tiempo perdido se mide dentro del horario real de la profesional ese día, no en 24 h.
//  - Un bloqueo en un día que la profesional no trabaja no suma tiempo perdido.
//  - "Bloqueo administrativo" no es un motivo: se muestra como "Sin motivo".

export const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const NO_REASON = /^(bloqueo administrativo)?$/i;
const SHIFT_TOLERANCE = 15; // minutos de margen para considerar que un bloqueo arranca/termina con la jornada

export const toMin = (t) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || '');
  return m ? (+m[1]) * 60 + (+m[2]) : null;
};
export const fmtHM = (min) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, '0')}`;
export const dayOf = (dateStr) => new Date(dateStr + 'T12:00:00').getDay();
export const addDaysStr = (dateStr, n) => {
  const d = new Date(dateStr + 'T12:00:00'); d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);

// Ventana de trabajo de una profesional en una fecha: { s, e } en minutos, o null si ese día no trabaja.
export function workWindow(prof, dateStr) {
  if (!prof) return null;
  const sch = prof.schedule || {};
  const name = DAY_NAMES[dayOf(dateStr)];
  const extra = sch.specialDates;
  if (extra && extra.enabled && extra.mode === 'extra') {
    const list = Array.isArray(extra.dates) ? extra.dates : Object.values(extra.dates || {});
    const hit = list.find(x => x && x.date === dateStr);
    if (hit) return { s: toMin(hit.start || '10:00'), e: toMin(hit.end || '20:00') };
  }
  const days = Array.isArray(sch.days) ? sch.days : Object.values(sch.days || {});
  if (!days.includes(name)) return null;
  if (prof.scheduleType === 'custom') {
    const slots = Object.values(sch.customGroups || {}).flatMap(g => g.slots || []).map(toMin).filter(v => v !== null);
    if (slots.length) return { s: Math.min(...slots), e: Math.max(...slots) + 30 };
    return { s: 600, e: 1200 };
  }
  const excs = Array.isArray(sch.exceptions) ? sch.exceptions : Object.values(sch.exceptions || {});
  const exc = excs.find(x => x && x.day === name);
  return { s: toMin((exc || sch).start || '10:00'), e: toMin((exc || sch).end || '20:00') };
}

// Duración de un turno en minutos ("1h", "1h 30min", "45 min").
export function durationMin(txt) {
  const s = String(txt || '');
  const h = /(\d+)\s*h/i.exec(s), m = /(\d+)\s*m/i.exec(s);
  const v = (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
  return v || 0;
}

const isCancelled = (a) => (a.status || '').toLowerCase().includes('canc');
const isConfirmed = (a) => a.status === 'confirmado' || a.status === 'confirmed';

export const LOG_TYPE = { late: 'Llegó tarde', absent: 'Faltó sin avisar', absent_notice: 'Faltó avisando' };

// Un registro de asistencia (nodo attendance_log, cargado por administración) entra al cálculo como un bloqueo "confirmado".
const logToBlock = (l) => ({
  id: 'log_' + l.id, source: 'registro', logId: l.id, logType: l.type,
  date: l.date, professional: l.prof, isFullDay: !!l.isFullDay, startTime: l.startTime || '', endTime: l.endTime || '',
  reason: l.note || '', createdAt: l.createdAt, createdByName: l.createdByName || '', createdByRole: l.createdByRole || 'admin'
});

// Devuelve cada bloqueo enriquecido con lo que se puede deducir. `today` = 'YYYY-MM-DD' (solo se cuenta lo ya ocurrido).
// `logs` = registros de asistencia (llegadas tarde / faltas) cargados a mano; los anulados no cuentan.
export function analyzeBlocks(blocks, professionals, today, logs = []) {
  const profs = (professionals || []).filter(p => p && p.name && p.name !== 'Gift Card');
  const byName = Object.fromEntries(profs.map(p => [p.name, p]));
  const all = [...(blocks || []), ...(logs || []).filter(l => l && l.date && l.prof && !l.voided).map(logToBlock)];
  const list = all.filter(b => b && b.date).map(b => {
    const reg = b.source === 'registro';
    const team = !b.professional || b.professional === 'Todos' || b.professional === 'Todas';
    const prof = team ? 'Todos' : b.professional;
    // En un registro, "sin horario" (llegó tarde sin anotar el rango) no es un día completo.
    const full = reg ? !!b.isFullDay : (!!b.isFullDay || (!b.startTime && !b.endTime));
    const win = team ? null : workWindow(byName[prof], b.date);
    let s = null, e = null, lostMin = 0;
    if (!team) {
      if (full) { if (win) { s = win.s; e = win.e; lostMin = e - s; } }
      else if (win) {
        s = Math.max(win.s, toMin(b.startTime)); e = Math.min(win.e, toMin(b.endTime));
        lostMin = Math.max(0, e - s); if (lostMin === 0) { s = e = null; }
      }
    }
    const createdDay = (b.createdAt || '').slice(0, 10);
    const leadDays = createdDay && !reg ? daysBetween(createdDay, b.date) : null; // en un registro el aviso no aplica
    const hasReason = !NO_REASON.test((b.reason || '').trim());
    return {
      id: b.id, date: b.date, prof, team, full, win,
      startTime: b.startTime || '', endTime: b.endTime || '',
      s, e, lostMin, worksThatDay: team ? null : !!win,
      leadDays, lastMinute: leadDays !== null && leadDays <= 1,
      reason: hasReason ? b.reason.trim() : '', hasReason,
      category: b.category || 'Todas', createdByRole: b.createdByRole || '',
      source: reg ? 'registro' : 'bloqueo', logId: b.logId || '', logType: b.logType || '', createdByName: b.createdByName || '',
      past: b.date <= today, closure: false, kind: ''
    };
  });

  // Cierre del salón: bloqueo del equipo, o TODAS las que trabajan ese día (mínimo 2) con día completo.
  const dates = [...new Set(list.map(b => b.date))];
  dates.forEach(date => {
    const working = profs.filter(p => workWindow(p, date));
    const day = list.filter(b => b.date === date);
    const teamFull = day.some(b => b.team && b.full);
    const fullNames = new Set(day.filter(b => !b.team && b.full).map(b => b.prof));
    const allOut = working.length >= 2 && working.every(p => fullNames.has(p.name));
    day.forEach(b => {
      if (b.team) b.closure = true;
      else if (teamFull) b.closure = true;
      else if (b.full && allOut) b.closure = true;
    });
  });

  // Segmentos realmente perdidos: si dos bloqueos de la misma persona se pisan, el tiempo se cuenta una sola vez.
  const groups = {};
  list.filter(b => !b.team && !b.closure && b.lostMin > 0).forEach(b => { (groups[b.prof + '|' + b.date] = groups[b.prof + '|' + b.date] || []).push(b); });
  Object.values(groups).forEach(g => {
    const covered = [];
    g.sort((a, b) => ((b.source === 'registro') - (a.source === 'registro')) || (b.lostMin - a.lostMin)).forEach(b => {
      let segs = [[b.s, b.e]];
      covered.forEach(([cs, ce]) => {
        const next = [];
        segs.forEach(([a, z]) => {
          if (ce <= a || cs >= z) { next.push([a, z]); return; }
          if (cs > a) next.push([a, cs]);
          if (ce < z) next.push([ce, z]);
        });
        segs = next;
      });
      b.segments = segs;
      b.overlapped = segs.length === 0;
      b.lostMin = segs.reduce((t2, [a, z]) => t2 + (z - a), 0);
      covered.push([b.s, b.e]);
    });
  });
  list.forEach(b => { if (!b.segments) b.segments = b.s !== null && b.lostMin > 0 ? [[b.s, b.e]] : []; });

  list.forEach(b => {
    if (b.team) b.kind = b.full ? 'cierre' : 'cierre-parcial';
    else if (b.closure) b.kind = 'cierre';
    else if (!b.worksThatDay) b.kind = 'sin-impacto';
    else if (b.overlapped) b.kind = 'solapado';
    else if (b.source === 'registro' && !b.full && !b.startTime) b.kind = 'sin-horario';
    else if (!b.full && b.s === null) b.kind = 'fuera-horario';
    else if (b.full) b.kind = 'dia';
    else if (b.s <= b.win.s + SHIFT_TOLERANCE) b.kind = 'inicio';
    else if (b.e >= b.win.e - SHIFT_TOLERANCE) b.kind = 'fin';
    else b.kind = 'tramo';
    // Posible llegada tarde: bloqueo que arranca con la jornada y se cargó sobre la hora (o el motivo lo dice).
    b.lateCandidate = b.source !== 'registro' && b.kind === 'inicio' && (b.lastMinute || /tard|llega/i.test(b.reason));
    b.lateConfirmed = b.source === 'registro' && b.logType === 'late';
    b.absentRegistered = b.source === 'registro' && b.logType !== 'late';
    b.noNotice = b.source === 'registro' && b.logType === 'absent';
  });
  // Si administración ya registró la llegada tarde de esa persona ese día, la "posible" deja de serlo (pasa a confirmada).
  const lateRegistered = new Set(list.filter(b => b.lateConfirmed).map(b => b.prof + '|' + b.date));
  list.forEach(b => { if (b.lateCandidate && lateRegistered.has(b.prof + '|' + b.date)) b.lateCandidate = false; });
  return list.sort((a, b) => a.date.localeCompare(b.date) || (a.s ?? 0) - (b.s ?? 0));
}

export const KIND_LABEL = {
  dia: 'Día completo', inicio: 'Inicio de jornada', fin: 'Fin de jornada', tramo: 'Tramo del día',
  cierre: 'Cierre del salón', 'cierre-parcial': 'Cierre parcial', 'sin-impacto': 'No trabaja ese día', 'fuera-horario': 'Fuera de su horario', solapado: 'Repetido (ya bloqueado)', 'sin-horario': 'Sin horario anotado'
};

// Filtra por período y profesional. Solo cuenta lo que ya pasó (past) y no los cierres del salón en los rankings.
export function inRange(list, from, to, prof = 'all') {
  return list.filter(b => b.past && b.date >= from && b.date <= to && (prof === 'all' || b.prof === prof || b.team));
}
export const personal = (list) => list.filter(b => !b.closure && !b.team && b.worksThatDay && b.kind !== 'fuera-horario' && b.kind !== 'solapado');

export function summarize(list, from, to, prof = 'all') {
  const range = inRange(list, from, to, prof);
  const mine = personal(range);
  const sum = (arr) => arr.reduce((t, b) => t + b.lostMin, 0);
  const byProf = {};
  mine.forEach(b => {
    const r = byProf[b.prof] = byProf[b.prof] || { prof: b.prof, dayMin: 0, partMin: 0, days: 0, blocks: 0, late: 0, lastMinute: 0, lateConf: 0, absent: 0, noNotice: 0 };
    if (b.full) { r.dayMin += b.lostMin; r.days++; } else r.partMin += b.lostMin;
    r.blocks++; if (b.lateCandidate) r.late++; if (b.lastMinute) r.lastMinute++;
    if (b.lateConfirmed) r.lateConf++; if (b.absentRegistered) r.absent++; if (b.noNotice) r.noNotice++;
  });
  const ranking = Object.values(byProf).map(r => ({ ...r, totalMin: r.dayMin + r.partMin })).sort((a, b) => b.totalMin - a.totalMin);

  const weekday = Array(7).fill(0);
  const hourly = {};
  const byDate = {};
  mine.forEach(b => {
    weekday[dayOf(b.date)] += b.lostMin;
    byDate[b.date] = (byDate[b.date] || 0) + b.lostMin;
    b.segments.forEach(([a, z]) => {
      for (let h = Math.floor(a / 60); h * 60 < z; h++) {
        const ov = Math.min(z, (h + 1) * 60) - Math.max(a, h * 60);
        if (ov > 0) hourly[h] = (hourly[h] || 0) + ov;
      }
    });
  });
  const closures = range.filter(b => b.closure);
  const closureDates = [...new Set(closures.map(b => b.date))];
  return {
    range, mine, ranking, weekday, hourly, byDate,
    totalMin: sum(mine), fullDays: mine.filter(b => b.full).length,
    late: mine.filter(b => b.lateCandidate).length, lastMinute: mine.filter(b => b.lastMinute).length,
    lateConfirmed: mine.filter(b => b.lateConfirmed).length, absences: mine.filter(b => b.absentRegistered).length, noNotice: mine.filter(b => b.noNotice).length,
    closures: closureDates.length, closureBlocks: closures
  };
}

// Alertas de patrón sobre los últimos 30 días (no dependen del filtro de pantalla).
export function patternAlerts(list, today) {
  const from = addDaysStr(today, -29);
  const sm = summarize(list, from, today);
  const out = [];
  sm.ranking.forEach(r => {
    if (r.late + r.lateConf >= 2) {
      const parts = [r.lateConf ? `${r.lateConf} registrada${r.lateConf === 1 ? '' : 's'}` : '', r.late ? `${r.late} posible${r.late === 1 ? '' : 's'}` : ''].filter(Boolean).join(' y ');
      out.push({ prof: r.prof, level: 'warn', text: `${r.prof} tuvo ${r.late + r.lateConf} llegadas tarde en los últimos 30 días (${parts}).` });
    }
    if (r.noNotice >= 1) out.push({ prof: r.prof, level: 'warn', text: `${r.prof} faltó sin avisar ${r.noNotice} ${r.noNotice === 1 ? 'vez' : 'veces'} en los últimos 30 días.` });
    if (r.days >= 2) out.push({ prof: r.prof, level: 'warn', text: `${r.prof} perdió ${r.days} días completos en los últimos 30 días.` });
  });
  const top = sm.ranking[0];
  if (top && sm.ranking.length > 1 && sm.totalMin > 0 && top.blocks >= 3 && top.totalMin / sm.totalMin >= 0.4) {
    out.push({ prof: top.prof, level: 'info', text: `${top.prof} concentra el ${Math.round(top.totalMin / sm.totalMin * 100)}% del tiempo bloqueado del estudio en los últimos 30 días.` });
  }
  return out;
}

// Estimación de ingresos que no se pudieron vender: horas perdidas × ingreso por hora disponible
// de cada profesional en los 90 días anteriores. Es una estimación, no un dato registrado.
export function revenueImpact(mine, professionals, appointments, today) {
  const from = addDaysStr(today, -89);
  const byName = Object.fromEntries((professionals || []).map(p => [p.name, p]));
  const revenue = {};
  (appointments || []).filter(a => isConfirmed(a) && a.date >= from && a.date <= today).forEach(a => {
    revenue[a.professional] = (revenue[a.professional] || 0) + (Number(a.totalPrice) || 0);
  });
  const rate = {};
  Object.keys(byName).forEach(name => {
    let avail = 0;
    for (let d = from; d <= today; d = addDaysStr(d, 1)) { const w = workWindow(byName[name], d); if (w) avail += (w.e - w.s) / 60; }
    rate[name] = avail > 0 ? (revenue[name] || 0) / avail : 0;
  });
  let total = 0; const byProf = {};
  mine.forEach(b => { const v = (b.lostMin / 60) * (rate[b.prof] || 0); total += v; byProf[b.prof] = (byProf[b.prof] || 0) + v; });
  return { total: Math.round(total), byProf, rate };
}

// Turnos ya reservados (no cancelados) que caen dentro de bloqueos futuros: hay que moverlos o avisar.
export function conflictsUpcoming(list, appointments, today) {
  const out = [];
  list.filter(b => b.date >= today && b.source !== 'registro').forEach(b => {
    const s = b.full ? 0 : toMin(b.startTime);
    const e = b.full ? 24 * 60 : toMin(b.endTime);
    (appointments || []).filter(a => a.date === b.date && a.time && !isCancelled(a) && a.professional !== 'Gift Card'
      && (b.team || a.professional === b.prof)).forEach(a => {
      const t = toMin(a.time);
      if (t !== null && t >= s && t < e) out.push({ block: b, appt: a });
    });
  });
  return out;
}
