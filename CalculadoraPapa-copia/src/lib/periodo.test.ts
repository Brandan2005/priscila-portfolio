import { describe, expect, it } from 'vitest'
import { filtroComparacion, filtroPeriodo, mesesDe, nombreComparacion, nombrePeriodo } from './periodo'

describe('período del dashboard', () => {
  it('filtra por año, mes y rango de meses', () => {
    const anio = filtroPeriodo({ tipo: 'anio' }, 2026, '2026-10-28')
    expect(anio('2026-03-01')).toBe(true)
    expect(anio('2025-03-01')).toBe(false)
    const rango = filtroPeriodo({ tipo: 'rango', desde: 7, hasta: 10 }, 2026, null)
    expect(rango('2026-07-01')).toBe(true)
    expect(rango('2026-10-31')).toBe(true)
    expect(rango('2026-06-30')).toBe(false)
    expect(mesesDe({ tipo: 'rango', desde: 10, hasta: 7 })).toEqual([7, 8, 9, 10])
    expect(nombrePeriodo({ tipo: 'rango', desde: 7, hasta: 10 }, 2026, null)).toBe('julio a octubre 2026')
  })

  it('últimos 90 días cuenta desde el último día cargado', () => {
    const f = filtroPeriodo({ tipo: 'ultimos', dias: 90 }, 2026, '2026-10-28')
    expect(f('2026-10-28')).toBe(true)
    expect(f('2026-07-31')).toBe(true)
    expect(f('2026-07-30')).toBe(false)
  })

  it('compara con los mismos meses de otro año (y hasta el mismo mes si el año no terminó)', () => {
    const c = filtroComparacion({ tipo: 'anio' }, 2025, '2026-10-28', 10)
    expect(c('2025-10-15')).toBe(true)
    expect(c('2025-11-15')).toBe(false)
    expect(nombreComparacion({ tipo: 'anio' }, 2025, '2026-10-28', 10)).toBe('enero a octubre 2025')
    const u = filtroComparacion({ tipo: 'ultimos', dias: 30 }, 2025, '2026-10-28')
    expect(u('2025-10-28')).toBe(true)
    expect(u('2025-09-29')).toBe(true)
    expect(u('2026-10-28')).toBe(false)
  })
})
