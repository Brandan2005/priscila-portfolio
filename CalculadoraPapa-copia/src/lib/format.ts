const nf0 = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })
const nf1 = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })
const nf2 = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2, minimumFractionDigits: 2 })

export const n0 = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? '—' : nf0.format(v))
export const n1 = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? '—' : nf1.format(v))
export const n2 = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? '—' : nf2.format(v))
export const pct = (v: number | null | undefined, dec = 1) =>
  v == null || !Number.isFinite(v)
    ? '—'
    : `${new Intl.NumberFormat('es-AR', { maximumFractionDigits: dec, minimumFractionDigits: dec }).format(v * 100)} %`

export const plata = (v: number, moneda = 'ARS') =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: moneda, maximumFractionDigits: 0 }).format(v)

/** 95 → "1 h 35 min" */
export function duracion(min: number | null | undefined): string {
  if (min == null || !Number.isFinite(min)) return '—'
  const neg = min < 0
  const m = Math.round(Math.abs(min))
  const h = Math.floor(m / 60)
  const r = m % 60
  const s = h > 0 ? (r > 0 ? `${h} h ${r} min` : `${h} h`) : `${r} min`
  return neg ? `−${s}` : s
}

export const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

export function fechaLarga(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

export const hoyISO = () => {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const ahoraHHMM = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export const unidadCorta = (u: 'piezas' | 'metros') => (u === 'metros' ? 'm' : 'pz')
