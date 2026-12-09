/* Exprime un libro entero: encuentra sus temas y su gramática, oración por oración,
   y arma actividades, resúmenes y parciales. Todo pasa en el dispositivo. */
import { jobById } from '@/content/jobs'
import { paths } from '@/content/path'
import { topicDefs, type TopicDef } from '@/content/topics'
import { gap, lesson, mc, type BonusStep, type Exercise, type GrammarPoint, type Lesson, type Unit, type Word, type WritingTask } from '@/content/types'
import { extractSentences } from './build'

const CHUNK = 6
const chunks = <T,>(a: T[], n = CHUNK) => Array.from({ length: Math.floor(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))
const uniq = (o: string[]) => [...new Set(o)]
const hasWord = (s: string, w: string) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'i').test(s)
const stepsOf = (tag: string, title: string, hint: string, kind: BonusStep['kind'], items: Exercise[]): BonusStep[] =>
  chunks(items).map((p, n) => ({ key: `m-${tag}${n}`, title: n ? `${title} ${n + 1}` : title, hint, kind, items: p }))

const grammarPoint = (id: string): GrammarPoint | undefined => {
  for (const c of paths) for (const u of c.units) for (const l of u.lessons) for (const g of l.grammar) if (g.id === id) return g
  return undefined
}

/** Oraciones de todo el libro, sin repetir. */
export function bookSentences(texts: string[]): string[] {
  const clean = texts.flatMap((t) => extractSentences(t, 200)).map(tidy).filter(usable)
  return uniq(clean)
}

// Consignas y texto editorial del libro: no son inglés para practicar.
const NOT_CONTENT = /\b(partner|workbook|student book|e-book|page|exercise|unit|answer key|tick|underline|circle|photocopy|copyright|publisher|listen and|look at|read the|write the|match the|complete the|in pairs|in groups)\b/i
const INSTRUCTION = /^(work|ask|answer|listen|read|write|match|complete|look|talk|tell|choose|cover|practise|repeat|say|use|make|find|check|test|change|put)\b/i

/** Saca la letra de quien habla: «B Where was he?» queda «Where was he?». */
const tidy = (s: string) => s.replace(/^[A-Z]\s+(?=[A-Z])/, '').trim()

function usable(s: string): boolean {
  if (NOT_CONTENT.test(s) || INSTRUCTION.test(s)) return false
  // Opciones del ejercicio original: «teachers / students».
  if (/\s\/\s|\.\.\.|…|_/.test(s)) return false
  return s.split(/\s+/).length >= 3
}

function wordsOf(t: TopicDef): Word[] {
  return t.words.split(';').map((x) => { const [w = '', es = ''] = x.split('|'); return { w, es } })
}

export interface MineProfile {
  group: 'kid' | 'teen' | 'adult'
  job?: string
  interests?: string[]
}

const LIKES: Record<string, string> = { Viajes: 'travel', Trabajo: 'jobs', Series: 'free', Cocina: 'food', Deportes: 'free', Tecnología: 'tech', Familia: 'family', Lectura: 'free', Música: 'free', Videojuegos: 'tech', Redes: 'tech', Moda: 'clothes', Animales: 'free' }

/** Consigna con tu vida: mismo tema del libro, otra situación. */
function promptFor(t: TopicDef, p: MineProfile | undefined, i: number): string {
  const base = t.talk[i % t.talk.length]!
  if (!p || i !== 2) return base
  if (p.group === 'adult' && p.job && p.job !== 'general') return `${base} Relacionalo con tu trabajo de ${jobById(p.job).label.toLowerCase()}.`
  if (p.group !== 'adult') return `${base} Contá también qué piensan tus amigos.`
  return base
}

