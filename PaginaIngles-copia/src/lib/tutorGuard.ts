/* Control de calidad de lo que dice la IA: el inglés tiene que estar perfecto.
   Si algo falla, el tutor usa su respuesta propia, escrita a mano. */
import { deepIssues } from './grammarCheck'
import { moderate } from './moderation'
import { checkWriting } from './writingCheck'

/** Motivo por el que no sirve, o undefined si se puede mostrar. */
export function quickReject(s: string): string | undefined {
  if (!s || s.length < 6) return 'vacía'
  if (s.length > 320) return 'larga'
  if (/[áéíóúñ¿¡]/i.test(s) || /\b(que|pero|para|tengo|hola)\b/i.test(s)) return 'español'
  if (/[一-鿿぀-ヿЀ-ӿ]/.test(s)) return 'otro idioma'
  if (/\b(as an ai|language model|I cannot help)\b/i.test(s)) return 'robótica'
  if (moderate(s).flag !== 'ok') return 'moderación'
  if (checkWriting(s).length) return 'gramática'
  return undefined
}

/** Revisión completa con el corrector abierto (Harper). */
export async function approved(s: string): Promise<boolean> {
  if (quickReject(s)) return false
  const issues = await deepIssues(s)
  // Los nombres propios y palabras del tema pueden no estar en el diccionario.
  return !issues.some((i) => !/Revisá cómo se escribe/.test(i.msg))
}
