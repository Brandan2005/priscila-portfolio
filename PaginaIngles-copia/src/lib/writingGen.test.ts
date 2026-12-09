import { describe, expect, it } from 'vitest'
import { LEVELS } from '@/content/levels'
import { writingPrompt } from './writingGen'

describe('writing sin fin', () => {
  it('siempre da una consigna, con muchas combinaciones distintas', () => {
    for (const l of LEVELS) for (const g of ['kid', 'teen', 'adult'] as const) {
      const seen = new Set(Array.from({ length: 300 }, (_, n) => writingPrompt(l, g, 'media', n).title))
      expect(seen.size, `${l} ${g}`).toBeGreaterThan(30)
    }
  })
  it('la dificultad cambia el largo y las exigencias', () => {
    const e = writingPrompt('B1', 'adult', 'facil', 3)
    const h = writingPrompt('B1', 'adult', 'dificil', 3)
    expect(h.max).toBeGreaterThan(e.max)
    expect(h.must.length).toBeGreaterThan(e.must.length)
  })
})
