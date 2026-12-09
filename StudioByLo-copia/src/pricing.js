// Precios y descuentos: una sola fuente de cálculo para el catálogo, la reserva, la agenda y el dashboard.

export const money = (n) => '$' + Number(n || 0).toLocaleString('es-AR');

// Descuento de un servicio del catálogo ({ price, discount }). El precio final se redondea al peso.
export function discountInfo(item) {
  const price = Number(item?.price) || 0;
  const pct = Math.min(90, Math.max(0, Number(item?.discount) || 0));
  const hasDiscount = pct > 0 && price > 0;
  const final = hasDiscount ? Math.round(price * (1 - pct / 100)) : price;
  return { price, pct: hasDiscount ? pct : 0, hasDiscount, final, saving: price - final };
}

// Datos que se guardan en cada turno para poder analizar después quién compró con descuento.
// Es una foto del momento de la reserva: el precio original, el porcentaje, el precio final y cuánto se ahorró.
export function pricingFields(item, applyDiscount = true) {
  const d = discountInfo(item);
  const apply = !!applyDiscount && d.hasDiscount;
  return {
    originalPrice: d.price,
    discountPercent: apply ? d.pct : 0,
    finalPrice: apply ? d.final : d.price,
    savedAmount: apply ? d.saving : 0,
    hasDiscount: apply,
    pricedAt: new Date().toISOString()
  };
}
