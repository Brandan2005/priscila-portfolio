import { describe, expect, it } from 'vitest'
import { adDue, adsAllowed } from './ads'

describe('publicidad', () => {
  it('nunca se muestra a menores de 13 ni sin edad conocida', () => {
    const y = new Date().getFullYear()
    expect(adsAllowed(`${y - 9}-01`)).toBe(false)
    expect(adsAllowed('')).toBe(false)
    expect(adsAllowed(`${y - 30}-01`)).toBe(true)
  })
  it('respeta el tiempo entre anuncios', () => {
    expect(adDue(1000, 0, 5000)).toBe(false)
    expect(adDue(6000, 0, 5000)).toBe(true)
  })
})
