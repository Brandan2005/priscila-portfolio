/**
 * Cálculos extra para el Dashboard: avisos automáticos, semanas, faltas por día de la semana y calidad.
 * Funciones puras (testeables). Todo trabaja "por día y operario", como la planilla.
 */
import { clave } from '../data/repo'
import type { Operario, Registro, Settings } from '../data/types'
import { estadoDeRegistro, tieneProduccion } from './estados'
import { celdaDe } from './importar'
import { calcularFilas } from './agg'
import type { Filtro } from './periodo'

const DIA = 86400000
const aISO = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const deISO = (s: string) => new Date(`${s}T12:00:00`)
export const sumarDias = (iso: string, n: number) => aISO(new Date(deISO(iso).getTime() + n * DIA))
const prom = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

export interface DiaOp {
  fecha: string
  op: string
  nombre: string
  estado: ReturnType<typeof estadoDeRegistro>
  valor: number | null
  /** Motivo de la falta (si se cargó) */
  motivo?: string
}

/** Un valor por operario y día (si hizo dos piezas, % ponderado), sin datos de ejemplo. */
export function diasPorOperario(registros: Registro[], operarios: Operario[], settings: Settings): DiaOp[] {
  const nombreDe = new Map(operarios.map((o) => [o.id, o.nombre]))
  const g = new Map<string, Registro[]>()
  for (const r of registros) {
    if (r.demo) continue
    const nombre = (r.operarioId && nombreDe.get(r.operarioId)) || r.operario
    const k = `${r.fecha}|${clave(nombre)}`
    g.set(k, [...(g.get(k) ?? []), r])
  }
  return [...g.entries()].map(([k, regs]) => {
    const [fecha, op] = k.split('|')
    const c = celdaDe(regs, settings)
    const nombre = (regs[0].operarioId && nombreDe.get(regs[0].operarioId)) || regs[0].operario
    return { fecha, op, nombre, estado: c.estado, valor: c.valor, motivo: regs.find((x) => x.motivoAusencia)?.motivoAusencia }
  })
}

export interface Cambio {
  nombre: string
  antes: number
  ahora: number
  diferencia: number
  dias: number
}

export interface Avisos {
  /** Último día con algo cargado */
  ultimoDia: string | null
  desde: string | null
  bajaron: Cambio[]
  subieron: Cambio[]
  faltas: { nombre: string; faltas: number; fechas: string[]; patron: string | null }[]
  /** Días hábiles recientes sin nada cargado */
  sinCargar: string[]
}

/**
 * Compara los últimos 30 días (contando desde el último día cargado) contra los 90 días anteriores.
 * Avisa si alguien bajó o subió 5 puntos o más, quién tuvo 3 faltas o más, y qué días hábiles no tienen nada cargado.
 */
export function avisos(dias: DiaOp[], settings: Pick<Settings, 'trabajaSabado'>, hoy: string, umbral = 5): Avisos {
  const ultimo = dias.reduce<string | null>((m, d) => (m == null || d.fecha > m ? d.fecha : m), null)
  if (!ultimo) return { ultimoDia: null, desde: null, bajaron: [], subieron: [], faltas: [], sinCargar: [] }
  const desde = sumarDias(ultimo, -29)
  const desdePrevio = sumarDias(ultimo, -119)
  const porOp = new Map<string, { nombre: string; rec: number[]; prev: number[]; faltas: number; fechas: string[] }>()
  for (const d of dias) {
    if (d.fecha < desdePrevio) continue
    const x = porOp.get(d.op) ?? { nombre: d.nombre, rec: [] as number[], prev: [] as number[], faltas: 0, fechas: [] as string[] }
    const reciente = d.fecha >= desde
    if (d.valor != null) (reciente ? x.rec : x.prev).push(d.valor)
    if (reciente && d.estado === 'falta') {
      x.faltas++
      x.fechas.push(d.fecha)
    }
    porOp.set(d.op, x)
  }
  const cambios: Cambio[] = []
  for (const x of porOp.values()) {
    const a = prom(x.prev)
    const b = prom(x.rec)
    if (a == null || b == null || x.rec.length < 4 || x.prev.length < 8) continue
    cambios.push({ nombre: x.nombre, antes: a, ahora: b, diferencia: b - a, dias: x.rec.length })
  }
  // Días hábiles de las últimas 2 semanas (hasta ayer) sin nada cargado
  const conDatos = new Set(dias.map((d) => d.fecha))
  const sinCargar: string[] = []
  for (let f = sumarDias(hoy, -14); f < hoy; f = sumarDias(f, 1)) {
    const dow = deISO(f).getDay()
    if (dow === 0 || (dow === 6 && !settings.trabajaSabado)) continue
    if (!conDatos.has(f)) sinCargar.push(f)
  }
  return {
    ultimoDia: ultimo,
    desde,
    bajaron: cambios.filter((c) => c.diferencia <= -umbral).sort((a, b) => a.diferencia - b.diferencia),
    subieron: cambios.filter((c) => c.diferencia >= umbral).sort((a, b) => b.diferencia - a.diferencia),
    faltas: [...porOp.values()]
      .filter((x) => x.faltas >= 3)
      .map((x) => ({ nombre: x.nombre, faltas: x.faltas, fechas: x.fechas.sort(), patron: patronFaltas(x.fechas) }))
      .sort((a, b) => b.faltas - a.faltas),
    sinCargar,
  }
}

