import type { Pieza, Settings } from './types'

/**
 * Catálogo inicial tomado de las hojas extruccion / agrafado / DESPUNTE / CORTE del Excel.
 * Correcciones: se unificaron "5X035" y "5X0,35" (estaban duplicados) y se normalizaron nombres.
 */
type P = Omit<Pieza, 'id' | 'activa'>
const base: P[] = [
  { proceso: 'General', nombre: 'Pieza hoja Producción', unidad: 'piezas', estandarHora: 300 },

  { proceso: 'Extrusión', nombre: '1x0,35', unidad: 'metros', estandarHora: 3500 },
  { proceso: 'Extrusión', nombre: '1x0,50', unidad: 'metros', estandarHora: 3500 },
  { proceso: 'Extrusión', nombre: '2x0,35', unidad: 'metros', estandarHora: 3000 },
  { proceso: 'Extrusión', nombre: '2x0,35 + 2x0,75', unidad: 'metros', estandarHora: 2500 },
  { proceso: 'Extrusión', nombre: '2x0,75 Tacho', unidad: 'metros', estandarHora: 4000 },
  { proceso: 'Extrusión', nombre: '3x0,35', unidad: 'metros', estandarHora: 2000 },
  { proceso: 'Extrusión', nombre: '4x0,35', unidad: 'metros', estandarHora: 2000 },
  { proceso: 'Extrusión', nombre: '5x0,35', unidad: 'metros', estandarHora: 2000 },
  { proceso: 'Extrusión', nombre: '9x0,50', unidad: 'metros', estandarHora: 1000 },

  { proceso: 'Agrafado', nombre: 'Terminales sueltos', unidad: 'piezas', estandarHora: 260 },
  { proceso: 'Agrafado', nombre: 'Enganche BR 56485 PA 540', unidad: 'piezas', estandarHora: 130 },

  { proceso: 'Despunte', nombre: '5x0,35', medida: 1600, unidad: 'piezas', estandarHora: 1200 },
  { proceso: 'Despunte', nombre: '2x0,35 + 2x0,75', medida: 400, unidad: 'piezas', estandarHora: 900 },
  { proceso: 'Despunte', nombre: '9x0,50', medida: 1550, unidad: 'piezas', estandarHora: 600 },
  { proceso: 'Despunte', nombre: '2x0,75', medida: 1600, unidad: 'piezas', estandarHora: 1400 },
  { proceso: 'Despunte', nombre: '1x0,50', medida: 1000, unidad: 'piezas', estandarHora: 1500 },
  { proceso: 'Despunte', nombre: '4x0,35', medida: 2600, unidad: 'piezas', estandarHora: 1200 },

  { proceso: 'Corte', nombre: '1x0,50', medida: 1000, unidad: 'piezas', estandarHora: 1000 },
  { proceso: 'Corte', nombre: '2x0,35 + 2x0,75', medida: 400, unidad: 'piezas', estandarHora: 900 },
  { proceso: 'Corte', nombre: '2x0,50 Komax', medida: 5000, unidad: 'piezas', estandarHora: 800 },
  { proceso: 'Corte', nombre: '2x0,75', medida: 1600, unidad: 'piezas', estandarHora: 1000 },
  { proceso: 'Corte', nombre: '2x0,75 Komax', medida: 4000, unidad: 'piezas', estandarHora: 1000 },
  { proceso: 'Corte', nombre: '4x0,35', medida: 2600, unidad: 'piezas', estandarHora: 450 },
  { proceso: 'Corte', nombre: '5x0,35', medida: 1600, unidad: 'piezas', estandarHora: 400 },
  { proceso: 'Corte', nombre: '9x0,50', medida: 1550, unidad: 'piezas', estandarHora: 250 },
]

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export const PIEZAS_INICIALES: Pieza[] = base.map((p) => ({
  ...p,
  medida: p.medida ?? null,
  id: `${slug(p.proceso)}-${slug(p.nombre)}`,
  activa: true,
}))

export const SETTINGS_VERSION = 5

/** Categoría pedida en nov. 2026 (naranja). Se puede cambiar en Fijos → Listas. */
export const IMPRODUCTIVO = {
  id: 'improductivo',
  nombre: 'Improductivo',
  color: '#FF9900',
  explica: 'Vino, pero el tiempo fue improductivo. No es falta y no cuenta para el promedio.',
  falta: false,
  conPct: false,
  activa: true,
}

export const SETTINGS_INICIALES: Settings = {
  version: SETTINGS_VERSION,
  turnoEntrada: '07:30',
  turnoSalida: '16:30',
  jornadaHoras: 9,
  trabajaSabado: false,
  // Sin desayuno; almuerzo de 45 minutos
  descansos: [{ id: 'almuerzo', nombre: 'Almuerzo', minutos: 45, hora: '12:00' }],
  costoHora: 0,
  moneda: 'ARS',
  // Meta: 90 % o más = "alcanzó" (verde); menos = "no alcanzó" (amarillo = verde → sólo dos colores)
  umbralVerde: 90,
  umbralAmarillo: 90,
  categoriasPropias: [IMPRODUCTIVO],
  textosEstados: {},
  motivosParada: [
    'Falta de material',
    'Máquina / falla mecánica',
    'Cambio de herramienta / matriz',
    'Ajuste / puesta a punto',
    'Control de calidad',
    'Corte de luz',
    'Otro',
  ],
  tiposFalla: ['Corte fuera de medida', 'Terminal mal crimpado', 'Pelado incorrecto', 'Material defectuoso', 'Armado incorrecto', 'Otro'],
  motivosAusencia: ['Falta sin aviso', 'Falta con aviso', 'Enfermedad', 'Vacaciones', 'Licencia', 'Suspensión'],
  puestos: [],
}

/** Completa y migra una configuración guardada con versiones anteriores. */
export function migrarSettings(s: Partial<Settings> | undefined): Settings {
  const base = { ...SETTINGS_INICIALES, ...(s ?? {}) }
  if (!s || (s.version ?? 1) < 2) {
    // v1 tenía jornada 07:00–15:00 con desayuno 15 + almuerzo 30 → nuevo horario de la planta
    base.turnoEntrada = SETTINGS_INICIALES.turnoEntrada
    base.turnoSalida = SETTINGS_INICIALES.turnoSalida
    base.jornadaHoras = SETTINGS_INICIALES.jornadaHoras
    base.descansos = SETTINGS_INICIALES.descansos
    base.version = SETTINGS_VERSION
  }
  if (!s || (s.version ?? 1) < 3) {
    // v3: la meta pasa a 95 % con dos resultados (alcanzó / no alcanzó)
    base.umbralVerde = 95
    base.umbralAmarillo = 95
    base.version = SETTINGS_VERSION
  }
  if (!s || (s.version ?? 1) < 4) {
    // v4: con 95 % casi todos quedaban en rojo → la meta baja a 90 %
    base.umbralVerde = 90
    base.umbralAmarillo = 90
    base.version = SETTINGS_VERSION
  }
  if (!s || (s.version ?? 1) < 5) {
    // v5: nueva categoría "Improductivo" (naranja) y categorías editables en Fijos → Listas
    const propias = base.categoriasPropias ?? []
    base.categoriasPropias = propias.some((c) => c.id === IMPRODUCTIVO.id) ? propias : [...propias, IMPRODUCTIVO]
    base.textosEstados = base.textosEstados ?? {}
    base.version = SETTINGS_VERSION
  }
  return base
}
