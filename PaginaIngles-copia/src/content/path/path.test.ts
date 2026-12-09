import { describe, expect, it } from 'vitest'
import { paths } from '.'
import { normalize } from '@/lib/text'
import { checkWriting } from '@/lib/writingCheck'

const lessons = paths.flatMap((c) => c.units.flatMap((u) => u.lessons))
const own = lessons.filter((l) => /^[ABC][12][kta]-/.test(l.id))

describe('camino por edad', () => {
  it('hay un curso por nivel y por edad', () => expect(paths).toHaveLength(18))
  it('los ids de lección no se repiten entre cursos del mismo grupo', () => {
    for (const g of ['kid', 'teen', 'adult']) {
      const ids = paths.filter((c) => c.id.endsWith(g)).flatMap((c) => c.units.flatMap((u) => u.lessons.map((l) => l.id)))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('cada lección está completa', () => {
    for (const l of own) {
      expect(l.grammar[0]!.summary, l.id).toBeTruthy()
      expect(l.grammar[0]!.rules.length, l.id).toBeGreaterThan(2)
      expect(l.grammar[0]!.examples.length, l.id).toBeGreaterThan(1)
      expect(l.vocab[0]!.words.length, l.id).toBeGreaterThanOrEqual(8)
      expect(l.phrases.length, l.id).toBeGreaterThanOrEqual(4)
      expect(l.dialogues[0]!.lines.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.speaking.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.sounds[0]!.words.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.ex.length, l.id).toBeGreaterThanOrEqual(13)
      for (const w of l.vocab[0]!.words) expect(w.es, `${l.id} ${w.w}`).toBeTruthy()
      for (const d of l.dialogues[0]!.lines) expect(d.es, `${l.id} ${d.en}`).toBeTruthy()
    }
  })
  it('ejercicios bien formados', () => {
    for (const l of own) {
      for (const e of l.ex) {
        if (e.t === 'mc') { expect(e.o, `${l.id} ${e.q}`).toContain(e.a); expect(new Set(e.o).size, `${l.id} ${e.q}`).toBe(e.o.length); expect(e.o.length, `${l.id} ${e.q}`).toBeGreaterThan(2) }
        if (e.t === 'gap') { expect(e.s, l.id).toContain('___'); expect(e.a[0], `${l.id} ${e.s}`).toBeTruthy() }
        if (e.t === 'fix') expect(e.a.map(normalize), `${l.id} ${e.s}`).not.toContain(normalize(e.s))
      }
      const q = l.dialogues[0]!.questions![0]!
      expect(q.o.length, `${l.id} ${q.q}`).toBeGreaterThan(1)
      expect(new Set(q.o).size, l.id).toBe(q.o.length)
    }
  })
  it('los modelos de writing no tienen errores típicos', () => {
    for (const l of own) {
      expect(l.writing[0]!.model, l.id).toBeTruthy()
      expect(checkWriting(l.writing[0]!.model!), `${l.id}: ${l.writing[0]!.model}`).toEqual([])
    }
  })
})
