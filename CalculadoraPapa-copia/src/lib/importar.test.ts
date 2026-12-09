import { describe, expect, it } from 'vitest'
import { SETTINGS_INICIALES } from '../data/seed'
import type { Registro } from '../data/types'
import { compararImportacion, planDeImportacion } from './importar'

const base = (o: Partial<Registro>): Registro => ({
  id: Math.random().toString(36),
  fecha: '2026-10-01',
  operario: 'Ana',
  operarioId: 'a',
  piezaId: '',
  piezaNombre: '',
  proceso: 'General',
  unidad: 'piezas',
  estandarHora: 0,
  entrada: '07:30',
  salida: '16:30',
  descansos: [{ id: 'almuerzo', nombre: 'Almuerzo', minutos: 45, tomado: true }],
  paradas: [],
  buenas: 0,
  defectuosas: 0,
  creado: 0,
  actualizado: 0,
  estadoDia: 'produccion',
  ...o,
})

describe('subir el Excel de nuevo', () => {
  const ops = [{ id: 'a', nombre: 'Ana', activo: true, creado: 0 }]
  const pagina = [
    base({ id: 'x1', fecha: '2026-10-26', cumplimientoDirecto: 95 }), // igual
    base({ id: 'manual', fecha: '2026-10-23', operarioId: 'a', operario: 'ana', cumplimientoDirecto: 90 }), // distinto, cargado a mano
    base({ id: 'demo', fecha: '2026-10-30', cumplimientoDirecto: 50, demo: true }), // de ejemplo: se ignora
  ]
  const excel = [
    base({ id: 'x1', fecha: '2026-10-26', operarioId: 'xls-op-ana', cumplimientoDirecto: 95 }),
    base({ id: 'x2', fecha: '2026-10-23', operarioId: 'xls-op-ana', cumplimientoDirecto: 80 }),
    base({ id: 'x3', fecha: '2026-10-27', operarioId: 'xls-op-ana', cumplimientoDirecto: 100 }),
    base({ id: 'x4', fecha: '2026-10-28', operarioId: 'xls-op-ana', estadoDia: 'falta', ausente: true }),
  ]

  it('separa nuevos, iguales y distintos', () => {
    const c = compararImportacion(excel, pagina, ops, SETTINGS_INICIALES)
    expect(c.ultimaFechaPagina).toBe('2026-10-26')
    expect(c.iguales).toBe(1)
    expect(c.nuevos.map((r) => r.id)).toEqual(['x3', 'x4'])
    expect(c.desde).toBe('2026-10-27')
    expect(c.hasta).toBe('2026-10-28')
    expect(c.conflictos).toHaveLength(1)
    expect(c.conflictos[0].pagina.valor).toBe(90)
    expect(c.conflictos[0].excel.valor).toBe(80)
  })

  it('si se deja la página, sólo agrega lo nuevo; si se elige el Excel, reemplaza', () => {
    const c = compararImportacion(excel, pagina, ops, SETTINGS_INICIALES)
    const dejar = planDeImportacion(c, new Set())
    expect(dejar.guardar.map((r) => r.id)).toEqual(['x3', 'x4'])
    expect(dejar.reemplazados).toEqual([])
    const cambiar = planDeImportacion(c, new Set([c.conflictos[0].clave]))
    expect(cambiar.guardar.map((r) => r.id)).toEqual(['x3', 'x4', 'x2'])
    expect(cambiar.reemplazados).toEqual(['manual'])
  })
})

describe('un día con varias máquinas', () => {
  it('el día queda con el promedio de los % (misma jornada → promedio simple)', async () => {
    const { celdaDe } = await import('./importar')
    const { descansosParaTurno } = await import('./calc')
    const d = descansosParaTurno(SETTINGS_INICIALES.descansos, '07:30', '16:30')
    const regs = [50, 80, 70].map((p, i) => base({ id: `m${i}`, cumplimientoDirecto: p, descansos: d }))
    const c = celdaDe(regs, SETTINGS_INICIALES)
    expect(c.valor).toBeCloseTo(66.67, 1)
  })
})
