/* Arma las lecciones del camino: una gramática común por unidad y un paquete de
   temas según la edad. Los textos se escriben en un formato compacto (ver a1.ts). */
import type { AgeGroup } from '@/lib/age'
import { fix, gap, lesson, listen, mc, order, speak, tr, type Exercise, type GrammarPoint, type Lesson, type SoundFocus, type WritingTask } from '../types'

export interface Grammar {
  point: GrammarPoint
  sound: SoundFocus
  ex: Exercise[]
}

export interface Pack {
  topic: string
  words: { w: string; es: string }[]
  sentences: { en: string; es: string }[]
  dialogue: { who: string; en: string; es: string }[]
  question: { q: string; a: string; o: string[] }
  talk: string[]
  write: { title: string; prompt: string; model: string }
}

const items = (s = '') => s.split(/;(?! )/).map((x) => x.trim()).filter(Boolean)
const cols = (s: string) => s.split('|').map((x) => x.trim())

/** G`id|Título / resumen / R reglas / T tabla / E ejemplos / X errores / M opciones / P huecos / S sonido` */
export function G(src: string): Grammar {
  const lines = src.trim().split('\n').map((l) => l.trim())
  const [id = '', title = ''] = cols(lines[0]!)
  const tag = (t: string) => lines.find((l) => l.startsWith(`${t} `))?.slice(2)
  const errors = items(tag('X')).map(cols).map(([bad = '', good = '', why = '']) => ({ bad, good, why }))
  const table = tag('T')
  const [sTitle = '', note = '', ws = ''] = cols(tag('S') ?? '')
  return {
    point: {
      id,
      title,
      summary: lines[1]!,
      rules: items(tag('R')),
      tables: table ? [{ head: cols(items(table)[0]!), rows: items(table).slice(1).map(cols) }] : undefined,
      examples: items(tag('E')).map(cols).map(([en = '', es = '']) => ({ en, es })),
      errors,
    },
    sound: { title: sTitle, note, words: ws.split(',').map((w) => w.trim()) },
    ex: [
      ...items(tag('M')).map(cols).map(([q = '', a = '', ...d]) => mc(q, a, [a, ...d])),
      ...items(tag('P')).map(cols).map(([s = '', a = '', hint]) => gap(s, a.split('/'), hint)),
      ...errors.map((e) => fix(e.bad, e.good, e.why)),
    ],
  }
}

/** P`tema / palabras / oraciones / diálogo / Q pregunta / T charlas / W escritura` */
export function P(src: string): Pack {
  const [topic = '', w = '', s = '', d = '', q = '', t = '', wr = ''] = src.trim().split('\n').map((l) => l.trim())
  const [qq = '', a = '', ...rest] = cols(q.replace(/^Q /, ''))
  const [title = '', prompt = '', model = ''] = cols(wr.replace(/^W /, ''))
  return {
    topic,
    words: items(w).map(cols).map(([word = '', es = '']) => ({ w: word, es })),
    sentences: items(s).map(cols).map(([en = '', es = '']) => ({ en, es })),
    dialogue: items(d).map((x) => {
      const i = x.indexOf(':')
      const [en = '', es = ''] = cols(x.slice(i + 1))
      return { who: x.slice(0, i).trim(), en, es }
    }),
    question: { q: qq, a, o: [a, ...rest] },
    talk: items(t.replace(/^T /, '')),
    write: { title, prompt, model },
  }
}

const count = (s: string) => s.split(/\s+/).filter(Boolean).length
const LETTER: Record<AgeGroup, string> = { kid: 'k', teen: 't', adult: 'a' }

export function lessonOf(level: string, group: AgeGroup, n: number, g: Grammar, p: Pack): Lesson {
  const id = `${level}${LETTER[group]}-${n}`
  const size = count(p.write.model)
  const write: WritingTask = {
    id: `${id}w`,
    title: p.write.title,
    kind: 'paragraph',
    prompt: p.write.prompt,
    min: Math.max(15, Math.round((size * 0.8) / 5) * 5),
    max: Math.ceil((size * 1.25) / 5) * 5,
    must: [`Usá: ${g.point.title}`, 'Usá palabras de esta lección'],
    model: p.write.model,
  }
  const short = p.sentences.filter((s) => count(s.en) <= 11)
  const pairs = p.words.slice(0, 5).map((w): [string, string] => [w.w, w.es])
  return lesson({
    id,
    title: p.topic,
    goals: [g.point.summary, `Hablar de: ${p.topic.toLowerCase()}`],
    grammar: [g.point],
    vocab: [{ title: p.topic, words: p.words }],
    sounds: [g.sound],
    phrases: p.sentences,
    dialogues: [{ title: p.topic, lines: p.dialogue, questions: [p.question] }],
    speaking: p.talk,
    writing: [write],
    ex: [
      ...g.ex,
      { t: 'match', pairs },
      ...short.map((s) => order(s.en, s.es)),
      ...p.sentences.slice(0, 3).map((s) => tr(s.es, s.en.replace(/[.!?]$/, ''))),
      ...p.sentences.slice(0, 3).map((s) => listen(s.en, s.es)),
      ...p.sentences.slice(1, 3).map((s) => speak(s.en, s.es)),
    ],
  })
}

export interface PathUnit {
  title: string
  g: Grammar
  kid?: Pack
  teen?: Pack
  adult: Pack
}
