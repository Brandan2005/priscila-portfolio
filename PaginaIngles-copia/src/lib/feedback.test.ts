import { describe, expect, it } from 'vitest'
import { answerFeedback, missedWords, writingFeedback } from './feedback'

describe('devolución', () => {
  it('marca un texto corto y con errores', () => {
    const f = writingFeedback('She have a dog', { min: 30, max: 50 })
    expect(f.tone).toBe('tomato')
    expect(f.checks.filter((c) => !c.ok).length).toBeGreaterThan(1)
  })
  it('aprueba un texto correcto', () => {
    const t = 'I live in a small town near the river. It is quiet and the people are friendly, but there are few shops. I like walking there because the views are beautiful, and then I have coffee with my friends.'
    expect(writingFeedback(t, { min: 30, max: 50 }).tone).toBe('green')
  })
  it('detecta una respuesta sin relación', () => {
    const f = answerFeedback('My favourite colour is green and blue today.', 'Why do you want this job?', 'I admire your company and this role matches my experience.')
    expect(f.checks.some((c) => !c.ok && c.label.includes('responde'))).toBe(true)
  })
  it('felicita una respuesta buena', () => {
    expect(answerFeedback('I want this job because it matches my experience with clients.', 'Why do you want this job?').tone).toBe('green')
  })
  it('dice qué palabras faltaron', () => {
    expect(missedWords('nice to you', 'Nice to meet you')).toEqual(['meet'])
  })
})
