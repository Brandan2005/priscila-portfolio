// Preferencias de cookies de quien visita la tienda.
// "Necesarias": guardar el pedido armado y los datos que la persona escribió (sin esto la tienda no funciona).
// "Estadísticas": contar visitas y clics a WhatsApp de forma anónima, para el panel del local.

export interface Consentimiento {
  estadisticas: boolean;
  fecha: string;
}

const CLAVE = 'mg:cookies';

export function leerConsentimiento(): Consentimiento | null {
  try {
    const v = localStorage.getItem(CLAVE);
    return v ? (JSON.parse(v) as Consentimiento) : null;
  } catch {
    return null;
  }
}

export function guardarConsentimiento(estadisticas: boolean) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ estadisticas, fecha: new Date().toISOString() }));
  } catch {
    /* sin almacenamiento */
  }
  window.dispatchEvent(new CustomEvent('mg:cookies', { detail: estadisticas }));
}

/** Solo se cuentan visitas si la persona aceptó las estadísticas. */
export const puedeMedir = () => leerConsentimiento()?.estadisticas === true;