function topicLesson(t: TopicDef, found: Word[], sentences: string[], profile?: MineProfile): Lesson {
  const pool = found.map((w) => w.w)
  const fill = sentences.flatMap((s): Exercise[] => {
    const w = found.find((x) => hasWord(s, x.w))
    const m = w && new RegExp(`\\b${w.w}\\b`, 'i').exec(s)
    if (!w || !m) return []
    const q = `${s.slice(0, m.index)}___${s.slice(m.index + m[0].length)}`
    const i = pool.indexOf(w.w)
    const o = uniq([m[0], pool[(i + 1) % pool.length]!, pool[(i + 3) % pool.length]!, pool[(i + 5) % pool.length]!])
    return o.length > 2 ? [mc(q, m[0], o, `Vocabulario de tu libro: ${w.w} significa ${w.es}.`)] : []
  })
  const mean = found.map((w, i) => mc(`¿Qué significa «${w.w}»?`, w.es, uniq([w.es, found[(i + 2) % found.length]!.es, found[(i + 4) % found.length]!.es])))
  const say = found.map((w, i) => mc(`¿Cómo se dice «${w.es}»?`, w.w, uniq([w.w, found[(i + 2) % found.length]!.w, found[(i + 4) % found.length]!.w])))
  const order = sentences.map((s): Exercise => ({ t: 'order', s }))
  const listen = sentences.map((s): Exercise => ({ t: 'listen', s }))
  const speak = sentences.map((s): Exercise => ({ t: 'speak', s }))
  // Lo que el libro no trae sobre este tema: para ir más allá.
  const extra = wordsOf(t).filter((w) => !found.some((f) => f.w === w.w))
  const beyond = extra.map((w, i) => mc(`¿Qué significa «${w.w}»?`, w.es, uniq([w.es, found[i % found.length]!.es, found[(i + 3) % found.length]!.es])))
  const heard = sentences.flatMap((s, i): Exercise[] => {
    const o = uniq([s, sentences[(i + 1) % sentences.length]!, sentences[(i + 2) % sentences.length]!])
    return o.length === 3 ? [{ t: 'listenpick', say: s, o }] : []
  })
  const writing: WritingTask[] = [50, 60, 100].map((n, i) => ({
    id: `T-${t.id}-w${i}`,
    title: `${t.title}: ${n} palabras`,
    kind: 'paragraph',
    prompt: promptFor(t, profile, i),
    min: n - 10,
    max: n,
    must: [`Usá palabras de ${t.title.toLowerCase()}`],
  }))
  return lesson({
    id: `T-${t.id}`,
    title: t.title,
    goals: [`Usar el vocabulario de ${t.title.toLowerCase()} que aparece en tu libro`],
    grammar: [{
      id: `sum-${t.id}`,
      title: `Resumen: ${t.title}`,
      summary: `En tu libro encontré ${found.length} palabras y ${sentences.length} oraciones de este tema.`,
      rules: found.slice(0, 12).map((w) => `${w.w}: ${w.es}`),
      examples: sentences.slice(0, 5).map((en) => ({ en, es: '' })),
    }],
    vocab: [{ title: t.title, words: found }],
    speaking: t.talk,
    writing,
    ex: [...mean.slice(0, 8), ...fill.slice(0, 8), ...order.slice(0, 8), ...listen.slice(0, 8), ...speak.slice(0, 6)],
    bonus: [
      ...stepsOf('fill', 'Completá con tu libro', 'Oraciones del libro', 'grammar', fill.slice(8)),
      ...stepsOf('say', '¿Cómo se dice?', 'Del español al inglés', 'words', say),
      ...stepsOf('new', 'Palabras para ampliar', 'Más allá de tu libro', 'words', beyond),
      ...stepsOf('hear', '¿Qué escuchaste?', 'Elegí la frase', 'ear', heard.slice(0, 18)),
      ...stepsOf('ord', 'Armá las frases', 'Oraciones del libro', 'build', order.slice(8)),
      ...stepsOf('lis', 'Dictado', 'Oraciones del libro', 'ear', listen.slice(8)),
      ...stepsOf('spk', 'Decilo en voz alta', 'Oraciones del libro', 'mouth', speak.slice(6)),
    ],
  })
}

