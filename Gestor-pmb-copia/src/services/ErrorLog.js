/**
 * ErrorLog.js
 * Monitoreo de errores propio, sin servicios de terceros: cualquier error
 * de JS no capturado, o promesa rechazada, queda guardado en
 * `errorLogs/` de tu Firebase. Solo vos podés leerlo desde la consola de
 * Firebase (las reglas bloquean la lectura a cualquier otro usuario).
 */
import { db } from './Firebase.js';
import { ref, push } from 'firebase/database';
import { getAuth } from 'firebase/auth';

let lastLogged = 0;

function logError(message, extra = {}) {
  try {
    // Evita inundar la base si un mismo error se repite en loop (máx. 1 cada 3s)
    const now = Date.now();
    if (now - lastLogged < 3000) return;
    lastLogged = now;

    const uid = getAuth().currentUser?.uid || 'anonimo';
    push(ref(db, 'errorLogs'), {
      message: String(message).slice(0, 500),
      ...extra,
      path: window.location.pathname,
      uid,
      userAgent: navigator.userAgent,
      fecha: now,
    }).catch(() => {}); // si falla el log, no hacemos ruido
  } catch {}
}

export function initErrorLogging() {
  window.addEventListener('error', (e) => {
    logError(e.message, { stack: e.error?.stack?.slice(0, 1000) || '', type: 'error' });
  });
  window.addEventListener('unhandledrejection', (e) => {
    logError(e.reason?.message || String(e.reason), { stack: e.reason?.stack?.slice(0, 1000) || '', type: 'promise' });
  });
}
