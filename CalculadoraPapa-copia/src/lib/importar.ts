/**
 * Comparar un Excel con lo que ya está en la página, para subirlo de nuevo sin pisar nada:
 *  - lo que no existe en la página → se agrega (nuevo)
 *  - lo que existe y es igual → no se toca
 *  - lo que existe y es distinto → se pregunta (conflicto)
 * Lo que está en la página y no en el Excel nunca se borra.
 * La comparación es por día + operario (por nombre), no por identificador: así también
 * reconoce lo que se cargó a mano en la página.
 */
import { clave } from '../data/repo'
import type { EstadoDia, Operario, Registro, Settings } from '../data/types'
import { calcularFilas } from './agg'
import { estadoDeRegistro, tieneProduccion } from './estados'

export interface Celda {
  estado: EstadoDia
  /** % del día si hubo producción */
  valor: number | null
}

export interface Conflicto {
  clave: string
  fecha: string
  nombre: string
  pagina: Celda
  excel: Celda
  /** Lo que se guarda si se elige "usar el Excel" */
  nuevo: Registro
  /** Registros de la página que se reemplazan */
  reemplaza: Registro[]
}

export interface Comparacion {
  nuevos: Registro[]
  iguales: number
  conflictos: Conflicto[]
  /** Último día con algo cargado en la página (sin contar datos de ejemplo) */
  ultimaFechaPagina: string | null
  /** Rango de fechas de lo nuevo */
  desde: string | null
  hasta: string | null
}

const k = (fecha: string, nombre: string) => `${fecha}|${clave(nombre)}`

/** Cómo se ve un día en la planilla (varios registros del mismo día → % ponderado por tiempo). */
export function celdaDe(regs: Registro[], settings: Settings): Celda {
  const filas = calcularFilas(regs, settings)
  const prod = filas.filter((f) => tieneProduccion(f.reg))
  if (prod.length) {
    const plan = prod.reduce((a, f) => a + f.r.planificadoMin, 0)
    const gan = prod.reduce((a, f) => a + (f.r.cumplimiento ?? 0) * f.r.planificadoMin, 0)
    return { estado: estadoDeRegistro(prod[0].reg), valor: plan > 0 ? (gan / plan) * 100 : null }
  }
  return { estado: estadoDeRegistro(regs[0]), valor: null }
}

export function mismaCelda(a: Celda, b: Celda): boolean {
  if (a.estado !== b.estado) return false
  if (a.valor == null && b.valor == null) return true
  if (a.valor == null || b.valor == null) return a.valor == b.valor
  return Math.abs(a.valor - b.valor) < 0.5
}

export function compararImportacion(excel: Registro[], existentes: Registro[], operarios: Operario[], settings: Settings): Comparacion {
  const nombreDe = new Map(operarios.map((o) => [o.id, o.nombre]))
  const reales = existentes.filter((r) => !r.demo)
  const porClave = new Map<string, Registro[]>()
  for (const r of reales) {
    const nombre = (r.operarioId && nombreDe.get(r.operarioId)) || r.operario
    const kk = k(r.fecha, nombre)
    porClave.set(kk, [...(porClave.get(kk) ?? []), r])
  }

  const nuevos: Registro[] = []
  const conflictos: Conflicto[] = []
  let iguales = 0
  for (const x of excel) {
    const kk = k(x.fecha, x.operario)
    const ya = porClave.get(kk)
    if (!ya?.length) {
      nuevos.push(x)
      continue
    }
    const pagina = celdaDe(ya, settings)
    const ex: Celda = { estado: estadoDeRegistro(x), valor: x.cumplimientoDirecto ?? null }
    if (mismaCelda(pagina, ex)) iguales++
    else conflictos.push({ clave: kk, fecha: x.fecha, nombre: x.operario, pagina, excel: ex, nuevo: x, reemplaza: ya })
  }
  conflictos.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.nombre.localeCompare(b.nombre, 'es'))
  const fechas = nuevos.map((r) => r.fecha).sort()
  const ultima = reales.reduce<string | null>((m, r) => (m == null || r.fecha > m ? r.fecha : m), null)
  return { nuevos, iguales, conflictos, ultimaFechaPagina: ultima, desde: fechas[0] ?? null, hasta: fechas[fechas.length - 1] ?? null }
}

/** Qué hay que guardar y qué borrar según lo que se eligió en cada conflicto. */
/** Qué guardar y qué registros de la página quedan reemplazados (van a la papelera, no se borran) */
export function planDeImportacion(c: Comparacion, usarExcel: Set<string>): { guardar: Registro[]; reemplazados: string[] } {
  const guardar = [...c.nuevos]
  const reemplazados: string[] = []
  for (const x of c.conflictos) {
    if (!usarExcel.has(x.clave)) continue
    guardar.push(x.nuevo)
    // Se borran los de la página salvo el que tiene el mismo id (ése se sobrescribe al guardar)
    for (const r of x.reemplaza) if (r.id !== x.nuevo.id) reemplazados.push(r.id)
  }
  return { guardar, reemplazados }
}
