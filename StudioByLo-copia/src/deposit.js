// Estado de la seña de un turno.
//  - 'paid'    : la seña está paga
//  - 'pending' : la seña no se pagó (o el pago online todavía no se acreditó)
//  - 'unknown' : turno cargado a mano antes de que se registrara la seña (no se sabe)
//  - 'na'      : turno cancelado, no aplica
//
// Si el turno tiene la marca explícita `depositPaid` (true/false), esa manda. Si no, para turnos
// de la web se deduce del pago: confirmado = Mercado Pago aprobó la seña; pending_pay = todavía no.
export const DEPOSIT_LABELS = {
  paid: 'Seña pagada',
  pending: 'Seña pendiente',
  unknown: 'Seña sin dato'
};

export function depositState(a) {
  const status = (a.status || '').toLowerCase();
  if (status.includes('canc') || a.giftCardDetails) return 'na';
  if (a.depositPaid === true) return 'paid';
  if (a.depositPaid === false) return 'pending';
  const online = !a.isManual && Number(a.señaAmount) > 0;
  if (online) {
    if (status === 'confirmado' || status === 'confirmed') return 'paid';
    return 'pending';
  }
  return 'unknown';
}
