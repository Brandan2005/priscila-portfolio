import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { newCard, review, type Card } from './srs'
import { todayKey } from './text'
import type { Exercise, Word } from '@/content/types'
import type { Cefr } from '@/content/levels'
import { groupOf, type AgeGroup } from './age'

/** learn, vocab, sounds, practice, listen, speak, write y los pasos cortos del camino. */
export type StepKey = string

export interface LessonProgress {
  steps: Partial<Record<StepKey, number>>
  best?: number
}

export interface Mistake {
  id: string
  ex: Exercise
  lessonId: string
  times: number
  last: number
}

export interface WritingEntry {
  id: string
  taskId: string
  title: string
  text: string
  words: number
  at: number
  feedback?: string
  checks?: string[]
}

export interface ExamResult {
  id: string
  kind: string
  title: string
  score: number
  total: number
  at: number
  detail?: string
}

export interface Settings {
  name: string
  /** Voz de Google: mujer por defecto. */
  voice: 'female' | 'male'
  rate: number
  accent: string
  /** Tono de la voz: 1 es normal. */
  pitch: number
  theme: 'auto' | 'light' | 'dark'
  dailyGoal: number
  examDate?: string
  examName: string
  writingLimits: number[]
  autoplay: boolean
  showIpa: boolean
  /** La persona aceptó descargar la IA: se prepara sola de ahí en adelante. */
  aiAuto: boolean
  /** Hora del recordatorio diario; null si está apagado. */
  remindHour: number | null
}

export type Goal = 'cambridge' | 'work' | 'travel' | 'interest'

export interface Profile {
  name: string
  goal: Goal
  job: string
  level: Cefr
  books: boolean
  done: boolean
  /** Año y mes de nacimiento (AAAA-MM): alcanza para saber la edad sin guardar el día. */
  birth: string
  group: AgeGroup
  interests: string[]
}

/** Libro subido: en la cuenta queda solo esta ficha, nunca el archivo. */
export interface MyBook {
  title: string
  file: string
  number: number
  kind: 'course' | 'story'
  at: number
}

export interface LevelResult {
  at: number
  level: Cefr
  stages: { level: Cefr; score: number; total: number }[]
  /** Lo que hubo que corregir, para volver a verlo. */
  review?: { q: string; a: string; why: string; lines?: string }[]
  /** La persona cortó la prueba antes del final. */
  partial?: boolean
}

interface State {
  xp: number
  streak: number
  lastActive?: string
  days: Record<string, number>
  activeCourse: string
  progress: Record<string, LessonProgress>
  skipped: Record<string, string[]>
  cards: Record<string, Card>
  mistakes: Record<string, Mistake>
  writings: WritingEntry[]
  exams: ExamResult[]
  saved: Word[]
  settings: Settings
  onboarded: boolean
  profile: Profile
  levels: LevelResult[]
  /** Rondas hechas en el modo sin fin. */
  endless: number
  myBooks: Record<string, MyBook>

  addEndless: () => void
  addMyBook: (key: string, b: MyBook) => void
  setProfile: (p: Partial<Profile>) => void
  addLevel: (r: LevelResult) => void

  addXp: (n: number) => void
  setStep: (lessonId: string, step: StepKey, score?: number) => void
  toggleSkip: (courseId: string, unitId: string) => void
  setSkipped: (courseId: string, ids: string[]) => void
  setCourse: (id: string) => void
  addCards: (words: Word[], lessonId?: string) => number
  gradeCard: (id: string, grade: 0 | 1 | 2 | 3) => void
  addMistake: (ex: Exercise, lessonId: string) => void
  clearMistake: (id: string) => void
  saveWriting: (w: WritingEntry) => void
  addExam: (e: ExamResult) => void
  toggleSaved: (w: Word) => void
  updateSettings: (s: Partial<Settings>) => void
  finishOnboarding: () => void
  importAll: (data: Partial<State>) => void
  resetAll: () => void
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Una copia es un archivo externo: solo se aceptan los campos y tipos esperados. */
export function sanitizeBackup(raw: unknown): Partial<State> {
  if (!isObj(raw)) throw new Error('Copia inválida')
  const out: Record<string, unknown> = {}
  const num = (k: string) => { if (typeof raw[k] === 'number' && Number.isFinite(raw[k])) out[k] = raw[k] }
  const str = (k: string) => { if (typeof raw[k] === 'string' && raw[k].length < 80) out[k] = raw[k] }
  const obj = (k: string) => { if (isObj(raw[k])) out[k] = raw[k] }
  const arr = (k: string) => { if (Array.isArray(raw[k])) out[k] = raw[k] }
  num('xp'); num('streak'); num('endless'); str('lastActive'); str('activeCourse')
  obj('days'); obj('progress'); obj('skipped'); obj('cards'); obj('mistakes'); obj('profile'); obj('myBooks')
  arr('writings'); arr('exams'); arr('saved'); arr('levels')
  if (isObj(raw.settings)) {
    const s: Record<string, unknown> = {}
    for (const k of Object.keys(defaults) as (keyof Settings)[]) {
      const v = raw.settings[k]
      if (typeof v === typeof defaults[k]) s[k] = v
    }
    out.settings = { ...defaults, ...s }
  }
  return out as Partial<State>
}

export const cardId = (w: string) => w.toLowerCase().replace(/\s+/g, ' ').trim()
const exId = (e: Exercise) => JSON.stringify(e).slice(0, 160)

const defaults: Settings = {
  name: '',
  voice: 'female',
  rate: 0.95,
  accent: 'en-GB',
  pitch: 1,
  theme: 'auto',
  dailyGoal: 40,
  examName: 'Parcial',
  writingLimits: [50, 60, 100],
  autoplay: true,
  showIpa: true,
  aiAuto: false,
  remindHour: null,
}

const noProfile: Profile = { name: '', goal: 'interest', job: 'general', level: 'A1', books: false, done: false, birth: '', group: 'adult', interests: [] }

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      xp: 0,
      streak: 0,
      days: {},
      activeCourse: 'path-A1-adult',
      progress: {},
      skipped: {},
      cards: {},
      mistakes: {},
      writings: [],
      exams: [],
      saved: [],
      settings: defaults,
      onboarded: false,
      profile: noProfile,
      levels: [],
      endless: 0,
      myBooks: {},

