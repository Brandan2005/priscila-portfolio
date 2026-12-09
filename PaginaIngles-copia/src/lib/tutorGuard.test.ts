import { describe, expect, it } from 'vitest'
import { tidy } from './ai'
import { quickReject } from './tutorGuard'

describe('control de la IA del tutor', () => {
  it('limpia razonamiento y formato', () => {
    expect(tidy('<think>hmm</think>**Great!** What do you like? 😀')).toBe('Great! What do you like?')
  })
  it('acepta inglés correcto y apropiado', () => {
    expect(quickReject('That sounds fun! What did you do at the weekend?')).toBeUndefined()
  })
  it('rechaza español, otros idiomas, errores y temas que no van', () => {
    expect(quickReject('¡Muy bien! What do you like?')).toBe('español')
    expect(quickReject('好的 What do you like?')).toBe('otro idioma')
    expect(quickReject('As an AI language model, I like pizza.')).toBe('robótica')
    expect(quickReject('She go to school every days.')).toBe('gramática')
    expect(quickReject('You are so stupid.')).toBe('moderación')
  })
})
