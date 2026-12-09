/* El camino completo de A1 a C2 para cada edad. */
import type { AgeGroup } from '@/lib/age'
import type { Cefr } from '../levels'
import type { Course, Unit } from '../types'
import { a2Units, b1Units } from '../routes/a2b1'
import { b2Units, c1Units, c2Units } from '../routes/b2c2'
import { a1 } from './a1'
import { a1more } from './a1more'
import { a2 } from './a2'
import { b1 } from './b1'
import { b2 } from './b2'
import { c1, c2 } from './c1c2'
import { a2gaps, b1gaps, b2gaps, c1gaps } from './gaps'
import { a2more, b1more, b2more, c1more, c2more } from './gaps2'
import { withBonus } from './bonus'
import { lessonOf, type Pack, type PathUnit } from './builder'

const LABEL: Record<AgeGroup, string> = { kid: 'Chicos', teen: 'Adolescentes', adult: 'Adultos' }
const NAMES: Record<string, string> = { A1: 'Principiante', A2: 'Elemental', B1: 'Intermedio', B2: 'Intermedio alto', C1: 'Avanzado', C2: 'Como nativo' }

const TARGET: Record<string, number> = { A2: 520, B1: 520, B2: 560, C1: 560, C2: 520 }

function build(level: Cefr, group: AgeGroup, list: PathUnit[], first: Unit[], lower: Unit[]): Course {
  const start = first.length + 1
  const units: Unit[] = list.map((u, i) => {
    const n = start + i
    const pack = group === 'kid' ? u.kid ?? u.teen ?? u.adult : group === 'teen' ? u.teen ?? u.adult : u.adult
    // Más práctica con los otros temas de la unidad; a los chicos no les llegan los de adultos.
    const others = [u.kid, u.teen, ...(group === 'kid' ? [] : [u.adult])].filter((p): p is Pack => !!p && p !== pack)
    const lesson = { ...lessonOf(level, group, n, u.g, pack), extra: { words: others.flatMap((p) => p.words).slice(0, 8), phrases: others.flatMap((p) => p.sentences) } }
    return { id: `${level}-${group}-u${n}`, n, title: u.title, theme: u.g.point.title, lessons: [lesson] }
  })
  const extend = (u: Unit[]) => (group !== 'kid' && TARGET[level] ? withBonus(u, level, group, TARGET[level], lower) : u)
  return {
    id: `path-${level}-${group}`,
    title: `${level} ${NAMES[level]}`,
    level: `Camino · ${LABEL[group]}`,
    cefr: level,
    source: 'builtin',
    // En A2 y B1 los chicos tienen temas propios; las unidades base son de temas adultos.
    units: extend(withReview(group === 'kid' && (level === 'A2' || level === 'B1') ? units : [...first, ...units])),
  }
}

/** Cada unidad vuelve sobre las dos anteriores. */
function withReview(units: Unit[]): Unit[] {
  return units.map((u, i) => {
    const before = units.slice(Math.max(0, i - 2), i).flatMap((x) => x.lessons)
    if (!before.length) return u
    const review = {
      ex: before.flatMap((l) => l.ex.filter((e) => e.t === 'mc' || e.t === 'gap' || e.t === 'fix')),
      words: before.flatMap((l) => l.vocab.flatMap((v) => v.words)),
      phrases: before.flatMap((l) => l.phrases),
    }
    return { ...u, lessons: u.lessons.map((l) => ({ ...l, review })) }
  })
}

const SOURCES: [Cefr, PathUnit[], Unit[]][] = [
  ['A1', [...a1, ...a1more], []],
  ['A2', [...a2, ...a2gaps, ...a2more], a2Units],
  ['B1', [...b1, ...b1gaps, ...b1more], b1Units],
  ['B2', [...b2, ...b2gaps, ...b2more], b2Units],
  ['C1', [...c1, ...c1gaps, ...c1more], c1Units],
  ['C2', [...c2, ...c2more], c2Units],
]

export const paths: Course[] = (['kid', 'teen', 'adult'] as AgeGroup[]).flatMap((g) => {
  const out: Course[] = []
  for (const [l, list, first] of SOURCES) out.push(build(l, g, list, first, out.at(-1)?.units ?? []))
  return out
})

export const pathId = (level: string, group: AgeGroup) => `path-${level}-${group}`
