/* Agrupa líneas de OCR en bloques de lectura. Funciones puras, sin dependencias del navegador. */
import type { OcrBlock, OcrWord } from '@/lib/db'

export interface OcrLine {
  words: OcrWord[]
  conf: number
}

const box = (ws: OcrWord[]) => {
  const x = Math.min(...ws.map((w) => w.x))
  const y = Math.min(...ws.map((w) => w.y))
  return { x, y, w: Math.max(...ws.map((w) => w.x + w.w)) - x, h: Math.max(...ws.map((w) => w.y + w.h)) - y }
}

/** Descarta el ruido que el OCR inventa sobre las ilustraciones. */
export function isRealLine(l: OcrLine): boolean {
  const text = l.words.map((w) => w.t).join(' ')
  const letters = (text.match(/[A-Za-z]/g) ?? []).length
  if (letters < 2) return false
  if (l.conf < 55) return false
  if (letters / text.length < 0.6) return false
  // Palabras reales: al menos una de 3+ letras seguidas
  const real = l.words.filter((w) => /[a-zA-Z]{3,}/.test(w.t) || /^(a|I|is|he|in|on|at|to|we|my|it|no|go|do|of|up|be|me|so|or|an|am|us)[,.!?'’]*$/i.test(w.t)).length
  return real / l.words.length >= 0.6
}

interface Item extends ReturnType<typeof box> {
  line: OcrLine
}

/** Une líneas vecinas: mismo tamaño de letra, poca distancia y columnas que se solapan. */
export function clusterLines(lines: OcrLine[]): OcrBlock[] {
  const items: Item[] = lines.map((l) => ({ ...box(l.words), line: l })).sort((a, b) => a.y - b.y)
  const parent = items.map((_, i) => i)
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)))
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i]!
      const b = items[j]!
      const gap = b.y - (a.y + a.h)
      const h = Math.max(a.h, b.h)
      if (gap > h * 1.1) break
      const overlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
      const narrow = Math.min(a.w, b.w)
      const similar = Math.min(a.h, b.h) / h > 0.62
      if (gap > -h * 0.5 && similar && overlap > narrow * 0.4) parent[find(j)] = find(i)
    }
  }
  const groups = new Map<number, Item[]>()
  items.forEach((it, i) => {
    const r = find(i)
    groups.set(r, [...(groups.get(r) ?? []), it])
  })
  return [...groups.values()].map((g) => {
    const ordered = g.sort((a, b) => a.y - b.y)
    const words = ordered.flatMap((x) => x.line.words)
    return { ...box(words), text: ordered.map((x) => x.line.words.map((w) => w.t).join(' ')).join('\n'), words }
  })
}

const ACTIVITY = /BEFORE READING|READING CHECK|WORD WORK|GUESS WHAT|GRAMMAR CHECK|PROJECTS?\b|Tick the boxes|true or false|complete the sentences|Use the words/i

/** Marca lo que no es narración: glosarios al pie, números de página y mitades de actividades. */
export function markAsides(blocks: OcrBlock[], aspect: number): OcrBlock[] {
  const heights = blocks.flatMap((b) => b.words.map((w) => w.h)).sort((a, b) => a - b)
  const median = heights[Math.floor(heights.length / 2)] ?? 0.02
  const spread = aspect > 1.15
  const side = (b: OcrBlock) => (spread ? (b.x + b.w / 2 > 0.5 ? 1 : 0) : 0)
  const halves = [0, 1].map((s) => blocks.filter((b) => side(b) === s).map((b) => b.text).join(' '))
  return blocks.map((b) => {
    const avg = b.words.reduce((s, w) => s + w.h, 0) / Math.max(b.words.length, 1)
    const footnote = b.y > 0.78 && avg < median * 0.92
    const edge = b.y + b.h < 0.04 || b.y > 0.965
    const glossary = b.y > 0.78 && /^[a-z]/.test(b.text)
    const activity = ACTIVITY.test(halves[side(b)] ?? '')
    return footnote || edge || glossary || activity ? { ...b, aside: true } : b
  })
}