export interface Semana {
  /** Lunes de la semana */
  lunes: string
  etiqueta: string
  promedio: number | null
  faltas: number
  dias: number
}

/** Las últimas N semanas hasta el último día cargado: promedio de los % y faltas. */
export function ultimasSemanas(dias: DiaOp[], n = 12): Semana[] {
  const ultimo = dias.reduce<string | null>((m, d) => (m == null || d.fecha > m ? d.fecha : m), null)
  if (!ultimo) return []
  const lunesDe = (iso: string) => sumarDias(iso, -((deISO(iso).getDay() + 6) % 7))
  const fin = lunesDe(ultimo)
  const out: Semana[] = []
  for (let i = n - 1; i >= 0; i--) {
    const lunes = sumarDias(fin, -7 * i)
    const hasta = sumarDias(lunes, 7)
    const ds = dias.filter((d) => d.fecha >= lunes && d.fecha < hasta)
    const [, m, d] = lunes.split('-')
    out.push({
      lunes,
      etiqueta: `${Number(d)}/${Number(m)}`,
      promedio: prom(ds.filter((x) => x.valor != null).map((x) => x.valor as number)),
      faltas: ds.filter((x) => x.estado === 'falta').length,
      dias: new Set(ds.map((x) => x.fecha)).size,
    })
  }
  return out
}

export const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

/** Faltas por día de la semana en un período: cantidad y qué parte de los días-persona cargados ese día fueron falta. */
export function faltasPorDiaSemana(dias: DiaOp[], filtro: Filtro, conSabado: boolean) {
  const filas = [1, 2, 3, 4, 5, ...(conSabado ? [6] : [])].map((dow) => ({ dow, dia: DIAS_SEMANA[dow], faltas: 0, total: 0, tasa: 0 }))
  for (const d of dias) {
    if (!filtro(d.fecha)) continue
    const f = filas.find((x) => x.dow === deISO(d.fecha).getDay())
    if (!f) continue
    f.total++
    if (d.estado === 'falta') f.faltas++
  }
  filas.forEach((f) => (f.tasa = f.total ? (f.faltas / f.total) * 100 : 0))
  return filas
}

export interface Calidad {
  /** Días cargados con cantidad (los únicos donde se puede medir la calidad) */
  diasConCantidad: number
  falladas: number
  buenas: number
  /** % de piezas falladas sobre el total hecho (sólo días con cantidad) */
  tasa: number | null
  porMes: { mes: number; falladas: number; tasa: number | null }[]
  porTipo: { nombre: string; falladas: number }[]
  porPieza: { nombre: string; falladas: number; tasa: number | null }[]
  porOperario: { nombre: string; falladas: number; tasa: number | null }[]
}

