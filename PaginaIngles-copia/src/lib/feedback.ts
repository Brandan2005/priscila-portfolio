/* Devolución para respuestas abiertas. Mide lo que se puede medir sin una persona:
   largo, errores típicos, conectores y si habla del tema. */
import type { WritingTask } from '@/content/types'
import { countWords } from './text'
import { checkWriting, connectorsUsed, repeatedWords, type Issue } from './writingCheck'

export interface Check {
  ok: boolean
  label: string
  detail?: string
}

export interface Feedback {
  score: number
  title: string
  tone: 'green' | 'sun' | 'tomato'
  checks: Check[]
}

function verdict(checks: Check[]): Feedback {
  const score = Math.round((checks.filter((c) => c.ok).length / Math.max(checks.length, 1)) * 100)
  if (score >= 80) return { score, title: '¡Muy bien!', tone: 'green', checks }
  if (score >= 50) return { score, title: 'Bien, con cosas para mejorar', tone: 'sun', checks }
  return { score, title: 'Hay que corregirlo', tone: 'tomato', checks }
}

const STOP = new Set('the a an and or but to of in on at is are was were am i you he she it we they my your his her our their do does did have has had for with that this what how why when where would could can will very so not be been'.split(' '))
const keywords = (s: string) => new Set((s.toLowerCase().match(/[a-z']{3,}/g) ?? []).filter((w) => !STOP.has(w)))

const errorCheck = (text: string): Check => {
  const issues = checkWriting(/[.!?]\s*$/.test(text) ? text : `${text}.`)
  return issues.length
    ? { ok: false, label: `${issues.length === 1 ? 'Un error' : `${issues.length} errores`} para corregir`, detail: issues.slice(0, 5).map((i) => `${i.match}: ${i.msg}`).join(' · ') }
    : { ok: true, label: 'No encontré errores típicos' }
}

export function writingFeedback(text: string, task: Pick<WritingTask, 'min' | 'max' | 'model'>): Feedback {
  const words = countWords(text)
  const links = connectorsUsed(text)
  const repeats = repeatedWords(text)
  const checks: Check[] = [
    words >= task.min && words <= task.max
      ? { ok: true, label: `Largo correcto: ${words} palabras` }
      : { ok: false, label: `Largo: ${words} palabras`, detail: `Tiene que estar entre ${task.min} y ${task.max}.` },
    errorCheck(text),
    links.length ? { ok: true, label: `Usaste conectores: ${links.slice(0, 4).join(', ')}` } : { ok: false, label: 'Faltan conectores', detail: 'Uní ideas con and, but, because o then.' },
    repeats.length ? { ok: false, label: 'Palabras muy repetidas', detail: repeats.slice(0, 5).join(', ') } : { ok: true, label: 'Vocabulario variado' },
  ]
  return verdict(checks)
}

export function answerFeedback(text: string, question: string, model?: string): Feedback {
  const words = countWords(text)
  const ask = keywords(`${question} ${model ?? ''}`)
  const said = [...keywords(text)]
  const related = said.filter((w) => ask.has(w)).length
  const checks: Check[] = [
    words >= 8 ? { ok: true, label: `Buena extensión: ${words} palabras` } : { ok: false, label: 'Respuesta muy corta', detail: 'Sumá un detalle o un ejemplo.' },
    errorCheck(text),
    related >= 1 ? { ok: true, label: 'Responde al tema' } : { ok: false, label: 'Revisá si responde lo que te preguntaron', detail: 'No encontré palabras del tema en tu respuesta.' },
  ]
  return verdict(checks)
}

/** Suma lo que encontró el corrector abierto y recalcula la nota. */
export function withDeep(f: Feedback, extra: Issue[]): Feedback {
  if (!extra.length) return f
  const checks = f.checks.map((c) => (c.label === 'No encontré errores típicos' ? { ok: false, label: 'Hay errores para corregir' } : c))
  return verdict([...checks, { ok: false, label: `${extra.length === 1 ? 'Otro detalle' : `${extra.length} detalles más`} para revisar`, detail: extra.slice(0, 5).map((i) => `${i.match}: ${i.msg}`).join(' · ') }])
}

/** Qué palabras no se escucharon al repetir una frase. */
export function missedWords(heard: string, target: string): string[] {
  const got = new Set(heard.toLowerCase().match(/[a-z']+/g) ?? [])
  return (target.match(/[A-Za-z']+/g) ?? []).filter((w) => !got.has(w.toLowerCase()))
}
