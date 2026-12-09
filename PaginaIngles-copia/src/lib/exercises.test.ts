import { describe, expect, it } from 'vitest'
import { drill, edDrill, numberWord, ordinalWord, practiceSession, theoryTest, timeWords, verbDrill } from './exercises'
import { judge, normalize } from './text'
import { efb } from '@/content/efb'

describe('generadores', () => {
  it('números y horas', () => {
    expect(numberWord(42)).toBe('forty-two')
    expect(numberWord(19)).toBe('nineteen')
    expect(timeWords(3, 45)).toBe('a quarter to four')
    expect(timeWords(12, 40)).toBe('twenty to one')
    expect(timeWords(8, 0)).toBe("eight o'clock")
    expect(ordinalWord(23)).toBe('twenty-third')
    expect(ordinalWord(31)).toBe('thirty-first')
  })
  it('sesiones sin huecos', () => {
    for (const u of efb.units) for (const l of u.lessons) {
      if (l.kind === 'revise') continue
      const s = practiceSession(l)
      expect(s.length, l.id).toBeGreaterThanOrEqual(10)
    }
    expect(theoryTest(efb.units, 25).length).toBeLessThanOrEqual(25)
    expect(verbDrill('book').length).toBeGreaterThan(5)
    expect(edDrill(5).length).toBe(5)
    for (const k of ['numbers', 'teens', 'time', 'dates', 'prices', 'spelling', 'phone'] as const) expect(drill(k, 6).length).toBe(6)
  })
})

describe('corrección', () => {
  it('acepta contracciones y puntuación', () => {
    expect(judge("I'm from Spain", ['I am from Spain.']).verdict).toBe('ok')
    expect(judge('he is not here', ["He isn't here."]).verdict).toBe('ok')
    expect(judge('Cant go', ["can't go"]).verdict).not.toBe('ok')
  })
  it('detecta errores de tipeo', () => {
    expect(judge('See you on Wednesdy', ['See you on Wednesday']).verdict).toBe('typo')
    expect(judge('Wednesdy', ['Wednesday']).verdict).toBe('wrong')
    expect(judge('Monday', ['Sunday']).verdict).toBe('wrong')
    expect(judge('sit', ['sat']).verdict).toBe('wrong')
  })
  it('no da por buena la gramática incorrecta como typo', () => {
    expect(judge('He work', ['He works']).verdict).toBe('wrong')
    expect(judge('She work in a bank', ['She works in a bank']).verdict).toBe('wrong')
    expect(judge('They stoped at a cafe', ['They stopped at a cafe']).verdict).toBe('typo')
    expect(judge('They stoped at a cafe', ['They stopped at a cafe'], { strict: true }).verdict).toBe('wrong')
    expect(normalize('¿What?')).toBe('what')
  })
})