export function calidadDe(registros: Registro[], filtro: Filtro): Calidad {
  const regs = registros.filter((r) => !r.demo && filtro(r.fecha) && tieneProduccion(r))
  const conCant = regs.filter((r) => r.cumplimientoDirecto == null)
  const sum = (rs: Registro[], k: 'buenas' | 'defectuosas') => rs.reduce((a, r) => a + (r[k] || 0), 0)
  const tasaDe = (rs: Registro[]) => {
    const c = rs.filter((r) => r.cumplimientoDirecto == null)
    const b = sum(c, 'buenas')
    const f = sum(c, 'defectuosas')
    return b + f > 0 ? (f / (b + f)) * 100 : null
  }
  const agrupar = (key: (r: Registro) => string) => {
    const m = new Map<string, Registro[]>()
    regs.forEach((r) => m.set(key(r), [...(m.get(key(r)) ?? []), r]))
    return [...m.entries()]
      .map(([nombre, rs]) => ({ nombre, falladas: sum(rs, 'defectuosas'), tasa: tasaDe(rs) }))
      .filter((x) => x.falladas > 0)
      .sort((a, b) => b.falladas - a.falladas)
  }
  const porMes = Array.from({ length: 12 }, (_, i) => {
    const rs = regs.filter((r) => Number(r.fecha.slice(5, 7)) === i + 1)
    return { mes: i + 1, falladas: sum(rs, 'defectuosas'), tasa: tasaDe(rs) }
  })
  const tipos = new Map<string, number>()
  regs.filter((r) => r.defectuosas > 0).forEach((r) => tipos.set(r.tipoFalla || 'Sin especificar', (tipos.get(r.tipoFalla || 'Sin especificar') ?? 0) + r.defectuosas))
  return {
    diasConCantidad: conCant.length,
    falladas: sum(regs, 'defectuosas'),
    buenas: sum(conCant, 'buenas'),
    tasa: tasaDe(regs),
    porMes,
    porTipo: [...tipos.entries()].map(([nombre, falladas]) => ({ nombre, falladas })).sort((a, b) => b.falladas - a.falladas),
    porPieza: agrupar((r) => r.piezaNombre || 'Sin pieza'),
    porOperario: agrupar((r) => r.operario),
  }
}

export interface ResumenPeriodo {
  /** Promedio de todos los % del período */
  promedio: number | null
  diasTrabajados: number
  operarios: number
  faltas: number
  vacaciones: number
  sinProduccion: number
}

export function resumenPeriodo(dias: DiaOp[], filtro: Filtro): ResumenPeriodo {
  const ds = dias.filter((d) => filtro(d.fecha))
  return {
    promedio: prom(ds.filter((d) => d.valor != null).map((d) => d.valor as number)),
    diasTrabajados: new Set(ds.map((d) => d.fecha)).size,
    operarios: new Set(ds.filter((d) => d.valor != null).map((d) => d.op)).size,
    faltas: ds.filter((d) => d.estado === 'falta').length,
    vacaciones: ds.filter((d) => d.estado === 'vacaciones').length,
    sinProduccion: ds.filter((d) => d.valor == null && d.estado !== 'produccion' && d.estado !== 'falta' && d.estado !== 'vacaciones').length,
  }
}

/** Cada operario en los dos períodos (sólo los que tienen al menos `min` días con % en ambos). */
export function compararOperarios(dias: DiaOp[], a: Filtro, b: Filtro, min = 5): { nombre: string; a: number; b: number; dif: number }[] {
  const m = new Map<string, { nombre: string; a: number[]; b: number[] }>()
  for (const d of dias) {
    if (d.valor == null) continue
    const enA = a(d.fecha)
    const enB = b(d.fecha)
    if (!enA && !enB) continue
    const x = m.get(d.op) ?? { nombre: d.nombre, a: [], b: [] }
    if (enA) x.a.push(d.valor)
    if (enB) x.b.push(d.valor)
    m.set(d.op, x)
  }
  return [...m.values()]
    .filter((x) => x.a.length >= min && x.b.length >= min)
    .map((x) => {
      const pa = prom(x.a) as number
      const pb = prom(x.b) as number
      return { nombre: x.nombre, a: pa, b: pb, dif: pa - pb }
    })
    .sort((p, q) => q.dif - p.dif)
}

export interface EstandarReal {
  piezaId: string
  nombre: string
  proceso: string
  unidad: string
  /** Estándar actual del catálogo (0 = no tiene) */
  estandar: number
  /** Promedio real: total producido ÷ total de horas productivas (pesa más quien trabajó más horas) */
  realHora: number
  /** realHora ÷ estándar (1 = 100 %) */
  cumplimiento: number | null
  /** Días distintos con datos */
  dias: number
  operarios: number
  horas: number
  porOperario: { nombre: string; realHora: number; dias: number }[]
  /** Últimos 30 días (contando desde el último día con datos de la pieza) contra los anteriores */
  tendencia: { reciente: number; anterior: number; diasReciente: number; diasAnterior: number } | null
}

