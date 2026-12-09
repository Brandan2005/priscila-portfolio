/* Convierte el texto de un libro en lecciones: arma temas, vocabulario y
   ejercicios; sin ella extrae temas, palabras y oraciones con reglas. */
import { glossary } from '@/content/glossary'
import { lesson, type Course, type Exercise, type GrammarPoint, type Lesson, type Unit, type VocabSet, type Word } from '@/content/types'
import { sample, shuffle } from '@/lib/text'
import { mineBook, type MineProfile } from './mine'
import { coverage, type BookPlan, type LessonPlan } from './structure'

export interface HeadingFind {
  kind: 'GRAMMAR' | 'VOCABULARY' | 'PRONUNCIATION' | 'READING' | 'LISTENING' | 'SPEAKING' | 'WRITING'
  topic: string
}

const HEADING = /^(?:\d+\s+)?(GRAMMAR|VOCABULARY|PRONUNCIATION|READING|LISTENING|SPEAKING|WRITING)(?:\s*(?:&|and)\s*[A-Z]+)?\s*(.*)$/

export function findHeadings(text: string): HeadingFind[] {
  const out: HeadingFind[] = []
  for (const l of text.split('\n')) {
    const m = l.trim().match(HEADING)
    if (m) {
      const topic = (m[2] ?? '').replace(/[|~_]+/g, '').trim()
      if (!out.some((h) => h.kind === m[1] && h.topic === topic)) out.push({ kind: m[1] as HeadingFind['kind'], topic })
    }
  }
  return out
}

const INSTRUCTION = /\b(listen|read|look|write|complete|match|circle|tick|underline|cover|practise|answer|choose|work in|repeat|order|mark|ask|check|watch|talk|tell|video|page|exercise|partner|communication|change|correct|make|use|find|think of|say)\b/i

