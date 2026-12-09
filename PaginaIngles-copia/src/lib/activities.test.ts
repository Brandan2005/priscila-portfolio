import { describe, expect, it } from 'vitest'
import { paths } from '@/content/path'
import { activitySteps, makeCloze, toNegative, toQuestion } from './activities'

const lessons = paths.filter((c) => !c.id.endsWith('kid')).flatMap((c) => c.units.flatMap((u) => u.lessons))

describe('actividades tipo libro', () => {
  it('transforma oraciones sin inventar', () => {
    expect(toNegative('She is a nurse.')).toContain("She isn't a nurse.")
    expect(toNegative('I am tired.')).toContain("I'm not tired.")
    expect(toNegative('They like coffee.')).toContain("They don't like coffee.")
    expect(toNegative('She works in a bank.')).toContain("She doesn't work in a bank.")
    expect(toNegative('Yesterday was great fun.')).toBeUndefined()
    expect(toQuestion('She is a nurse.')).toEqual(['Is she a nurse?'])
    expect(toQuestion('He has a car.')).toEqual(['Does he have a car?'])
  })
  it('arma textos con huecos', () => {
    const c = makeCloze('Last summer I went to the beach with my family and we swam every morning. The water was warm and the people were very friendly, so we stayed for two more weeks.', ['beach', 'family', 'water'])
    expect(c?.t).toBe('cloze')
    if (c?.t === 'cloze') expect(c.parts.length).toBe(c.answers.length + 1)
  })
  it('todas las lecciones suman varias actividades nuevas', () => {
    const own = lessons.filter((l) => /^[ABC][12][ta]-/.test(l.id))
    const avg = own.reduce((n, l) => n + new Set(activitySteps(l).map((s) => s.key.replace(/\d+$/, ''))).size, 0) / own.length
    expect(avg).toBeGreaterThan(6)
  })
  it('cada actividad es válida', () => {
    for (const l of lessons) {
      const keys = activitySteps(l).map((s) => s.key)
      expect(new Set(keys).size, l.id).toBe(keys.length)
      for (const s of activitySteps(l)) for (const e of s.items) {
        if (e.t === 'cloze') { expect(e.parts.length, l.id).toBe(e.answers.length + 1); expect(new Set(e.bank).size).toBe(e.bank.length) }
        if (e.t === 'circle') { expect(e.o, l.id).toContain(e.a); expect(new Set(e.o).size, `${l.id} ${e.a}`).toBe(e.o.length) }
        if (e.t === 'tf') expect(e.items.some((x) => !x.ok)).toBe(true)
        if (e.t === 'sort') expect(new Set(e.cols.flatMap((c) => c.words)).size, l.id).toBe(e.cols.flatMap((c) => c.words).length)
        if (e.t === 'table') expect(e.rows.flat().filter((c) => typeof c !== 'string').length, l.id).toBeGreaterThan(0)
        if (e.t === 'pic' || e.t === 'clock') expect(e.o).toContain(e.a)
        if (e.t === 'mc') expect(e.o).toContain(e.a)
        if (e.t === 'tick') expect(e.a.every((a) => e.o.includes(a))).toBe(true)
      }
    }
  })
})