/**
 * Para cada pieza: cuántas piezas por hora se hacen DE VERDAD (promedio de todos los días y personas),
 * para compararlo con el estándar y, si hace falta, corregirlo.
 * Sólo sirven los días cargados con "Cuántas piezas hizo" (los cargados con el % no dicen cuántas piezas fueron).
 */
export function estandaresReales(
  registros: Registro[],
  filtro: Filtro,
  piezas: { id: string; nombre: string; proceso: string; unidad: string; estandarHora: number }[],
  settings: Settings,
): EstandarReal[] {
  const filas = calcularFilas(
    registros.filter((r) => !r.demo && filtro(r.fecha) && tieneProduccion(r) && r.cumplimientoDirecto == null && r.buenas > 0 && r.piezaId),
    settings,
  ).filter((f) => f.r.planificadoMin > 0)
  const porPieza = new Map<string, typeof filas>()
  filas.forEach((f) => porPieza.set(f.reg.piezaId, [...(porPieza.get(f.reg.piezaId) ?? []), f]))
  const ritmo = (fs: typeof filas) => {
    const h = fs.reduce((a, f) => a + f.r.planificadoMin, 0) / 60
    return h > 0 ? fs.reduce((a, f) => a + f.reg.buenas, 0) / h : 0
  }
  const out: EstandarReal[] = []
  for (const [piezaId, fs] of porPieza) {
    const cat = piezas.find((p) => p.id === piezaId)
    const realHora = ritmo(fs)
    const estandar = cat?.estandarHora ?? 0
    const ops = new Map<string, typeof filas>()
    fs.forEach((f) => ops.set(f.reg.operario, [...(ops.get(f.reg.operario) ?? []), f]))
    const ultimo = fs.reduce((m, f) => (f.reg.fecha > m ? f.reg.fecha : m), '')
    const corte = sumarDias(ultimo, -29)
    const rec = fs.filter((f) => f.reg.fecha >= corte)
    const ant = fs.filter((f) => f.reg.fecha < corte)
    out.push({
      piezaId,
      nombre: cat?.nombre ?? fs[0].reg.piezaNombre,
      proceso: cat?.proceso ?? fs[0].reg.proceso,
      unidad: cat?.unidad ?? fs[0].reg.unidad,
      estandar,
      realHora,
      cumplimiento: estandar > 0 ? realHora / estandar : null,
      dias: new Set(fs.map((f) => f.reg.fecha)).size,
      operarios: ops.size,
      horas: fs.reduce((a, f) => a + f.r.planificadoMin, 0) / 60,
      porOperario: [...ops.entries()].map(([nombre, x]) => ({ nombre, realHora: ritmo(x), dias: x.length })).sort((a, b) => b.realHora - a.realHora),
      tendencia: rec.length && ant.length ? { reciente: ritmo(rec), anterior: ritmo(ant), diasReciente: rec.length, diasAnterior: ant.length } : null,
    })
  }
  // Primero las que más se alejan del estándar (las que más conviene revisar)
  return out.sort((a, b) => Math.abs(1 - (b.cumplimiento ?? 0)) - Math.abs(1 - (a.cumplimiento ?? 0)))
}

const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const dowDe = (iso: string) => deISO(iso).getDay()

/** ¿Las faltas tienen un patrón? (mismo día de la semana, pegadas al fin de semana, días seguidos) */
export function patronFaltas(fechas: string[]): string | null {
  if (fechas.length < 2) return null
  const n = fechas.length
  const porDia = new Map<number, number>()
  fechas.forEach((f) => porDia.set(dowDe(f), (porDia.get(dowDe(f)) ?? 0) + 1))
  const [dia, cant] = [...porDia.entries()].sort((a, b) => b[1] - a[1])[0]
  const racha = rachaMasLarga(fechas)
  if (racha >= 3) return `${racha} días hábiles seguidos`
  if (cant >= 2 && cant / n >= 0.5) return `${cant} de ${n} fueron ${DIAS_LARGOS[dia]}`
  const finde = fechas.filter((f) => [1, 5].includes(dowDe(f))).length
  if (finde >= 2 && finde / n >= 0.6) return `${finde} de ${n} pegadas al fin de semana (lunes o viernes)`
  return null
}

