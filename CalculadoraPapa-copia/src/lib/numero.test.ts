import { describe, expect, it } from 'vitest'
import { aNumero, limpiarNumero, mascaraHora } from './numero'

describe('campos numéricos', () => {
  it('saca el cero de adelante: 0 + "20" → 20', () => {
    expect(limpiarNumero('020')).toBe('20')
    expect(aNumero(limpiarNumero('020'))).toBe(20)
    expect(limpiarNumero('00')).toBe('0')
    expect(limpiarNumero('0007,5')).toBe('7,5')
  })
  it('acepta coma decimal y deja una sola', () => {
    expect(limpiarNumero('0,5')).toBe('0,5')
    expect(aNumero('2,5')).toBe(2.5)
    expect(limpiarNumero('1,2,3')).toBe('1,23')
    expect(aNumero('2,')).toBe(2)
  })
  it('ignora letras y signos', () => {
    expect(limpiarNumero('3a0-0')).toBe('300')
    expect(aNumero('')).toBe('')
  })
})

describe('máscara de hora (teclado numérico sin ":")', () => {
  it('pone los dos puntos solos', () => {
    expect(mascaraHora('1630')).toBe('16:30')
    expect(mascaraHora('730')).toBe('7:30')
    expect(mascaraHora('0730')).toBe('07:30')
    expect(mascaraHora('163')).toBe('16:3')
    expect(mascaraHora('16')).toBe('16')
    expect(mascaraHora('9')).toBe('9')
    expect(mascaraHora('245')).toBe('2:45')
    expect(mascaraHora('16:305')).toBe('16:30')
  })
})
