// Capa de datos. Hoy guarda en el navegador (localStorage) para poder mostrar la demo sin servidor.
// La interfaz es asíncrona y por colecciones a propósito: para pasar a Firebase se reemplaza
// la implementación de este archivo por llamadas a Firestore (ver FIREBASE.md) y el resto
// de la web y el panel no cambian.

import type { Col, Colecciones, Stats } from './tipos';
import { CONFIG_PRECIOS_INICIAL, type AjusteProducto, type ConfigPrecios } from './precios';
import { NEGOCIO } from '../config/negocio';
import { puedeMedir } from './consentimiento';

const PREFIJO = 'mg:';
const VERSION = '8-portfolio';

export interface Config extends ConfigPrecios {
  whatsapp: string;
  telefonoVisible: string;
  direccion: string;
  localidad: string;
  zonaEnvios: string;
  aliasTransferencia: string;
  mensajeBienvenida: string;
}

export const CONFIG_INICIAL: Config = {
  ...CONFIG_PRECIOS_INICIAL,
  whatsapp: NEGOCIO.whatsapp,
  telefonoVisible: NEGOCIO.telefonoVisible,
  direccion: NEGOCIO.direccion,
  localidad: NEGOCIO.localidad,
  zonaEnvios: NEGOCIO.zonaEnvios,
  aliasTransferencia: 'mundogas.repuestos',
  mensajeBienvenida: 'Hola Mundo Gas, les escribo desde la página web.',
};

const enNavegador = typeof window !== 'undefined';

function leer<T>(clave: string, porDefecto: T): T {
  if (!enNavegador) return porDefecto;
  try {
    const v = localStorage.getItem(PREFIJO + clave);
    return v ? (JSON.parse(v) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(clave: string, valor: unknown) {
  if (!enNavegador) return;
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento lleno o bloqueado: la página sigue funcionando sin guardar */
  }
  window.dispatchEvent(new CustomEvent('mg:cambio', { detail: clave }));
}

export const hoy = () => new Date().toISOString().slice(0, 10);
const ahora = () => new Date().toISOString();
export const nuevoId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);

// ---- Colecciones -----------------------------------------------------------

export async function listar<C extends Col>(col: C, opts: { archivados?: boolean } = {}): Promise<Colecciones[C][]> {
  await asegurarDemo();
  const todos = leer<Colecciones[C][]>(col, []);
  const filtrados = opts.archivados ? todos : todos.filter((d) => !d.archivado);
  return filtrados.sort((a, b) => b.creado.localeCompare(a.creado));
}

export async function obtener<C extends Col>(col: C, id: string): Promise<Colecciones[C] | undefined> {
  await asegurarDemo();
  return leer<Colecciones[C][]>(col, []).find((d) => d.id === id);
}

type NuevoDoc<C extends Col> = Omit<Colecciones[C], 'id' | 'creado' | 'actualizado'> & Partial<Pick<Colecciones[C], 'id' | 'creado'>>;

export async function guardar<C extends Col>(col: C, doc: NuevoDoc<C>): Promise<Colecciones[C]> {
  const todos = leer<Colecciones[C][]>(col, []);
  const i = doc.id ? todos.findIndex((d) => d.id === doc.id) : -1;
  const final = {
    ...(i >= 0 ? todos[i] : {}),
    ...doc,
    id: doc.id ?? nuevoId(),
    creado: (i >= 0 ? todos[i].creado : doc.creado) ?? ahora(),
    actualizado: ahora(),
  } as Colecciones[C];
  if (i >= 0) todos[i] = final;
  else todos.push(final);
  escribir(col, todos);
  return final;
}

/** No se borra nada: se archiva y se puede restaurar desde el panel. */
export async function archivar(col: Col, id: string, archivado = true) {
  const todos = leer<{ id: string; archivado?: boolean; actualizado: string }[]>(col, []);
  const d = todos.find((x) => x.id === id);
  if (d) {
    d.archivado = archivado;
    d.actualizado = ahora();
    escribir(col, todos);
  }
}

// ---- Configuración y ajustes de productos ----------------------------------

export const leerConfig = (): Config => ({ ...CONFIG_INICIAL, ...leer<Partial<Config>>('config', {}) });
export const guardarConfig = (c: Partial<Config>) => escribir('config', { ...leerConfig(), ...c });

export const leerAjustes = (): Record<string, AjusteProducto> => leer('ajustes', {});
export function guardarAjuste(codigo: string, a: AjusteProducto) {
  const todos = leerAjustes();
  const nuevo = { ...todos[codigo], ...a };
  Object.keys(nuevo).forEach((k) => {
    const v = nuevo[k as keyof AjusteProducto];
    // "envio: false" sí se guarda: es una decisión del local, no un valor vacío.
    if (v === null || v === undefined || (v === false && k !== 'envio' && k !== 'instalacion')) delete nuevo[k as keyof AjusteProducto];
  });
  if (Object.keys(nuevo).length) todos[codigo] = nuevo;
  else delete todos[codigo];
  escribir('ajustes', todos);
}

// ---- Estadísticas (vistas, consultas y clics a WhatsApp) -------------------

export const leerStats = (): Stats => leer<Stats>('stats', { porProducto: {}, porDia: {} });

/**
 * Estadísticas anónimas (sin nombres ni datos personales):
 * - 'visita': una persona entró a la página (se cuenta una sola vez por visita, aunque recorra varias páginas).
 * - 'vista': se abrió la página de un producto (cada vez que se abre).
 * - 'whatsapp': se tocó un botón de WhatsApp.
 * - 'consulta': se mandó un pedido o un pedido de técnico.
 * Las de la tienda se registran solo si la persona aceptó las cookies de estadísticas.
 */
export function registrar(evento: 'visita' | 'vista' | 'consulta' | 'whatsapp', codigos: string[] = []) {
  if (evento !== 'consulta' && enNavegador && !location.pathname.startsWith('/admin') && !puedeMedir()) return;
  const st = leerStats();
  const d = (st.porDia[hoy()] ??= { v: 0, q: 0, w: 0 });
  if (evento === 'visita') d.p = (d.p ?? 0) + 1;
  if (evento === 'vista') d.v++;
  if (evento === 'consulta') d.q++;
  if (evento === 'whatsapp') d.w++;
  for (const c of codigos) {
    const p = (st.porProducto[c] ??= { v: 0, q: 0 });
    if (evento === 'vista') p.v++;
    if (evento === 'consulta') p.q++;
  }
  escribir('stats', st);
}

// ---- Suscripción a cambios (otras pestañas e islas de la misma página) -----

export function alCambiar(fn: (clave: string) => void) {
  if (!enNavegador) return () => {};
  const local = (e: Event) => fn((e as CustomEvent).detail);
  const otraPestana = (e: StorageEvent) => e.key?.startsWith(PREFIJO) && fn(e.key.slice(PREFIJO.length));
  window.addEventListener('mg:cambio', local);
  window.addEventListener('storage', otraPestana);
  return () => {
    window.removeEventListener('mg:cambio', local);
    window.removeEventListener('storage', otraPestana);
  };
}

// ---- Datos de demostración -------------------------------------------------

let demo: Promise<void> | null = null;
export function asegurarDemo() {
  if (!enNavegador) return Promise.resolve();
  if (leer<string>('version', '') === VERSION) return Promise.resolve();
  demo ??= import('./demo').then(({ cargarDemo }) => {
    cargarDemo(escribir);
    escribir('version', VERSION);
  });
  return demo;
}

export function reiniciarDemo() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIJO))
    .forEach((k) => localStorage.removeItem(k));
  demo = null;
  return asegurarDemo();
}
