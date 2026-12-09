/* Prueba de nivel adaptativa: sube o baja según cada tanda. */
import { LEVELS, type Cefr } from '@/content/levels'
import { placementBank } from '@/content/placement'
import { kidBank, moreBank } from '@/content/placementMore'
import type { Exercise } from '@/content/types'
import { sample, shuffle } from './text'

export interface Stage {
  level: Cefr
  score: number
  total: number
}

export type Mode = 'quick' | 'full'
/** Rápida: unos 10 minutos. Completa: 25 a 30, con más audios y lectura. */
export const BATCH: Record<Mode, number> = { quick: 6, full: 12 }
export const PASS = 0.67
export const MAX_ROUNDS = 9

const bankFor = (level: Cefr, kid: boolean): Exercise[] =>
  kid && kidBank[level] ? kidBank[level] : [...placementBank[level], ...moreBank[level]]

/** Una tanda con gramática, conversación y escucha. */
export function batch(level: Cefr, used: Set<Exercise>, mode: Mode = 'quick', kid = false): Exercise[] {
  const size = BATCH[mode]
  const pool = bankFor(level, kid).filter((e) => !used.has(e))
  const audio = pool.filter((e) => e.t === 'audioq')
  const conv = pool.filter((e) => e.t === 'conv')
  const mc = pool.filter((e) => e.t === 'mc')
  const each = mode === 'full' ? 2 : 1
  const set = [...sample(audio, each), ...sample(conv, each), ...sample(mc, size - each * 2)].slice(0, size)
  set.forEach((e) => used.add(e))
  return shuffle(set)
}

export interface Decision {
  next?: Cefr
  result?: Cefr
}

const statOf = (stages: Stage[], l: Cefr) => {
  const list = stages.filter((s) => s.level === l)
  const total = list.reduce((a, s) => a + s.total, 0)
  return { n: list.length, r: total ? list.reduce((a, s) => a + s.score, 0) / total : 0 }
}
const passedAt = (stages: Stage[], l: Cefr) => { const s = statOf(stages, l); return s.n > 0 && s.r >= PASS }
/** Una mala tanda no alcanza: se da otra oportunidad, salvo que haya sido muy floja. */
const failedAt = (stages: Stage[], l: Cefr) => { const s = statOf(stages, l); return s.n > 0 && s.r < PASS && (s.n >= 2 || s.r < 0.4) }

/** Decide el próximo nivel, o termina si ya se acotó. */
export function decide(stages: Stage[], start?: Cefr): Decision {
  const last = stages.at(-1)
  if (!last) return { next: start ?? 'A2' }
  if (stages.length >= MAX_ROUNDS) return { result: estimate(stages) }
  const i = LEVELS.indexOf(last.level)
  const l = last.level
  if (passedAt(stages, l)) {
    const up = LEVELS[i + 1]
    if (!up) return { result: l }
    if (failedAt(stages, up)) return { result: l }
    // Si le fue perfecto, salta un nivel para llegar antes a su techo.
    const far = LEVELS[i + 2]
    if (statOf(stages, l).r >= 0.9 && far && statOf(stages, up).n === 0 && statOf(stages, far).n === 0) return { next: far }
    return { next: up }
  }
  if (!failedAt(stages, l)) return { next: l }
  const down = LEVELS[i - 1]
  if (!down) return { result: 'A1' }
  if (passedAt(stages, down)) return { result: down }
  if (failedAt(stages, down)) return { next: LEVELS[Math.max(0, i - 2)]! }
  return { next: down }
}

/** Nivel estimado hasta ahora: el más alto aprobado. */
export function estimate(stages: Stage[]): Cefr {
  const passed = LEVELS.filter((l) => passedAt(stages, l))
  if (passed.length) return passed.at(-1)!
  const low = Math.min(...stages.map((s) => LEVELS.indexOf(s.level)))
  return LEVELS[Math.max(0, low - 1)]!
}

export type Skill = 'Gramática y vocabulario' | 'Lectura' | 'Conversación' | 'Escucha'
export const skillOf = (e: Exercise): Skill =>
  e.t === 'audioq' ? 'Escucha' : e.t === 'conv' ? 'Conversación' : e.t === 'mc' && e.q.includes('\n\n') ? 'Lectura' : 'Gramática y vocabulario'
/** La voz sintética no debería hundir a quien sabe: el audio pesa la mitad. */
export const weightOf = (e: Exercise) => (e.t === 'audioq' ? 0.5 : 1)

export type SkillStats = Partial<Record<Skill, Partial<Record<Cefr, [number, number]>>>>

export function addSkills(stats: SkillStats, level: Cefr, items: Exercise[], wrong: Exercise[]): SkillStats {
  const out: SkillStats = JSON.parse(JSON.stringify(stats)) as SkillStats
  for (const e of items) {
    const k = skillOf(e)
    const row = (out[k] ??= {})
    const cell = (row[level] ??= [0, 0])
    if (!wrong.includes(e)) cell[0]++
    cell[1]++
  }
  return out
}

export interface Analysis {
  skills: { skill: Skill; level: Cefr }[]
  confidence: 'alta' | 'media' | 'baja'
  note: string
}

/** Lectura de la prueba: nivel por habilidad y qué tan seguro es el resultado. */
export function analyze(stages: Stage[], stats: SkillStats, level: Cefr, partial = false): Analysis {
  const skills = (Object.keys(stats) as Skill[]).map((skill) => {
    const row = stats[skill]!
    const ok = LEVELS.filter((l) => { const c = row[l]; return c && c[0] / c[1] >= 0.6 })
    return { skill, level: ok.at(-1) ?? 'A1' }
  })
  const s = statOf(stages, level)
  const next = LEVELS[LEVELS.indexOf(level) + 1]
  const confidence = partial || stages.length < 3 ? 'baja' : s.r >= 0.8 && (!next || failedAt(stages, next)) ? 'alta' : 'media'
  const ear = skills.find((x) => x.skill === 'Escucha')
  const low = ear && LEVELS.indexOf(ear.level) + 1 < LEVELS.indexOf(level)
  const note = low ? 'La escucha salió más baja que el resto. Puede ser falta de práctica o la voz sintética: no bajó tu resultado por eso.' : confidence === 'alta' ? 'Resultado consistente en las tandas.' : 'Conviene hacer la prueba completa para confirmar este nivel.'
  return { skills, confidence, note }
}

/** Cuántas tandas faltan, aproximadamente. */
export function maxLeft(stages: Stage[], next: Cefr): number {
  const last = stages.at(-1)
  if (!last) return LEVELS.length
  const up = LEVELS.indexOf(next) > LEVELS.indexOf(last.level)
  const sim = [...stages]
  let level = next
  for (let n = 1; n <= LEVELS.length; n++) {
    sim.push({ level, score: up ? 0.75 : 0, total: 1 })
    const d = decide(sim)
    if (d.result || !d.next) return n
    level = d.next
  }
  return LEVELS.length
}

export const MINUTES: Record<Mode, number> = { quick: 3, full: 7 }