interface Theme {
  id: string
  title: string
  point: string
  re: RegExp
  options: (key: string) => string[]
}

const swap = (...o: string[]) => (k: string) => [k, ...o.filter((x) => x.toLowerCase() !== k.toLowerCase())].slice(0, 4)
const THEMES: Theme[] = [
  { id: 'be', title: 'Verbo to be', point: 'be2', re: /\b(is|are|am)\b(?! \w+ing)/, options: swap('is', 'are', 'am', 'be') },
  { id: 'ps', title: 'Presente simple', point: 'ps2', re: /\b(?:he|she|it)\s+(lives|works|likes|has|goes|wants|plays|speaks|gets|loves|eats|does)\b/i, options: (k) => uniq([k, k === 'has' ? 'have' : k === 'goes' ? 'go' : k === 'does' ? 'do' : k.replace(/s$/, ''), `${k.replace(/s$/, '')}ing`]) },
  { id: 'do', title: 'Preguntas y negativos con do', point: 'have', re: /^(Do|Does|Did)\b|\b(don't|doesn't|didn't)\b/, options: (k) => (/^d/.test(k) && k.length < 5 ? swap('Do', 'Does', 'Did', 'Are')(k) : swap("don't", "doesn't", "didn't", "isn't")(k)) },
  { id: 'pc', title: 'Presente continuo', point: 'pc', re: /\b((?:am|is|are) \w+ing)\b/, options: (k) => { const v = k.split(' ')[1]!; return uniq([k, v, `${k.split(' ')[0]} ${v.replace(/ing$/, '')}`]) } },
  { id: 'past', title: 'Pasado', point: 'wasp', re: /\b(was|were|went|had|saw|made|took|came|got|said|bought|ate|played|worked|lived|watched|wanted|visited)\b/, options: (k) => { const m: Record<string, string> = { was: 'is', were: 'are', went: 'go', had: 'have', saw: 'see', made: 'make', took: 'take', came: 'come', got: 'get', said: 'say', bought: 'buy', ate: 'eat' }; const b = m[k] ?? k.replace(/d$|ed$/, ''); return uniq([k, b, `${b}ing`]) } },
  { id: 'can', title: 'Can', point: 'can', re: /\b(can't|can)\b/, options: swap('can', "can't", 'do', 'is') },
  { id: 'there', title: 'There is y there are', point: 'there', re: /\b(There (?:is|are|was|were))\b/, options: swap('There is', 'There are', 'They are', 'It is') },
  { id: 'poss', title: 'Posesivos', point: 'poss', re: /\b(my|your|his|her|our|their)\b/, options: swap('my', 'your', 'his', 'her', 'their') },
  { id: 'prep', title: 'Preposiciones', point: 'ps1', re: /\b(in|on|at)\b/, options: swap('in', 'on', 'at', 'to') },
  { id: 'freq', title: 'Frecuencia', point: 'freq', re: /\b(always|usually|often|sometimes|never)\b/, options: swap('always', 'usually', 'often', 'sometimes', 'never') },
  { id: 'fut', title: 'Futuro', point: 'future', re: /\b(going to|will|won't)\b/, options: swap('going to', 'will', "won't", 'want') },
  { id: 'comp', title: 'Comparativos', point: 'comparatives', re: /\b(\w+er|more \w+)(?= than\b)/, options: (k) => uniq([k, k.replace(/er$/, ''), `the ${k.replace(/er$/, '')}est`]) },
  { id: 'perf', title: 'Present perfect', point: 'pp-intro', re: /\b((?:have|has) (?:been|seen|gone|done|made|had|taken|\w+ed))\b/, options: (k) => { const [a = '', b = ''] = k.split(' '); return uniq([k, b, `${a === 'has' ? 'have' : 'has'} ${b}`]) } },
]

function themeLesson(t: Theme, sentences: string[]): Lesson | undefined {
  const hits = sentences.flatMap((s): { s: string; k: string; i: number }[] => {
    const m = t.re.exec(s)
    const k = m && (m[1] ?? m[2])
    if (!m || !k) return []
    return [{ s, k, i: s.indexOf(k, m.index) }]
  })
  if (hits.length < 6) return undefined
  const point = grammarPoint(t.point) ?? { id: t.id, title: t.title, summary: `Oraciones de tu libro con ${t.title.toLowerCase()}.`, rules: [], examples: [] }
  const blank = (h: (typeof hits)[number]) => `${h.s.slice(0, h.i)}___${h.s.slice(h.i + h.k.length)}`
  const choose = hits.flatMap((h): Exercise[] => { const o = t.options(h.k); return o.length > 2 ? [mc(blank(h), h.k, o, `${t.title}: ${point.summary}`)] : [] })
  const write = hits.map((h) => gap(blank(h), h.k, undefined, `${t.title}: ${point.summary}`))
  const order = hits.map((h): Exercise => ({ t: 'order', s: h.s }))
  const listen = hits.map((h): Exercise => ({ t: 'listen', s: h.s }))
  return lesson({
    id: `G-${t.id}`,
    title: t.title,
    goals: [`Practicar ${t.title.toLowerCase()} con las oraciones de tu libro`],
    grammar: [{ ...point, examples: [...hits.slice(0, 4).map((h) => ({ en: h.s, es: '' })), ...point.examples.slice(0, 2)] }],
    ex: [...choose.slice(0, 8), ...write.slice(0, 8), ...order.slice(0, 8), ...listen.slice(0, 8)],
    bonus: [
      ...stepsOf('ch', 'Elegí la correcta', 'Oraciones del libro', 'grammar', choose.slice(8, 44)),
      ...stepsOf('wr', 'Escribila', 'Oraciones del libro', 'grammar', write.slice(8, 44)),
      ...stepsOf('or', 'Armá las frases', 'Oraciones del libro', 'build', order.slice(8, 32)),
      ...stepsOf('li', 'Dictado', 'Oraciones del libro', 'ear', listen.slice(8, 32)),
    ],
  })
}

function examLesson(n: number, name: string, units: Unit[], extra: Exercise[]): Lesson {
  const lessons = units.flatMap((u) => u.lessons)
  const pick = (t: Exercise['t'], k: number, a: Exercise[]) => a.filter((e) => e.t === t).filter((_, i, all) => i % Math.max(1, Math.floor(all.length / k)) === 0).slice(0, k)
  const pool = [...lessons.flatMap((l) => l.ex), ...extra]
  const words = lessons.flatMap((l) => l.vocab.flatMap((v) => v.words)).filter((w) => w.es).slice(0, 30)
  return lesson({
    id: `P-${n}`,
    title: name,
    goals: [`Repasar: ${units.map((u) => u.title).join(', ')}`],
    grammar: [{
      id: `exam-${n}`,
      title: `Qué entra en ${name}`,
      summary: `Resumen de ${units.length} ${units.length === 1 ? 'unidad' : 'unidades'} de tu libro.`,
      rules: units.map((u) => `${u.title}: ${u.lessons.map((l) => l.title).join(', ')}`),
      examples: [],
    }],
    vocab: words.length ? [{ title: 'Palabras que entran', words }] : [],
    speaking: lessons.flatMap((l) => l.speaking).filter((_, i) => i % 3 === 0).slice(0, 8),
    writing: [50, 60, 100].map((max, i): WritingTask => ({ id: `P-${n}-w${i}`, title: `Writing de ${max} palabras`, kind: 'exam', prompt: 'Escribí sobre uno de los temas de estas unidades.', min: max - 10, max, must: ['Usá vocabulario de las unidades', 'Usá conectores'] })),
    ex: [...pick('mc', 10, pool), ...pick('gap', 10, pool), ...pick('order', 6, pool), ...pick('listen', 6, pool), ...pick('speak', 4, pool)],
  })
}

/** Tu rubro con este libro: palabras del trabajo y las oraciones del libro que las usan. */
function jobLesson(jobId: string, sentences: string[]): Lesson | undefined {
  const job = jobById(jobId)
  if (jobId === 'general' || !job.words.length) return undefined
  const said = sentences.filter((s) => job.words.some((w) => hasWord(s, w.w.split(' ')[0]!)))
  const ws = job.words.filter((w) => w.es)
  const mean = ws.map((w, i) => mc(`¿Qué significa «${w.w}»?`, w.es, uniq([w.es, ws[(i + 2) % ws.length]!.es, ws[(i + 4) % ws.length]!.es])))
  const order = [...job.phrases.map((p): Exercise => ({ t: 'order', s: p.en, es: p.es })), ...said.map((s): Exercise => ({ t: 'order', s }))]
  return lesson({
    id: `J-${jobId}`,
    title: `Tu rubro: ${job.label}`,
    goals: [job.why],
    vocab: [{ title: job.label, words: job.words }],
    phrases: job.phrases,
    dialogues: [job.talk],
    speaking: job.mission,
    ex: [...mean.slice(0, 8), ...order.slice(0, 8)],
    bonus: [...stepsOf('jm', 'Palabras de tu rubro', 'Para tu trabajo', 'words', mean.slice(8)), ...stepsOf('jo', 'Frases de tu rubro', 'Con oraciones de tu libro', 'build', order.slice(8, 32))],
  })
}

/** Unidades extra a partir de todo el libro, según el perfil. */
export function mineBook(texts: string[], units: Unit[], profile?: MineProfile): { units: Unit[]; topics: number; themes: number; sentences: number } {
  const sentences = bookSentences(texts)
  const all = texts.join(' ')
  const next = units.length + 1
  const liked = new Set((profile?.interests ?? []).map((x) => LIKES[x]))
  if (profile?.job && profile.job !== 'general') liked.add('jobs')
  const topicLessons = [...topicDefs].sort((a, b) => Number(liked.has(b.id)) - Number(liked.has(a.id))).flatMap((t) => {
    const found = wordsOf(t).filter((w) => hasWord(all, w.w))
    const said = sentences.filter((s) => found.some((w) => hasWord(s, w.w)))
    return found.length >= 5 ? [topicLesson(t, found, said, profile)] : []
  })
  const themeLessons = THEMES.flatMap((t) => { const l = themeLesson(t, sentences); return l ? [l] : [] })
  const job = profile?.group === 'adult' && profile.job ? jobLesson(profile.job, sentences) : undefined
  const unit = (id: string, n: number, title: string, theme: string, l: Lesson): Unit => ({ id, n, title, theme, lessons: [l] })
  const third = Math.max(1, Math.ceil(units.length / 3))
  const parts = [units.slice(0, third), units.slice(third, third * 2), units.slice(third * 2)].filter((p) => p.length)
  const fromThemes = themeLessons.flatMap((l) => l.ex)
  const exams = [...parts.map((p, i) => examLesson(i + 1, `Parcial ${i + 1}`, p, fromThemes)), examLesson(9, 'Examen final', units, fromThemes)]
  const lessons: [Lesson, string][] = [
    ...(job ? [[job, 'Para tu trabajo'] as [Lesson, string]] : []),
    ...topicLessons.map((l): [Lesson, string] => [l, 'Tema de tu libro']),
    ...themeLessons.map((l): [Lesson, string] => [l, 'Gramática de tu libro']),
    ...exams.map((l): [Lesson, string] => [l, 'Parcial armado con tu libro']),
  ]
  return { units: lessons.map(([l, theme], i) => unit(`m-${l.id}`, next + i, l.title, theme, l)), topics: topicLessons.length, themes: themeLessons.length, sentences: sentences.length }
}
