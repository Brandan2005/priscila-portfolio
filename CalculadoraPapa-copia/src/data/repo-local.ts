import Dexie, { liveQuery, type Table } from 'dexie'
import { normalizarNombre, nuevoId, type Repo } from './repo'
import { migrarSettings, PIEZAS_INICIALES, SETTINGS_INICIALES } from './seed'
import type { Operario, Pieza, Registro, Settings, Version } from './types'
import { generarDemo } from '../lib/demo'

class ProduccionDB extends Dexie {
  registros!: Table<Registro, string>
  piezas!: Table<Pieza, string>
  operarios!: Table<Operario, string>
  meta!: Table<{ key: string; value: unknown }, string>
  versiones!: Table<Version, string>

  constructor() {
    super('produccion-cables')
    this.version(1).stores({
      registros: 'id, fecha, operario, piezaId, proceso',
      piezas: 'id, proceso, nombre',
      meta: 'key',
    })
    // v2: operarios como tabla propia (antes era una lista dentro de la configuración)
    this.version(2)
      .stores({
        registros: 'id, fecha, operario, operarioId, piezaId, proceso',
        piezas: 'id, proceso, nombre',
        operarios: 'id, nombre, activo',
        meta: 'key',
      })
      .upgrade(async (tx) => {
        const cfg = (await tx.table('meta').get('settings'))?.value as Settings | undefined
        const nombres = new Set<string>([...(cfg?.operarios ?? []), ...(await tx.table('registros').toArray()).map((r: Registro) => r.operario)])
        const ahora = Date.now()
        const ops: Operario[] = [...nombres].filter(Boolean).map((n) => ({ id: nuevoId(), nombre: normalizarNombre(n), activo: true, creado: ahora }))
        if (ops.length) await tx.table('operarios').bulkAdd(ops)
      })
    // v3: archivo de versiones anteriores (cada cambio guarda cómo estaba antes)
    this.version(3).stores({
      registros: 'id, fecha, operario, operarioId, piezaId, proceso',
      piezas: 'id, proceso, nombre',
      operarios: 'id, nombre, activo',
      meta: 'key',
      versiones: 'id, docId, guardado',
    })
    this.on('populate', (tx) => {
      tx.table('piezas').bulkAdd(PIEZAS_INICIALES)
      tx.table('meta').add({ key: 'settings', value: SETTINGS_INICIALES })
      // Copia demo del portfolio: la primera visita arranca con operarios y registros ficticios
      // (el generador de ejemplo del propio proyecto), para que el Dashboard muestre meses y años.
      const { regs, ops } = generarDemo(PIEZAS_INICIALES, SETTINGS_INICIALES, [])
      tx.table('operarios').bulkAdd(ops)
      tx.table('registros').bulkAdd(regs)
    })
  }
}

export function crearRepoLocal(): Repo {
  const db = new ProduccionDB()
  const sub = <T>(q: () => Promise<T>, cb: (v: T) => void) => {
    const s = liveQuery(q).subscribe({ next: cb, error: (e) => console.error(e) })
    return () => s.unsubscribe()
  }
  return {
    modo: 'local',
    subRegistros: (cb) => sub(() => db.registros.orderBy('fecha').reverse().toArray(), cb),
    guardarRegistro: async (r) => void (await db.registros.put(r)),
    guardarRegistros: async (r) => void (await db.registros.bulkPut(r)),

    subPiezas: (cb) => sub(() => db.piezas.toArray(), cb),
    guardarPieza: async (p) => void (await db.piezas.put(p)),

    subOperarios: (cb) => sub(() => db.operarios.toArray(), cb),
    guardarOperario: async (o) => void (await db.operarios.put(o)),
    guardarOperarios: async (o) => void (await db.operarios.bulkPut(o)),

    subSettings: (cb) => sub(async () => migrarSettings((await db.meta.get('settings'))?.value as Settings | undefined), cb),
    guardarSettings: async (s) => void (await db.meta.put({ key: 'settings', value: s })),

    guardarVersiones: async (v) => void (await db.versiones.bulkAdd(v)),
    contarVersiones: () => db.versiones.count(),
    leerVersiones: async (docId) => (await db.versiones.where('docId').equals(docId).toArray()).sort((a, b) => b.guardado - a.guardado),
  }
}
