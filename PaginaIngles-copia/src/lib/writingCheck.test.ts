import { describe, expect, it } from 'vitest'
import { checkWriting } from './writingCheck'
import { efb } from '@/content/efb'
import { examWriting } from '@/content/exams'

const has = (t: string, part: string) => checkWriting(t).some((i) => i.msg.includes(part))

describe('corrector local', () => {
  it('detecta errores típicos', () => {
    expect(has('I have 25 years.', 'edad')).toBe(true)
    expect(has("He don't like it.", "doesn't")).toBe(true)
    expect(has('She work in a bank.', 'tercera')).toBe(true)
    expect(has('I go to home.', 'go home')).toBe(true)
    expect(has("I didn't went there.", 'verbo base')).toBe(true)
    expect(has('I goed to work.', 'irregular')).toBe(true)
    expect(has('I can to swim.', 'can')).toBe(true)
    expect(has('i am here.', 'mayúscula')).toBe(true)
    expect(has('We went there on monday.', 'mayúscula')).toBe(true)
    expect(has('I like swim.', '-ing')).toBe(true)
    expect(has('There is two beds.', 'there are')).toBe(true)
    expect(has('Yesterday I go to the park.', 'pasado')).toBe(true)
    expect(has('The people is nice.', 'People')).toBe(true)
  })
  it('no marca nada en los modelos del curso', () => {
    const models = [
      ...efb.units.flatMap((u) => u.lessons.flatMap((l) => l.writing)),
      ...examWriting,
    ].filter((w) => w.kind !== 'form')
    for (const w of models) {
      const issues = checkWriting(w.model ?? '')
      expect(issues, `${w.id}: ${JSON.stringify(issues)}`).toEqual([])
    }
  })
})

describe('entrada larga', () => {
  it('no se traba con textos enormes', () => {
    const t0 = Date.now()
    checkWriting('yesterday '.repeat(200000))
    expect(Date.now() - t0).toBeLessThan(1500)
  })
})
