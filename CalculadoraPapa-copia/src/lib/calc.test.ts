import { describe, expect, it } from 'vitest'
import {
  calcularDia,
  calcularPlan,
  calcularTest,
  descansosParaTurno,
  horasNetasJornada,
  minutosPresente,
} from './calc'

const S = { umbralVerde: 100, umbralAmarillo: 90, costoHora: 6000 }
const plan = [
  { id: 'd', nombre: 'Desayuno', minutos: 15, hora: '09:00' },
  { id: 'a', nombre: 'Almuerzo', minutos: 30, hora: '12:30' },
]

describe('tiempos', () => {
  it('ventana del Excel 7:30 → 8:30 = 60 min', () => {
    expect(minutosPresente('07:30', '08:30')).toBe(60)
  })
  it('turno que cruza medianoche (error E9 del Excel)', () => {
    expect(minutosPresente('22:00', '06:00')).toBe(480)
  })
  it('descansos se marcan solo si caen en el turno', () => {
    const d = descansosParaTurno(plan, '07:30', '08:30')
    expect(d.every((x) => !x.tomado)).toBe(true)
    const full = descansosParaTurno(plan, '07:00', '15:00')
    expect(full.every((x) => x.tomado)).toBe(true)
    const tarde = descansosParaTurno(plan, '10:00', '15:00')
    expect(tarde.map((x) => x.tomado)).toEqual([false, true])
  })
  it('jornada neta 8 h − 45 min = 7,25 h', () => {
    expect(horasNetasJornada({ jornadaHoras: 8, descansos: plan })).toBe(7.25)
  })
})

describe('cumplimiento del día', () => {
  it('caso del Excel: 280 piezas en 1 h con estándar 300 → 93,3 %', () => {
    const r = calcularDia(
      { entrada: '07:30', salida: '08:30', estandarHora: 300, buenas: 280, descansos: [], paradas: [] },
      S,
    )
    expect(r.meta).toBe(300)
    expect(r.cumplimiento).toBeCloseTo(0.9333, 3)
    expect(r.porHoraReal).toBe(280) // no 1.120 como decía el Excel (error E1)
    expect(r.segPorPiezaReal).toBeCloseTo(12.857, 2)
    expect(r.estado).toBe('warn')
    expect(r.minutosPerdidos).toBeCloseTo(4, 5) // 20 piezas a 300/h = 4 min
    expect(r.costoPerdido).toBeCloseTo(400, 5)
  })

  it('jornada completa con descansos y una parada', () => {
    const r = calcularDia(
      {
        entrada: '07:00',
        salida: '15:00',
        estandarHora: 300,
        buenas: 2000,
        descansos: descansosParaTurno(plan, '07:00', '15:00'),
        paradas: [{ id: 'p', motivo: 'Falta de material', minutos: 20 }],
      },
      S,
    )
    expect(r.presenteMin).toBe(480)
    expect(r.planificadoMin).toBe(435)
    expect(r.marchaMin).toBe(415)
    expect(r.meta).toBeCloseTo(2175, 5)
    expect(r.cumplimiento).toBeCloseTo(2000 / 2175, 6)
    // Pérdida = paradas + ritmo
    expect(r.perdidaParadasMin + r.perdidaRitmoMin).toBeCloseTo(r.minutosPerdidos, 6)
    expect(r.minutosPerdidos).toBeCloseTo(35, 6)
    expect(r.perdidaParadasMin).toBe(20)
    expect(r.perdidaRitmoMin).toBeCloseTo(15, 6)
  })

  it('entrar tarde baja la meta, no castiga el porcentaje', () => {
    const r = calcularDia(
      { entrada: '11:00', salida: '15:00', estandarHora: 300, buenas: 1050,
        descansos: descansosParaTurno(plan, '11:00', '15:00'), paradas: [] },
      S,
    )
    expect(r.planificadoMin).toBe(210)
    expect(r.meta).toBe(1050)
    expect(r.cumplimiento).toBe(1)
    expect(r.estado).toBe('ok')
  })

  it('sin datos no rompe', () => {
    const r = calcularDia({ entrada: '', salida: '', estandarHora: 0, buenas: 0, descansos: [], paradas: [] }, S)
    expect(r.cumplimiento).toBeNull()
    expect(r.estado).toBe('vacio')
  })
})

describe('test de producción', () => {
  it('1 min 26 s por 1 pieza', () => {
    const t = calcularTest({ minutos: 1, segundos: 26, piezas: 1, estandarHora: 40, terminalesPorPieza: 6, horasNetasJornada: 7.25 })
    expect(t.segPorPieza).toBe(86)
    expect(t.porHora).toBeCloseTo(41.86, 2)
    expect(t.terminalesHora).toBeCloseTo(251.16, 1)
    expect(t.vsEstandar).toBeCloseTo(1.0465, 3)
  })
  it('detecta segundos inválidos como el 423 del Excel', () => {
    expect(calcularTest({ minutos: 126, segundos: 423, piezas: 1, estandarHora: 300, terminalesPorPieza: 0, horasNetasJornada: 7.25 }).segundosInvalidos).toBe(true)
  })
})

describe('planificador', () => {
  it('3100 piezas a 300/h con 1 operario', () => {
    const p = calcularPlan({ cantidad: 3100, estandarHora: 300, operarios: 1, horasNetasJornada: 7.25, inicio: '2026-10-26', trabajaSabado: false })
    expect(p.horasNetas).toBeCloseTo(10.333, 3)
    expect(p.jornadas).toBeCloseTo(1.425, 3)
    expect(p.fin).toBe('2026-10-27') // lunes + martes
  })
  it('salta fin de semana', () => {
    const p = calcularPlan({ cantidad: 300 * 7.25 * 3, estandarHora: 300, operarios: 1, horasNetasJornada: 7.25, inicio: '2026-10-29', trabajaSabado: false })
    expect(p.fin).toBe('2026-11-02') // jue, vie, lun
  })
})

describe('horario de la planta (07:30 a 16:30, almuerzo 45)', () => {
  it('8 h 15 min productivas y meta proporcional', () => {
    const plan = [{ id: 'a', nombre: 'Almuerzo', minutos: 45, hora: '12:00' }]
    const r = calcularDia(
      { entrada: '07:30', salida: '16:30', estandarHora: 300, buenas: 2475, descansos: descansosParaTurno(plan, '07:30', '16:30'), paradas: [] },
      S,
    )
    expect(r.presenteMin).toBe(540)
    expect(r.planificadoMin).toBe(495)
    expect(r.meta).toBe(2475)
    expect(r.cumplimiento).toBe(1)
  })
  it('si se va a las 11:30 no se le descuenta el almuerzo', () => {
    const plan = [{ id: 'a', nombre: 'Almuerzo', minutos: 45, hora: '12:00' }]
    expect(descansosParaTurno(plan, '07:30', '11:30')[0].tomado).toBe(false)
  })
})

describe('% cargado directo (carga rápida / Excel)', () => {
  it('usa el % directo y calcula los minutos perdidos sobre el tiempo productivo', () => {
    const r = calcularDia(
      { entrada: '07:30', salida: '16:30', estandarHora: 0, buenas: 0, descansos: [{ id: 'a', nombre: 'Almuerzo', minutos: 45, tomado: true }], paradas: [], cumplimientoDirecto: 90 },
      S,
    )
    expect(r.cumplimiento).toBeCloseTo(0.9, 6)
    expect(r.planificadoMin).toBe(495)
    expect(r.minutosPerdidos).toBeCloseTo(49.5, 6)
    expect(r.estado).toBe('warn')
  })
})
