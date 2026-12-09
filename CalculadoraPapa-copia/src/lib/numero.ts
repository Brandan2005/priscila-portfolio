/**
 * Limpia lo que se escribe en un campo numérico:
 * - sólo dígitos y UNA coma o punto decimal (en Argentina se usa la coma)
 * - saca los ceros a la izquierda: "020" → "20", "00" → "0", pero "0,5" queda
 */
export function limpiarNumero(t: string): string {
  let s = t.replace(/[^\d.,]/g, '')
  const i = s.search(/[.,]/)
  if (i >= 0) s = s.slice(0, i + 1) + s.slice(i + 1).replace(/[.,]/g, '')
  s = s.replace(/^0+(?=\d)/, '')
  return s
}
export const aNumero = (s: string): number | '' => {
  if (s === '' || s === ',' || s === '.') return ''
  const n = Number(s.replace(',', '.'))
  return Number.isFinite(n) ? n : ''
}

/**
 * Máscara de hora mientras se escribe, para el teclado numérico del celular (que no tiene ":").
 * Se escriben sólo números y los dos puntos aparecen solos:
 *   "1630" → "16:30"   "730" → "7:30"   "0730" → "07:30"   "9" → "9"
 * Si la primera cifra no puede ser de una hora de dos dígitos (3–9, o 2 seguido de 4–9), la hora es de un dígito.
 */
export function mascaraHora(t: string): string {
  const d = t.replace(/\D/g, '')
  if (!d) return ''
  const unDigito = Number(d[0]) >= 3 || (d[0] === '2' && d.length > 1 && Number(d[1]) >= 4)
  const largoHora = unDigito ? 1 : 2
  const h = d.slice(0, largoHora)
  const m = d.slice(largoHora, largoHora + 2)
  return d.length > largoHora ? `${h}:${m}` : h
}