/** Oraciones reales del libro aptas para ejercicios: cortas, completas y que no sean consignas. */
export function extractSentences(text: string, max = 30): string[] {
  const seen = new Set<string>()
  const found: string[] = []
  for (const raw of text.split(/\n|(?<=[.!?])\s+(?=[A-Z])/)) {
    const s = raw.replace(/\s+/g, ' ').trim()
    if (!/^[A-Z][a-z']*\b/.test(s) || !/[.!?]$/.test(s)) continue
    const n = s.split(' ').length
    if (n < 3 || n > 11) continue
    if (INSTRUCTION.test(s.split(' ').slice(0, 2).join(' '))) continue
    if (/[|_©@#=•\d]{1}|\/.+\//.test(s)) continue
    const letters = s.replace(/[^A-Za-z]/g, '').length
    if (letters / s.length < 0.72) continue
    const k = s.toLowerCase()
    if (seen.has(k)) continue
    seen.add(k)
    found.push(s)
  }
  return found.slice(0, max)
}

const STOPWORDS = new Set(
  `the a an and or but of to in on at for from with by is are was were be been am do does did have has had not this that these those it its he she they we you i me him her them us my your his our their what who where when how why which can will would should could there here very so if then than as about up out into over after before again listen read look write complete match circle tick underline cover practise answer choose work repeat order mark ask check watch talk tell video page exercise partner sentence sentences words word phrases phrase conversation questions question correct missing list chart picture pictures photo photos using use`.split(' '),
)

/** Palabras de la lección. Las desconocidas se conservan sin traducción: se traducen al tocarlas. */
export function extractVocab(text: string, known: Map<string, Word>, max = 30, keepUnknown = false): Word[] {
  const counts = new Map<string, number>()
  for (const w of text.toLowerCase().match(/[a-z][a-z'-]{2,}/g) ?? []) {
    if (STOPWORDS.has(w) || w.endsWith("'s")) continue
    counts.set(w, (counts.get(w) ?? 0) + 1)
  }
  const hits: Word[] = []
  const unknown: Word[] = []
  for (const [w, n] of [...counts].sort((a, b) => b[1] - a[1])) {
    const k = known.get(w)
    if (k) {
      if (!hits.some((h) => h.w === k.w) && hits.length < max) hits.push(k)
    } else if (keepUnknown && n >= 2 && w.length >= 4 && /^[a-z]+$/.test(w)) unknown.push({ w, es: '' })
  }
  return [...hits, ...unknown.slice(0, max)]
}

const GAP_WORDS = /\b(am|is|are|was|were|do|does|did|don't|doesn't|didn't|can|can't|in|on|at|to|from|a|an|the|my|your|his|her|our|their|this|that|these|those|some|any)\b/

export function exercisesFrom(sentences: string[], vocab: Word[]): Exercise[] {
  const out: Exercise[] = []
  for (const s of sentences) {
    out.push({ t: 'order', s })
    out.push({ t: 'listen', s })
    out.push({ t: 'speak', s })
    const m = s.match(GAP_WORDS)
    if (m && m.index !== undefined) out.push({ t: 'gap', s: `${s.slice(0, m.index)}___${s.slice(m.index + m[0].length)}`, a: [m[0]] })
  }
  const list = vocab.filter((w) => w.es)
  for (const w of sample(list, 12)) {
    const wrong = sample(list.filter((x) => x.es !== w.es), 2)
    if (wrong.length === 2) out.push({ t: 'mc', q: `¿Qué significa «${w.w}»?`, a: w.es, o: shuffle([w.es, ...wrong.map((x) => x.es)]) })
  }
  return out
}

const pageRange = (texts: string[], from: number, to: number) => texts.slice(from - 1, to).join('\n')

function ruleLesson(plan: LessonPlan, texts: string[], known: Map<string, Word>, wb?: [number, number]): Lesson {
  const text = pageRange(texts, plan.from, plan.to)
  const heads = findHeadings(text)
  const sentences = extractSentences(text, 24)
  const vocab = extractVocab(text, known, 30, true)
  const grammar: GrammarPoint[] = heads
    .filter((h) => h.kind === 'GRAMMAR' && h.topic)
    .map((h, i) => ({
      id: `${plan.id}-g${i}`,
      title: h.topic,
      summary: 'Tema detectado en el libro. La explicación completa está en sus páginas: abrila desde esta lección.',
      rules: [],
      examples: sentences.slice(i * 3, i * 3 + 3).map((en) => ({ en, es: '' })),
    }))
  const sets: VocabSet[] = vocab.length ? [{ title: heads.find((h) => h.kind === 'VOCABULARY')?.topic || 'Palabras de esta lección', words: vocab }] : []
  const sounds = heads
    .filter((h) => h.kind === 'PRONUNCIATION')
    .map((h) => ({ title: h.topic || 'Pronunciación', words: vocab.slice(0, 6).map((w) => w.w) }))
  return lesson({
    id: plan.id,
    title: plan.title,
    kind: plan.kind,
    sb: [plan.from, plan.to],
    wb,
    goals: heads.filter((h) => h.topic).map((h) => `${h.kind.charAt(0)}${h.kind.slice(1).toLowerCase()}: ${h.topic}`).slice(0, 6),
    grammar,
    vocab: sets,
    sounds,
    dialogues: sentences.length >= 4 ? [{ title: 'Oraciones del libro', lines: sentences.slice(0, 6).map((en) => ({ who: 'Book', en })) }] : [],
    speaking: sentences.filter((s) => s.endsWith('?')).slice(0, 6),
    ex: exercisesFrom(sentences, vocab),
  })
}

export interface BuildOpts {
  id: string
  plan: BookPlan
  texts: string[]
  wbMap?: Map<string, [number, number]>
  wbTexts?: string[]
  level: string
  cefr: string
  books: { sb?: string; wb?: string }
  profile?: MineProfile
  onProgress: (done: number, total: number, label: string) => void
}

export async function buildCourse(o: BuildOpts): Promise<Course> {
  const known = glossary()
  const units: Unit[] = []
  const notes: string[] = []
  const total = o.plan.units.reduce((n, u) => n + u.lessons.length, 0)
  let done = 0
  for (const u of o.plan.units) {
    const lessons: Lesson[] = []
    for (const p of u.lessons) {
      o.onProgress(done, total, `${p.id} ${p.title}`)
      const wb = o.wbMap?.get(p.id)
      const l = ruleLesson(p, o.texts, known, wb)
      lessons.push(l)
      done++
    }
    units.push({ id: `u${u.n}`, n: u.n, title: u.title, lessons })
  }
  o.onProgress(total, total, 'Analizando todo el libro…')
  const mined = mineBook(o.texts, units, o.profile)
  units.push(...mined.units)
  notes.push(`Encontré ${mined.sentences} oraciones, ${mined.topics} temas y ${mined.themes} temas de gramática en todo el libro, y armé parciales.`)
  o.onProgress(total, total, 'Listo')
  const cov = coverage(o.plan, o.texts.length)
  notes.push('Tenés temas, palabras y ejercicios con oraciones del libro. Las explicaciones están en las páginas del libro, que abrís desde cada lección.')
  return {
    id: o.id,
    title: o.plan.title,
    level: o.level,
    cefr: o.cefr,
    source: 'import',
    books: o.books,
    units,
    extras: o.plan.extras,
    coverage: { ...cov, method: o.plan.method, notes },
  }
}
