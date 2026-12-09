/* Camino por pasos: cada lección se parte en actividades cortas, en el orden en que
   enseña una profesora: entender, practicar, usar y repasar. Cada paso es un círculo. */
import type { Exercise, Lesson, Word, WritingTask } from '@/content/types'
import { activitySteps } from './activities'
import { shuffle } from './text'

export type MicroKind = 'read' | 'grammar' | 'words' | 'sound' | 'build' | 'ear' | 'mouth' | 'pen' | 'star'

export interface Micro {
  key: string
  title: string
  hint: string
  kind: MicroKind
  /** Pantalla propia de la lección. Si no hay, es una tanda de ejercicios. */
  route?: string
  items?: Exercise[]
  /** Consigna de escritura propia del paso. */
  task?: WritingTask
}

const MAX = 8
const MIN = 3
const short = (s: string) => s.split(/\s+/).length <= 11
const chunks = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))

function wordSet(ws: Word[]): Exercise[] {
  const out: Exercise[] = []
  const usable = ws.filter((w, i) => w.es && ws.findIndex((x) => x.es === w.es || x.w === w.w) === i)
  if (usable.length >= 4) out.push({ t: 'match', pairs: usable.slice(0, 5).map((w) => [w.w, w.es]) })
  usable.forEach((w, i) => {
    const others = [1, 2].map((k) => usable[(i + k) % usable.length]!.w).filter((x) => x !== w.w)
    if (others.length === 2 && others[0] !== others[1]) out.push({ t: 'listenpick', say: w.w, o: shuffle([w.w, ...others]) })
  })
  return out
}

