import type { Word } from './types'
import type { Course } from './types'
import { routes } from './routes'
import { paths } from './path'
import { coreWords } from './coreWords'
import { irregulars, regulars } from './verbs'

let map: Map<string, Word> | undefined
let more: Course[] = []

/** Suma cursos cargados después, como los de libros subidos. */
export function setGlossaryCourses(list: Course[]) {
  more = list
  map = undefined
}

const clean = (w: string) =>
  w.toLowerCase().replace(/^(a|an|the)\s+/, '').replace(/\s+–.*$/, '').trim()

/** Índice de todas las palabras del curso y las tablas de verbos. */
export function glossary(): Map<string, Word> {
  if (map) return map
  const m = new Map<string, Word>()
  for (const v of irregulars) {
    m.set(v.base, { w: v.base, es: v.es })
    for (const f of [...v.past.split('/'), ...v.pp.split('/')]) {
      const key = f.trim().split(' ')[0]!
      if (key && !m.has(key)) m.set(key, { w: `${key} (${v.base})`, es: v.es })
    }
  }
  for (const r of regulars) if (!m.has(r.base)) m.set(r.base, { w: r.base, es: r.es })
  for (const u of [...more.flatMap((r) => r.units), ...routes.flatMap((r) => r.units), ...paths.flatMap((r) => r.units)])
    for (const l of u.lessons)
      for (const s of l.vocab)
        for (const w of s.words) m.set(clean(w.w), w)
  // Las palabras básicas van al final: traen pronunciación y ejemplo.
  for (const w of coreWords) m.set(w.w.toLowerCase(), w)
  map = m
  return m
}

export const allCourseWords = (): Word[] => [...new Map([...glossary()].map(([k, v]) => [k, v])).values()]
