// Reasignación de turnos entre profesionales: duración por profesional y detección de choques.

export const toMin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };

export const parseDur = (d) => {
  if (!d) return 60;
  if (typeof d === 'number') return d > 0 ? d : 60;
  const c = String(d).toLowerCase();
  if (c.includes('h')) { const p = c.split('h'); return (parseFloat(p[0]) || 0) * 60 + (parseFloat(p[1]) || 0) || 60; }
  const n = parseInt(c, 10);
  return n > 0 ? n : 60;
};

// Duración de un servicio del catálogo para una profesional (excepción por profesional → duración general)
export const durationFor = (srv, prof) => {
  if (!srv) return 60;
  if (/basic semipermanente/i.test(srv.title) && prof === 'Lorena') return 30;
  if (srv.profDurations && srv.profDurations[prof]) return Number(srv.profDurations[prof]);
  return parseDur(srv.duration);
};

// Duración de un turno ya guardado
export const apptDuration = (a, services) => {
  const srv = (services || []).find(x => x.title === a.service);
  return srv ? durationFor(srv, a.professional) : parseDur(a.durationMinutes || a.duration);
};

const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const weekdayName = (dateStr) => {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  return WEEKDAYS[new Date(y, (m || 1) - 1, d || 1).getDay()];
};

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Avisos (no bloquean) de pasar `appt` a la profesional `profObj`.
//  allAppts: todos los turnos; pending: [{ id, date, time, professional, service }] reasignaciones ya elegidas en la pantalla
export function reassignWarnings({ appt, profObj, allAppts, pending, blocks, services }) {
  const warns = [];
  const name = profObj.name;
  const dur = durationFor((services || []).find(s => s.title === appt.service), name);
  const start = toMin(appt.time), end = start + dur;

  // Categoría
  if (appt.category && Array.isArray(profObj.categoriesAssigned) && !profObj.categoriesAssigned.includes(appt.category)) {
    warns.push(`${name} no tiene asignada la categoría ${appt.category}.`);
  }

  // Día y horario de trabajo (solo horarios estándar; los personalizados no se revisan)
  const sch = profObj.schedule || {};
  if (profObj.scheduleType !== 'custom') {
    const extra = sch.specialDates && sch.specialDates.enabled && sch.specialDates.mode === 'extra'
      ? (Array.isArray(sch.specialDates.dates) ? sch.specialDates.dates : Object.values(sch.specialDates.dates || {}))
      : [];
    const extraDates = extra.map(x => (typeof x === 'string' ? x : x && x.date)).filter(Boolean);
    const works = (sch.days || []).some(d => norm(d) === norm(weekdayName(appt.date))) || extraDates.includes(appt.date);
    if (!works) warns.push(`${name} no trabaja los ${weekdayName(appt.date).toLowerCase()}.`);
    else if (sch.start && sch.end && (start < toMin(sch.start) || end > toMin(sch.end))) {
      warns.push(`El horario queda fuera del turno de ${name} (${sch.start} a ${sch.end}).`);
    }
  }

  // Choques con turnos existentes de esa profesional
  const concurrency = name === 'Mariel' ? 2 : 1;
  const others = (allAppts || []).filter(a =>
    a.id !== appt.id && a.professional === name && a.date === appt.date && !/cancel/i.test(a.status || ''));
  const clash = others.filter(a => { const s = toMin(a.time); return start < s + apptDuration(a, services) && s < end; });
  // …y con otros turnos que se están reasignando a la misma profesional en esta misma pantalla
  const clashPending = (pending || []).filter(p => {
    if (p.id === appt.id || p.professional !== name || p.date !== appt.date) return false;
    const s = toMin(p.time);
    const pd = durationFor((services || []).find(x => x.title === p.service), name);
    return start < s + pd && s < end;
  });
  if (clash.length + clashPending.length >= concurrency) {
    const first = clash[0] || clashPending[0];
    warns.push(`${name} ya tiene un turno a las ${first.time} ese día.`);
  }

  // Bloqueos de agenda
  const blocked = (blocks || []).some(b => {
    if (b.date !== appt.date) return false;
    if (!(b.professional === 'Todos' || b.professional === name)) return false;
    if (!(b.category === 'Todas' || b.category === appt.category)) return false;
    return b.isFullDay || (start < toMin(b.endTime) && toMin(b.startTime) < end);
  });
  if (blocked) warns.push(`Ese horario tiene un bloqueo en la agenda de ${name}.`);

  return warns;
}

// Link de WhatsApp (Argentina): deja solo números, saca el 0 y el 15 de los celulares y arma el 549.
export function waLink(phone, text) {
  let d = String(phone || '').replace(/\D/g, '');
  if (!d) return '';
  d = d.replace(/^00/, '').replace(/^0/, '');
  if (d.startsWith('54')) {
    if (!d.startsWith('549') && d.length === 12) d = '549' + d.slice(2);
  } else {
    if (d.startsWith('9') && d.length === 11) d = '54' + d;
    else {
      if (d.length === 12) {
        // 15 después del código de área (11 15 ..., 341 15 ..., 2284 15 ...)
        for (const at of [2, 3, 4]) {
          if (d.slice(at, at + 2) === '15') { d = d.slice(0, at) + d.slice(at + 2); break; }
        }
      }
      if (d.length === 10) d = '549' + d;
    }
  }
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}
