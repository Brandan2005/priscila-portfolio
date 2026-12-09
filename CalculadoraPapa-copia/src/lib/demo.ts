import { nuevoId } from '../data/repo'
import type { Operario, Pieza, Registro, Settings } from '../data/types'
import { aHHMM, aMinutos, descansosParaTurno, minutosPresente } from './calc'

/**
 * Genera ~2 años de registros de EJEMPLO (demo: true) con operarios ficticios (legajo DEMO-xx),
 * algunas faltas y paradas, para ver el Dashboard y la Asistencia funcionando.
 */
export function generarDemo(piezas: Pieza[], s: Settings, _existentes: Operario[]): { regs: Registro[]; ops: Operario[] } {
  const nombres = ['Marta Gómez', 'Julio Ruiz', 'Carla Paz', 'Diego Sosa', 'Nora Vera', 'Hugo López', 'Ana Ríos', 'Pablo Díaz', 'Lucía Benítez', 'Omar Castro']
  const habilidad = [1.04, 0.93, 0.99, 0.86, 1.08, 0.95, 1.01, 0.9, 0.97, 1.02]
  const ahora = Date.now()
  const ops: Operario[] = nombres.map((n, i) => ({ id: `demo-op-${i}`, nombre: n, legajo: `DEMO-${String(i + 1).padStart(2, '0')}`, activo: true, creado: ahora }))
  const activas = piezas.filter((p) => p.activa)
  if (!activas.length) return { regs: [], ops: [] }

  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const regs: Registro[] = []
  const hoy = new Date()
  const desde = new Date(hoy.getFullYear() - 1, 0, 2)
  const ent = aMinutos(s.turnoEntrada) ?? 450
  const sal = aMinutos(s.turnoSalida) ?? 990

  for (let d = new Date(desde); d <= hoy; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0 || (d.getDay() === 6 && !s.trabajaSabado)) continue
    const fecha = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    const mejora = d.getFullYear() === hoy.getFullYear() ? 1.04 : 1
    ops.forEach((op, i) => {
      const base = { id: nuevoId(), fecha, operario: op.nombre, operarioId: op.id, demo: true, creado: ahora, actualizado: ahora }
      const azar = rnd()
      if (azar < 0.04) {
        regs.push({
          ...base,
          ausente: true,
          motivoAusencia: s.motivosAusencia[Math.floor(rnd() * s.motivosAusencia.length)] ?? 'Falta sin aviso',
          piezaId: '',
          piezaNombre: '',
          proceso: 'General',
          unidad: 'piezas',
          estandarHora: 0,
          entrada: s.turnoEntrada,
          salida: s.turnoEntrada,
          descansos: [],
          paradas: [],
          buenas: 0,
          defectuosas: 0,
        })
        return
      }
      if (azar < 0.07) return // día sin cargar (para que Asistencia lo muestre)
      const p = activas[Math.floor(rnd() * activas.length)]
      const tarde = rnd() < 0.1 ? Math.round((rnd() * 120) / 15) * 15 : 0
      const entrada = aHHMM(ent + tarde)
      const salida = aHHMM(sal - (rnd() < 0.05 ? 60 : 0))
      const descansos = descansosParaTurno(s.descansos, entrada, salida)
      const paradas =
        rnd() < 0.3 ? [{ id: nuevoId(), motivo: s.motivosParada[Math.floor(rnd() * s.motivosParada.length)] ?? 'Otro', minutos: 5 + Math.round(rnd() * 50) }] : []
      const plan = minutosPresente(entrada, salida) - descansos.filter((x) => x.tomado).reduce((a, x) => a + x.minutos, 0)
      const marcha = plan - paradas.reduce((a, x) => a + x.minutos, 0)
      const ritmo = habilidad[i] * mejora * (0.88 + rnd() * 0.2)
      const buenas = Math.max(0, Math.round(((p.estandarHora * marcha) / 60) * ritmo))
      regs.push({
        ...base,
        piezaId: p.id,
        piezaNombre: p.nombre,
        proceso: p.proceso,
        unidad: p.unidad,
        estandarHora: p.estandarHora,
        entrada,
        salida,
        descansos,
        paradas,
        buenas,
        defectuosas: rnd() < 0.4 ? Math.round(buenas * rnd() * 0.02) : 0,
      })
    })
  }
  return { regs, ops }
}
