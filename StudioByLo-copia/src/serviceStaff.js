// Un servicio solo se ofrece si al menos una de sus profesionales sigue en Staff.
// Sin profesional no hay quien lo haga, así que no se muestra a las clientas (y se avisa en la campanita del panel admin).

const norm = (s) => String(s || '').trim().toLowerCase();

// Si no se pudo leer el Staff (lista vacía), no se oculta nada: es más seguro mostrar de más que vaciar el catálogo por un error de conexión.
export function hasActiveStaff(service, professionals) {
  if (!professionals || !professionals.length) return true;
  if (service.isGiftCard) return true;
  const names = new Set(professionals.map(p => norm(p.name)));
  return (Array.isArray(service.professionals) ? service.professionals : []).some(n => names.has(norm(n)));
}

export function servicesWithoutStaff(services, professionals) {
  return (services || []).filter(s => !hasActiveStaff(s, professionals));
}
