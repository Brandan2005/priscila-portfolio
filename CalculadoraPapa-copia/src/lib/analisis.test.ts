import { describe, expect, it } from 'vitest'
import { avisos, calidadDe, compararOperarios, estandaresReales, perfilesFaltas, faltasPorDiaSemana, resumenPeriodo, sumarDias, ultimasSemanas, type DiaOp } from './analisis'
import { SETTINGS_INICIALES } from '../data/seed'
import type { Registro } from '../data/types'

const d = (fecha: string, op: string, valor: number | null, estado: DiaOp['estado'] = 'produccion'): DiaOp => ({ fecha, op, nombre: op, estado, valor })

describe('análisis del dashboard', () => {
  // Ana: 100 % durante meses, después 85 % el último mes → bajó 15
  const dias: DiaOp[] = []
  for (let i = 40; i < 110; i += 2) dias.push(d(sumarDias('2026-10-26', -i), 'ana', 100))
  for (let i = 0; i < 20; i += 2) dias.push(d(sumarDias('2026-10-26', -i), 'ana', 85))
  dias.push(d('2026-10-20', 'beto', null, 'falta'), d('2026-10-21', 'beto', null, 'falta'), d('2026-10-22', 'beto', null, 'falta'))

  it('avisa quién bajó, quién faltó mucho y qué días no se cargaron', () => {
    const a = avisos(dias, { trabajaSabado: false }, '2026-10-29')
    expect(a.ultimoDia).toBe('2026-10-26')
    expect(a.bajaron).toHaveLength(1)
    expect(Math.round(a.bajaron[0].diferencia)).toBe(-15)
    expect(a.faltas).toEqual([{ nombre: 'beto', faltas: 3, fechas: ['2026-10-20', '2026-10-21', '2026-10-22'], patron: '3 días hábiles seguidos' }])
    expect(a.sinCargar).toContain('2026-10-27')
    expect(a.sinCargar).toContain('2026-10-28')
    expect(a.sinCargar).not.toContain('2026-10-25') // domingo
  })

  it('arma las semanas y las faltas por día', () => {
    const s = ultimasSemanas(dias, 4)
    expect(s).toHaveLength(4)
    expect(s[3].lunes).toBe('2026-10-26')
    const f = faltasPorDiaSemana(dias, (x) => x.startsWith('2026'), false)
    expect(f.find((x) => x.dia === 'Mar')!.faltas).toBe(1) // 20/10/2026 es martes
  })

  it('resume y compara dos períodos', () => {
    const r = resumenPeriodo(dias, (x) => x >= '2026-10-01')
    expect(r.faltas).toBe(3)
    expect(r.promedio).toBe(85)
    const c = compararOperarios(dias, (x) => x >= '2026-10-01', (x) => x < '2026-09-01')
    expect(c).toEqual([{ nombre: 'ana', a: 85, b: 100, dif: -15 }])
  })

  it('calcula la calidad sólo con los días que tienen cantidad', () => {
    const base = { operario: 'Ana', piezaId: 'p', piezaNombre: 'Cable', proceso: 'General', unidad: 'piezas', estandarHora: 100, entrada: '07:30', salida: '16:30', descansos: [], paradas: [], creado: 0, actualizado: 0 } as const
    const regs = [
      { ...base, id: '1', fecha: '2026-03-02', buenas: 95, defectuosas: 5, tipoFalla: 'Corte' },
      { ...base, id: '2', fecha: '2026-03-03', buenas: 0, defectuosas: 0, cumplimientoDirecto: 90 },
    ] as unknown as Registro[]
    const c = calidadDe(regs, (x) => x.startsWith('2026'))
    expect(c.falladas).toBe(5)
    expect(c.tasa).toBe(5)
    expect(c.porTipo[0]).toEqual({ nombre: 'Corte', falladas: 5 })
    expect(c.diasConCantidad).toBe(1)
  })

  it('calcula el estándar real de cada pieza con todos los días y personas', () => {
    const base = { piezaId: 'p1', piezaNombre: 'Cable', proceso: 'General', unidad: 'piezas', estandarHora: 300, entrada: '07:30', salida: '11:30', descansos: [], paradas: [], defectuosas: 0, creado: 0, actualizado: 0, estadoDia: 'produccion' } as const
    const regs = [
      { ...base, id: '1', fecha: '2026-10-01', operario: 'Ana', buenas: 720 }, // 4 h → 180/h
      { ...base, id: '2', fecha: '2026-10-02', operario: 'Beto', buenas: 800 }, // 4 h → 200/h
      { ...base, id: '3', fecha: '2026-10-03', operario: 'Ana', buenas: 0, cumplimientoDirecto: 95 }, // sólo % → no cuenta
    ] as unknown as Registro[]
    const piezas = [{ id: 'p1', nombre: 'Cable', proceso: 'General', unidad: 'piezas', estandarHora: 300 }]
    const [x] = estandaresReales(regs, () => true, piezas, SETTINGS_INICIALES)
    expect(x.realHora).toBe(190)
    expect(x.dias).toBe(2)
    expect(x.operarios).toBe(2)
    expect(Math.round(x.cumplimiento! * 100)).toBe(63)
    expect(x.porOperario[0]).toEqual({ nombre: 'Beto', realHora: 200, dias: 1 })
  })

  it('arma el perfil de faltas y encuentra patrones', () => {
    const ds: DiaOp[] = [
      // Beto falta 3 lunes seguidos (5, 12 y 19 de octubre de 2026 son lunes)
      d('2026-10-05', 'beto', null, 'falta'), d('2026-10-12', 'beto', null, 'falta'), d('2026-10-19', 'beto', null, 'falta'),
      d('2026-10-06', 'beto', 100), d('2026-10-07', 'beto', 100),
      // Caro falta jueves, viernes y lunes seguidos (22, 23 y 26)
      d('2026-10-22', 'caro', null, 'falta'), d('2026-10-23', 'caro', null, 'falta'), d('2026-10-26', 'caro', null, 'falta'),
      d('2026-10-20', 'caro', 95),
    ]
    const { perfiles, totalFaltas } = perfilesFaltas(ds, () => true, false)
    expect(totalFaltas).toBe(6)
    const beto = perfiles.find((p) => p.op === 'beto')!
    expect(beto.tasa).toBe(60)
    expect(beto.patron).toBe('3 de 3 fueron lunes')
    expect(beto.porDia.find((x) => x.dia === 'Lun')!.faltas).toBe(3)
    const caro = perfiles.find((p) => p.op === 'caro')!
    expect(caro.racha).toBe(3)
    expect(caro.patron).toBe('3 días hábiles seguidos')
    expect(caro.veces).toBe(1)
    expect(caro.bradford).toBe(3) // 1 vez² × 3 días
    expect(beto.veces).toBe(3)
    expect(beto.bradford).toBe(27) // 3 veces² × 3 días: las faltas sueltas pesan más
  })
})
