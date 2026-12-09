/* Detecta de qué libro se trata y cómo está organizado. Funciones puras: se testean sin PDF. */
import type { BookKind } from '@/lib/db'

export interface LessonPlan {
  id: string
  title: string
  kind: 'lesson' | 'practical' | 'revise'
  from: number
  to: number
}

export interface UnitPlan {
  n: number
  title: string
  lessons: LessonPlan[]
}

export interface BookPlan {
  title: string
  units: UnitPlan[]
  extras: { title: string; from: number; to: number }[]
  method: string
}

export function guessKind(name: string, pages: number, firstText: string, outline: { title: string }[]): BookKind {
  const n = name.toLowerCase()
  const t = firstText.toLowerCase()
  if (/\bwb\b|work ?book|cuadernillo/.test(n) || /work ?book/.test(t)) return 'wb'
  if (/\bsb\b|student|alumno/.test(n) || /student'?s? ?book/.test(t)) return 'sb'
  if (/dominoes|readers|chapter 1|headwords|bookworms/.test(t)) return 'reader'
  if (outline.some((o) => /^\d+[A-C]\b|revise|unit \d/i.test(o.title))) return 'sb'
  if (pages <= 80) return 'reader'
  return 'other'
}

export const isEnglishFileBeginner = (name: string, text: string, outline: { title: string }[]) => {
  const hay = `${name} ${text}`.toLowerCase()
  const fromOutline = outline.some((o) => /nice to meet you/i.test(o.title)) && outline.some((o) => /strangers on a train/i.test(o.title))
  return fromOutline || (/english file/.test(hay) && /beginner/.test(hay))
}

const NON_LESSON = /communication|writing bank|listening|grammar bank|vocabulary bank|sound bank|irregular|words and phrases|phrasal verbs|appendix|imprint|cover|contents|credits|acknowledg/i

/** Arma el plan a partir de los marcadores del PDF. */
export function planFromOutline(title: string, outline: { title: string; page: number }[], pages: number): BookPlan | undefined {
  const rows = outline.filter((o, i, a) => i === 0 || o.page !== a[i - 1]!.page || o.title !== a[i - 1]!.title)
  const units = new Map<number, UnitPlan>()
  const extras: BookPlan['extras'] = []
  let current = 0
  let practical = 0
  let revise = 0
  rows.forEach((o, i) => {
    const to = (rows[i + 1]?.page ?? pages + 1) - 1
    const t = o.title.replace(/\s+/g, ' ').trim()
    const lesson = t.match(/^(\d{1,2})\s*([A-D])\s*[-–:.]?\s*(.*)$/)
    const unit = t.match(/^(?:unit|file|lesson|module|chapter)\s*(\d{1,2})\s*[-–:.]?\s*(.*)$/i)
    const add = (n: number, l: LessonPlan) => {
      if (!units.has(n)) units.set(n, { n, title: `Unit ${n}`, lessons: [] })
      units.get(n)!.lessons.push(l)
    }
    if (lesson) {
      current = Number(lesson[1])
      add(current, { id: `${current}${lesson[2]}`, title: lesson[3]?.replace(/[-–\s]+$/, '') || `${current}${lesson[2]}`, kind: 'lesson', from: o.page, to })
    } else if (unit) {
      current = Number(unit[1])
      add(current, { id: `U${current}`, title: unit[2] || `Unit ${current}`, kind: 'lesson', from: o.page, to })
    } else if (/practical english/i.test(t)) {
      practical++
      add(Math.max(current, 1), { id: `PE${practical}`, title: t.replace(/^practical english\s*[-–:]?\s*(episode \d+:?)?\s*/i, '') || t, kind: 'practical', from: o.page, to })
    } else if (/revise|review|progress test/i.test(t)) {
      revise++
      add(Math.max(current, 1), { id: `RC${revise}`, title: t.replace(/\s*[-–]\s*$/, ''), kind: 'revise', from: o.page, to })
    } else if (NON_LESSON.test(t) || !current) {
      extras.push({ title: t.replace(/\s*[-–]\s*$/, ''), from: o.page, to })
    } else {
      add(current, { id: `X${o.page}`, title: t, kind: 'lesson', from: o.page, to })
    }
  })
  if (units.size < 2) return undefined
  const firstMark = rows[0]?.page ?? 1
  if (firstMark > 1) extras.unshift({ title: 'Tapa', from: 1, to: firstMark - 1 })
  return { title, units: [...units.values()].sort((a, b) => a.n - b.n), extras, method: 'Marcadores del PDF' }
}

const HEAD = /^\s*(?:(unit|file|module|lesson)\s*(\d{1,2})|(\d{1,2})\s*([ABC]))\b[\s:.-]*(.{0,50})/i

/** Sin marcadores: busca encabezados de unidad en el texto de cada página. */
export function planFromText(title: string, texts: string[]): BookPlan | undefined {
  const heads: { page: number; id: string; n: number; title: string }[] = []
  texts.forEach((t, i) => {
    const lines = t.split('\n').slice(0, 8)
    for (const l of lines) {
      const m = l.match(HEAD)
      if (!m) continue
      const n = Number(m[2] ?? m[3])
      if (!n || n > 40) continue
      const id = m[4] ? `${n}${m[4].toUpperCase()}` : `U${n}`
      if (heads.some((h) => h.id === id)) continue
      heads.push({ page: i + 1, id, n, title: (m[5] ?? '').trim() || id })
      break
    }
  })
  if (heads.length < 3) return undefined
  const units = new Map<number, UnitPlan>()
  heads.forEach((h, i) => {
    const to = (heads[i + 1]?.page ?? texts.length + 1) - 1
    if (!units.has(h.n)) units.set(h.n, { n: h.n, title: `Unit ${h.n}`, lessons: [] })
    units.get(h.n)!.lessons.push({ id: h.id, title: h.title, kind: 'lesson', from: h.page, to })
  })
  const first = heads[0]!.page
  return {
    title,
    units: [...units.values()].sort((a, b) => a.n - b.n),
    extras: first > 1 ? [{ title: 'Páginas iniciales', from: 1, to: first - 1 }] : [],
    method: 'Encabezados encontrados en las páginas',
  }
}

/** Último recurso: bloques parejos que se pueden corregir a mano. */
export function planEven(title: string, pages: number, units = 10): BookPlan {
  const size = Math.max(1, Math.ceil(pages / units))
  const list: UnitPlan[] = []
  for (let i = 0, n = 1; i < pages; i += size, n++) {
    list.push({ n, title: `Unit ${n}`, lessons: [{ id: `U${n}`, title: `Unit ${n}`, kind: 'lesson', from: i + 1, to: Math.min(pages, i + size) }] })
  }
  return { title, units: list, extras: [], method: 'División pareja (revisala a mano)' }
}

export function coverage(plan: BookPlan, pages: number) {
  const seen = new Set<number>()
  for (const u of plan.units) for (const l of u.lessons) for (let p = l.from; p <= l.to; p++) seen.add(p)
  for (const e of plan.extras) for (let p = e.from; p <= e.to; p++) seen.add(p)
  const unassigned: number[] = []
  for (let p = 1; p <= pages; p++) if (!seen.has(p)) unassigned.push(p)
  return { totalPages: pages, assigned: pages - unassigned.length, unassigned }
}

/** Busca en qué páginas del Workbook arranca cada lección. */
export function mapWorkbook(plan: BookPlan, texts: string[]): Map<string, [number, number]> {
  const ids = plan.units.flatMap((u) => u.lessons)
  const starts: { id: string; page: number }[] = []
  texts.forEach((t, i) => {
    const head = t.split('\n').slice(0, 10).join(' ').toLowerCase()
    for (const l of ids) {
      if (starts.some((s) => s.id === l.id)) continue
      if (l.title.length > 6 && head.includes(l.title.toLowerCase())) {
        starts.push({ id: l.id, page: i + 1 })
        break
      }
    }
  })
  starts.sort((a, b) => a.page - b.page)
  const out = new Map<string, [number, number]>()
  starts.forEach((s, i) => out.set(s.id, [s.page, (starts[i + 1]?.page ?? texts.length + 1) - 1]))
  return out
}

/* ── Cuentos ─────────────────────────────────────────────── */

export interface StoryPlan {
  title: string
  chapters: { title: string; from: number; to: number }[]
  /** páginas de actividades, fuera de la narración */
  skip: number[]
}

const CH = /\bCHAPTER\s*([0-9]{1,2}|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN)\b/i
const ACT = /READING CHECK|WORD WORK|GUESS WHAT|GRAMMAR CHECK|PROJECTS?\b/i
const CLOSING = /READING CHECK|WORD WORK|GUESS WHAT|Use the words from Activity/i

export function planStory(name: string, texts: string[]): StoryPlan {
  const title = name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim()
  const skip: number[] = []
  const checks: number[] = []
  const heads: number[] = []
  texts.forEach((t, i) => {
    if (ACT.test(t)) skip.push(i + 1)
    if (CLOSING.test(t)) checks.push(i + 1)
    if (CH.test(t)) heads.push(i + 1)
  })
  const front = texts.findIndex((t) => t.trim().length > 150 && !/copyright|ISBN|University Press/i.test(t)) + 1
  // Los readers cierran cada capítulo con una página de actividades: es la señal más confiable.
  const chapters: StoryPlan['chapters'] = []
  if (checks.length >= 2) {
    let from = Math.max(front, 1)
    for (const c of checks) {
      if (c > from) chapters.push({ title: `Chapter ${chapters.length + 1}`, from, to: c - 1 })
      from = c + 1
    }
  } else if (heads.length) {
    heads.forEach((h, i) => chapters.push({ title: `Chapter ${i + 1}`, from: h, to: (heads[i + 1] ?? texts.length + 1) - 1 }))
  }
  if (!chapters.length) chapters.push({ title: 'Historia completa', from: 1, to: texts.length })
  return { title, chapters, skip }
}

const STOP = new Set('the a an is are to of and in it for on he she you i at this that with'.split(' '))

const DEF_START = /^([a-z][a-z'-]{2,}(?: (?:strip|truck|star|officer|station|phone))?) ((?:a|an|the|to|not|in|when|something|someone|people|person|very|you|quick|near|nearly|perhaps|water|good|great|that|big|what|one|gasoline|hurry|man|quickly)\b.*)$/

/** Convierte las notas al pie ("snow something soft, cold / and white") en glosario. */
export function parseGlossary(lines: string[]): { w: string; def: string }[] {
  const out: { w: string; def: string }[] = []
  for (const raw of lines) {
    const l = raw.replace(/\s+/g, ' ').trim()
    const m = l.match(DEF_START)
    if (m && !STOP.has(m[1]!)) out.push({ w: m[1]!, def: m[2]! })
    else if (out.length && /^[a-z]/.test(l)) out[out.length - 1]!.def += ` ${l}`
  }
  return out.filter((g) => g.def.length >= 10)
}
