/* Consignas sin fin: combina formatos, temas y dificultad según el nivel y la edad. */
import type { WritingTask } from '@/content/types'
import type { Cefr } from '@/content/levels'
import { LEVELS } from '@/content/levels'
import type { AgeGroup } from './age'

export type Difficulty = 'facil' | 'media' | 'dificil'
export const DIFFICULTY: { id: Difficulty; label: string }[] = [{ id: 'facil', label: 'Fácil' }, { id: 'media', label: 'Media' }, { id: 'dificil', label: 'Difícil' }]

const FORMATS: { kind: WritingTask['kind']; label: string; ask: (t: string) => string; from: number }[] = [
  { kind: 'paragraph', label: 'Descripción', ask: (t) => `Describí ${t}.`, from: 0 },
  { kind: 'post', label: 'Posteo', ask: (t) => `Escribí un posteo para tus amigos sobre ${t}.`, from: 0 },
  { kind: 'email', label: 'Mensaje', ask: (t) => `Mandale un mensaje a alguien contándole sobre ${t}.`, from: 0 },
  { kind: 'story', label: 'Historia', ask: (t) => `Inventá una historia corta que tenga que ver con ${t}.`, from: 1 },
  { kind: 'email', label: 'Mail formal', ask: (t) => `Escribí un mail formal pidiendo información sobre ${t}.`, from: 1 },
  { kind: 'paragraph', label: 'Reseña', ask: (t) => `Escribí una reseña sobre ${t}: qué te gustó y qué no.`, from: 2 },
  { kind: 'paragraph', label: 'Opinión', ask: (t) => `Dá tu opinión sobre ${t} con dos razones.`, from: 2 },
  { kind: 'exam', label: 'Ensayo', ask: (t) => `Escribí un ensayo a favor y en contra sobre ${t}, con conclusión.`, from: 3 },
  { kind: 'paragraph', label: 'Artículo', ask: (t) => `Escribí un artículo para una revista sobre ${t}.`, from: 3 },
  { kind: 'exam', label: 'Propuesta', ask: (t) => `Escribí una propuesta para mejorar algo relacionado con ${t}.`, from: 4 },
  { kind: 'exam', label: 'Informe', ask: (t) => `Redactá un informe sobre ${t}, con recomendaciones.`, from: 4 },
]

const TOPICS: Record<AgeGroup, string[]> = {
  kid: ['tu mascota', 'tu mejor amigo', 'tu juego favorito', 'tu cuarto', 'un día en la escuela', 'tu comida preferida', 'un superhéroe', 'un viaje a la luna', 'tu cumpleaños', 'un animal raro', 'la plaza', 'tu familia', 'un robot', 'un día de lluvia', 'las vacaciones'],
  teen: ['tu serie favorita', 'las redes sociales', 'un viaje con amigos', 'tu colegio', 'la música que escuchás', 'un videojuego', 'tu ciudad', 'el deporte', 'la moda', 'tu futuro', 'la amistad', 'la tecnología', 'un recital', 'el medio ambiente', 'aprender idiomas'],
  adult: ['tu trabajo', 'tu ciudad', 'un viaje', 'la comida', 'trabajar desde casa', 'la salud', 'tu familia', 'la tecnología', 'una película', 'el transporte', 'ahorrar plata', 'un curso', 'un cambio en tu vida', 'el medio ambiente', 'la inteligencia artificial', 'un restaurante', 'tu barrio', 'una experiencia difícil'],
}

const RANGE: Record<Cefr, [number, number]> = { A1: [25, 40], A2: [40, 60], B1: [80, 100], B2: [140, 190], C1: [220, 260], C2: [280, 320] }
const SCALE: Record<Difficulty, number> = { facil: 0.7, media: 1, dificil: 1.4 }

const MUST: Record<Cefr, string[]> = {
  A1: ['Usá and y but', 'Escribí oraciones completas', 'Usá el presente'],
  A2: ['Usá el pasado', 'Usá because', 'Compará dos cosas'],
  B1: ['Usá present perfect', 'Usá un condicional', 'Usá tres conectores'],
  B2: ['Usá una voz pasiva', 'Usá however o although', 'Usá un verbo modal en pasado'],
  C1: ['Usá una inversión', 'Matizá con hedging', 'Evitá repetir palabras'],
  C2: ['Variá el largo de las oraciones', 'Usá una expresión idiomática', 'Cuidá el registro'],
}
const HARD = ['Sin usar "very"', 'Sin usar "good" ni "nice"', 'Empezá con una pregunta', 'Terminá con una frase memorable', 'Incluí un ejemplo concreto', 'Usá al menos una cita de diálogo']

/** Da siempre una consigna: n puede crecer sin límite. */
export function writingPrompt(level: Cefr, group: AgeGroup, difficulty: Difficulty, n: number, extraTopics: string[] = []): WritingTask {
  const li = LEVELS.indexOf(level)
  const formats = FORMATS.filter((f) => f.from <= li)
  // Los temas de tu libro van primero.
  const topics = extraTopics.length ? extraTopics : TOPICS[group]
  const f = formats[n % formats.length]!
  const t = topics[Math.floor(n / formats.length) % topics.length]!
  const [a, b] = RANGE[level]
  const k = SCALE[difficulty]
  const must = [...MUST[level]]
  if (difficulty === 'facil') must.length = 1
  if (difficulty === 'media') must.length = 2
  if (difficulty === 'dificil') must.push(HARD[n % HARD.length]!)
  return {
    id: `gen-${level}-${group}-${difficulty}-${n}`,
    title: `${f.label}: ${t}`,
    kind: f.kind,
    prompt: f.ask(t),
    min: Math.round((a * k) / 5) * 5,
    max: Math.round((b * k) / 5) * 5,
    must,
  }
}
