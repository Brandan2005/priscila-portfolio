import { describe, expect, it } from 'vitest'
import { mergeSnapshots } from './merge'

describe('unir progreso', () => {
  it('no pierde avances de ningún lado', () => {
    const out = mergeSnapshots(
      { xp: 10, days: { a: 5 }, progress: { L1: { steps: { learn: 100 } } }, writings: [{ id: 'w1', at: 1 }] },
      { xp: 30, days: { a: 2, b: 9 }, progress: { L1: { steps: { vocab: 80 } }, L2: { steps: { learn: 50 } } }, writings: [{ id: 'w2', at: 2 }] },
    )
    expect(out.xp).toBe(30)
    expect(out.days).toEqual({ a: 5, b: 9 })
    expect(out.progress?.L1?.steps).toEqual({ learn: 100, vocab: 80 })
    expect(out.progress?.L2).toBeDefined()
    expect(out.writings?.map((w) => w.id)).toEqual(['w2', 'w1'])
  })
  it('no pisa el curso elegido en este dispositivo', () => {
    const out = mergeSnapshots({ profile: { done: true }, activeCourse: 'book-a' }, { profile: { done: true }, activeCourse: 'path-A1-adult' })
    expect(out.activeCourse).toBe('book-a')
  })
  it('un dispositivo nuevo toma el curso de la cuenta', () => {
    expect(mergeSnapshots({ profile: { done: false }, activeCourse: 'x' }, { profile: { done: true }, activeCourse: 'y' }).activeCourse).toBe('y')
  })
  it('usa el perfil de la cuenta si ya estaba armado', () => {
    expect(mergeSnapshots({ profile: { done: false } }, { profile: { done: true } }).profile?.done).toBe(true)
    expect(mergeSnapshots({ profile: { done: true } }, {}).profile?.done).toBe(true)
  })
})
