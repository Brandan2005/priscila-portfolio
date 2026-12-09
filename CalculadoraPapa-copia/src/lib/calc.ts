/**
 * Motor de cálculo — versión corregida de la hoja "Produccion" del Excel.
 * Funciones puras (sin React) para poder testearlas. Ver AUDITORIA_EXCEL.md.
 */
import type { DescansoPlan, DescansoTomado, Parada, Settings } from '../data/types'

/** "HH:MM" → minutos desde las 00:00. Devuelve null si no es válido. */
export function aMinutos(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm?.trim() ?? '')
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return null
  return h * 60 + min
}

export function aHHMM(minutos: number): string {
  const t = ((Math.round(minutos) % 1440) + 1440) % 1440
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

/** Minutos entre entrada y salida. Si la salida es menor, el turno cruzó la medianoche (error E9 del Excel). */
export function minutosPresente(entrada: string, salida: string): number {
  const a = aMinutos(entrada)
  const b = aMinutos(salida)
  if (a == null || b == null) return 0
  return b >= a ? b - a : b + 1440 - a
}

/** ¿La hora del descanso cae dentro del turno? (contempla turnos que cruzan medianoche) */
export function dentroDelTurno(hora: string, entrada: string, salida: string): boolean {
  const h = aMinutos(hora)
  const a = aMinutos(entrada)
  if (h == null || a == null) return false
  const dur = minutosPresente(entrada, salida)
  const desde = (h - a + 1440) % 1440
  return desde < dur
}

/** Arma los descansos del registro marcando "tomado" sólo si caen dentro del horario. */
export function descansosParaTurno(plan: DescansoPlan[], entrada: string, salida: string): DescansoTomado[] {
  return plan.map((d) => ({
    id: d.id,
    nombre: d.nombre,
    minutos: d.minutos,
    tomado: dentroDelTurno(d.hora, entrada, salida),
  }))
}

export type Estado = 'ok' | 'warn' | 'bad' | 'vacio'

export interface ResultadoDia {
  presenteMin: number
  descansosMin: number
  planificadoMin: number
  paradasMin: number
  marchaMin: number
  meta: number
  buenas: number
  defectuosas: number
  cumplimiento: number | null // 1 = 100 %
  ritmoMarcha: number | null
  porHoraReal: number | null
  segPorPiezaReal: number | null
  segPorPiezaStd: number | null
  faltantes: number
  excedente: number
  /** Minutos equivalentes perdidos (negativo = adelantado). = paradas + ritmo */
  minutosPerdidos: number
  perdidaParadasMin: number
  perdidaRitmoMin: number
  costoPerdido: number
  calidad: number | null
  estado: Estado
}

export interface EntradaDia {
  entrada: string
  salida: string
  estandarHora: number
  buenas: number
  defectuosas?: number
  descansos: DescansoTomado[]
  paradas: Parada[]
  /** % cargado directo (100 = 100 %). Si está, manda sobre la cantidad producida. */
  cumplimientoDirecto?: number | null
}

const pos = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0)

export function estadoDe(cumplimiento: number | null, s: Pick<Settings, 'umbralVerde' | 'umbralAmarillo'>): Estado {
  if (cumplimiento == null) return 'vacio'
  const pct = cumplimiento * 100
  if (pct >= s.umbralVerde) return 'ok'
  if (pct >= s.umbralAmarillo) return 'warn'
  return 'bad'
}

