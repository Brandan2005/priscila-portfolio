// Anticipación mínima para reservar un servicio (la define el admin en el catálogo).
// Campos del servicio: minAdvanceDays (0 = mismo día), advanceFromNextWeek (true = recién desde el lunes siguiente)
// y allowSameDay (compatibilidad: false equivale a "desde mañana").

export function advanceInfo(item) {
  const nextWeek = item?.advanceFromNextWeek === true;
  let days = Number(item?.minAdvanceDays);
  if (!Number.isFinite(days) || days < 0) days = 0;
  if (days === 0 && !nextWeek && item?.allowSameDay === false) days = 1;
  return { days: Math.floor(days), nextWeek, restricted: nextWeek || days > 0 };
}

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Primer día en el que se puede reservar (a las 00:00 locales).
export function earliestDate(item, from = new Date()) {
  const base = startOfDay(from);
  const { days, nextWeek } = advanceInfo(item);
  if (nextWeek) {
    // El lunes de la semana que viene (la semana empieza el lunes)
    const add = (8 - base.getDay()) % 7 || 7;
    return new Date(base.getFullYear(), base.getMonth(), base.getDate() + add);
  }
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

export const toDateStr = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Texto corto para la clienta
export function advanceLabel(item) {
  const { days, nextWeek, restricted } = advanceInfo(item);
  if (!restricted) return '';
  if (nextWeek) return 'Se reserva desde la próxima semana';
  if (days === 1) return 'Se reserva desde el día siguiente';
  if (days === 7) return 'Se reserva con 1 semana de anticipación';
  return `Se reserva con ${days} días de anticipación`;
}
