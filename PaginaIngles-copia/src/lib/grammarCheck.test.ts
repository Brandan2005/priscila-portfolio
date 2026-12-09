import { describe, expect, it } from 'vitest'
import { withDeep, writingFeedback } from './feedback'
import { toSpanish } from './grammarCheck'

describe('corrector abierto', () => {
  it('traduce sus mensajes más comunes', () => {
    expect(toSpanish('Use the base form of the verb with "did".', 'saw')).toContain('forma base')
    expect(toSpanish('Did you mean to spell `dont` this way?', 'dont')).toContain('dont')
    expect(toSpanish('Something new.', 'x')).toBe('Something new.')
  })
  it('baja la nota si encuentra algo que el corrector propio no vio', () => {
    const t = 'I live in a small town near the river. It is quiet and the people are friendly, but there are few shops. I like walking there because the views are beautiful.'
    const f = writingFeedback(t, { min: 20, max: 50 })
    const g = withDeep(f, [{ match: 'x', msg: 'y' }])
    expect(g.score).toBeLessThan(f.score)
    expect(withDeep(f, [])).toBe(f)
  })
})
