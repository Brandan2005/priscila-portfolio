/**
 * "Planilla del mes": la misma vista que la hoja mensual del Excel PRODUCCION 2026
 * (operario × día, con el % y el color del estado), pero armada sola con lo que se carga.
 * La usan la pantalla Asistencia → Planilla, el Dashboard y la descarga en Excel.
 */
import type { EstadoDia, Operario, Registro, Settings } from '../data/types'
import { calcularFilas, type Fila } from './agg'
import { estadoDeRegistro, INFO_ESTADO, tieneProduccion } from './estados'

export interface DiaPlanilla {
  fecha: string // YYYY-MM-DD
  dia: number
  dow: number // 0 domingo … 6 sábado
}

export interface CeldaPlanilla {
  estado: EstadoDia
  /** % del día (100 = 100 %); sólo si hubo producción */
  valor: number | null
  color: string
  regs: Registro[]
}

export interface FilaPlanilla {
  clave: string
  nombre: string
  operario?: Operario
  celdas: Record<string, CeldaPlanilla>
  /** Promedio de los % del mes (como la columna % del Excel) */
  promedio: number | null
  diasProduccion: number
  conteo: Partial<Record<EstadoDia, number>>
}

export interface Planilla {
  anio: number
  mes: number // 1-12
  dias: DiaPlanilla[]
  filas: FilaPlanilla[]
  /** Promedio de todos los días con producción (todos pesan igual) */
  promedioDias: number | null
  /** Promedio de los promedios de cada operario (como calculaba la planilla del Excel) */
  promedioDePromedios: number | null
  conteo: Partial<Record<EstadoDia, number>>
  operariosConProduccion: number
  /** Horas productivas disponibles: operarios con producción × horas netas × días trabajados */
  horasDisponibles: number
}

const claveOp = (r: Registro) => r.operarioId ?? `nombre:${r.operario}`

export const MESES_LARGOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

/** Junta varios registros del mismo día (ej. dos piezas) en una celda: % ponderado por tiempo productivo. */
function celdaDe(filas: Fila[]): CeldaPlanilla {
  const prod = filas.filter((f) => tieneProduccion(f.reg))
  if (prod.length) {
    const plan = prod.reduce((a, f) => a + f.r.planificadoMin, 0)
    const gan = prod.reduce((a, f) => a + (f.r.cumplimiento ?? 0) * f.r.planificadoMin, 0)
    const valor = plan > 0 ? (gan / plan) * 100 : null
    // "Produjo", o "Primera vez" / "Problemas" con % (se ve el número sobre su color)
    const estado = estadoDeRegistro(prod[0].reg)
    return { estado, valor, color: INFO_ESTADO[estado].color, regs: prod.map((f) => f.reg) }
  }
  const reg = filas[0].reg
  const estado = estadoDeRegistro(reg)
  return { estado, valor: null, color: reg.colorOriginal ?? INFO_ESTADO[estado].color, regs: filas.map((f) => f.reg) }
}

const prom = (xs: number[]) => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : null)

