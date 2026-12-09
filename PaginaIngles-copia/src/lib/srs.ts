/* Repetición espaciada (variante simple de SM-2). */
export interface Card {
  id: string
  w: string
  es: string
  ipa?: string
  lessonId?: string
  ease: number
  interval: number
  reps: number
  due: number
  lapses: number
}

const DAY = 86_400_000

export function newCard(c: Pick<Card, 'id' | 'w' | 'es' | 'ipa' | 'lessonId'>, now = Date.now()): Card {
  return { ...c, ease: 2.4, interval: 0, reps: 0, due: now, lapses: 0 }
}

/** grade: 0 no la sabía, 1 me costó, 2 bien, 3 fácil */
export function review(card: Card, grade: 0 | 1 | 2 | 3, now = Date.now()): Card {
  const c = { ...card }
  if (grade === 0) {
    c.reps = 0
    c.lapses += 1
    c.interval = 0
    c.ease = Math.max(1.3, c.ease - 0.2)
    c.due = now + 10 * 60_000
    return c
  }
  c.reps += 1
  if (c.reps === 1) c.interval = grade === 3 ? 3 : 1
  else if (c.reps === 2) c.interval = grade === 3 ? 7 : 3
  else c.interval = Math.round(c.interval * c.ease * (grade === 1 ? 0.7 : grade === 3 ? 1.3 : 1))
  c.ease = Math.max(1.3, c.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.1 : 0))
  c.due = now + Math.max(1, c.interval) * DAY
  return c
}

export const isDue = (c: Card, now = Date.now()) => c.due <= now
