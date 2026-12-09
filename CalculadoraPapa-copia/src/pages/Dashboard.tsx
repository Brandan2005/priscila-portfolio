import { motion } from 'motion/react'
import { ArrowDownRight, ArrowUpRight, BellRing, CalendarX2, ChevronDown, UserX, GitCompareArrows, Minus, Pencil, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { Combo } from '../components/Combo'
import { aparecer, Ayuda, Encabezado, Guia, NumInput, Pildora, useToast } from '../components/ui'
import { useDatos } from '../data/store'
import { PROCESOS } from '../data/types'
import { agrupar, calcularFilas, resumir, type Resumen } from '../lib/agg'
import { estadoDe, horasNetasJornada } from '../lib/calc'
import { INFO_ESTADO, tieneProduccion } from '../lib/estados'
import { MESES_LARGOS, resumenAnual, type ResumenMes } from '../lib/planilla'
import { duracion, fechaLarga, hoyISO, MESES, n0, n1, pct, plata } from '../lib/format'
import { avisos, calidadDe, compararOperarios, estandaresReales, type EstandarReal, perfilesFaltas, type PerfilFaltas, diasPorOperario, faltasPorDiaSemana, resumenPeriodo, sumarDias, ultimasSemanas, type Avisos, type ResumenPeriodo, type Semana } from '../lib/analisis'
import { filtroComparacion, filtroPeriodo, mesesDe, nombreComparacion, nombrePeriodo, type Filtro, type Periodo } from '../lib/periodo'
import { usePrefs } from '../lib/prefs'

// Color fijo por año (no por posición): 2026 = cobre, 2025 = violeta, 2024 = oliva, 2023 = azul…
const colorAnio = (y: number) => `var(--s${(((y + 2) % 4) + 4) % 4})`

export default function Dashboard() {
  const { registros, settings, operarios: listaOperarios, piezas: piezasCat } = useDatos()
  const { modo } = usePrefs()
  const completo = modo === 'completo'
  const filas = useMemo(() => calcularFilas(registros.filter((x) => tieneProduccion(x)), settings), [registros, settings])

  const anios = useMemo(() => [...new Set(filas.map((f) => Number(f.reg.fecha.slice(0, 4))))].sort((a, b) => b - a), [filas])
  const operarios = useMemo(() => [...new Set(filas.map((f) => f.reg.operario))].sort(), [filas])
  const [anio, setAnio] = useState<number | null>(null)
  const [proceso, setProceso] = useState('')
  const [operario, setOperario] = useState('')
  const [periodo, setPeriodo] = useState<Periodo>({ tipo: 'anio' })
  const [anioComp, setAnioComp] = useState<number | null>(null)
  const anioSel = anio ?? anios[0] ?? new Date().getFullYear()

  // Todo por día y operario (para avisos, semanas, comparación…)
  const diasOp = useMemo(() => diasPorOperario(registros, listaOperarios, settings), [registros, listaOperarios, settings])
  const aviso = useMemo(() => avisos(diasOp, settings, hoyISO()), [diasOp, settings])
  const ultimoDia = aviso.ultimoDia

  // Período elegido y período con el que se compara
  const enPer = useMemo(() => filtroPeriodo(periodo, anioSel, ultimoDia), [periodo, anioSel, ultimoDia])
  const otrosAnios = anios.filter((y) => y !== anioSel)
  const compSel = anioComp != null && otrosAnios.includes(anioComp) ? anioComp : otrosAnios.includes(anioSel - 1) ? anioSel - 1 : (otrosAnios[0] ?? null)
  // Si el año elegido es el que está en curso, se compara hasta el mismo mes (para que sea justo)
  const ultimoMesDatos = ultimoDia && Number(ultimoDia.slice(0, 4)) === anioSel ? Number(ultimoDia.slice(5, 7)) : undefined
  const enComp = useMemo<Filtro>(
    () => (periodo.tipo === 'ultimos' || compSel != null ? filtroComparacion(periodo, compSel ?? anioSel - 1, ultimoDia, ultimoMesDatos) : () => false),
    [periodo, compSel, anioSel, ultimoDia, ultimoMesDatos],
  )
  const nombrePer =
    periodo.tipo === 'anio' && ultimoMesDatos && ultimoMesDatos < 12
      ? `enero a ${MESES_LARGOS[ultimoMesDatos - 1].toLowerCase()} ${anioSel} (lo que va del año)`
      : nombrePeriodo(periodo, anioSel, ultimoDia)
  const nombreComp = nombreComparacion(periodo, compSel ?? anioSel - 1, ultimoDia, ultimoMesDatos)

  // Filtros de dimensión (todos los años) — para la comparación interanual
  const base = useMemo(
    () => filas.filter((f) => (!proceso || f.reg.proceso === proceso) && (!operario || f.reg.operario === operario)),
    [filas, proceso, operario],
  )
  const delAnio = base.filter((f) => enPer(f.reg.fecha))
  const anioPrev = base.filter((f) => enComp(f.reg.fecha))
  const res = resumir(delAnio)
  const resPrev = resumir(anioPrev)
  const prevMismoPeriodo = resPrev

  const aniosGrafico = anios.slice(0, 4).sort()
  const mensual = useMemo(() => {
    const porAnioMes = agrupar(base, (f) => f.reg.fecha.slice(0, 7))
    return MESES.map((mes, i) => {
      const row: Record<string, number | string | null> = { mes }
      for (const y of aniosGrafico) {
        const fs = porAnioMes.get(`${y}-${String(i + 1).padStart(2, '0')}`)
        row[String(y)] = fs ? Math.round((resumir(fs).cumplimiento ?? 0) * 1000) / 10 : null
      }
      return row
    })
  }, [base, aniosGrafico])

  const perdidasMes = useMemo(() => {
    const g = agrupar(delAnio, (f) => Number(f.reg.fecha.slice(5, 7)))
    return MESES.map((mes, i) => {
      const r = resumir(g.get(i + 1) ?? [])
      return { mes, Paradas: Math.round(r.paradasMin), 'Ritmo bajo': Math.round(r.ritmoMin) }
    })
  }, [delAnio])

  const rankingOperarios = useMemo(
    () =>
      [...agrupar(delAnio, (f) => f.reg.operario).entries()]
        .map(([nombre, fs]) => {
          const r = resumir(fs)
          return { nombre, cumplimiento: Math.round((r.cumplimiento ?? 0) * 1000) / 10, perdidos: r.minutosPerdidos, n: new Set(fs.map((f) => f.reg.fecha)).size }
        })
        .sort((a, b) => b.cumplimiento - a.cumplimiento),
    [delAnio],
  )

  const motivos = useMemo(() => {
    const m = new Map<string, number>()
    delAnio.forEach((f) => f.reg.paradas.forEach((p) => m.set(p.motivo, (m.get(p.motivo) ?? 0) + p.minutos)))
    return [...m.entries()].map(([motivo, min]) => ({ motivo, min })).sort((a, b) => b.min - a.min)
  }, [delAnio])

  // Estándar contra lo que se hace de verdad (sólo días cargados con cantidad de piezas)
  // Resumen de todas las piezas (también las cargadas sólo con %): estándar, real/h y cumplimiento
  const resumenPiezas = useMemo(
    () =>
      [...agrupar(delAnio, (f) => f.reg.piezaId || '__pct').entries()]
        .map(([id, fs]) => {
          const r = resumir(fs)
          const cat = piezasCat.find((p) => p.id === id)
          // Real/h: sólo con los días que tienen cantidad (los cargados con % no dicen cuántas piezas fueron)
          const conCant = fs.filter((f) => f.reg.cumplimientoDirecto == null && f.reg.buenas > 0)
          const h = conCant.reduce((a, f) => a + f.r.planificadoMin, 0) / 60
          return {
            id,
            nombre: id === '__pct' ? 'Días cargados con % (sin pieza)' : (cat?.nombre ?? fs[0].reg.piezaNombre),
            proceso: cat?.proceso ?? fs[0].reg.proceso,
            std: id === '__pct' ? 0 : (cat?.estandarHora ?? fs[fs.length - 1].reg.estandarHora),
            realHora: h > 0 ? conCant.reduce((a, f) => a + f.reg.buenas, 0) / h : null,
            cumplimiento: r.cumplimiento,
            dias: fs.length,
            diasCant: conCant.length,
          }
        })
        .sort((a, b) => (a.cumplimiento ?? 0) - (b.cumplimiento ?? 0)),
    [delAnio, piezasCat],
  )
  const estandares = useMemo(
    () =>
      estandaresReales(
        registros.filter((r) => (!proceso || r.proceso === proceso) && (!operario || r.operario === operario)),
        enPer,
        piezasCat,
        settings,
      ),
    [registros, proceso, operario, enPer, piezasCat, settings],
  )
  // Planilla del año (como las hojas del Excel): promedios, asistencia, operario × mes
  const anioPlanilla = periodo.tipo === 'ultimos' && ultimoDia ? Number(ultimoDia.slice(0, 4)) : anioSel
  const mesesPlanilla = useMemo(() => {
    if (periodo.tipo !== 'ultimos' || !ultimoDia) return new Set(mesesDe(periodo))
    const desde = sumarDias(ultimoDia, -(periodo.dias - 1))
    const m0 = desde.slice(0, 4) === ultimoDia.slice(0, 4) ? Number(desde.slice(5, 7)) : 1
    return new Set(Array.from({ length: Number(ultimoDia.slice(5, 7)) - m0 + 1 }, (_, i) => m0 + i))
  }, [periodo, ultimoDia])
  const anualCompleto = useMemo(
    () => resumenAnual(registros, listaOperarios, settings, anioPlanilla, horasNetasJornada(settings)),
    [registros, listaOperarios, settings, anioPlanilla],
  )
  const anual = useMemo(
    () => ({ meses: anualCompleto.meses.filter((m) => mesesPlanilla.has(m.mes)), planillas: anualCompleto.planillas.filter((p) => mesesPlanilla.has(p.mes)) }),
    [anualCompleto, mesesPlanilla],
  )
  const anualComp = useMemo(
    () => (compSel != null && periodo.tipo !== 'ultimos' ? resumenAnual(registros, listaOperarios, settings, compSel, horasNetasJornada(settings)) : null),
    [registros, listaOperarios, settings, compSel, periodo.tipo],
  )
  const asistenciaMes = useMemo(
    () =>
      MESES.map((mes, i) => {
        const r = anual.meses.find((x) => x.mes === i + 1)
        return { mes, Faltas: r?.faltas ?? 0, Vacaciones: r?.vacaciones ?? 0, 'Sin producción': r?.sinProduccion ?? 0, Otros: r?.otros ?? 0 }
      }),
    [anual],
  )
  const opMes = useMemo(() => {
    const m = new Map<string, { nombre: string; cuenta: boolean; meses: (number | null)[]; faltas: number; vac: number; prom: number[] }>()
    for (const p of anual.planillas) {
      for (const f of p.filas) {
        const x = m.get(f.clave) ?? { nombre: f.nombre, cuenta: f.operario?.productivo !== false, meses: Array(12).fill(null), faltas: 0, vac: 0, prom: [] as number[] }
        x.meses[p.mes - 1] = f.promedio
        if (f.promedio != null) x.prom.push(f.promedio)
        x.faltas += f.conteo.falta ?? 0
        x.vac += f.conteo.vacaciones ?? 0
        m.set(f.clave, x)
      }
    }
    return [...m.values()]
      .map((x) => ({ ...x, anual: x.prom.length ? x.prom.reduce((a, b) => a + b, 0) / x.prom.length : null }))
      .sort((a, b) => Number(!a.cuenta) - Number(!b.cuenta) || a.nombre.localeCompare(b.nombre, 'es'))
  }, [anual])
  const totFaltas = anual.meses.reduce((a, m) => a + m.faltas, 0)
  const totDias = anual.meses.reduce((a, m) => a + m.diasTrabajados, 0)
  const promAnual = (() => {
    const xs = anual.meses.map((m) => m.promedioDePromedios).filter((v): v is number => v != null)
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null
  })()
  const mesesConDatos = new Set(anual.meses.map((m) => m.mes))
  const colorPct = (v: number | null) => (v == null ? 'text-ink-3' : v >= settings.umbralVerde ? 'text-ok' : v >= settings.umbralAmarillo ? 'text-warn' : 'text-bad')

  // Análisis extra: semanas, faltas por día, calidad (del período)
  const semanas = useMemo(() => ultimasSemanas(diasOp, 12), [diasOp])
  // Faltas: quién falta en el período elegido y en todo el año, con su perfil
  const faltasPer = useMemo(() => perfilesFaltas(diasOp, enPer, settings.trabajaSabado), [diasOp, enPer, settings.trabajaSabado])
  const faltasAnio = useMemo(() => perfilesFaltas(diasOp, (f) => f.startsWith(String(anioSel)), settings.trabajaSabado), [diasOp, anioSel, settings.trabajaSabado])
  const faltasDia = useMemo(() => faltasPorDiaSemana(diasOp, enPer, settings.trabajaSabado), [diasOp, enPer, settings.trabajaSabado])
  const calidad = useMemo(() => calidadDe(registros, enPer), [registros, enPer])

  // Comparación entre años (o con los mismos días del año pasado)
  const diasOpF = useMemo(() => (operario ? diasOp.filter((d) => d.nombre === operario) : diasOp), [diasOp, operario])
  const hayComparacion = anioPrev.length > 0 || diasOpF.some((d) => enComp(d.fecha))
  const comparacion = useMemo(() => {
    if (!hayComparacion) return null
    const regsA = operario ? registros.filter((x) => x.operario === operario) : registros
    return {
      a: resumenPeriodo(diasOpF, enPer),
      b: resumenPeriodo(diasOpF, enComp),
      fallasA: calidadDe(regsA, enPer).falladas,
      fallasB: calidadDe(regsA, enComp).falladas,
      operarios: compararOperarios(diasOp, enPer, enComp),
    }
  }, [hayComparacion, diasOpF, diasOp, enPer, enComp, registros, operario])

  if (filas.length === 0) {
    return (
      <div>
        <Encabezado titulo="Dashboard" />
        <div className="panel p-10 text-center">
          <p className="display text-lg font-semibold">El dashboard se arma solo a medida que se cargan días.</p>
          <p className="mt-1 text-sm text-ink-2">
            Cargá registros en <Link className="text-copper underline" to="/">Cargar día</Link> o generá datos de ejemplo en{' '}
            <Link className="text-copper underline" to="/configuracion">Fijos</Link> para verlo funcionando.
          </p>
        </div>
      </div>
    )
  }

  const variacion = res.cumplimiento != null && prevMismoPeriodo.cumplimiento != null ? res.cumplimiento - prevMismoPeriodo.cumplimiento : null

  return (
    <div>
      <Encabezado
        titulo="Dashboard"
        bajada={`Cómo viene la producción: cuánto se cumplió, dónde se pierde el tiempo y quién está arriba o abajo. Se arma solo con lo que se carga.`}
        ayuda={
          <>
            <p>Arriba elegís el <b>año</b>, y si querés, un <b>proceso</b> o un <b>operario</b> para ver sólo eso.</p>
            <p>Pasá el mouse (o tocá) los gráficos para ver el número exacto.</p>
            <p>Más abajo está la <b>Planilla del año</b>: los promedios y faltas igual que en el Excel.</p>
          </>
        }
      />
      <Guia
        id="dashboard"
        pasos={[
          <>Elegí el <b>año</b> arriba. Podés filtrar por <b>proceso</b> u <b>operario</b>.</>,
          <>Las 4 tarjetas son el resumen del año. Tocá el <b>?</b> de cada una para saber qué significa.</>,
          <>Los gráficos muestran <b>mes a mes</b>. Tocá una barra o punto para ver el número.</>,
          <>Bajando: <b>Planilla del año</b> con promedios, faltas y cada operario mes a mes.</>,
        ]}
      />

      {/* Filtros: año, período, comparación, proceso y operario */}
      <div className="panel mb-6 space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="plate w-16">Año</span>
          <div className="flex flex-wrap gap-1">
            {[...anios].sort((a, b) => a - b).map((y) => (
              <button
                key={y}
                onClick={() => setAnio(y)}
                disabled={periodo.tipo === 'ultimos'}
                className={`relative rounded-lg px-3 py-1.5 text-[13.5px] font-semibold num disabled:opacity-40 ${y === anioSel && periodo.tipo !== 'ultimos' ? 'text-paper' : 'text-ink-2 hover:text-ink'}`}
              >
                {y === anioSel && periodo.tipo !== 'ultimos' && (
                  <motion.span layoutId="anio-activo" className="absolute inset-0 rounded-lg bg-ink" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
                )}
                <span className="relative">{y}</span>
              </button>
            ))}
          </div>
          {anios.length === 1 && <span className="text-[12.5px] text-ink-3">Cuando se cargue el año que viene, aparece acá solo.</span>}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="plate flex w-16 items-center gap-1">
            Período
            <Ayuda titulo="Período">
              <p>Qué parte del año querés mirar. Todo el Dashboard se adapta: tarjetas, gráficos, ranking y planilla.</p>
              <p><b>Últimos 30 / 90 días</b> cuentan para atrás desde el último día cargado (no importa el año).</p>
            </Ayuda>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['anio', 'Todo el año'],
                ['mes', 'Un mes'],
                ['rango', 'Varios meses'],
                ['u30', 'Últimos 30 días'],
                ['u90', 'Últimos 90 días'],
              ] as const
            ).map(([v, t]) => {
              const activo =
                (v === 'u30' && periodo.tipo === 'ultimos' && periodo.dias === 30) ||
                (v === 'u90' && periodo.tipo === 'ultimos' && periodo.dias === 90) ||
                v === periodo.tipo
              return (
                <button
                  key={v}
                  aria-pressed={activo}
                  onClick={() => {
                    const ult = ultimoMesDatos ?? 12
                    if (v === 'anio') setPeriodo({ tipo: 'anio' })
                    else if (v === 'mes') setPeriodo({ tipo: 'mes', mes: ult })
                    else if (v === 'rango') setPeriodo({ tipo: 'rango', desde: Math.max(1, ult - 3), hasta: ult })
                    else setPeriodo({ tipo: 'ultimos', dias: v === 'u30' ? 30 : 90 })
                  }}
                  className={`rounded-full border px-3 py-1.5 text-[13px] ${activo ? 'border-ink bg-ink text-paper' : 'border-line bg-surface hover:border-ink-3'}`}
                >
                  {t}
                </button>
              )
            })}
          </div>
          {periodo.tipo === 'mes' && (
            <select className="field w-auto py-1.5" value={periodo.mes} onChange={(e) => setPeriodo({ tipo: 'mes', mes: Number(e.target.value) })} aria-label="Mes">
              {MESES_LARGOS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          )}
          {periodo.tipo === 'rango' && (
            <span className="flex flex-wrap items-center gap-2 text-[13.5px]">
              desde
              <select className="field w-auto py-1.5" value={periodo.desde} onChange={(e) => setPeriodo({ ...periodo, desde: Number(e.target.value) })} aria-label="Desde el mes">
                {MESES_LARGOS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
              hasta
              <select className="field w-auto py-1.5" value={periodo.hasta} onChange={(e) => setPeriodo({ ...periodo, hasta: Number(e.target.value) })} aria-label="Hasta el mes">
                {MESES_LARGOS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="plate w-16">Ver sólo</span>
          <select className="field w-auto py-1.5" value={proceso} onChange={(e) => setProceso(e.target.value)} aria-label="Proceso">
            <option value="">Todos los procesos</option>
            {PROCESOS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <div className="w-full min-w-56 sm:w-64">
            <Combo
              items={operarios.map((o) => ({ id: o, label: o }))}
              value={operario || null}
              onChange={(v) => setOperario(v ?? '')}
              placeholder="Todos los operarios"
              limpiable
            />
          </div>
        </div>

        <p className="rounded-lg bg-paper px-3 py-2 text-[13.5px]">
          Mostrando <b>{nombrePer}</b>
          {operario && (
            <>
              {' '}
              · sólo <b>{operario}</b>
            </>
          )}
          {proceso && (
            <>
              {' '}
              · proceso <b>{proceso}</b>
            </>
          )}
          {hayComparacion ? (
            <>
              {' '}
              · comparado con <b>{nombreComp}</b>
            </>
          ) : (
            <span className="text-ink-3"> · todavía no hay otro año para comparar</span>
          )}
        </p>
      </div>

      {/* KPIs */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          i={0}
          label="Cumplimiento"
          ayuda={
            <>
              <p>Qué porcentaje de lo esperado se produjo en el período elegido. 100 % = se hizo justo lo que marca el estándar.</p>
              <p>Pesa más quien trabajó más horas. Por eso puede diferir un poco del "promedio como la planilla".</p>
              <p>La flecha compara con {nombreComp} (si hay datos).</p>
            </>
          } valor={res.cumplimiento == null ? null : res.cumplimiento * 100} fmt={(v) => `${n1(v)} %`}>
          <Variacion v={variacion} contra={nombreComp} />
        </Kpi>
        <Kpi i={1} label="Días que alcanzaron la meta" ayuda={<p>Cuántos días-persona alcanzaron la meta ({settings.umbralVerde} % o más), sobre el total de días con producción cargados.</p>} valor={res.diasOk} fmt={n0}>
          <span className="text-ink-2">
            de {n0(res.registros)} registros · {pct(res.registros ? res.diasOk / res.registros : null, 0)}
          </span>
        </Kpi>
        <Kpi
          i={2}
          label="Tiempo perdido"
          ayuda={
            <>
              <p>Horas equivalentes que faltaron para llegar al 100 %.</p>
              <p><b>Paradas</b>: tiempo parado cargado (máquina, material…). <b>Ritmo</b>: el resto: se trabajó, pero más lento que el estándar.</p>
            </>
          } valor={res.minutosPerdidos / 60} fmt={(v) => `${n1(v)} h`} tono="bad">
          <span className="text-ink-2">
            {duracion(res.paradasMin)} en paradas · {duracion(res.ritmoMin)} por ritmo
          </span>
        </Kpi>
        <Kpi
          i={3}
          ayuda={<p>Si cargaste el costo por hora en Fijos → Jornada, muestra cuánta plata representa el tiempo perdido. Si no, muestra las horas productivas totales del año.</p>}
          label={settings.costoHora > 0 ? 'Costo del tiempo perdido' : 'Tiempo productivo'}
          valor={settings.costoHora > 0 ? res.costo : res.planificadoMin / 60}
          fmt={(v) => (settings.costoHora > 0 ? plata(v, settings.moneda) : `${n0(v)} h`)}
        >
          <span className="text-ink-2">
            {settings.costoHora > 0 ? (
              <>a {plata(settings.costoHora, settings.moneda)} por hora</>
            ) : (
              <>
                Cargá el costo por hora en <Link to="/configuracion" className="text-copper underline">Fijos</Link> para verlo en $
              </>
            )}
          </span>
        </Kpi>
      </div>

      <PanelAvisos a={aviso} anio={anioSel} faltasAnio={faltasAnio} />

      <PanelComparacion
        hay={!!comparacion}
        nombrePer={nombrePer}
        nombreComp={nombreComp}
        anios={periodo.tipo === 'ultimos' ? [] : otrosAnios}
        compSel={compSel}
        onAnio={setAnioComp}
        anioSel={anioSel}
        res={res}
        resPrev={resPrev}
        c={comparacion}
        meses={
          anualComp
            ? anual.meses.map((m) => ({ mes: m, otro: anualComp.meses.find((x) => x.mes === m.mes) ?? null }))
            : []
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <Panel i={4} titulo="Cumplimiento mensual, año contra año"
          ayuda={<p>Una línea por año. Si la línea del año actual está arriba de la del anterior, se está produciendo mejor. La línea punteada es la meta.</p>} className="xl:col-span-2" nota={`Línea punteada: meta ${settings.umbralVerde} %`}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mensual} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="mes" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} unit="%" domain={['auto', 'auto']} width={52} />
              <ReferenceLine y={settings.umbralVerde} stroke="var(--ink-3)" strokeDasharray="4 4" />
              <Tooltip content={<Tip sufijo=" %" />} cursor={{ stroke: 'var(--ink-3)', strokeWidth: 1 }} />
              <Legend iconType="plainline" wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
              {aniosGrafico.map((y) => (
                <Line
                  key={y}
                  type="monotone"
                  dataKey={String(y)}
                  stroke={colorAnio(y)}
                  strokeWidth={y === anioSel ? 2.5 : 2}
                  strokeOpacity={y === anioSel ? 1 : 0.75}
                  dot={{ r: 3.5, strokeWidth: 2, fill: 'var(--surface)' }}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--surface)' }}
                  connectNulls={false}
                  animationDuration={900}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        {completo && (
          <>
            <Panel i={5} titulo="¿Dónde se pierde el tiempo?"
              ayuda={<p>Minutos perdidos por mes. Rojo = paradas cargadas. Amarillo = ritmo más lento que el estándar.</p>} nota="Minutos por mes">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={perdidasMes} margin={{ top: 10, right: 8, left: -8, bottom: 0 }} barCategoryGap="28%">
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="mes" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={52} />
                  <Tooltip content={<Tip sufijo=" min" />} cursor={{ fill: 'var(--paper)' }} />
                  <Legend iconType="square" wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
                  <Bar dataKey="Paradas" stackId="a" fill="var(--bad)" stroke="var(--surface)" strokeWidth={1} animationDuration={800} />
                  <Bar dataKey="Ritmo bajo" stackId="a" fill="var(--warn)" stroke="var(--surface)" strokeWidth={1} radius={[4, 4, 0, 0]} animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            <Panel i={6} titulo="Paradas por motivo"
              ayuda={<p>Suma de los minutos de paradas cargadas en el paso 4 de Cargar día, agrupadas por motivo. Sirve para atacar primero la causa más grande.</p>} nota={`total ${duracion(res.paradasMin)}`}>
              {motivos.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-3">Sin paradas registradas.</p>
              ) : (
                <ul className="space-y-3 pt-1">
                  {motivos.map((m, i) => (
                    <li key={m.motivo}>
                      <div className="mb-1 flex justify-between text-[13.5px]">
                        <span>{m.motivo}</span>
                        <span className="num font-semibold">{duracion(m.min)}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-paper">
                        <motion.div
                          className="h-full rounded-full bg-bad"
                          initial={{ width: 0 }}
                          animate={{ width: `${(m.min / motivos[0].min) * 100}%` }}
                          transition={{ duration: 0.8, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </>
        )}

        <Panel i={7} titulo="Ranking de operarios"
          ayuda={<p>Cumplimiento de cada operario en el período, de mayor a menor. Al lado, cuántos días con producción tiene cargados: con pocos días el número es menos confiable.</p>}>
          <ul className="divide-y divide-line">
            {rankingOperarios.map((o, i) => (
              <li key={o.nombre} className="flex items-center gap-3 py-2.5">
                <span className="w-5 text-right text-[12px] text-ink-3 num">{i + 1}</span>
                <span className="flex-1 truncate font-medium">{o.nombre}</span>
                <span className="hidden text-[12.5px] text-ink-3 sm:inline num">{o.n} días</span>
                <div className="hidden h-2 w-28 overflow-hidden rounded-full bg-paper sm:block">
                  <motion.div
                    className="h-full rounded-full bg-copper"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (o.cumplimiento / Math.max(120, rankingOperarios[0]?.cumplimiento ?? 100)) * 100)}%` }}
                    transition={{ duration: 0.8, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
                <Pildora estado={estadoDe(o.cumplimiento / 100, settings)}>{n1(o.cumplimiento)} %</Pildora>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel i={8} titulo={`Quién más faltó · ${nombrePer}`} className="flex flex-col"
          nota={faltasPer.totalFaltas ? `${faltasPer.totalFaltas} faltas en total` : undefined}
          ayuda={
            <>
              <p>Las faltas de cada persona en el período elegido arriba (un mes, varios meses o todo el año).</p>
              <p>El % es sobre <b>sus</b> días cargados: 2 faltas en 10 días (20 %) es más que 2 faltas en 100 días (2 %).</p>
              <p>Las vacaciones, licencias y feriados <b>no</b> cuentan como falta.</p>
            </>
          }>
          <RankingFaltas lista={faltasPer.perfiles} tasaEquipo={faltasPer.tasaEquipo} vacio="Nadie faltó en este período." />
        </Panel>

        <PanelEstandares lista={estandares} nombrePer={nombrePer} resumen={resumenPiezas} />

        <PanelFaltasAFondo anio={anioSel} datos={faltasAnio} />

        <Panel
          i={9}
          titulo="Cómo vienen las últimas semanas"
          className="xl:col-span-2"
          nota="Todos los operarios · semana de lunes a sábado"
          ayuda={
            <>
              <p>Cada punto es una semana: el <b>promedio de los %</b> de todos los días cargados esa semana.</p>
              <p>Las barras grises son las <b>faltas</b> de esa semana.</p>
              <p>Sirve para ver rápido si la planta viene mejor o peor que hace unas semanas, sin esperar a fin de mes.</p>
            </>
          }
        >
          {semanas.every((x) => x.promedio == null) ? (
            <p className="py-10 text-center text-sm text-ink-3">Todavía no hay semanas con datos.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={semanas} margin={{ top: 10, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="etiqueta" tickLine={false} axisLine={false} />
                <YAxis yAxisId="pct" tickLine={false} axisLine={false} unit="%" domain={['auto', 'auto']} width={52} />
                <YAxis yAxisId="faltas" orientation="right" tickLine={false} axisLine={false} allowDecimals={false} width={30} />
                <ReferenceLine yAxisId="pct" y={settings.umbralVerde} stroke="var(--ink-3)" strokeDasharray="4 4" />
                <Tooltip content={<TipSemana />} cursor={{ fill: 'var(--paper)' }} />
                <Legend wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
                <Bar yAxisId="faltas" dataKey="faltas" name="Faltas" fill="var(--line)" radius={[4, 4, 0, 0]} barSize={18} />
                <Line yAxisId="pct" type="monotone" dataKey="promedio" name="Promedio %" stroke="var(--copper)" strokeWidth={2.5} dot={{ r: 3.5, strokeWidth: 2, fill: 'var(--surface)' }} connectNulls />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </Panel>

        <Panel
          i={10}
          titulo="Faltas según el día de la semana"
          nota="% de los días-persona cargados"
          ayuda={
            <>
              <p>De todos los días cargados un lunes, ¿qué parte fueron faltas? Y lo mismo para cada día.</p>
              <p>Si un día se destaca (por ejemplo los lunes), puede ser un patrón para hablar con el equipo.</p>
            </>
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={faltasDia} margin={{ top: 10, right: 8, left: -8, bottom: 0 }} barCategoryGap="30%">
              <CartesianGrid vertical={false} />
              <XAxis dataKey="dia" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} unit="%" width={48} />
              <Tooltip content={<Tip sufijo=" % faltas" />} cursor={{ fill: 'var(--paper)' }} />
              <Bar dataKey="tasa" name="Faltas" fill={INFO_ESTADO.falta.color} radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-1 text-[12.5px] text-ink-3">
            {faltasDia.map((x) => `${x.dia}: ${x.faltas}`).join(' · ')} faltas en el año
          </p>
        </Panel>

        <Panel
          i={11}
          titulo="Calidad: piezas con falla"
          nota={calidad.falladas ? `${n0(calidad.falladas)} piezas con falla` : undefined}
          ayuda={
            <>
              <p>Sale de lo que se marca en <b>¿Hubo piezas con falla?</b> al cargar el día.</p>
              <p>El % de falla se calcula sólo con los días cargados con <b>cantidad de piezas</b> (con el % solo no se sabe cuántas piezas se hicieron).</p>
              <p>Sirve para ver qué pieza o qué tipo de falla se repite, y atacarlo.</p>
            </>
          }
        >
          {calidad.falladas === 0 ? (
            <div className="rounded-xl bg-paper p-5 text-[14px] text-ink-2">
              <p className="font-semibold text-ink">Todavía no se cargaron piezas con falla este año.</p>
              <p className="mt-1">
                Se cargan en <Link to="/" className="text-copper underline">Cargar día</Link> → <b>¿Hubo piezas con falla?</b> → Sí, hubo. Con eso, acá aparece el % de falla, qué
                tipo de falla se repite y en qué piezas.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-paper p-3">
                  <div className="display text-[22px] font-bold text-bad num">{n0(calidad.falladas)}</div>
                  <div className="text-[12px] text-ink-2">piezas con falla</div>
                </div>
                <div className="rounded-xl bg-paper p-3">
                  <div className="display text-[22px] font-bold num">{calidad.tasa != null ? `${n1(calidad.tasa)} %` : '—'}</div>
                  <div className="text-[12px] text-ink-2">del total hecho</div>
                </div>
                <div className="rounded-xl bg-paper p-3">
                  <div className="display text-[22px] font-bold num">{n0(calidad.diasConCantidad)}</div>
                  <div className="text-[12px] text-ink-2">días con cantidad</div>
                </div>
              </div>
              <ListaBarras titulo="Tipo de falla" items={calidad.porTipo.map((x) => ({ nombre: x.nombre, valor: x.falladas }))} />
              <ListaBarras titulo="Piezas con más fallas" items={calidad.porPieza.slice(0, 5).map((x) => ({ nombre: x.nombre, valor: x.falladas, extra: x.tasa != null ? `${n1(x.tasa)} %` : undefined }))} />
              <ListaBarras titulo="Operarios con más fallas" items={calidad.porOperario.slice(0, 5).map((x) => ({ nombre: x.nombre, valor: x.falladas, extra: x.tasa != null ? `${n1(x.tasa)} %` : undefined }))} />
            </div>
          )}
        </Panel>
      </div>

      {anual.meses.length > 0 && (
        <>
          <h2 className="display mt-10 mb-1 text-[22px] font-bold">Planilla: promedios y asistencia ({nombrePeriodo(periodo, anioPlanilla, ultimoDia).replace(/ \(.*\)/, '')})</h2>
          <p className="mb-5 text-[13.5px] text-ink-2">
            Lo mismo que las hojas mensuales y la hoja PROMEDIO del Excel, armado solo. Toma a todos los operarios (sin filtros de arriba). El detalle día por día está en{' '}
            <Link to="/asistencia" className="text-copper underline">Asistencia → Planilla del mes</Link>.
          </p>
          <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Kpi i={9} label="Promedio del año (como la planilla)" ayuda={<p>Promedio de los promedios de cada mes, calculado igual que en el Excel. Sólo entran los operarios con "Entra en el promedio: Sí".</p>} valor={promAnual} fmt={(v) => `${n1(v)} %`}>
              <span className="text-ink-2">promedio de los meses</span>
            </Kpi>
            <Kpi i={10} label="Días trabajados" ayuda={<p>Días del año con algo cargado (no cuenta feriados ni días sin datos).</p>} valor={totDias} fmt={n0}>
              <span className="text-ink-2">en {anual.meses.length} meses</span>
            </Kpi>
            <Kpi i={11} label="Faltas en el año" ayuda={<p>Total de días marcados "Faltó" (rojo) de todos los operarios. Las vacaciones van aparte.</p>} valor={totFaltas} fmt={n0} tono="bad">
              <span className="text-ink-2">vacaciones: {n0(anual.meses.reduce((a, m) => a + m.vacaciones, 0))} días</span>
            </Kpi>
            <Kpi i={12} label="Horas productivas disponibles" ayuda={<p>Operarios que produjeron × horas de jornada sin descansos × días trabajados, sumado en el año.</p>} valor={anual.meses.reduce((a, m) => a + m.horasDisponibles, 0)} fmt={n0}>
              <span className="text-ink-2">operarios × horas netas × días</span>
            </Kpi>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
            <Panel i={13} titulo="Faltas y ausencias por mes"
              ayuda={<p>Cuántos días-persona hubo de cada tipo de ausencia por mes. Ej.: 3 personas que faltaron 2 días = 6.</p>} nota="Días-persona · los días sin producción están en el resumen">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={asistenciaMes} margin={{ top: 10, right: 8, left: -8, bottom: 0 }} barCategoryGap="28%">
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="mes" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={44} allowDecimals={false} />
                  <Tooltip content={<Tip sufijo=" días" />} cursor={{ fill: 'var(--paper)' }} />
                  <Legend iconType="square" wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
                  <Bar dataKey="Faltas" stackId="a" fill={INFO_ESTADO.falta.color} stroke="var(--surface)" strokeWidth={1} animationDuration={800} />
                  <Bar dataKey="Vacaciones" stackId="a" fill={INFO_ESTADO.vacaciones.color} stroke="var(--surface)" strokeWidth={1} animationDuration={800} />
                  <Bar dataKey="Otros" stackId="a" fill="var(--ink-3)" stroke="var(--surface)" strokeWidth={1} radius={[4, 4, 0, 0]} animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            <Panel i={14} titulo="Resumen por mes"
              ayuda={<p>Una fila por mes: días trabajados, operarios con producción, faltas y el promedio calculado como la planilla. Es la hoja PROMEDIO del Excel, sin errores.</p>} nota="Como la hoja PROMEDIO">
              <ul className="divide-y divide-line text-[13.5px]">
                <li className="hidden grid-cols-[1fr_repeat(4,minmax(0,64px))] gap-2 pb-2 sm:grid">
                  <span className="plate">Mes</span>
                  <span className="plate text-right">Días</span>
                  <span className="plate text-right">Oper.</span>
                  <span className="plate text-right">Faltas</span>
                  <span className="plate text-right">Prom.</span>
                </li>
                {anual.meses.map((m) => (
                  <li key={m.mes} className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-0.5 py-2 sm:grid-cols-[1fr_repeat(4,minmax(0,64px))] sm:items-center">
                    <span className="font-medium">{m.nombre}</span>
                    <span className="text-right text-[12.5px] text-ink-3 sm:hidden num">
                      {m.diasTrabajados} días · {m.operarios} oper. · {m.faltas} faltas
                    </span>
                    <span className="hidden text-right num text-ink-2 sm:block">{m.diasTrabajados}</span>
                    <span className="hidden text-right num text-ink-2 sm:block" title={`${m.sinProduccion} días-persona sin producción`}>{m.operarios}</span>
                    <span className={`hidden text-right num sm:block ${m.faltas ? 'text-bad' : 'text-ink-3'}`}>{m.faltas}</span>
                    <b className={`col-span-2 text-right num sm:col-span-1 ${colorPct(m.promedioDePromedios)}`}>
                      {m.promedioDePromedios != null ? `${n1(m.promedioDePromedios)} %` : '—'}
                    </b>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12px] text-ink-3">
                Prom. = promedio de los promedios de cada operario (igual que el Excel). Los que están marcados "no cuenta para el promedio" en Fijos → Operarios quedan afuera.
              </p>
            </Panel>

            <Panel i={15} titulo="Cada operario, mes a mes"
              ayuda={<p>El promedio de cada operario en cada mes (verde, amarillo o rojo según el semáforo), su promedio del año y sus faltas. Un punto (·) = ese mes no produjo.</p>} nota="% promedio del mes · faltas del año" className="xl:col-span-2">
              <div className="hidden grid-cols-[minmax(140px,1fr)_repeat(12,minmax(0,48px))_64px_52px] gap-1 border-b border-line pb-2 lg:grid">
                <span className="plate">Operario</span>
                {MESES.map((m, i) => (
                  <span key={m} className={`plate text-center ${mesesConDatos.has(i + 1) ? '' : 'opacity-40'}`}>{m}</span>
                ))}
                <span className="plate text-right">Año</span>
                <span className="plate text-right">Faltas</span>
              </div>
              <ul className="divide-y divide-line">
                {opMes.map((o) => (
                  <li key={o.nombre} className="grid gap-1.5 py-2 lg:grid-cols-[minmax(140px,1fr)_repeat(12,minmax(0,48px))_64px_52px] lg:items-center lg:gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13.5px] font-medium">
                        {o.nombre}
                        {!o.cuenta && <span className="ml-1 text-[11px] font-normal text-ink-3">(no cuenta)</span>}
                      </span>
                      <span className="text-[12.5px] lg:hidden">
                        <b className={`num ${colorPct(o.anual)}`}>{o.anual != null ? `${n1(o.anual)} %` : '—'}</b>
                        <span className={`ml-2 num ${o.faltas ? 'text-bad' : 'text-ink-3'}`}>{o.faltas} f.</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 lg:contents">
                      {o.meses.map((v, i) =>
                        mesesConDatos.has(i + 1) || v != null ? (
                          <span key={i} className={`rounded-md bg-paper px-1.5 py-0.5 text-center text-[12px] font-semibold num lg:bg-transparent lg:px-0 ${colorPct(v)}`}>
                            <span className="mr-1 font-normal text-ink-3 lg:hidden">{MESES[i]}</span>
                            {v != null ? Math.round(v) : '·'}
                          </span>
                        ) : (
                          <span key={i} className="hidden lg:block" />
                        ),
                      )}
                    </div>
                    <b className={`hidden text-right text-[13px] num lg:block ${colorPct(o.anual)}`}>{o.anual != null ? `${n1(o.anual)}` : '—'}</b>
                    <span className={`hidden text-right text-[13px] num lg:block ${o.faltas ? 'font-semibold text-bad' : 'text-ink-3'}`}>{o.faltas}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}

function Kpi({
  i,
  label,
  valor,
  fmt,
  children,
  tono,
  ayuda,
}: {
  i: number
  label: string
  valor: number | null
  fmt: (v: number) => string
  children?: ReactNode
  tono?: 'bad'
  ayuda?: ReactNode
}) {
  return (
    <motion.div variants={aparecer} initial="hidden" animate="show" custom={i} className="panel p-5">
      <div className="flex items-start gap-1">
        <div className="plate">{label}</div>
        {ayuda && <Ayuda titulo={label}>{ayuda}</Ayuda>}
      </div>
      <div className={`display mt-2 text-[34px] leading-none font-bold ${tono === 'bad' ? 'text-bad' : ''}`}>
        <AnimatedNumber value={valor} format={fmt} />
      </div>
      <div className="mt-2 text-[12.5px]">{children}</div>
    </motion.div>
  )
}

function Variacion({ v, contra }: { v: number | null; contra: string }) {
  if (v == null) return <span className="text-ink-3">Todavía no hay otro año para comparar</span>
  const pp = v * 100
  const Icon = Math.abs(pp) < 0.05 ? Minus : pp > 0 ? ArrowUpRight : ArrowDownRight
  const cls = Math.abs(pp) < 0.05 ? 'text-ink-2' : pp > 0 ? 'text-ok' : 'text-bad'
  return (
    <span className={`inline-flex items-center gap-1 font-semibold ${cls}`}>
      <Icon className="size-3.5" />
      {pp > 0 ? '+' : ''}
      {n1(pp)} puntos vs {contra}
    </span>
  )
}

function Panel({ i, titulo, nota, children, className, ayuda }: { i: number; titulo: string; nota?: string; children: ReactNode; className?: string; ayuda?: ReactNode }) {
  return (
    <motion.section variants={aparecer} initial="hidden" animate="show" custom={i} className={`panel p-5 ${className ?? ''}`}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="display flex items-center gap-1.5 text-[17px] font-semibold">
          {titulo}
          {ayuda && <Ayuda titulo={titulo}>{ayuda}</Ayuda>}
        </h2>
        {nota && <span className="text-[12.5px] text-ink-3">{nota}</span>}
      </div>
      {children}
    </motion.section>
  )
}

function Tip({ active, payload, label, sufijo }: TooltipProps<number, string> & { sufijo: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] shadow-lg">
      <div className="mb-1 font-semibold">{label}</div>
      {payload
        .filter((p) => p.value != null)
        .map((p) => (
          <div key={p.dataKey as string} className="flex items-center gap-2">
            <span className="inline-block size-2.5 rounded-sm" style={{ background: p.color }} />
            <span className="text-ink-2">{p.name}</span>
            <span className="ml-auto pl-4 num font-semibold">
              {n1(p.value as number)}
              {sufijo}
            </span>
          </div>
        ))}
    </div>
  )
}


function TipSemana({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  const x = payload[0].payload as Semana
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] shadow-lg">
      <div className="mb-1 font-semibold">Semana del {fechaLarga(x.lunes)}</div>
      <div>
        Promedio: <b className="num">{x.promedio != null ? `${n1(x.promedio)} %` : '—'}</b>
      </div>
      <div>
        Faltas: <b className="num">{x.faltas}</b> · días cargados: <b className="num">{x.dias}</b>
      </div>
    </div>
  )
}

function ListaBarras({ titulo, items }: { titulo: string; items: { nombre: string; valor: number; extra?: string }[] }) {
  if (!items.length) return null
  const max = Math.max(...items.map((x) => x.valor))
  return (
    <div>
      <p className="plate mb-2">{titulo}</p>
      <ul className="space-y-2">
        {items.map((x, i) => (
          <li key={x.nombre}>
            <div className="mb-0.5 flex justify-between gap-2 text-[13px]">
              <span className="truncate">{x.nombre}</span>
              <span className="shrink-0 num">
                <b>{n0(x.valor)}</b>
                {x.extra && <span className="ml-1.5 text-ink-3">({x.extra})</span>}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-paper">
              <motion.div
                className="h-full rounded-full bg-bad"
                initial={{ width: 0 }}
                animate={{ width: `${(x.valor / max) * 100}%` }}
                transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** "Para tener en cuenta": avisos automáticos con lo que conviene mirar ya. */
function PanelAvisos({ a, anio, faltasAnio }: { a: Avisos; anio: number; faltasAnio: ReturnType<typeof perfilesFaltas> }) {
  // Personas del año con un patrón claro de faltas (mismo día, pegadas al finde, varios días seguidos)
  const conPatron = faltasAnio.perfiles.filter((p) => p.patron && p.faltas >= 3).slice(0, 5)
  const hay = a.bajaron.length || a.subieron.length || a.faltas.length || a.sinCargar.length || conPatron.length
  return (
    <motion.section variants={aparecer} initial="hidden" animate="show" custom={4} className="panel mb-6 p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <BellRing className="size-4.5 text-copper" />
        <h2 className="display text-[17px] font-semibold">Para tener en cuenta</h2>
        <Ayuda titulo="Para tener en cuenta">
          <p>Avisos que la página arma sola mirando los <b>últimos 30 días</b> (desde el último día cargado) contra los <b>3 meses anteriores</b>.</p>
          <p><b>Bajó / subió</b>: el promedio de esa persona cambió 5 puntos o más.</p>
          <p><b>Faltas</b>: 3 o más en los últimos 30 días, con los días que faltó y si se repite algo (por ejemplo, siempre lunes).</p>
          <p><b>Faltas que se repiten</b>: en el año, quién tiene un patrón: el mismo día de la semana, pegadas al fin de semana o varios días seguidos.</p>
          <p><b>Sin cargar</b>: días hábiles de las últimas 2 semanas sin nada cargado (si fue feriado, no pasa nada).</p>
        </Ayuda>
        {a.ultimoDia && <span className="ml-auto text-[12.5px] text-ink-3">Último día cargado: {fechaLarga(a.ultimoDia)}</span>}
      </div>
      {!hay ? (
        <p className="text-[14px] text-ok">Todo en orden: nadie bajó su rendimiento, no hay faltas repetidas y no quedan días sin cargar.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {a.sinCargar.length > 0 && (
            <Aviso icon={<CalendarX2 className="size-4" />} tono="warn" titulo={`${a.sinCargar.length} ${a.sinCargar.length === 1 ? 'día hábil' : 'días hábiles'} sin cargar`}>
              {a.sinCargar.map(corta).join(', ')}.{' '}
              <Link to="/" className="font-semibold text-copper underline">
                Cargar
              </Link>
            </Aviso>
          )}
          {a.bajaron.length > 0 && (
            <Aviso icon={<TrendingDown className="size-4" />} tono="bad" titulo={`${a.bajaron.length} ${a.bajaron.length === 1 ? 'operario bajó' : 'operarios bajaron'}`}>
              {a.bajaron.slice(0, 5).map((c) => (
                <span key={c.nombre} className="block">
                  {c.nombre}: <b className="num">{n1(c.antes)}</b> → <b className="num text-bad">{n1(c.ahora)} %</b>
                </span>
              ))}
            </Aviso>
          )}
          {a.faltas.length > 0 && (
            <Aviso icon={<CalendarX2 className="size-4" />} tono="bad" titulo="Faltas repetidas (30 días)">
              {a.faltas.slice(0, 5).map((f) => (
                <span key={f.nombre} className="mb-1 block">
                  {f.nombre}: <b className="num">{f.faltas} faltas</b>
                  <span className="block text-[12px] text-ink-3">{f.fechas.map(corta).join(', ')}</span>
                  {f.patron && <span className="block text-[12px] font-semibold text-bad">Ojo: {f.patron}</span>}
                </span>
              ))}
            </Aviso>
          )}
          {conPatron.length > 0 && (
            <Aviso icon={<UserX className="size-4" />} tono="warn" titulo={`Faltas que se repiten (${anio})`}>
              {conPatron.map((p) => (
                <span key={p.op} className="mb-1 block">
                  {p.nombre}: <b className="num">{p.faltas} faltas</b> <span className="num">({n1(p.tasa)} % de sus días)</span>
                  <span className="block text-[12px] text-ink-3">{p.patron}</span>
                </span>
              ))}
            </Aviso>
          )}
          {a.subieron.length > 0 && (
            <Aviso icon={<TrendingUp className="size-4" />} tono="ok" titulo={`${a.subieron.length} ${a.subieron.length === 1 ? 'operario mejoró' : 'operarios mejoraron'}`}>
              {a.subieron.slice(0, 5).map((c) => (
                <span key={c.nombre} className="block">
                  {c.nombre}: <b className="num">{n1(c.antes)}</b> → <b className="num text-ok">{n1(c.ahora)} %</b>
                </span>
              ))}
            </Aviso>
          )}
        </div>
      )}
    </motion.section>
  )
}

const corta = (iso: string) => `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`

/** Lista de quién faltó más, con su % y comparado con el equipo */
function RankingFaltas({ lista, tasaEquipo, vacio }: { lista: PerfilFaltas[]; tasaEquipo: number | null; vacio: string }) {
  if (!lista.length) return <p className="rounded-xl bg-paper p-5 text-center text-[14px] text-ink-3">Todavía no hay días cargados en este período.</p>
  const conFaltas = lista.filter((p) => p.faltas > 0).length
  const tope = Math.max(1, lista[0].faltas)
  return (
    <>
      {!conFaltas && <p className="mb-2 rounded-xl bg-ok/[0.06] p-3 text-center text-[14px] text-ok">{vacio}</p>}
      <p className="mb-1 text-[12.5px] text-ink-3">
        {conFaltas} de {lista.length} personas faltaron al menos una vez · deslizá para ver a todos
      </p>
      {/* La lista ocupa todo el alto que deja el Ranking de al lado (y se desliza adentro) */}
      <div className="relative min-h-[420px] flex-1">
        <ul className="absolute inset-0 -mr-2 divide-y divide-line overflow-y-auto overscroll-contain pr-2" tabIndex={0} aria-label="Faltas de cada persona">
        {lista.map((p, i) => (
          <li key={p.op} className="flex items-center gap-3 py-2.5">
            <span className="w-5 text-right text-[12px] text-ink-3 num">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{p.nombre}</span>
              {p.patron && <span className="block truncate text-[12px] text-bad" title={p.patron}>{p.patron}</span>}
              <span className="block text-[11.5px] text-ink-3">{p.dias} días cargados</span>
            </span>
            <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-paper sm:block">
              <motion.div className="h-full rounded-full bg-bad" initial={{ width: 0 }} animate={{ width: `${(p.faltas / tope) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.04 }} />
            </div>
            <span className="w-16 text-right">
              {p.faltas ? (
                <>
                  <b className="num text-bad">{p.faltas}</b> <span className="text-[12px] text-ink-3">{p.faltas === 1 ? 'falta' : 'faltas'}</span>
                </>
              ) : (
                <span className="text-[12.5px] font-semibold text-ok">Sin faltas</span>
              )}
            </span>
            <span className={`w-14 text-right text-[12.5px] num ${tasaEquipo != null && p.tasa > tasaEquipo * 1.5 ? 'font-semibold text-bad' : 'text-ink-3'}`}>{n1(p.tasa)} %</span>
          </li>
        ))}
        </ul>
      </div>
      {tasaEquipo != null && (
        <p className="mt-2 text-[12.5px] text-ink-3">
          % = faltas sobre sus días cargados. El equipo faltó el <b className="num">{n1(tasaEquipo)} %</b> de los días. En rojo: bastante más que el promedio.
        </p>
      )}
    </>
  )
}

/** Consejo armado según el perfil de cada persona */
function consejoFaltas(p: PerfilFaltas, tasaEquipo: number | null): string[] {
  const out: string[] = []
  const sinMotivo = p.motivos.find((m) => m.motivo === 'Sin motivo cargado')?.n ?? 0
  const diaMas = [...p.porDia].sort((a, b) => b.faltas - a.faltas)[0]
  if (p.racha >= 3) out.push(`Faltó ${p.racha} días hábiles seguidos: puede haber sido enfermedad o un tema personal. Si fue licencia, conviene marcarlo como licencia para que no cuente como falta.`)
  if (diaMas && diaMas.faltas >= 2 && diaMas.faltas / p.faltas >= 0.4) out.push(`Se repite el ${diaMas.dia.toLowerCase()} (${diaMas.faltas} de ${p.faltas}). Vale la pena preguntar si hay algo fijo ese día (un trámite, transporte, un turno).`)
  else if (p.faltas >= 3 && p.pegadasFinde / p.faltas >= 0.6) out.push(`${p.pegadasFinde} de ${p.faltas} faltas fueron lunes o viernes, pegadas al fin de semana.`)
  if (p.veces >= 4 && p.racha < 3) out.push(`Son ${p.veces} faltas sueltas: muchas faltas cortas desordenan más la producción que una larga (es lo que mide el puntaje Bradford).`)
  if (tasaEquipo != null && p.tasa > tasaEquipo * 1.5 && p.dias >= 10) out.push(`Falta ${n1(p.tasa / Math.max(tasaEquipo, 0.1))} veces más que el promedio del equipo.`)
  if (sinMotivo && sinMotivo === p.faltas) out.push('Ninguna falta tiene motivo cargado. Al cargar una falta, elegir el motivo ayuda a separar lo justificado de lo que no.')
  if (!out.length) out.push('No se ve un patrón: faltas repartidas, sin un día que se repita.')
  return out
}

/** Faltas a fondo: ranking del año y el perfil de cada persona (días, meses, motivos, patrones) */
function PanelFaltasAFondo({ anio, datos }: { anio: number; datos: ReturnType<typeof perfilesFaltas> }) {
  const [abierto, setAbierto] = useState<string | null>(null)
  const [orden, setOrden] = useState<'faltas' | 'tasa' | 'bradford'>('faltas')
  const con = datos.perfiles.filter((p) => p.faltas > 0)
  const lista = [...con].sort((a, b) => (orden === 'faltas' ? b.faltas - a.faltas : orden === 'tasa' ? b.tasa - a.tasa : b.bradford - a.bradford) || b.faltas - a.faltas)
  const ORDENES = [
    { id: 'faltas', t: 'Más faltas' },
    { id: 'tasa', t: 'Más % de sus días' },
    { id: 'bradford', t: 'Faltas sueltas (Bradford)' },
  ] as const
  return (
    <Panel
      i={12}
      titulo={`Faltas a fondo · todo ${anio}`}
      className="xl:col-span-2"
      nota={datos.totalFaltas ? `${datos.totalFaltas} faltas en el año · equipo ${n1(datos.tasaEquipo ?? 0)} %` : undefined}
      ayuda={
        <>
          <p>El ranking del año entero y, tocando a cada persona, su perfil: qué días de la semana falta, en qué meses, las fechas, los motivos y si hay algo que se repite.</p>
          <p><b>Más faltas</b>: cantidad de días que faltó.</p>
          <p><b>Más % de sus días</b>: faltas sobre los días que tiene cargados (justo para alguien que entró hace poco).</p>
          <p><b>Faltas sueltas (Bradford)</b>: veces que faltó² × días. Faltar 6 lunes sueltos pesa mucho más que 6 días seguidos por una gripe, porque cada falta sorpresa desarma la producción.</p>
        </>
      }
    >
      {!con.length ? (
        <p className="rounded-xl bg-paper p-5 text-center text-[14px] text-ok">Nadie faltó en {anio}.</p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Ordenar por">
            {ORDENES.map((o) => (
              <button key={o.id} role="radio" aria-checked={orden === o.id} onClick={() => setOrden(o.id)} className={`rounded-full border px-3 py-1.5 text-[13px] ${orden === o.id ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink-3'}`}>
                {o.t}
              </button>
            ))}
          </div>
          <ul className="divide-y divide-line">
            {lista.map((p, i) => {
              const abiertoEste = abierto === p.op
              const topeDia = Math.max(1, ...p.porDia.map((d) => d.faltas))
              const topeMes = Math.max(1, ...p.porMes)
              return (
                <li key={p.op}>
                  <button onClick={() => setAbierto(abiertoEste ? null : p.op)} aria-expanded={abiertoEste} className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-paper/60">
                    <span className="w-5 text-right text-[12px] text-ink-3 num">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{p.nombre}</span>
                      <span className="block truncate text-[12px] text-ink-3">
                        {p.veces} {p.veces === 1 ? 'vez' : 'veces'} · {n1(p.tasa)} % de sus {p.dias} días{p.patron ? ' · ' : ''}
                        {p.patron && <span className="text-bad">{p.patron}</span>}
                      </span>
                    </span>
                    <b className="num text-bad">{p.faltas}</b>
                    <span className="hidden text-[12px] text-ink-3 sm:inline">{p.faltas === 1 ? 'falta' : 'faltas'}</span>
                    <ChevronDown className={`size-4 text-ink-3 transition-transform ${abiertoEste ? 'rotate-180' : ''}`} />
                  </button>
                  {abiertoEste && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mb-3 grid gap-4 rounded-xl bg-paper p-4 md:grid-cols-2">
                      <div>
                        <p className="plate mb-2">Qué día de la semana falta</p>
                        <div className="flex h-24 items-end gap-2">
                          {p.porDia.map((d) => (
                            <div key={d.dia} className="flex flex-1 flex-col items-center gap-1">
                              <span className="text-[11.5px] num text-ink-2">{d.faltas || ''}</span>
                              <div className="w-full rounded-t-[3px]" style={{ height: `${(d.faltas / topeDia) * 60 + 2}px`, background: d.faltas ? 'var(--bad)' : 'var(--line)' }} />
                              <span className="text-[11.5px] text-ink-3">{d.dia}</span>
                            </div>
                          ))}
                        </div>
                        <p className="mt-1 text-[12px] text-ink-3">
                          {p.porDia.filter((d) => d.faltas).map((d) => `${d.dia} ${Math.round((d.faltas / p.faltas) * 100)} %`).join(' · ')}
                        </p>
                      </div>
                      <div>
                        <p className="plate mb-2">En qué meses</p>
                        <div className="grid grid-cols-12 gap-1">
                          {p.porMes.map((m, k) => (
                            <div key={k} className="text-center" title={`${MESES_LARGOS[k]}: ${m} faltas`}>
                              <div className="grid h-8 place-items-center rounded-[4px] text-[11.5px] font-semibold num" style={{ background: m ? 'var(--bad)' : 'var(--surface)', opacity: m ? 0.4 + (m / topeMes) * 0.6 : 1, color: m ? 'white' : 'var(--ink-3)' }}>
                                {m || ''}
                              </div>
                              <span className="text-[10.5px] text-ink-3">{MESES[k].slice(0, 1)}</span>
                            </div>
                          ))}
                        </div>
                        <p className="plate mt-3 mb-1">Motivos</p>
                        <p className="text-[13px] text-ink-2">{p.motivos.map((m) => `${m.motivo} (${m.n})`).join(' · ')}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="plate mb-1">Días que faltó</p>
                        <p className="text-[13px] text-ink-2 num">{p.fechas.map(corta).join(', ')}</p>
                      </div>
                      <div className="rounded-lg border border-line bg-surface p-3 md:col-span-2">
                        <p className="plate mb-1">Qué mirar</p>
                        <ul className="list-disc space-y-1 pl-5 text-[13px]">
                          {consejoFaltas(p, datos.tasaEquipo).map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Panel>
  )
}

function Aviso({ icon, titulo, tono, children }: { icon: ReactNode; titulo: string; tono: 'ok' | 'warn' | 'bad'; children: ReactNode }) {
  const c = { ok: 'text-ok border-ok/30 bg-ok/[0.05]', warn: 'text-warn border-warn/40 bg-warn/[0.06]', bad: 'text-bad border-bad/30 bg-bad/[0.05]' }[tono]
  return (
    <div className={`rounded-xl border p-3 ${c}`}>
      <div className="flex items-center gap-1.5 text-[13.5px] font-semibold">
        {icon} {titulo}
      </div>
      <div className="mt-1 text-[13px] text-ink-2">{children}</div>
    </div>
  )
}

type FilaComp = {
  etiqueta: string
  explica: string
  a: number | null
  b: number | null
  fmt: (v: number) => string
  /** Palabra para la diferencia: "puntos", "faltas", "h"… */
  unidad: string
  /** Si es mejor que suba o que baje (sin esto, sólo se dice "más" o "menos") */
  juzga?: 'sube' | 'baja'
}

/** "▼ 1,2 puntos menos · peor" — la diferencia dicha en palabras */
function Cambio({ d, f, corto }: { d: number | null; f: FilaComp; corto?: boolean }) {
  if (d == null) return <span className="text-ink-3">—</span>
  if (Math.abs(d) < 0.05) return <span className="text-ink-3">igual</span>
  const sube = d > 0
  const bien = f.juzga ? (f.juzga === 'sube' ? sube : !sube) : null
  const cls = bien == null ? 'text-ink-2' : bien ? 'text-ok' : 'text-bad'
  const n = f.unidad === 'puntos' ? n1(Math.abs(d)) : n0(Math.abs(d))
  // "1 operario", "1 día", "1 falta" en singular
  const uno = Math.round(Math.abs(d)) === 1 && f.unidad !== 'puntos' && f.unidad !== 'h'
  const unidad = uno ? f.unidad.replace(/es$/, (m) => (f.unidad === 'operarios' ? 's' : m)).replace(/s$/, '') : f.unidad
  return (
    <span className={`inline-flex items-center gap-1 font-semibold ${cls}`}>
      {sube ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
      {corto ? `${sube ? '+' : '−'}${n}` : `${n} ${unidad} ${sube ? 'más' : 'menos'}`}
      {bien != null && <span className="font-normal opacity-80">· {bien ? 'mejor' : 'peor'}</span>}
    </span>
  )
}

/** "Comparar": el período elegido contra el mismo período de otro año. */
function PanelComparacion({
  hay,
  nombrePer,
  nombreComp,
  anios,
  compSel,
  onAnio,
  anioSel,
  res,
  resPrev,
  c,
  meses,
}: {
  hay: boolean
  nombrePer: string
  nombreComp: string
  anios: number[]
  compSel: number | null
  onAnio: (y: number) => void
  anioSel: number
  res: Resumen
  resPrev: Resumen
  c: null | { a: ResumenPeriodo; b: ResumenPeriodo; fallasA: number; fallasB: number; operarios: { nombre: string; a: number; b: number; dif: number }[] }
  meses: { mes: ResumenMes; otro: ResumenMes | null }[]
}) {
  const { settings } = useDatos()
  const ayuda = (
    <>
      <p>Pone lado a lado el período que estás mirando y <b>el mismo período de otro año</b>: si elegiste julio a octubre 2027, lo compara con julio a octubre 2026.</p>
      <p>Si el año en curso todavía no terminó, se compara hasta el mismo mes, para que sea justo.</p>
      <p>Verde = mejoró, rojo = empeoró (para faltas, fallas y tiempo perdido, que baje es mejorar).</p>
    </>
  )
  if (!hay || !c) {
    return (
      <motion.section variants={aparecer} initial="hidden" animate="show" custom={5} className="panel mb-6 p-5">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="size-4.5 text-copper" />
          <h2 className="display text-[17px] font-semibold">Comparar con otro año</h2>
          <Ayuda titulo="Comparar con otro año">{ayuda}</Ayuda>
        </div>
        <p className="mt-2 text-[14px] text-ink-2">
          Todavía no hay datos de otro año para <b>{nombrePer}</b>. Cuando empiece {anioSel + 1} (o si se sube la planilla de {anioSel - 1}), acá aparece solo: mes contra mes, promedios, faltas y
          quién mejoró o empeoró.
        </p>
      </motion.section>
    )
  }
  const filas: FilaComp[] = [
    { etiqueta: 'Cumplimiento', explica: 'cuánto se hizo de lo esperado', a: res.cumplimiento != null ? res.cumplimiento * 100 : null, b: resPrev.cumplimiento != null ? resPrev.cumplimiento * 100 : null, fmt: (v) => `${n1(v)} %`, unidad: 'puntos', juzga: 'sube' },
    { etiqueta: 'Promedio de los días', explica: 'promedio de todos los % cargados', a: c.a.promedio, b: c.b.promedio, fmt: (v) => `${n1(v)} %`, unidad: 'puntos', juzga: 'sube' },
    { etiqueta: 'Faltas', explica: 'días marcados "Faltó"', a: c.a.faltas, b: c.b.faltas, fmt: n0, unidad: 'faltas', juzga: 'baja' },
    { etiqueta: 'Tiempo perdido', explica: 'horas que faltaron para llegar al 100 %', a: res.minutosPerdidos / 60, b: resPrev.minutosPerdidos / 60, fmt: (v) => `${n0(v)} h`, unidad: 'h', juzga: 'baja' },
    { etiqueta: 'Piezas con falla', explica: 'cargadas en "¿Hubo piezas con falla?"', a: c.fallasA, b: c.fallasB, fmt: n0, unidad: 'piezas', juzga: 'baja' },
    { etiqueta: 'Días trabajados', explica: 'días con algo cargado', a: c.a.diasTrabajados, b: c.b.diasTrabajados, fmt: n0, unidad: 'días' },
    { etiqueta: 'Operarios con producción', explica: 'personas con al menos un %', a: c.a.operarios, b: c.b.operarios, fmt: n0, unidad: 'operarios' },
    { etiqueta: 'Vacaciones', explica: 'días-persona de vacaciones', a: c.a.vacaciones, b: c.b.vacaciones, fmt: n0, unidad: 'días' },
  ]
  const dif = (f: FilaComp) => (f.a != null && f.b != null ? f.a - f.b : null)
  const mejoraron = c.operarios.filter((x) => x.dif >= 1).slice(0, 5)
  const empeoraron = [...c.operarios].reverse().filter((x) => x.dif <= -1).slice(0, 5)
  const colorPct = (v: number | null) => (v == null ? 'text-ink-3' : v >= settings.umbralVerde ? 'text-ok' : v >= settings.umbralAmarillo ? 'text-warn' : 'text-bad')
  const colA = anios.length ? String(anioSel) : 'Ahora'
  const colB = anios.length ? String(compSel) : 'Año pasado'
  const resumen = filas.slice(0, 1).concat(filas.slice(2, 4))
  return (
    <motion.section variants={aparecer} initial="hidden" animate="show" custom={5} className="panel mb-6 p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <GitCompareArrows className="size-4.5 text-copper" />
        <h2 className="display text-[17px] font-semibold">
          {colA} contra {colB}
        </h2>
        <Ayuda titulo="Comparar con otro año">{ayuda}</Ayuda>
        {anios.length > 1 && (
          <label className="ml-auto flex items-center gap-2 text-[13px] text-ink-2">
            Comparar con
            <select className="field w-auto py-1.5" value={compSel ?? ''} onChange={(e) => onAnio(Number(e.target.value))} aria-label="Año con el que se compara">
              {[...anios].sort((x, y) => x - y).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <p className="mb-4 text-[13.5px] text-ink-2">
        Se compara <b className="text-ink">{nombrePer}</b> con <b className="text-ink">{nombreComp}</b> (el mismo tramo del año, para que sea justo).
      </p>

      {/* En resumen: tres frases */}
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {resumen.map((f) => {
          const d = dif(f)
          const bien = d == null || Math.abs(d) < 0.05 ? null : f.juzga === 'baja' ? d < 0 : d > 0
          return (
            <div
              key={f.etiqueta}
              className={`rounded-xl border p-3 ${bien == null ? 'border-line bg-paper' : bien ? 'border-ok/30 bg-ok/[0.06]' : 'border-bad/30 bg-bad/[0.05]'}`}
            >
              <div className="text-[12.5px] font-semibold text-ink-2">{f.etiqueta}</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="display text-[22px] font-bold num">{f.a != null ? f.fmt(f.a) : '—'}</span>
                <span className="text-[13px] text-ink-3">
                  en {colA} · antes {f.b != null ? f.fmt(f.b) : '—'}
                </span>
              </div>
              <div className="mt-1 text-[13.5px]">
                <Cambio d={d} f={f} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <p className="plate mb-2">Todos los números</p>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-3 border-b border-line pb-2 text-[12px] font-semibold text-ink-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:gap-x-4">
            <span>Qué se mide</span>
            <span className="w-14 text-right sm:w-20">{colA}</span>
            <span className="w-14 text-right sm:w-20">{colB}</span>
            <span className="hidden w-40 text-right sm:block">¿Cómo cambió?</span>
          </div>
          <ul className="divide-y divide-line text-[14px]">
            {filas.map((f) => (
              <li key={f.etiqueta} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:gap-x-4">
                <span className="min-w-0">
                  {f.etiqueta}
                  <span className="block text-[11.5px] text-ink-3">{f.explica}</span>
                </span>
                <b className="w-14 text-right num sm:w-20">{f.a != null ? f.fmt(f.a) : '—'}</b>
                <span className="w-14 text-right text-ink-2 num sm:w-20">{f.b != null ? f.fmt(f.b) : '—'}</span>
                <span className="col-span-3 text-right text-[13px] sm:col-span-1 sm:w-40">
                  <Cambio d={dif(f)} f={f} />
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {meses.length > 0 && (
            <div>
              <p className="plate mb-2">Mes por mes (promedio como la planilla)</p>
              <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] gap-x-3 border-b border-line pb-1.5 text-[12px] font-semibold text-ink-3 sm:gap-x-4">
                <span>Mes</span>
                <span className="w-12 text-right num">{colA}</span>
                <span className="w-12 text-right num">{colB}</span>
                <span className="w-32 text-right">¿Cómo cambió?</span>
              </div>
              <ul className="divide-y divide-line text-[13.5px]">
                {meses.map(({ mes, otro }) => {
                  const a = mes.promedioDePromedios
                  const b = otro?.promedioDePromedios ?? null
                  const d = a != null && b != null ? a - b : null
                  return (
                    <li key={mes.mes} className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-x-3 py-1.5 sm:gap-x-4">
                      <span>{mes.nombre}</span>
                      <b className={`w-12 text-right num ${colorPct(a)}`}>{a != null ? `${n1(a)}` : '—'}</b>
                      <span className="w-12 text-right text-ink-2 num">{b != null ? n1(b) : '—'}</span>
                      <span className="w-32 text-right text-[12.5px]">
                        <Cambio d={d} f={{ etiqueta: '', explica: '', a, b, fmt: n1, unidad: 'puntos', juzga: 'sube' }} corto />
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {(mejoraron.length > 0 || empeoraron.length > 0) && (
            <div>
              <p className="plate mb-1">Cada operario</p>
              <p className="mb-2 text-[12.5px] text-ink-3">
                Su promedio en {colB} → en {colA} (sólo quienes tienen al menos 5 días en los dos años)
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 flex items-center gap-1 text-[13px] font-semibold text-ok">
                    <TrendingUp className="size-3.5" /> Mejoraron
                  </p>
                  {mejoraron.length ? (
                    mejoraron.map((x) => (
                      <p key={x.nombre} className="text-[13px]">
                        {x.nombre}: <span className="text-ink-2 num">{n1(x.b)}</span> → <b className="text-ok num">{n1(x.a)} %</b>
                      </p>
                    ))
                  ) : (
                    <p className="text-[13px] text-ink-3">Nadie subió.</p>
                  )}
                </div>
                <div>
                  <p className="mb-1.5 flex items-center gap-1 text-[13px] font-semibold text-bad">
                    <TrendingDown className="size-3.5" /> Bajaron
                  </p>
                  {empeoraron.length ? (
                    empeoraron.map((x) => (
                      <p key={x.nombre} className="text-[13px]">
                        {x.nombre}: <span className="text-ink-2 num">{n1(x.b)}</span> → <b className="text-bad num">{n1(x.a)} %</b>
                      </p>
                    ))
                  ) : (
                    <p className="text-[13px] text-ink-3">Nadie bajó.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  )
}

/** Por pieza: el estándar contra lo que de verdad se hace por hora (promedio de todos los días y personas), con opción de corregirlo. */
type FilaResumenPieza = { id: string; nombre: string; proceso: string; std: number; realHora: number | null; cumplimiento: number | null; dias: number; diasCant: number }

function PanelEstandares({ lista, nombrePer, resumen }: { lista: EstandarReal[]; nombrePer: string; resumen: FilaResumenPieza[] }) {
  const { settings } = useDatos()
  const [todas, setTodas] = useState(false)
  const [todasFilas, setTodasFilas] = useState(false)
  const visibles = todas ? lista : lista.slice(0, 6)
  return (
    <Panel
      i={8}
      titulo="Por pieza: estándar contra realidad"
      className="xl:col-span-2"
      nota={nombrePer}
      ayuda={
        <>
          <p>Para cada pieza: el <b>estándar</b> (lo que se supone que se hace por hora) y el <b>promedio real</b>: todo lo producido ÷ todas las horas trabajadas, de todos los días y todas las personas.</p>
          <p>Si una pieza siempre da lejos del estándar (por ejemplo, el estándar dice 300 y siempre se llega a 180), quizás el estándar está mal puesto. Con <b>¿Modificar el estándar?</b> se corrige.</p>
          <p>Sólo cuentan los días cargados con <b>"Cuántas piezas hizo"</b>. Los cargados con el % (y lo que vino del Excel) no dicen cuántas piezas fueron.</p>
        </>
      }
    >
      {resumen.length > 0 && (
        <div className="mb-5">
          <p className="plate mb-1">De un vistazo: todas las piezas</p>
          <p className="mb-2 text-[12.5px] text-ink-3">Ordenado de peor a mejor cumplimiento. Real/h sale sólo de los días cargados con cantidad de piezas.</p>
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="plate pb-2">Pieza</th>
                <th className="plate pb-2 text-right">Estándar/h</th>
                <th className="plate pb-2 text-right">Real/h</th>
                <th className="plate pb-2 text-right">Cumpl.</th>
              </tr>
            </thead>
            <tbody>
              {(todasFilas ? resumen : resumen.slice(0, 8)).map((f) => (
                <tr key={f.id} className="border-b border-line/70 last:border-0">
                  <td className="py-2">
                    {f.nombre}
                    <span className="ml-1.5 text-[12px] text-ink-3">
                      {f.proceso} · {n0(f.dias)} {f.dias === 1 ? 'registro' : 'registros'}
                    </span>
                  </td>
                  <td className="py-2 text-right text-ink-2 num">{f.std > 0 ? n0(f.std) : '—'}</td>
                  <td className="py-2 text-right font-semibold num" title={f.realHora == null ? 'Sin días cargados con cantidad de piezas' : `De ${f.diasCant} días con cantidad`}>
                    {f.realHora != null ? n0(f.realHora) : '—'}
                  </td>
                  <td className="py-2 text-right">
                    <Pildora estado={estadoDe(f.cumplimiento, settings)}>{pct(f.cumplimiento, 0)}</Pildora>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {resumen.length > 8 && (
            <button className="btn btn-ghost mt-2 w-full" onClick={() => setTodasFilas((v) => !v)}>
              {todasFilas ? 'Ver sólo las 8 peores' : `Ver las ${resumen.length} piezas`}
            </button>
          )}
        </div>
      )}
      {lista.length > 0 && <p className="plate mb-2">En detalle: promedio real y ¿modificar el estándar?</p>}
      {lista.length === 0 ? (
        <div className="rounded-xl bg-paper p-5 text-[14px] text-ink-2">
          <p className="font-semibold text-ink">Para el detalle y para corregir estándares hacen falta días cargados con cantidad de piezas.</p>
          <p className="mt-1">
            Lo que vino del Excel tiene sólo el %, así que no sirve para calcular piezas por hora. Cuando empiecen a cargar <b>"Cuántas piezas hizo"</b> en Cargar día, acá aparece el promedio
            real de cada pieza y la opción de corregir su estándar.
          </p>
        </div>
      ) : (
        <>
          <ul className="grid gap-3 lg:grid-cols-2">
            {visibles.map((x) => (
              <TarjetaEstandar key={x.piezaId} x={x} />
            ))}
          </ul>
          {lista.length > 6 && (
            <button className="btn btn-ghost mt-3 w-full" onClick={() => setTodas((v) => !v)}>
              {todas ? 'Ver menos' : `Ver las ${lista.length} piezas`}
            </button>
          )}
        </>
      )}
    </Panel>
  )
}

function TarjetaEstandar({ x }: { x: EstandarReal }) {
  const { repo, piezas, settings } = useDatos()
  const toast = useToast()
  const [abierto, setAbierto] = useState(false)
  const [verOps, setVerOps] = useState(false)
  const sugerido = Math.round(x.realHora)
  const [nuevo, setNuevo] = useState<number | ''>(sugerido)
  const u = x.unidad === 'metros' ? 'm' : 'pz'
  const pocos = x.dias < 5
  const dif = x.tendencia ? x.tendencia.reciente - x.tendencia.anterior : null
  const pieza = piezas.find((p) => p.id === x.piezaId)
  const tono = x.cumplimiento == null ? 'text-ink-2' : estadoDe(x.cumplimiento, settings) === 'ok' ? 'text-ok' : estadoDe(x.cumplimiento, settings) === 'warn' ? 'text-warn' : 'text-bad'
  return (
    <li className="rounded-xl border border-line p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 truncate text-[15px] font-semibold">{x.nombre}</span>
        <span className="shrink-0 text-[12px] text-ink-3">{x.proceso}</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-paper p-2">
          <div className="text-[11.5px] text-ink-3">Estándar</div>
          <div className="display text-[20px] font-bold num">{x.estandar > 0 ? n0(x.estandar) : '—'}</div>
          <div className="text-[11px] text-ink-3">{u}/h</div>
        </div>
        <div className="rounded-lg bg-paper p-2">
          <div className="text-[11.5px] text-ink-3">Promedio real</div>
          <div className={`display text-[20px] font-bold num ${tono}`}>{n0(x.realHora)}</div>
          <div className="text-[11px] text-ink-3">{u}/h</div>
        </div>
        <div className="rounded-lg bg-paper p-2">
          <div className="text-[11.5px] text-ink-3">Llegan al</div>
          <div className={`display text-[20px] font-bold num ${tono}`}>{x.cumplimiento != null ? `${n0(x.cumplimiento * 100)}%` : '—'}</div>
          <div className="text-[11px] text-ink-3">del estándar</div>
        </div>
      </div>
      <p className="mt-2 text-[12.5px] text-ink-2">
        Sale de {x.dias} {x.dias === 1 ? 'día' : 'días'} de trabajo, {x.operarios} {x.operarios === 1 ? 'persona' : 'personas'}, {n0(x.horas)} horas en total.
        {pocos && <span className="text-warn"> Pocos datos: el promedio todavía puede cambiar bastante.</span>}
      </p>
      {x.tendencia && dif != null && (
        <p className="mt-1 text-[12.5px]">
          Últimos 30 días: <b className="num">{n0(x.tendencia.reciente)}</b> {u}/h · antes: <b className="num">{n0(x.tendencia.anterior)}</b> →{' '}
          <b className={Math.abs(dif) < 1 ? 'text-ink-2' : dif > 0 ? 'text-ok' : 'text-bad'}>
            {Math.abs(dif) < 1 ? 'igual' : dif > 0 ? `subió ${n0(dif)}` : `bajó ${n0(-dif)}`}
          </b>
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {pieza && (
          <button className="btn btn-secondary py-1.5 text-[13px]" onClick={() => (setNuevo(sugerido), setAbierto((v) => !v))}>
            <Pencil className="size-3.5" /> ¿Modificar el estándar?
          </button>
        )}
        {x.porOperario.length > 1 && (
          <button className="btn btn-ghost py-1.5 text-[13px]" onClick={() => setVerOps((v) => !v)}>
            {verOps ? 'Ocultar' : 'Ver'} por persona
          </button>
        )}
      </div>
      {verOps && (
        <ul className="mt-2 divide-y divide-line rounded-lg bg-paper px-3 text-[13px]">
          {x.porOperario.map((o) => (
            <li key={o.nombre} className="flex justify-between py-1.5">
              <span>
                {o.nombre} <span className="text-ink-3">· {o.dias} {o.dias === 1 ? 'día' : 'días'}</span>
              </span>
              <b className="num">
                {n0(o.realHora)} {u}/h
              </b>
            </li>
          ))}
        </ul>
      )}
      {abierto && pieza && (
        <div className="mt-3 rounded-lg border border-copper/40 bg-copper/[0.06] p-3 text-[13px]">
          <p>
            Cambiar el estándar de <b>{pieza.nombre}</b> de <b className="num">{n0(pieza.estandarHora)}</b> a:
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="w-32">
              <NumInput value={nuevo} onChange={setNuevo} suffix={`${u}/h`} />
            </div>
            <button className="btn btn-ghost py-1.5 text-[12.5px]" onClick={() => setNuevo(sugerido)}>
              Usar el promedio real ({n0(sugerido)})
            </button>
          </div>
          <p className="mt-2 text-[12px] text-ink-2">
            Se usa para lo que se cargue de ahora en adelante. Los días ya cargados no cambian, y el estándar anterior queda guardado.
          </p>
          <div className="mt-2 flex gap-2">
            <button
              className="btn btn-primary py-1.5"
              disabled={!(Number(nuevo) > 0)}
              onClick={async () => {
                await repo?.guardarPieza({ ...pieza, estandarHora: Number(nuevo) })
                toast(`Estándar de ${pieza.nombre}: ${n0(Number(nuevo))} ${u}/h`)
                setAbierto(false)
              }}
            >
              Guardar el nuevo estándar
            </button>
            <button className="btn btn-ghost py-1.5" onClick={() => setAbierto(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </li>
  )
}
