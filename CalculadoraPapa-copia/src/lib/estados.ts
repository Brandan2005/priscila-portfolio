import type { EstadoDia, Registro, Settings } from '../data/types'

export interface InfoEstado {
  id: EstadoDia
  nombre: string
  corto: string
  /** Color de la celda (mismo que en el Excel, salvo "nuevo", que en el Excel estaba repetido) */
  color: string
  /** Color del texto sobre ese fondo */
  texto: string
  /** Hubo producción (cuenta para el %) */
  produce: boolean
  /** Es una ausencia (cuenta como falta) */
  falta: boolean
  /** Trabajó: se le puede cargar el % (o la cantidad) aunque no sea "Produjo" normal */
  conPct: boolean
  /** Qué significa, en una frase, para la leyenda */
  explica: string
  /** Creada en Fijos → Listas (se le puede cambiar el color) */
  propia?: boolean
  /** Se le cambió el nombre en Fijos */
  renombrado?: boolean
  /** false = ya no aparece para elegir al cargar (no se borra) */
  activa?: boolean
}

/**
 * Estados del día, tomados de la leyenda de la planilla PRODUCCION 2026.
 * En el Excel "Problemas al fabricar" y "Primera vez / nuevo" tenían el mismo violeta: acá "nuevo" tiene su propio color.
 */
export const ESTADOS: InfoEstado[] = [
  { id: 'produccion', nombre: 'Produjo', corto: 'Produjo', color: '#FFFFFF', texto: '#1C1A17', produce: true, falta: false, conPct: true, explica: 'Trabajó y produjo. El número es su % del día (100 = hizo lo que tenía que hacer).' },
  { id: 'falta', nombre: 'Faltó / ausente', corto: 'Faltó', color: '#FF0000', texto: '#FFFFFF', produce: false, falta: true, conPct: false, explica: 'No vino a trabajar. Suma en el contador de faltas.' },
  { id: 'vacaciones', nombre: 'Vacaciones', corto: 'Vacac.', color: '#008080', texto: '#FFFFFF', produce: false, falta: false, conPct: false, explica: 'Está de vacaciones. No es falta y no cuenta para el promedio.' },
  { id: 'sin_produccion', nombre: 'Sin producción', corto: 'Sin prod.', color: '#FFFF00', texto: '#1C1A17', produce: false, falta: false, conPct: false, explica: 'Vino, pero ese día no hizo trabajo medible (no se le pone %). No es falta.' },
  { id: 'trabajos_varios', nombre: 'Trabajos varios (sin producción)', corto: 'Trab. varios', color: '#333399', texto: '#FFFFFF', produce: false, falta: false, conPct: false, explica: 'Vino e hizo otras tareas (limpieza, ayuda, armado de otra cosa). No cuenta para el promedio.' },
  { id: 'sin_trabajo', nombre: 'Sin trabajo', corto: 'Sin trabajo', color: '#993300', texto: '#FFFFFF', produce: false, falta: false, conPct: false, explica: 'Vino, pero no había trabajo para darle (falta de material o de pedidos).' },
  { id: 'problemas', nombre: 'Problemas al fabricar', corto: 'Problemas', color: '#800080', texto: '#FFFFFF', produce: false, falta: false, conPct: true, explica: 'Trabajó, pero hubo problemas al fabricar (máquina, material, calidad). Se le puede cargar el % del día si se tiene.' },
  { id: 'nuevo', nombre: 'Primera vez / nuevo', corto: 'Nuevo', color: '#C792EA', texto: '#1C1A17', produce: false, falta: false, conPct: true, explica: 'Es su primera vez en esa tarea: está aprendiendo. Se le puede cargar el % del día si se tiene.' },
  { id: 'no_trabajo', nombre: 'Viernes no trabajó', corto: 'No trabajó', color: '#FF8080', texto: '#1C1A17', produce: false, falta: false, conPct: false, explica: 'Viernes que no se trabajó (no es falta del operario).' },
  { id: 'otro', nombre: 'Otro (sin leyenda)', corto: 'Otro', color: '#C0C0C0', texto: '#1C1A17', produce: false, falta: false, conPct: false, explica: 'Color que estaba en el Excel pero no en la leyenda. Hay que preguntar qué significa.' },
]

