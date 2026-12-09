/* Modo sin fin: nunca se termina. Mezcla errores, palabras y ejercicios y sube o baja
   la dificultad según cómo te va. */
import { paths, pathId } from '@/content/path'
import { LEVELS, type Cefr } from '@/content/levels'
import type { Exercise } from '@/content/types'
import type { AgeGroup } from './age'
import { microSteps } from './microPath'
import { sample, shuffle } from './text'

export const ROUND = 12

function pool(level: Cefr, group: AgeGroup): Exercise[] {
  const c = paths.find((x) => x.id === pathId(level, group))
  return c ? c.units.flatMap((u) => u.lessons).flatMap(microSteps).flatMap((m) => m.items ?? []) : []
}

export function endlessRound(level: Cefr, group: AgeGroup, mistakes: Exercise[] = [], book: Exercise[] = []): Exercise[] {
  const i = LEVELS.indexOf(level)
  const near = LEVELS[Math.min(i + 1, LEVELS.length - 1)]!
  // Sobre todo el nivel actual, con algo del siguiente para seguir creciendo.
  const main = sample(pool(level, group), ROUND - 4)
  const next = near === level ? [] : sample(pool(near, group), 2)
  // Si hay un libro activo, la mitad de la ronda sale de él.
  const fromBook = sample(book, ROUND / 2)
  const set = [...new Set([...sample(mistakes, 2), ...fromBook, ...next, ...main])]
  // Si el banco de un nivel es chico, se completa con lo que haya.
  const rest = sample(pool(level, group).filter((e) => !set.includes(e)), ROUND - set.length)
  return shuffle([...set, ...rest]).slice(0, ROUND)
}

/** Ajusta el nivel de la próxima ronda. */
export function nextLevel(level: Cefr, score: number, total: number): Cefr {
  const i = LEVELS.indexOf(level)
  const r = score / Math.max(total, 1)
  if (r >= 0.85) return LEVELS[Math.min(i + 1, LEVELS.length - 1)]!
  if (r < 0.45) return LEVELS[Math.max(i - 1, 0)]!
  return level
}