export function calcularDia(
  e: EntradaDia,
  s: Pick<Settings, 'umbralVerde' | 'umbralAmarillo' | 'costoHora'>,
): ResultadoDia {
  const presenteMin = minutosPresente(e.entrada, e.salida)
  const descansosMin = Math.min(
    presenteMin,
    e.descansos.filter((d) => d.tomado).reduce((acc, d) => acc + pos(d.minutos), 0),
  )
  const planificadoMin = presenteMin - descansosMin
  const paradasMin = Math.min(planificadoMin, e.paradas.reduce((acc, p) => acc + pos(p.minutos), 0))
  const marchaMin = planificadoMin - paradasMin

  const std = pos(e.estandarHora)
  const buenas = pos(e.buenas)
  const defectuosas = pos(e.defectuosas ?? 0)

  const meta = (std * planificadoMin) / 60
  const metaMarcha = (std * marchaMin) / 60
  const directo = e.cumplimientoDirecto != null && Number.isFinite(e.cumplimientoDirecto) ? Math.max(0, e.cumplimientoDirecto) / 100 : null

  // Minutos que "valen" las piezas buenas según el estándar (o el % directo × tiempo productivo)
  const minutosGanados = directo != null ? directo * planificadoMin : std > 0 ? (buenas / std) * 60 : 0
  const hayBase = directo != null || std > 0

  const cumplimiento = directo != null ? (planificadoMin > 0 ? directo : null) : meta > 0 ? buenas / meta : null
  const ritmoMarcha = marchaMin > 0 && hayBase && (directo != null || metaMarcha > 0) ? minutosGanados / marchaMin : null

  const porHoraReal = directo != null ? (std > 0 ? std * directo : null) : planificadoMin > 0 ? buenas / (planificadoMin / 60) : null
  const segPorPiezaReal = directo != null ? (porHoraReal ? 3600 / porHoraReal : null) : buenas > 0 ? (planificadoMin * 60) / buenas : null
  const segPorPiezaStd = std > 0 ? 3600 / std : null

  const minutosPerdidos = hayBase ? planificadoMin - minutosGanados : 0
  const perdidaParadasMin = paradasMin
  const perdidaRitmoMin = hayBase ? marchaMin - minutosGanados : 0

  const total = buenas + defectuosas
  return {
    presenteMin,
    descansosMin,
    planificadoMin,
    paradasMin,
    marchaMin,
    meta,
    buenas,
    defectuosas,
    cumplimiento,
    ritmoMarcha,
    porHoraReal,
    segPorPiezaReal,
    segPorPiezaStd,
    faltantes: directo != null ? 0 : Math.max(0, meta - buenas),
    excedente: directo != null ? 0 : Math.max(0, buenas - meta),
    minutosPerdidos,
    perdidaParadasMin,
    perdidaRitmoMin,
    costoPerdido: Math.max(0, minutosPerdidos) * (pos(s.costoHora) / 60),
    calidad: directo == null && total > 0 ? buenas / total : null,
    estado: estadoDe(cumplimiento, s),
  }
}

/* ───────────── Test de producción (bloque B14:H21 corregido) ───────────── */

export interface EntradaTest {
  minutos: number
  segundos: number
  piezas: number
  estandarHora: number
  terminalesPorPieza: number
  horasNetasJornada: number
}

export interface ResultadoTest {
  totalSeg: number
  segPorPieza: number | null
  porHora: number | null
  porJornada: number | null
  terminalesHora: number | null
  vsEstandar: number | null
  segundosInvalidos: boolean
}

export function calcularTest(e: EntradaTest): ResultadoTest {
  const totalSeg = pos(e.minutos) * 60 + pos(e.segundos)
  const piezas = pos(e.piezas)
  const segPorPieza = piezas > 0 && totalSeg > 0 ? totalSeg / piezas : null
  const porHora = segPorPieza ? 3600 / segPorPieza : null
  return {
    totalSeg,
    segPorPieza,
    porHora,
    porJornada: porHora ? porHora * pos(e.horasNetasJornada) : null,
    terminalesHora: porHora && e.terminalesPorPieza > 0 ? porHora * e.terminalesPorPieza : null,
    vsEstandar: porHora && e.estandarHora > 0 ? porHora / e.estandarHora : null,
    segundosInvalidos: e.segundos >= 60,
  }
}

/* ───────────── Planificador de pedidos (D21:H21 corregido) ───────────── */

export interface EntradaPlan {
  cantidad: number
  estandarHora: number
  operarios: number
  horasNetasJornada: number
  inicio: string // YYYY-MM-DD
  trabajaSabado: boolean
}

export interface ResultadoPlan {
  horasNetas: number | null
  jornadas: number | null
  fin: string | null
}

export function calcularPlan(e: EntradaPlan): ResultadoPlan {
  const capHora = pos(e.estandarHora) * Math.max(1, Math.floor(pos(e.operarios)) || 1)
  if (capHora <= 0 || pos(e.cantidad) <= 0 || pos(e.horasNetasJornada) <= 0) {
    return { horasNetas: null, jornadas: null, fin: null }
  }
  const horasNetas = e.cantidad / capHora
  const jornadas = horasNetas / e.horasNetasJornada
  let fin: string | null = null
  const d = new Date(`${e.inicio}T12:00:00`)
  if (!Number.isNaN(d.getTime())) {
    let restantes = Math.ceil(jornadas - 1e-9)
    // el día de inicio cuenta si es hábil
    const habil = (x: Date) => x.getDay() !== 0 && (e.trabajaSabado || x.getDay() !== 6)
    while (!habil(d)) d.setDate(d.getDate() + 1)
    restantes -= 1
    while (restantes > 0) {
      d.setDate(d.getDate() + 1)
      if (habil(d)) restantes -= 1
    }
    fin = d.toISOString().slice(0, 10)
  }
  return { horasNetas, jornadas, fin }
}

/** Horas productivas de una jornada estándar (8 h − descansos planificados). */
export function horasNetasJornada(s: Pick<Settings, 'jornadaHoras' | 'descansos'>): number {
  return Math.max(0, s.jornadaHoras - s.descansos.reduce((a, d) => a + pos(d.minutos), 0) / 60)
}