/** Las de la planilla, tal como vienen (para volver a armar la lista cuando cambia la configuración) */
export const ESTADOS_BASE: readonly InfoEstado[] = ESTADOS.map((e) => ({ ...e }))
const BASE = ESTADOS_BASE

const tabla: Record<string, InfoEstado> = Object.fromEntries(ESTADOS.map((e) => [e.id, e]))
/** Info de cada estado. Si llega uno desconocido (por ej. antes de leer la configuración), se muestra como "Otro". */
export const INFO_ESTADO = new Proxy(tabla, { get: (t, k: string) => t[k] ?? t.otro }) as Record<EstadoDia, InfoEstado>

/** Texto oscuro o claro según el fondo */
export function textoSobre(color: string): string {
  const h = color.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.6 ? '#1C1A17' : '#FFFFFF'
}

/**
 * Arma la lista de estados con la configuración: textos cambiados y categorías propias (Fijos → Listas).
 * Se llama cada vez que cambia la configuración. Las listas se actualizan en el lugar, así todas las pantallas las ven.
 */
export function aplicarCategorias(s: Pick<Settings, 'categoriasPropias' | 'textosEstados'>) {
  const textos = s.textosEstados ?? {}
  const base = BASE.map((e) => {
    const t = textos[e.id]
    const fijo = e.id === 'produccion' || e.id === 'falta' || e.id === 'otro'
    return {
      ...e,
      nombre: t?.nombre?.trim() || e.nombre,
      corto: t?.nombre?.trim() || e.corto,
      explica: t?.explica?.trim() || e.explica,
      renombrado: !!t?.nombre?.trim(),
      activa: fijo ? true : t?.activa !== false,
    }
  })
  const propias: InfoEstado[] = (s.categoriasPropias ?? []).map((c) => ({
    id: c.id,
    nombre: c.nombre,
    corto: c.nombre,
    color: c.color,
    texto: textoSobre(c.color),
    produce: false,
    falta: c.falta,
    conPct: c.conPct,
    explica: c.explica,
    propia: true,
    activa: c.activa,
  }))
  // "Otro (sin leyenda)" queda siempre al final
  const todos = [...base.filter((e) => e.id !== 'otro'), ...propias, ...base.filter((e) => e.id === 'otro')]
  ESTADOS.splice(0, ESTADOS.length, ...todos)
  for (const k of Object.keys(tabla)) delete tabla[k]
  todos.forEach((e) => (tabla[e.id] = e))
  ESTADOS_ELEGIBLES.splice(0, ESTADOS_ELEGIBLES.length, ...todos.filter((e) => e.id !== 'otro' && e.activa !== false))
}

/** Colores que ya usa alguna categoría (no se pueden elegir para otra) */
export const coloresEnUso = () => new Map(ESTADOS.map((e) => [e.color.toUpperCase(), e.nombre]))

/** Estado del día de un registro (los registros viejos sólo tenían "ausente"). */
export function estadoDeRegistro(r: Pick<Registro, 'estadoDia' | 'ausente'>): EstadoDia {
  return r.estadoDia ?? (r.ausente ? 'falta' : 'produccion')
}

/**
 * ¿El registro tiene producción (entra al cumplimiento)?
 * "Produjo" siempre; "Primera vez / nuevo" y "Problemas al fabricar" sólo si se les cargó el % o la cantidad.
 */
export const tieneProduccion = (r: Pick<Registro, 'estadoDia' | 'ausente'> & Partial<Pick<Registro, 'cumplimientoDirecto' | 'buenas'>>) => {
  const e = INFO_ESTADO[estadoDeRegistro(r)]
  return e.produce || (e.conPct && (r.cumplimientoDirecto != null || (r.buenas ?? 0) > 0))
}

/** Estados que se pueden elegir al cargar (sin "otro", que sólo viene del Excel) */
export const ESTADOS_ELEGIBLES = ESTADOS.filter((e) => e.id !== 'otro')