      addEndless: () => set({ endless: get().endless + 1 }),
      addMyBook: (key, b) => set({ myBooks: { ...get().myBooks, [key]: b } }),
      setProfile: (p) => {
        const next = { ...get().profile, ...p }
        set({ profile: { ...next, group: next.birth ? groupOf(next.birth) : next.group } })
      },
      addLevel: (r) => set({ levels: [r, ...get().levels] }),

      addXp: (n) => {
        const today = todayKey()
        const { lastActive, streak, days, xp } = get()
        let next = streak
        if (lastActive !== today) {
          const y = new Date()
          y.setDate(y.getDate() - 1)
          next = lastActive === todayKey(y) ? streak + 1 : 1
        }
        set({
          xp: xp + n,
          streak: next,
          lastActive: today,
          days: { ...days, [today]: (days[today] ?? 0) + n },
        })
      },
      setStep: (lessonId, step, score = 100) => {
        const p = get().progress[lessonId] ?? { steps: {} }
        const prev = p.steps[step] ?? 0
        set({
          progress: {
            ...get().progress,
            [lessonId]: { ...p, steps: { ...p.steps, [step]: Math.max(prev, score) } },
          },
        })
      },
      toggleSkip: (courseId, unitId) => {
        const cur = get().skipped[courseId] ?? []
        const next = cur.includes(unitId) ? cur.filter((x) => x !== unitId) : [...cur, unitId]
        set({ skipped: { ...get().skipped, [courseId]: next } })
      },
      setSkipped: (courseId, ids) => set({ skipped: { ...get().skipped, [courseId]: ids } }),
      setCourse: (id) => set({ activeCourse: id }),
      addCards: (ws, lessonId) => {
        const cards = { ...get().cards }
        let added = 0
        for (const w of ws) {
          const id = cardId(w.w)
          if (cards[id]) continue
          cards[id] = newCard({ id, w: w.w, es: w.es, ipa: w.ipa, lessonId })
          added++
        }
        if (added) set({ cards })
        return added
      },
      gradeCard: (id, grade) => {
        const c = get().cards[id]
        if (!c) return
        set({ cards: { ...get().cards, [id]: review(c, grade) } })
      },
      addMistake: (ex, lessonId) => {
        const id = exId(ex)
        const cur = get().mistakes[id]
        set({
          mistakes: {
            ...get().mistakes,
            [id]: { id, ex, lessonId, times: (cur?.times ?? 0) + 1, last: Date.now() },
          },
        })
      },
      clearMistake: (id) => {
        const m = { ...get().mistakes }
        delete m[id]
        set({ mistakes: m })
      },
      saveWriting: (w) => {
        const rest = get().writings.filter((x) => x.id !== w.id)
        set({ writings: [w, ...rest] })
      },
      addExam: (e) => set({ exams: [e, ...get().exams] }),
      toggleSaved: (w) => {
        const has = get().saved.some((x) => cardId(x.w) === cardId(w.w))
        set({ saved: has ? get().saved.filter((x) => cardId(x.w) !== cardId(w.w)) : [w, ...get().saved] })
      },
      updateSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      finishOnboarding: () => set({ onboarded: true }),
      importAll: (data) => set(sanitizeBackup(data)),
      resetAll: () => set({ xp: 0, streak: 0, lastActive: undefined, days: {}, activeCourse: 'path-A1-adult', progress: {}, skipped: {}, cards: {}, mistakes: {}, writings: [], exams: [], saved: [], settings: defaults, onboarded: false, profile: noProfile, levels: [], endless: 0, myBooks: {} }),
    }),
    {
      name: 'pap-state',
      version: 1,
      merge: (persisted, current) => {
        const p = persisted as Partial<State>
        return { ...current, ...p, settings: { ...defaults, ...p?.settings }, profile: { ...noProfile, ...p?.profile } }
      },
    },
  ),
)

export { exId }