/** Racha más larga de faltas en días hábiles seguidos (un viernes y el lunes siguiente cuentan como seguidos) */
export function rachaMasLarga(fechas: string[]): number {
  return Math.max(0, ...rachas(fechas))
}

/** Largo de cada "vez" que faltó (días hábiles seguidos = una sola vez) */
export function rachas(fechas: string[]): number[] {
  const fs = [...new Set(fechas)].sort()
  if (!fs.length) return []
  const out = [1]
  for (let i = 1; i < fs.length; i++) {
    let sig = sumarDias(fs[i - 1], 1)
    while ([0, 6].includes(dowDe(sig))) sig = sumarDias(sig, 1)
    if (fs[i] === sig) out[out.length - 1]++
    else out.push(1)
  }
  return out
}

export interface PerfilFaltas {
  op: string
  nombre: string
  faltas: number
  /** Días con algo cargado para esa persona en el período */
  dias: number
  /** % de sus días que fueron falta */
  tasa: number
  fechas: string[]
  /** Faltas por día de la semana (1 = lunes … 6 = sábado) */
  porDia: { dia: string; faltas: number }[]
  /** Faltas lunes o viernes (pegadas al fin de semana) */
  pegadasFinde: number
  racha: number
  /** Cuántas veces distintas faltó (días seguidos cuentan como una vez) */
  veces: number
  /** Factor Bradford: veces² × días. Muchas faltas cortas pesan más que una larga. */
  bradford: number
  porMes: number[]
  motivos: { motivo: string; n: number }[]
  patron: string | null
}

/** Perfil de faltas de cada persona en un período (para el ranking y el análisis a fondo). */
export function perfilesFaltas(dias: DiaOp[], filtro: Filtro, conSabado: boolean): { perfiles: PerfilFaltas[]; tasaEquipo: number | null; totalFaltas: number } {
  const porOp = new Map<string, DiaOp[]>()
  for (const d of dias) {
    if (!filtro(d.fecha)) continue
    porOp.set(d.op, [...(porOp.get(d.op) ?? []), d])
  }
  const dows = [1, 2, 3, 4, 5, ...(conSabado ? [6] : [])]
  let totFaltas = 0
  let totDias = 0
  const perfiles: PerfilFaltas[] = []
  for (const [op, ds] of porOp) {
    const faltas = ds.filter((d) => d.estado === 'falta')
    totFaltas += faltas.length
    totDias += ds.length
    const fechas = faltas.map((d) => d.fecha).sort()
    const motivos = new Map<string, number>()
    faltas.forEach((d) => motivos.set(d.motivo || 'Sin motivo cargado', (motivos.get(d.motivo || 'Sin motivo cargado') ?? 0) + 1))
    const porMes = Array(12).fill(0) as number[]
    fechas.forEach((f) => porMes[Number(f.slice(5, 7)) - 1]++)
    perfiles.push({
      op,
      nombre: ds[0].nombre,
      faltas: faltas.length,
      dias: ds.length,
      tasa: ds.length ? (faltas.length / ds.length) * 100 : 0,
      fechas,
      porDia: dows.map((w) => ({ dia: DIAS_SEMANA[w], faltas: fechas.filter((f) => dowDe(f) === w).length })),
      pegadasFinde: fechas.filter((f) => [1, 5].includes(dowDe(f))).length,
      racha: rachaMasLarga(fechas),
      veces: rachas(fechas).length,
      bradford: rachas(fechas).length ** 2 * fechas.length,
      porMes,
      motivos: [...motivos.entries()].map(([motivo, n]) => ({ motivo, n })).sort((a, b) => b.n - a.n),
      patron: patronFaltas(fechas),
    })
  }
  perfiles.sort((a, b) => b.faltas - a.faltas || b.tasa - a.tasa || a.nombre.localeCompare(b.nombre, 'es'))
  return { perfiles, tasaEquipo: totDias ? (totFaltas / totDias) * 100 : null, totalFaltas: totFaltas }
}
