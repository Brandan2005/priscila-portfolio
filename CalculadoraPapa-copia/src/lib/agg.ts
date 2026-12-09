import type { Registro, Settings } from '../data/types'
import { DOCUMENTO, REVISION } from './documento'
import { calcularDia, type ResultadoDia } from './calc'
import { estadoDeRegistro, INFO_ESTADO, tieneProduccion } from './estados'

export interface Fila {
  reg: Registro
  r: ResultadoDia
}

export function calcularFilas(regs: Registro[], s: Settings): Fila[] {
  return regs.map((reg) => ({
    reg,
    r: calcularDia(
      {
        entrada: reg.entrada,
        salida: reg.salida,
        estandarHora: reg.estandarHora,
        buenas: reg.buenas,
        defectuosas: reg.defectuosas,
        descansos: reg.descansos,
        paradas: reg.paradas,
        cumplimientoDirecto: reg.cumplimientoDirecto,
      },
      s,
    ),
  }))
}

export interface Resumen {
  registros: number
  buenas: number
  meta: number
  /** Cumplimiento ponderado: Σ buenas ÷ Σ meta (no promedio de porcentajes). */
  cumplimiento: number | null
  minutosPerdidos: number
  paradasMin: number
  ritmoMin: number
  planificadoMin: number
  costo: number
  diasOk: number
}

export function resumir(filas: Fila[]): Resumen {
  let buenas = 0,
    meta = 0,
    perd = 0,
    par = 0,
    rit = 0,
    plan = 0,
    costo = 0,
    ok = 0
  // Se suman metas en "minutos estándar" para poder mezclar piezas distintas
  let minGanados = 0
  for (const { reg, r } of filas) {
    if (!tieneProduccion(reg)) continue // faltas, vacaciones, sin producción… no suman ni restan al cumplimiento
    buenas += r.buenas
    meta += r.meta
    plan += r.planificadoMin
    minGanados += reg.cumplimientoDirecto != null ? (reg.cumplimientoDirecto / 100) * r.planificadoMin : reg.estandarHora > 0 ? (r.buenas / reg.estandarHora) * 60 : 0
    perd += Math.max(0, r.minutosPerdidos)
    par += r.perdidaParadasMin
    rit += Math.max(0, r.perdidaRitmoMin)
    costo += r.costoPerdido
    if (r.estado === 'ok') ok++
  }
  return {
    registros: filas.filter((f) => tieneProduccion(f.reg)).length,
    buenas,
    meta,
    cumplimiento: plan > 0 ? minGanados / plan : null,
    minutosPerdidos: perd,
    paradasMin: par,
    ritmoMin: rit,
    planificadoMin: plan,
    costo,
    diasOk: ok,
  }
}

export function agrupar<K extends string | number>(filas: Fila[], key: (f: Fila) => K): Map<K, Fila[]> {
  const m = new Map<K, Fila[]>()
  for (const f of filas) {
    const k = key(f)
    const arr = m.get(k)
    if (arr) arr.push(f)
    else m.set(k, [f])
  }
  return m
}

export function aCSV(filas: Fila[]): string {
  const cab = [
    'Fecha',
    'Operario',
    'Puesto',
    'Proceso',
    'Pieza',
    'Unidad',
    'Estándar/h',
    'Entrada',
    'Salida',
    'Min presente',
    'Min descansos',
    'Min paradas',
    'Meta',
    'Buenas',
    'Con falla',
    'Tipo de falla',
    'Estado del día',
    'Cumplimiento %',
    'Min perdidos',
    'Costo perdido',
    'Notas',
  ]
  const esc = (v: unknown) => {
    const s = String(v ?? '')
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const num = (v: number | null, d = 2) => (v == null ? '' : v.toFixed(d).replace('.', ','))
  const rows = filas.map(({ reg, r }) =>
    [
      reg.fecha,
      reg.operario,
      reg.puesto ?? '',
      reg.proceso,
      reg.piezaNombre,
      reg.unidad,
      reg.estandarHora,
      reg.entrada,
      reg.salida,
      r.presenteMin,
      r.descansosMin,
      r.paradasMin,
      num(r.meta, 0),
      reg.buenas,
      reg.defectuosas,
      reg.defectuosas ? (reg.tipoFalla ?? '') : '',
      INFO_ESTADO[estadoDeRegistro(reg)].nombre + (reg.motivoAusencia ? `: ${reg.motivoAusencia}` : ''),
      tieneProduccion(reg) ? num(r.cumplimiento == null ? null : r.cumplimiento * 100, 1) : '',
      num(Math.max(0, r.minutosPerdidos), 1),
      num(r.costoPerdido, 0),
      reg.notas ?? '',
    ]
      .map(esc)
      .join(';'),
  )
  // ; como separador y BOM para que Excel en español lo abra bien
  return '﻿' + [cab.join(';'), ...rows, '', `${DOCUMENTO.codigo};${REVISION};${DOCUMENTO.fecha}`].join('\n')
}

export function descargar(nombre: string, contenido: string, tipo = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }))
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