const spellSet = (ws: Word[]): Exercise[] => ws.filter((w) => /^[a-zA-Z'-]{3,14}$/.test(w.w) && w.es).map((w) => ({ t: 'spell', w: w.w, es: w.es }))

/** Completar la charla: se esconde una línea y hay que elegirla. */
function convSet(l: Lesson): Exercise[] {
  const out: Exercise[] = []
  const pool = l.dialogues.flatMap((d) => d.lines.map((x) => x.en))
  for (const d of l.dialogues) {
    for (let i = 1; i < d.lines.length && out.length < MAX; i += 2) {
      const a = d.lines[i]!.en
      const wrong = [...new Set(pool.filter((x) => x !== a && !d.lines.slice(0, i + 2).some((y) => y.en === x)))].slice(0, 2)
      const more = l.phrases.map((p) => p.en).filter((x) => x !== a && !wrong.includes(x)).slice(0, 3 - wrong.length)
      const o = [a, ...wrong, ...more].slice(0, 3)
      if (o.length < 3) continue
      out.push({ t: 'conv', lines: d.lines.slice(0, i + 2).map((x, k) => (k === i ? { ...x, en: '___' } : x)), a, o: shuffle(o) })
    }
  }
  return out
}

const cache = new WeakMap<Lesson, Micro[]>()

export function microSteps(l: Lesson): Micro[] {
  const hit = cache.get(l)
  if (hit) return hit
  const steps = build(l)
  cache.set(l, steps)
  return steps
}

function build(l: Lesson): Micro[] {
  if (l.kind === 'revise') return [{ key: 'practice', title: l.title, hint: 'Prueba de repaso', kind: 'star', route: '' }]
  const of = <T extends Exercise['t']>(t: T) => l.ex.filter((e): e is Extract<Exercise, { t: T }> => e.t === t)
  const words = l.vocab.flatMap((v) => v.words)
  const phrases = l.phrases.length >= 3 ? l.phrases : l.dialogues.flatMap((d) => d.lines.filter((x) => x.es).map((x) => ({ en: x.en, es: x.es! })))
  const out: Micro[] = []
  const ex = (key: string, title: string, hint: string, kind: MicroKind, items: Exercise[], min = MIN) => {
    if (items.length >= min) out.push({ key, title, hint, kind, items: items.slice(0, MAX) })
  }
  const page = (key: string, title: string, hint: string, kind: MicroKind, route: string) => out.push({ key, title, hint, kind, route })

  if (l.grammar.length) page('learn', 'La regla', 'Explicación con ejemplos', 'read', 'gramatica')
  ex('g1', 'Elegí la correcta', 'Reconocé la regla', 'grammar', of('mc'))
  ex('g2', 'Completá', 'Escribí la forma justa', 'grammar', of('gap'))
  ex('g3', 'Cazá el error', 'Corregí oraciones', 'grammar', of('fix'), 2)
  if (l.vocab.length) page('vocab', 'Palabras nuevas', 'Escuchalas y guardalas', 'read', 'vocabulario')
  chunks(words, 8).slice(0, 3).forEach((part, i) => {
    ex(`v1-${i}`, i ? `Más palabras ${i + 1}` : 'Uní y reconocé', 'Sonido y significado', 'words', wordSet(part))
    ex(`v2-${i}`, i ? `Escribilas ${i + 1}` : 'Escribilas', 'Ortografía', 'words', spellSet(part))
  })
  if (l.sounds.length) page('sounds', 'Cómo suena', 'Pronunciación', 'sound', 'sonidos')
  const order: Exercise[] = [...of('order'), ...phrases.filter((p) => short(p.en)).map((p): Exercise => ({ t: 'order', s: p.en, es: p.es }))]
  ex('p1', 'Armá las frases', 'Orden de las palabras', 'build', order.filter((e, i) => order.findIndex((x) => JSON.stringify(x) === JSON.stringify(e)) === i))
  const trs: Exercise[] = [...of('tr'), ...phrases.map((p): Exercise => ({ t: 'tr', es: p.es, a: [p.en.replace(/[.!?]$/, '')] }))]
  ex('p2', 'Decilo en inglés', 'Traducí', 'build', trs)
  ex('p3', 'Completá la charla', 'Elegí qué se dice', 'build', convSet(l), 2)
  page('listen', 'Escuchá la charla', 'Diálogo y preguntas', 'ear', 'escuchar')
  ex('l2', 'Dictado', 'Escribí lo que oís', 'ear', [...of('listen'), ...phrases.filter((p) => short(p.en)).map((p): Exercise => ({ t: 'listen', s: p.en, es: p.es }))])
  page('speak', 'Decilo en voz alta', 'Repetí y respondé', 'mouth', 'hablar')
  if (l.extra) {
    ex('x1', 'Palabras extra', 'Sumá vocabulario', 'words', wordSet(l.extra.words))
    ex('x2', 'Frases extra', 'Otras situaciones', 'build', l.extra.phrases.filter((p) => short(p.en)).map((p): Exercise => ({ t: 'order', s: p.en, es: p.es })))
    ex('x3', 'Dictado extra', 'Entrená el oído', 'ear', l.extra.phrases.filter((p) => short(p.en)).map((p): Exercise => ({ t: 'listen', s: p.en, es: p.es })))
  }
  if (l.review) {
    const r = l.review
    const pick = <T,>(a: T[]) => a.filter((_, i) => i % 2 === 0)
    ex('r1', 'Volvé a la gramática', 'Lo de las unidades anteriores', 'grammar', pick(r.ex))
    ex('r2', 'Más gramática', 'Sin mirar la regla', 'grammar', r.ex.filter((_, i) => i % 2 === 1))
    ex('r3', 'Palabras que ya viste', 'Que no se olviden', 'words', wordSet(pick(r.words).slice(0, 8)))
    ex('r4', 'Escribí de memoria', 'Palabras anteriores', 'words', spellSet(r.words.filter((_, i) => i % 2 === 1)))
    ex('r5', 'Frases que ya viste', 'Armalas de nuevo', 'build', pick(r.phrases).filter((p) => short(p.en)).map((p): Exercise => ({ t: 'order', s: p.en, es: p.es })))
    ex('r6', 'Dictado de repaso', 'Lo que ya escuchaste', 'ear', r.phrases.filter((p, i) => i % 2 === 1 && short(p.en)).map((p): Exercise => ({ t: 'listen', s: p.en, es: p.es })))
  }
  for (const a of activitySteps(l)) out.push(a)
  for (const b of l.bonus ?? []) out.push(b)
  if (l.writing.length) page('write', 'Escribí', l.writing[0]!.title, 'pen', 'escribir')
  page('practice', 'Repaso final', 'Todo junto', 'star', 'practica')
  return out
}

/** Tiempo aproximado de un paso, en minutos. */
export const stepMinutes = (m: Micro) => (m.task ? 12 : m.items ? Math.max(1, m.items.length * 0.25) : 3)

/** Parte un curso largo en etapas de unos 150 pasos. */
export function courseStages<T extends { lessons: Lesson[] }>(units: T[], size = 150): T[][] {
  const out: T[][] = []
  let cur: T[] = []
  let n = 0
  for (const u of units) {
    cur.push(u)
    n += u.lessons.flatMap(microSteps).length
    if (n >= size) {
      out.push(cur)
      cur = []
      n = 0
    }
  }
  if (cur.length) {
    if (n < size / 2 && out.length) out[out.length - 1]!.push(...cur)
    else out.push(cur)
  }
  return out
}

export const microHref = (l: Lesson, m: Micro) =>
  m.items || m.task ? `/leccion/${l.id}/paso/${m.key}` : m.route ? `/leccion/${l.id}/${m.route}` : `/leccion/${l.id}`

export const isDone = (m: Micro, p?: { steps: Partial<Record<string, number>> }) => (p?.steps[m.key] ?? 0) > 0

export function countSteps(lessons: Lesson[], progress: Record<string, { steps: Partial<Record<string, number>> }>) {
  let total = 0
  let done = 0
  for (const l of lessons) for (const m of microSteps(l)) {
    total++
    if (isDone(m, progress[l.id])) done++
  }
  return { total, done }
}

/** El próximo paso sin hacer. */
export function nextStep(lessons: Lesson[], progress: Record<string, { steps: Partial<Record<string, number>> }>) {
  // Las actividades nuevas de lecciones ya pasadas quedan disponibles, pero no hacen retroceder.
  const reached = lessons.findLastIndex((l) => microSteps(l).some((m) => isDone(m, progress[l.id])))
  for (const [i, l] of lessons.entries()) for (const m of microSteps(l)) {
    if (!isDone(m, progress[l.id]) && !(i < reached && m.key.startsWith('a-'))) return { lesson: l, step: m }
  }
  return undefined
}
