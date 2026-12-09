// firebase/functions simulado: ninguna llamada sale del navegador.
import config from 'demo-config';
export function getFunctions() { return {}; }
export function connectFunctionsEmulator() {}
export function httpsCallable(_f, name) {
  return async (data) => {
    const h = config.functions && config.functions[name];
    if (h) return { data: await h(data) };
    return { data: { ok: true, success: true, demo: true, message: 'Acción simulada en la demo' } };
  };
}
export const httpsCallableFromURL = httpsCallable;
