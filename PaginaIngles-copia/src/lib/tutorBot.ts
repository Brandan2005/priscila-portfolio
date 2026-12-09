/* Tutor propio: conversa y corrige sin descargas, sin red y sin esperar.
   No "piensa" como una IA: guía una charla por temas, reacciona a lo que
   escribís y usa el corrector local para marcar tus errores. */
import { reactions, topics, type Topic } from '@/content/tutorTalk'
import { bandOf } from '@/content/jobs'
import type { Cefr } from '@/content/levels'
import type { AgeGroup } from './age'
import { checkWriting, type Issue } from './writingCheck'

export interface BotState {
  group: AgeGroup
  level: Cefr
  topic: Topic
  /** Próxima pregunta del tema. */
  i: number
  /** Temas ya usados, para no repetir. */
  seen: string[]
}

export interface BotReply {
  text: string
  issues: Issue[]
  /** Respuesta en español, para explicar algo. */
  es?: string
  state: BotState
}

const listFor = (s: Pick<BotState, 'group' | 'level'>) => topics[s.group][bandOf(s.level)]
const pick = <T,>(a: T[], seed: number) => a[seed % a.length]!

export function startBot(group: AgeGroup, level: Cefr, topicId?: string): BotState {
  const list = listFor({ group, level })
  const topic = list.find((t) => t.id === topicId) ?? list[0]!
  return { group, level, topic, i: 0, seen: [topic.id] }
}

export function firstLine(s: BotState, name?: string): string {
  return `Hi${name ? ` ${name}` : ''}! Let's talk about this. ${s.topic.q[0]}`
}

const SPANISH = /\b(que|qué|como|cómo|para|porque|pero|esta|está|tengo|quiero|significa|dice|cuando|donde|dónde|hola|gracias|no sé|nose)\b/i
const MEANING = /(?:what does|what's the meaning of|meaning of|qué significa|que significa|cómo se dice|como se dice|how do you say)\s+["“']?([^"”'?]+)/i

/** Pasa al tema siguiente que no se haya usado. */
function nextTopic(s: BotState): BotState {
  const list = listFor(s)
  const fresh = list.find((t) => !s.seen.includes(t.id))
  const topic = fresh ?? list[(list.indexOf(s.topic) + 1) % list.length]!
  return { ...s, topic, i: 0, seen: fresh ? [...s.seen, topic.id] : [topic.id] }
}

function advance(s: BotState): { q: string; state: BotState; changed: boolean } {
  const i = s.i + 1
  if (i < s.topic.q.length) return { q: s.topic.q[i]!, state: { ...s, i }, changed: false }
  const n = nextTopic(s)
  return { q: n.topic.q[0]!, state: n, changed: true }
}

export function botReply(s: BotState, raw: string): BotReply {
  const text = raw.trim()
  const seed = text.length + s.i
  const meaning = MEANING.exec(text)
  if (meaning) {
    return { text: `Good question! Look up "${meaning[1]!.trim()}" in the help box below, then tell me: ${s.topic.q[s.i]}`, issues: [], es: 'Buscá esa palabra en la ayuda de abajo del chat.', state: s }
  }
  if ((SPANISH.test(text) || /[áéíóúñ¿¡]/i.test(text)) && !/\b(the|is|are|i|you|my)\b/i.test(text)) {
    return { text: `Try in English! You can start with a few words. ${s.topic.q[s.i]}`, issues: [], es: 'Probá en inglés, aunque sean pocas palabras. Si te falta una, buscala en la ayuda de abajo.', state: s }
  }
  const issues = checkWriting(/[.!?]$/.test(text) ? text : `${text}.`).slice(0, 3)
  const words = text.split(/\s+/).filter(Boolean).length
  const hit = reactions.find(([re]) => re.test(text))
  const react = hit ? pick(hit[1], seed) : pick(['Interesting!', 'Thanks for telling me.', 'OK!', 'I see.'], seed)
  const asked = /\?\s*$/.test(text) || /\band you\b/i.test(text)
  const back = asked ? "I'm a tutor, so I want to hear about you! " : ''
  const push = words <= 2 && bandOf(s.level) !== 'basic' ? 'Can you tell me a bit more? ' : ''
  if (push) return { text: `${react} ${push}`.trim(), issues, state: { ...s } }
  const n = advance(s)
  const link = n.changed ? "Let's change the topic. " : ''
  return { text: `${react} ${back}${link}${n.q}`, issues, state: n.state }
}
