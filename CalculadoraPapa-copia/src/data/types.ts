export type Proceso = 'Extrusión' | 'Agrafado' | 'Despunte' | 'Corte' | 'General'
export const PROCESOS: Proceso[] = ['Extrusión', 'Agrafado', 'Despunte', 'Corte', 'General']

export type Unidad = 'piezas' | 'metros'

/** Dato FIJO: estándar de cada pieza (sale de las hojas extruccion/agrafado/DESPUNTE/CORTE). */
export interface Pieza {
  id: string
  proceso: Proceso
  nombre: string
  medida?: number | null
  unidad: Unidad
  /** Cantidad que se espera por hora de trabajo efectivo. */
  estandarHora: number
  activa: boolean
}

/** Descanso planificado (desayuno, almuerzo…). `hora` permite marcarlo solo si cae dentro del turno. */
export interface DescansoPlan {
  id: string
  nombre: string
  minutos: number
  hora: string // "HH:MM"
}

export interface DescansoTomado {
  id: string
  nombre: string
  minutos: number
  tomado: boolean
}

/** Parada NO planificada: es pérdida de producción. */
export interface Parada {
  id: string
  motivo: string
  minutos: number
}

/** Operario de la planta (son ~250: se guardan como colección, no como lista dentro de la configuración). */
export interface Operario {
  id: string
  nombre: string
  legajo?: string
  activo: boolean
  /** Sección / sector (ej. la planilla de producción del Excel). */
  sector?: string
  /** false = no cuenta para el promedio del sector (ej. trabaja en otra cosa). Por defecto true. */
  productivo?: boolean
  creado: number
}

/** Cómo fue el día de un operario (en el Excel eran los colores de cada celda). */
export type EstadoDia =
  | 'produccion'
  | 'falta'
  | 'vacaciones'
  | 'sin_produccion'
  | 'trabajos_varios'
  | 'sin_trabajo'
  | 'problemas'
  | 'nuevo'
  | 'no_trabajo'
  | 'otro'
  // Categorías propias creadas en Fijos → Listas (ej.: "improductivo")
  | (string & {})

/** Categoría del día creada en Fijos → Listas (además de las de la planilla). */
export interface CategoriaPropia {
  id: string
  nombre: string
  /** Color del cuadrito (no puede repetirse con otra categoría) */
  color: string
  explica: string
  /** ¿Cuenta como falta? */
  falta: boolean
  /** ¿Se le puede cargar el % del día? */
  conPct: boolean
  /** Las categorías no se borran: se dejan de usar (desaparecen de la lista para cargar) */
  activa: boolean
}

/** Dato que se carga A MANO cada día. */
export interface Registro {
  id: string
  fecha: string // YYYY-MM-DD
  operario: string
  operarioId?: string
  puesto?: string
  /** true = ese día no vino. No suma ni resta al cumplimiento; cuenta en Asistencia. (Se mantiene por compatibilidad: estadoDia = 'falta') */
  ausente?: boolean
  motivoAusencia?: string
  /** Estado del día. Si no está: 'produccion' (o 'falta' si ausente). */
  estadoDia?: EstadoDia
  /** % cargado directo (100 = 100 %), sin piezas: carga rápida o importado del Excel. */
  cumplimientoDirecto?: number
  /** Color que tenía la celda en el Excel original (para estados sin leyenda). */
  colorOriginal?: string
  /** De dónde vino el registro (ej. "excel-2026"). */
  origen?: string
  piezaId: string
  piezaNombre: string
  proceso: Proceso
  unidad: Unidad
  /** Copia del estándar al momento de guardar: así el historial no cambia si se edita el catálogo. */
  estandarHora: number
  entrada: string // HH:MM
  salida: string // HH:MM
  descansos: DescansoTomado[]
  paradas: Parada[]
  buenas: number
  /** Piezas con falla / descarte (no suman al cumplimiento; sí a la calidad) */
  defectuosas: number
  /** Qué tipo de falla tuvieron (de la lista de Fijos → Jornada → Listas) */
  tipoFalla?: string
  notas?: string
  /** Mandado a la papelera (fecha). Sólo lo usa la importación al reemplazar un día; nunca se borra nada. */
  anulado?: number
  /** Tanda de importación (archivo + fecha), para poder identificar todo lo que entró junto */
  lote?: string
  demo?: boolean
  creado: number
  actualizado: number
}

/**
 * Copia de cómo estaba algo ANTES de cambiarlo. Se guarda sola en cada modificación.
 * Es un archivo que sólo crece: no se puede modificar ni borrar (ver firestore.rules).
 */
export interface Version {
  id: string
  coleccion: 'registros' | 'operarios' | 'piezas' | 'config'
  docId: string
  /** El documento como estaba antes del cambio */
  antes: unknown
  /** Cuándo se reemplazó */
  guardado: number
  /** Por qué: "corrección", "importación de Excel", "papelera"… */
  motivo?: string
}

export interface Settings {
  /** Versión del esquema de configuración (para migrar valores por defecto). */
  version?: number
  /** Horario habitual que aparece por defecto al cargar. */
  turnoEntrada: string
  turnoSalida: string
  /** Horas de presencia de una jornada normal (07:30 → 16:30 = 9 h). */
  jornadaHoras: number
  trabajaSabado: boolean
  motivosAusencia: string[]
  descansos: DescansoPlan[]
  costoHora: number
  moneda: string
  umbralVerde: number // % a partir del cual "cumplió"
  umbralAmarillo: number // % a partir del cual "cerca"
  motivosParada: string[]
  /** Tipos de falla para las piezas defectuosas (se eligen al cargar) */
  tiposFalla: string[]
  /** Obsoleto: los operarios ahora viven en su propia colección. Se migra solo. */
  operarios?: string[]
  puestos: string[]
  /** Categorías del día agregadas en Fijos → Listas */
  categoriasPropias?: CategoriaPropia[]
  /** Nombre y explicación cambiados de las categorías de la planilla (el color de esas no cambia) */
  textosEstados?: Record<string, { nombre?: string; explica?: string; activa?: boolean }>
}
