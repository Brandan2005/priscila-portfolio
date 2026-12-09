/**
 * Capa de datos con dos motores intercambiables:
 *  - LOCAL  (IndexedDB vía Dexie): funciona sin internet, los datos quedan en este navegador.
 *  - FIREBASE (Firestore, tiempo real): se activa solo si hay claves en .env.local.
 * El resto de la app sólo usa esta interfaz, así que cambiar de motor no toca las pantallas.
 */
import type { Operario, Pieza, Registro, Settings, Version } from './types'

export type Unsub = () => void

/**
 * A propósito NO hay ninguna función para borrar: la información de la empresa no se borra nunca.
 * Se puede modificar, y cada modificación guarda antes una copia (guardarVersiones).
 */
export interface Repo {
  modo: 'local' | 'firebase'
  subRegistros(cb: (r: Registro[]) => void): Unsub
  guardarRegistro(r: Registro): Promise<void>
  guardarRegistros(r: Registro[]): Promise<void>
  /** Mandar a la papelera / sacar de la papelera (lo agrega el DataProvider; es una modificación, no un borrado) */
  anularRegistros?(ids: string[], motivo: string): Promise<void>
  restaurarRegistros?(ids: string[]): Promise<void>

  subPiezas(cb: (p: Pieza[]) => void): Unsub
  guardarPieza(p: Pieza): Promise<void>

  subOperarios(cb: (o: Operario[]) => void): Unsub
  guardarOperario(o: Operario): Promise<void>
  guardarOperarios(o: Operario[]): Promise<void>

  subSettings(cb: (s: Settings) => void): Unsub
  guardarSettings(s: Settings): Promise<void>

  /** Archivo de versiones anteriores: sólo se agrega, nunca se modifica ni se borra */
  guardarVersiones(v: Version[]): Promise<void>
  contarVersiones?(): Promise<number>
  /** Versiones anteriores de un documento (de la más nueva a la más vieja) */
  leerVersiones(docId: string): Promise<Version[]>
}

// Copia demo: siempre en modo local (IndexedDB del navegador), nunca se conecta a Firebase.
export const firebaseConfigurado = false

let repoPromise: Promise<Repo> | null = null

export function getRepo(): Promise<Repo> {
  if (!repoPromise) {
    repoPromise = firebaseConfigurado
      ? import('./repo-firebase').then((m) => m.crearRepoFirebase())
      : import('./repo-local').then((m) => m.crearRepoLocal())
  }
  return repoPromise
}

export const nuevoId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

/** "  juan  PÉREZ " → "Juan Pérez" (para que no haya duplicados por mayúsculas o espacios). */
export function normalizarNombre(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())
}

/** Para comparar/buscar sin tildes ni mayúsculas. */
export const clave = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
