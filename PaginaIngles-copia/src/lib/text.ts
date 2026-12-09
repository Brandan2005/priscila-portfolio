/* Normalización y comparación de respuestas escritas. */

const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, 'i am'],
  [/\b(you|we|they)'re\b/g, '$1 are'],
  [/\b(he|she|it|that|there|what|where|who|how)'s\b/g, '$1 is'],
  [/\b(i|you|we|they)'ve\b/g, '$1 have'],
  [/\b(i|you|he|she|we|they)'d\b/g, '$1 would'],
  [/\b(i|you|he|she|it|we|they)'ll\b/g, '$1 will'],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/\b(is|are|was|were|do|does|did|have|has|had|would|should|could)n't\b/g, '$1 not'],
]

export function normalize(s: string): string {
  let t = s
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”"]/g, '')
    .replace(/[.,!?¿¡;:()…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  for (const [re, to] of CONTRACTIONS) t = t.replace(re, to)
  return t.replace(/\s+/g, ' ').trim()
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]!
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]!
      prev[j] = Math.min(prev[j]! + 1, prev[j - 1]! + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = tmp
    }
  }
  return prev[b.length]!
}

export type Verdict = 'ok' | 'typo' | 'wrong'

/** La diferencia entre dos palabras es gramatical (-s, -ed, -ing, 's, a/an…). */
function grammarDiff(a: string, b: string): boolean {
  const [s, l] = a.length <= b.length ? [a, b] : [b, a]
  if (!l.startsWith(s.slice(0, Math.max(1, s.length - 1)))) return false
  return /^(s|es|d|ed|ing|'s|n)$/.test(l.slice(s.length)) || s.length === l.length
}

/**
 * 'typo' = un error de tipeo en una oración larga: cuenta como correcto pero se avisa.
 * Con strict (palabra sola, corregir errores) no hay tolerancia, y nunca la hay
 * para terminaciones gramaticales: "He work" no es un typo de "He works".
 */
export function judge(input: string, answers: string[], opts: { strict?: boolean } = {}): { verdict: Verdict; best: string } {
  const n = normalize(input)
  let best = answers[0] ?? ''
  let bestD = Infinity
  for (const a of answers) {
    const d = levenshtein(n, normalize(a))
    if (d < bestD) {
      bestD = d
      best = a
    }
  }
  if (bestD === 0) return { verdict: 'ok', best }
  const target = normalize(best)
  const ti = n.split(' ')
  const tb = target.split(' ')
  if (opts.strict || tb.length < 2 || bestD > 1 || ti.length !== tb.length) return { verdict: 'wrong', best }
  const i = tb.findIndex((w, k) => w !== ti[k])
  const wi = ti[i] ?? ''
  const wb = tb[i] ?? ''
  if (wb.length < 5 || grammarDiff(wi, wb)) return { verdict: 'wrong', best }
  return { verdict: 'typo', best }
}

export const countWords = (s: string): number => (s.trim().match(/[\p{L}\p{N}'’-]+/gu) ?? []).length

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export const sample = <T,>(arr: T[], n: number): T[] => shuffle(arr).slice(0, n)

/** Parte una oración en fichas para ordenar, dejando la puntuación pegada. */
export const tokens = (s: string): string[] => s.split(/\s+/).filter(Boolean)

export const todayKey = (d = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const daysUntil = (date: string): number => Math.ceil((new Date(`${date}T12:00:00`).getTime() - Date.now()) / 86_400_000)
