import { describe, expect, it } from 'vitest'
import { ageOf, groupOf, needsAdult, validBirth } from './age'

const now = new Date(2026, 10, 5)

describe('edad', () => {
  it('calcula la edad cumplida por mes', () => {
    expect(ageOf('2014-11', now)).toBe(12)
    expect(ageOf('2014-12', now)).toBe(11)
  })
  it('elige el plan', () => {
    expect(groupOf('2015-01', now)).toBe('kid')
    expect(groupOf('2013-11', now)).toBe('teen')
    expect(groupOf('2009-01', now)).toBe('teen')
    expect(groupOf('2008-11', now)).toBe('adult')
  })
  it('pide un adulto a menores de 13', () => {
    expect(needsAdult('2014-01', now)).toBe(true)
    expect(needsAdult('2013-11', now)).toBe(false)
  })
  it('rechaza fechas imposibles', () => {
    expect(validBirth('2030-01', now)).toBe(false)
    expect(validBirth('1990-13', now)).toBe(false)
    expect(validBirth('1990-05', now)).toBe(true)
  })
})
