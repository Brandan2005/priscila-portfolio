import { describe, expect, it } from 'vitest'
import { efb, efbExtras } from './efb'
import { normalize, tokens } from '@/lib/text'

const lessons = efb.units.flatMap((u) => u.lessons)

describe('curso incluido', () => {
  it('tiene 12 files y todas las lecciones del índice', () => {
    expect(efb.units.length).toBe(12)
    const ids = lessons.map((l) => l.id)
    for (let n = 1; n <= 12; n++) { expect(ids).toContain(`${n}A`); expect(ids).toContain(`${n}B`) }
    for (let n = 1; n <= 6; n++) { expect(ids).toContain(`PE${n}`); expect(ids).toContain(`RC${n}`) }
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('cubre todas las páginas del Student\'s Book de 7 a 136', () => {
    const seen = new Set<number>()
    for (const l of lessons) if (l.sb) for (let p = l.sb[0]; p <= l.sb[1]; p++) seen.add(p)
    for (const e of efbExtras) for (let p = e.from; p <= e.to; p++) seen.add(p)
    const missing = []
    for (let p = 7; p <= 136; p++) if (!seen.has(p)) missing.push(p)
    expect(missing).toEqual([])
  })
  it('cubre todas las páginas del Workbook de 5 a 64', () => {
    const seen = new Set<number>()
    for (const l of lessons) if (l.wb) for (let p = l.wb[0]; p <= l.wb[1]; p++) seen.add(p)
    const missing = []
    for (let p = 5; p <= 64; p++) if (!seen.has(p)) missing.push(p)
    expect(missing).toEqual([])
  })
  it('cada lección tiene gramática, vocabulario y ejercicios', () => {
    for (const l of lessons.filter((x) => x.kind !== 'revise')) {
      expect(l.grammar.length, l.id).toBeGreaterThan(0)
      expect(l.vocab.flatMap((v) => v.words).length, l.id).toBeGreaterThan(4)
      expect(l.ex.length, l.id).toBeGreaterThanOrEqual(20)
      expect(l.goals.length, l.id).toBeGreaterThan(2)
      expect(l.dialogues.length, l.id).toBeGreaterThan(0)
      expect(l.sounds.length, l.id).toBeGreaterThan(0)
    }
  })
  it('los ejercicios están bien formados', () => {
    for (const l of lessons) for (const e of l.ex) {
      if (e.t === 'mc') expect(e.o, `${l.id}: ${e.q}`).toContain(e.a)
      if (e.t === 'mc') expect(new Set(e.o).size, `${l.id}: ${e.q}`).toBe(e.o.length)
      if (e.t === 'gap') { expect(e.s, `${l.id}: ${e.s}`).toContain('___'); expect(e.a.length).toBeGreaterThan(0) }
      if (e.t === 'order') expect(tokens(e.s).length, `${l.id}: ${e.s}`).toBeGreaterThan(1)
      if (e.t === 'listenpick') expect(e.o, `${l.id}: ${e.say}`).toContain(e.say)
      if (e.t === 'fix') expect(e.a.map(normalize), `${l.id}: ${e.s}`).not.toContain(normalize(e.s))
    }
  })
  it('los writing tienen modelo dentro del límite de palabras', () => {
    for (const l of lessons) for (const w of l.writing) {
      const n = (w.model ?? '').trim().split(/\s+/).length
      expect(n, w.id).toBeGreaterThanOrEqual(Math.min(w.min, 15))
      expect(n, w.id).toBeLessThanOrEqual(w.max + 8)
    }
  })
})
