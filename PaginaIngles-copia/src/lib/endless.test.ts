import { describe, expect, it } from 'vitest'
import { LEVELS } from '@/content/levels'
import { endlessRound, nextLevel, ROUND } from './endless'

describe('modo sin fin', () => {
  it('siempre tiene una ronda completa', () => {
    for (const l of LEVELS) for (const g of ['kid', 'teen', 'adult'] as const) {
      for (let i = 0; i < 20; i++) expect(endlessRound(l, g), `${l} ${g}`).toHaveLength(ROUND)
    }
  })
  it('sube y baja según el resultado', () => {
    expect(nextLevel('A2', 12, 12)).toBe('B1')
    expect(nextLevel('A2', 3, 12)).toBe('A1')
    expect(nextLevel('A2', 8, 12)).toBe('A2')
    expect(nextLevel('C2', 12, 12)).toBe('C2')
  })
})
