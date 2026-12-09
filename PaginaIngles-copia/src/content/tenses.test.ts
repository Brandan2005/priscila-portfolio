import { describe, expect, it } from 'vitest'
import { LEVELS } from './levels'
import { tenseDrill, tenses } from './tenses'
import { conjugate } from './verbs'

describe('tiempos verbales', () => {
  it('cubre los 12 tiempos y el futuro', () => {
    const names = tenses.map((t) => t.name)
    for (const n of ['Present perfect continuous', 'Past perfect continuous', 'Future perfect continuous', 'Future continuous', 'Be going to', 'Mixed conditional', 'Zero conditional']) expect(names).toContain(n)
  })
  it('conjuga bien verbos irregulares', () => {
    const c = conjugate('go')
    const f = (id: string) => tenses.find((t) => t.id === id)!.yes(c)
    expect(f('pas')).toBe('She went.')
    expect(f('pp')).toBe('She has gone.')
    expect(f('pc')).toBe('She is going.')
    expect(f('fp')).toBe('She will have gone.')
    expect(tenses.find((t) => t.id === 'fp')!.yes(conjugate('read'))).toBe('She will have read.')
  })
  it('las prácticas tienen opciones válidas en todos los niveles', () => {
    for (const l of LEVELS) for (let s = 0; s < 30; s++) for (const e of tenseDrill(l, 10, s)) {
      if (e.t !== 'mc') continue
      expect(e.o, e.q).toContain(e.a)
      expect(e.o.length, `${l} ${e.q}`).toBeGreaterThan(1)
      expect(new Set(e.o).size).toBe(e.o.length)
      expect(e.a.length).toBeGreaterThan(1)
    }
  })
})