export function construirPlanilla(
  registros: Registro[],
  operarios: Operario[],
  settings: Settings,
  anio: number,
  mes: number,
  horasNetas: number,
): Planilla {
  const pref = `${anio}-${String(mes).padStart(2, '0')}-`
  const delMes = registros.filter((r) => r.fecha.startsWith(pref))
  const filasCalc = calcularFilas(delMes, settings)

  // Días: los días hábiles en que alguien cargó algo (si nadie cargó, no se trabajó)
  const fechasConDatos = new Set(delMes.map((r) => r.fecha))
  const dias: DiaPlanilla[] = []
  const ultimo = new Date(anio, mes, 0).getDate()
  for (let d = 1; d <= ultimo; d++) {
    const fecha = `${pref}${String(d).padStart(2, '0')}`
    if (fechasConDatos.has(fecha)) dias.push({ fecha, dia: d, dow: new Date(`${fecha}T12:00:00`).getDay() })
  }

  // Agrupar por operario y día
  const porOp = new Map<string, Map<string, Fila[]>>()
  const nombres = new Map<string, string>()
  for (const f of filasCalc) {
    const k = claveOp(f.reg)
    nombres.set(k, f.reg.operario)
    const m = porOp.get(k) ?? new Map<string, Fila[]>()
    m.set(f.reg.fecha, [...(m.get(f.reg.fecha) ?? []), f])
    porOp.set(k, m)
  }

  const opPorId = new Map(operarios.map((o) => [o.id, o]))
  const filas: FilaPlanilla[] = [...porOp.entries()].map(([k, m]) => {
    const celdas: Record<string, CeldaPlanilla> = {}
    const conteo: Partial<Record<EstadoDia, number>> = {}
    const valores: number[] = []
    for (const [fecha, fs] of m) {
      const c = celdaDe(fs)
      celdas[fecha] = c
      conteo[c.estado] = (conteo[c.estado] ?? 0) + 1
      if (c.valor != null) valores.push(c.valor)
    }
    const operario = k.startsWith('nombre:') ? undefined : opPorId.get(k)
    return { clave: k, nombre: operario?.nombre ?? nombres.get(k) ?? k, operario, celdas, promedio: prom(valores), diasProduccion: valores.length, conteo }
  })
  // Orden: los que cuentan para el promedio primero, después por nombre
  filas.sort((a, b) => Number(a.operario?.productivo === false) - Number(b.operario?.productivo === false) || a.nombre.localeCompare(b.nombre, 'es'))

  const cuentan = filas.filter((f) => f.operario?.productivo !== false)
  const todosValores = cuentan.flatMap((f) => Object.values(f.celdas).filter((c) => c.valor != null).map((c) => c.valor as number))
  const conteo: Partial<Record<EstadoDia, number>> = {}
  filas.forEach((f) => Object.entries(f.conteo).forEach(([e, n]) => (conteo[e as EstadoDia] = (conteo[e as EstadoDia] ?? 0) + (n ?? 0))))
  const operariosConProduccion = cuentan.filter((f) => f.diasProduccion > 0).length
  const diasTrabajados = dias.length

  return {
    anio,
    mes,
    dias,
    filas,
    promedioDias: prom(todosValores),
    promedioDePromedios: prom(cuentan.filter((f) => f.promedio != null).map((f) => f.promedio as number)),
    conteo,
    operariosConProduccion,
    horasDisponibles: operariosConProduccion * horasNetas * diasTrabajados,
  }
}

export interface ResumenMes {
  mes: number
  nombre: string
  diasTrabajados: number
  operarios: number
  promedioDias: number | null
  promedioDePromedios: number | null
  faltas: number
  vacaciones: number
  sinProduccion: number
  otros: number
  horasDisponibles: number
}

/** Una fila por mes del año (como la hoja PROMEDIO del Excel, pero sin #REF!). */
export function resumenAnual(registros: Registro[], operarios: Operario[], settings: Settings, anio: number, horasNetas: number): { meses: ResumenMes[]; planillas: Planilla[] } {
  const planillas: Planilla[] = []
  const meses: ResumenMes[] = []
  for (let m = 1; m <= 12; m++) {
    const p = construirPlanilla(registros, operarios, settings, anio, m, horasNetas)
    if (!p.dias.length) continue
    planillas.push(p)
    const c = p.conteo
    meses.push({
      mes: m,
      nombre: MESES_LARGOS[m - 1],
      diasTrabajados: p.dias.length,
      operarios: p.operariosConProduccion,
      promedioDias: p.promedioDias,
      promedioDePromedios: p.promedioDePromedios,
      faltas: c.falta ?? 0,
      vacaciones: c.vacaciones ?? 0,
      sinProduccion: (c.sin_produccion ?? 0) + (c.trabajos_varios ?? 0) + (c.sin_trabajo ?? 0) + (c.problemas ?? 0),
      otros: (c.nuevo ?? 0) + (c.no_trabajo ?? 0) + (c.otro ?? 0),
      horasDisponibles: p.horasDisponibles,
    })
  }
  return { meses, planillas }
}
