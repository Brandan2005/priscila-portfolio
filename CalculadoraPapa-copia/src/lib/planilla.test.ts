import { describe, expect, it } from 'vitest'
import { SETTINGS_INICIALES } from '../data/seed'
import type { Registro } from '../data/types'
import { construirPlanilla } from './planilla'

const base = (o: Partial<Registro>): Registro => ({
  id: Math.random().toString(36),
  fecha: '2026-01-02',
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
  ...o,
})

describe('planilla del mes', () => {
  it('arma la grilla y los promedios como el Excel', () => {
    const regs = [
      base({ fecha: '2026-01-02', cumplimientoDirecto: 100, estadoDia: 'produccion' }),
      base({ fecha: '2026-01-05', cumplimientoDirecto: 80, estadoDia: 'produccion' }),
      base({ fecha: '2026-01-06', estadoDia: 'falta', ausente: true, salida: '07:30', descansos: [] }),
      base({ fecha: '2026-01-02', operario: 'Beto', operarioId: 'b', cumplimientoDirecto: 70, estadoDia: 'produccion' }),
    ]
    const p = construirPlanilla(regs, [], SETTINGS_INICIALES, 2026, 1, 8.25)
    expect(p.dias.map((d) => d.dia)).toEqual([2, 5, 6])
    const ana = p.filas.find((f) => f.nombre === 'Ana')!
    expect(ana.promedio).toBe(90)
    expect(ana.conteo.falta).toBe(1)
    expect(p.promedioDePromedios).toBe(80) // (90 + 70) / 2
    expect(p.promedioDias).toBeCloseTo(250 / 3, 6) // (100 + 80 + 70) / 3
    expect(p.horasDisponibles).toBeCloseTo(2 * 8.25 * 3, 6)
  })

  it('"Primera vez" y "Problemas" con % cuentan para el promedio; sin %, no', () => {
    const regs = [
      base({ fecha: '2026-01-02', cumplimientoDirecto: 100, estadoDia: 'produccion' }),
      base({ fecha: '2026-01-05', cumplimientoDirecto: 80, estadoDia: 'nuevo' }),
      base({ fecha: '2026-01-06', estadoDia: 'problemas', salida: '07:30', descansos: [] }),
    ]
    const p = construirPlanilla(regs, [], SETTINGS_INICIALES, 2026, 1, 8.25)
    const ana = p.filas[0]
    expect(ana.celdas['2026-01-05']).toMatchObject({ estado: 'nuevo', valor: 80 })
    expect(ana.celdas['2026-01-06']).toMatchObject({ estado: 'problemas', valor: null })
    expect(ana.promedio).toBe(90)
  })
})
