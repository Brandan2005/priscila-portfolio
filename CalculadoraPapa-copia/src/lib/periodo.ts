/**
 * Período del Dashboard: todo el año, un mes, varios meses o los últimos N días.
 * Y el período con el que se compara (los mismos meses de otro año, o los mismos días del año anterior).
 */
import { MESES_LARGOS } from './planilla'

export type Periodo = { tipo: 'anio' } | { tipo: 'mes'; mes: number } | { tipo: 'rango'; desde: number; hasta: number } | { tipo: 'ultimos'; dias: number }

export type Filtro = (fecha: string) => boolean

const DIA = 86400000
const aISO = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const restarDias = (iso: string, n: number) => aISO(new Date(new Date(`${iso}T12:00:00`).getTime() - n * DIA))
const unAnioAntes = (iso: string) => `${Number(iso.slice(0, 4)) - 1}${iso.slice(4)}`
const mesDe = (f: string) => Number(f.slice(5, 7))

/** Rango de fechas de "los últimos N días", contando desde el último día cargado */
export function ventana(dias: number, ultimoDia: string): { desde: string; hasta: string } {
  return { desde: restarDias(ultimoDia, dias - 1), hasta: ultimoDia }
}

/** Meses (1-12) que abarca el período en ese año */
export function mesesDe(p: Periodo): number[] {
  if (p.tipo === 'mes') return [p.mes]
  if (p.tipo === 'rango') {
    const [a, b] = p.desde <= p.hasta ? [p.desde, p.hasta] : [p.hasta, p.desde]
    return Array.from({ length: b - a + 1 }, (_, i) => a + i)
  }
  return Array.from({ length: 12 }, (_, i) => i + 1)
}

export function filtroPeriodo(p: Periodo, anio: number, ultimoDia: string | null): Filtro {
  if (p.tipo === 'ultimos') {
    if (!ultimoDia) return () => false
    const v = ventana(p.dias, ultimoDia)
    return (f) => f >= v.desde && f <= v.hasta
  }
  const meses = new Set(mesesDe(p))
  const y = String(anio)
  return (f) => f.startsWith(y) && meses.has(mesDe(f))
}

/**
 * Período de comparación:
 *  - año / mes / meses → los mismos meses del año elegido para comparar.
 *    Si es "todo el año" y el año en curso todavía no terminó, se compara hasta el mismo mes (para que sea justo).
 *  - últimos N días → los mismos días, un año antes.
 */
export function filtroComparacion(p: Periodo, anioComp: number, ultimoDia: string | null, hastaMes?: number): Filtro {
  if (p.tipo === 'ultimos') {
    if (!ultimoDia) return () => false
    const v = ventana(p.dias, ultimoDia)
    const desde = unAnioAntes(v.desde)
    const hasta = unAnioAntes(v.hasta)
    return (f) => f >= desde && f <= hasta
  }
  let meses = mesesDe(p)
  if (p.tipo === 'anio' && hastaMes) meses = meses.filter((m) => m <= hastaMes)
  const set = new Set(meses)
  const y = String(anioComp)
  return (f) => f.startsWith(y) && set.has(mesDe(f))
}

const corta = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MESES_LARGOS[m - 1].slice(0, 3).toLowerCase()} ${y}`
}

/** "todo 2026", "julio 2026", "julio a octubre 2026", "últimos 90 días (31 jul – 28 oct 2026)" */
export function nombrePeriodo(p: Periodo, anio: number, ultimoDia: string | null): string {
  if (p.tipo === 'anio') return `todo ${anio}`
  if (p.tipo === 'mes') return `${MESES_LARGOS[p.mes - 1].toLowerCase()} ${anio}`
  if (p.tipo === 'rango') {
    const m = mesesDe(p)
    return m.length === 1 ? `${MESES_LARGOS[m[0] - 1].toLowerCase()} ${anio}` : `${MESES_LARGOS[m[0] - 1].toLowerCase()} a ${MESES_LARGOS[m[m.length - 1] - 1].toLowerCase()} ${anio}`
  }
  if (!ultimoDia) return `últimos ${p.dias} días`
  const v = ventana(p.dias, ultimoDia)
  return `últimos ${p.dias} días (${corta(v.desde)} – ${corta(v.hasta)})`
}

export function nombreComparacion(p: Periodo, anioComp: number, ultimoDia: string | null, hastaMes?: number): string {
  if (p.tipo === 'ultimos') {
    if (!ultimoDia) return 'el año anterior'
    const v = ventana(p.dias, ultimoDia)
    return `los mismos días de ${Number(v.hasta.slice(0, 4)) - 1} (${corta(unAnioAntes(v.desde))} – ${corta(unAnioAntes(v.hasta))})`
  }
  if (p.tipo === 'anio') {
    return hastaMes && hastaMes < 12 ? `enero a ${MESES_LARGOS[hastaMes - 1].toLowerCase()} ${anioComp}` : `todo ${anioComp}`
  }
  return nombrePeriodo(p, anioComp, ultimoDia)
}
