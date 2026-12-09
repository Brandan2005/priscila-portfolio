/* Esquema único de contenido: lo usan tanto el curso incluido como los
   cursos que genera el importador a partir de un PDF. */

export interface Word {
  w: string
  es: string
  ipa?: string
  ex?: string
}

export interface VocabSet {
  title: string
  words: Word[]
}

export interface GrammarTable {
  head: string[]
  rows: string[][]
}

export interface GrammarPoint {
  id: string
  title: string
  summary: string
  rules: string[]
  tables?: GrammarTable[]
  examples: { en: string; es: string }[]
  errors?: { bad: string; good: string; why: string }[]
}

export interface SoundFocus {
  title: string
  note?: string
  words: string[]
}

export interface Phrase {
  en: string
  es: string
}

export interface DialogueLine {
  who: string
  en: string
  es?: string
}

export interface Dialogue {
  title: string
  lines: DialogueLine[]
  questions?: { q: string; a: string; o: string[] }[]
}

export interface WritingTask {
  id: string
  title: string
  kind: 'form' | 'post' | 'email' | 'story' | 'paragraph' | 'exam'
  prompt: string
  min: number
  max: number
  must: string[]
  model?: string
}

export type Exercise =
  | { t: 'mc'; q: string; a: string; o: string[]; why?: string }
  | { t: 'gap'; s: string; a: string[]; hint?: string; why?: string }
  | { t: 'order'; s: string; es?: string }
  | { t: 'tr'; es: string; a: string[] }
  | { t: 'fix'; s: string; a: string[]; why?: string }
  | { t: 'match'; pairs: [string, string][] }
  | { t: 'listen'; s: string; es?: string }
  | { t: 'listenpick'; say: string; o: string[] }
  | { t: 'speak'; s: string; es?: string }
  | { t: 'spell'; w: string; es: string }
  /** Completar una conversación: una línea tiene ___ */
  | { t: 'conv'; lines: DialogueLine[]; a: string; o: string[]; why?: string }
  /** Escuchar una conversación y responder */
  | { t: 'audioq'; lines: DialogueLine[]; q: string; a: string; o: string[] }
  /** Texto con huecos y banco de palabras */
  | { t: 'cloze'; parts: string[]; answers: string[]; bank: string[]; title?: string; say?: string }
  /** Rodear la forma correcta dentro de la oración */
  | { t: 'circle'; before: string; after: string; o: string[]; a: string; why?: string }
  /** Verdadero o falso después de un texto */
  | { t: 'tf'; text: string; items: { s: string; ok: boolean }[] }
  /** Clasificar palabras en columnas */
  | { t: 'sort'; cols: { title: string; words: string[] }[] }
  /** Poner en orden las líneas de una charla */
  | { t: 'dorder'; lines: string[]; say?: boolean }
  /** Tachar la palabra que sobra */
  | { t: 'cross'; words: string[]; at: number }
  /** Completar una tabla: las celdas con a son huecos */
  | { t: 'table'; head: string[]; rows: (string | { a: string })[][] }
  /** Transformar: negativo, pregunta */
  | { t: 'rewrite'; task: string; s: string; a: string[]; why?: string }
  /** Mirar una imagen y elegir la palabra */
  | { t: 'pic'; emoji: string; a: string; o: string[] }
  /** Mirar un reloj y elegir la hora */
  | { t: 'clock'; h: number; m: number; a: string; o: string[] }
  /** Completar las letras que faltan */
  | { t: 'letters'; w: string; es: string; shown: string }
  /** Leer, tapar y escribir de memoria */
  | { t: 'recall'; s: string; es?: string }
  /** Marcar todas las correctas */
  | { t: 'tick'; q: string; text?: string; o: string[]; a: string[] }

/** Paso adicional del camino: una tanda de ejercicios o una consigna. */
export interface BonusStep {
  key: string
  title: string
  hint: string
  kind: 'grammar' | 'words' | 'ear' | 'mouth' | 'build' | 'pen'
  items?: Exercise[]
  task?: WritingTask
}

export type LessonKind = 'lesson' | 'practical' | 'revise'

export interface Lesson {
  id: string
  kind: LessonKind
  title: string
  /** páginas del PDF (no las impresas) */
  sb?: [number, number]
  wb?: [number, number]
  /** páginas extra del libro: Grammar Bank, Vocabulary Bank… */
  bank?: { label: string; page: number }[]
  goals: string[]
  grammar: GrammarPoint[]
  vocab: VocabSet[]
  sounds: SoundFocus[]
  phrases: Phrase[]
  dialogues: Dialogue[]
  speaking: string[]
  writing: WritingTask[]
  ex: Exercise[]
  /** Material de otros temas de la unidad, para más práctica. */
  extra?: { words: Word[]; phrases: Phrase[] }
  /** Lo visto en unidades anteriores: volver a ello es lo que fija lo aprendido. */
  review?: { ex: Exercise[]; words: Word[]; phrases: Phrase[] }
  bonus?: BonusStep[]
}

export interface Unit {
  id: string
  n: number
  title: string
  theme?: string
  lessons: Lesson[]
}

export interface Course {
  id: string
  title: string
  level: string
  cefr: string
  source: 'builtin' | 'import'
  /** Ids de los PDFs guardados en el dispositivo */
  books?: { sb?: string; wb?: string }
  units: Unit[]
  /** Secciones del libro que no son lecciones (Grammar Bank, etc.) */
  extras?: { title: string; from: number; to: number }[]
  coverage?: CoverageReport
}

export interface CoverageReport {
  totalPages: number
  assigned: number
  unassigned: number[]
  method: string
  notes: string[]
}

/** Crea una lección con todos los campos vacíos salvo lo indicado. */
export function lesson(base: Partial<Lesson> & Pick<Lesson, 'id' | 'title'>): Lesson {
  return {
    kind: 'lesson',
    goals: [],
    grammar: [],
    vocab: [],
    sounds: [],
    phrases: [],
    dialogues: [],
    speaking: [],
    writing: [],
    ex: [],
    ...base,
  }
}

/** Convierte 'word|español|ipa|ejemplo' en Word[]. */
export function words(rows: string): Word[] {
  return rows
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => {
      const [w = '', es = '', ipa, ex] = r.split('|').map((x) => x.trim())
      const word: Word = { w, es }
      if (ipa) word.ipa = ipa
      if (ex) word.ex = ex
      return word
    })
}

/** Convierte 'english|español' en Phrase[]. */
export function phrases(rows: string): Phrase[] {
  return rows
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => {
      const [en = '', es = ''] = r.split('|').map((x) => x.trim())
      return { en, es }
    })
}

/* Atajos para escribir ejercicios de forma compacta */
export const mc = (q: string, a: string, o: string[], why?: string): Exercise => ({ t: 'mc', q, a, o, why })
export const gap = (s: string, a: string | string[], hint?: string, why?: string): Exercise => ({
  t: 'gap',
  s,
  a: Array.isArray(a) ? a : [a],
  hint,
  why,
})
export const order = (s: string, es?: string): Exercise => ({ t: 'order', s, es })
export const tr = (es: string, a: string | string[]): Exercise => ({ t: 'tr', es, a: Array.isArray(a) ? a : [a] })
export const fix = (s: string, a: string | string[], why?: string): Exercise => ({
  t: 'fix',
  s,
  a: Array.isArray(a) ? a : [a],
  why,
})
export const listen = (s: string, es?: string): Exercise => ({ t: 'listen', s, es })
export const speak = (s: string, es?: string): Exercise => ({ t: 'speak', s, es })
export const pick = (say: string, o: string[]): Exercise => ({ t: 'listenpick', say, o })
