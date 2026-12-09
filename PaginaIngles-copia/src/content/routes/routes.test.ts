import { describe, expect, it } from 'vitest'
import { routes } from '.'
import { normalize } from '@/lib/text'
import { checkWriting } from '@/lib/writingCheck'

const lessons = routes.flatMap((c) => c.units.flatMap((u) => u.lessons))

describe('rutas', () => {
  it('cubren A2 a C2', () => expect(routes.map((r) => r.cefr)).toEqual(['A2', 'B1', 'B2', 'C1', 'C2']))
  it('ids únicos y lecciones completas', () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
    for (const l of lessons) {
      expect(l.grammar.length, l.id).toBeGreaterThan(0)
      expect(l.vocab[0]!.words.length, l.id).toBeGreaterThanOrEqual(8)
      expect(l.ex.length, l.id).toBeGreaterThanOrEqual(13)
      expect(l.dialogues.length, l.id).toBeGreaterThan(0)
      expect(l.speaking.length, l.id).toBeGreaterThan(2)
    }
  })
  it('ejercicios bien formados', () => {
    for (const l of lessons) for (const e of l.ex) {
      if (e.t === 'mc') { expect(e.o, e.q).toContain(e.a); expect(new Set(e.o).size, e.q).toBe(e.o.length) }
      if (e.t === 'gap') expect(e.s, e.s).toContain('___')
      if (e.t === 'fix') expect(e.a.map(normalize), e.s).not.toContain(normalize(e.s))
    }
    for (const l of lessons) for (const d of l.dialogues) for (const q of d.questions ?? []) expect(q.o).toContain(q.a)
  })
  it('modelos de writing dentro del rango y sin errores típicos', () => {
    for (const l of lessons) for (const w of l.writing) {
      const n = (w.model ?? '').trim().split(/\s+/).length
      expect(n, `${w.id} ${n}`).toBeGreaterThanOrEqual(w.min - 10)
      expect(n, `${w.id} ${n}`).toBeLessThanOrEqual(w.max + 12)
      expect(checkWriting(w.model ?? ''), w.id).toEqual([])
    }
  })
})
