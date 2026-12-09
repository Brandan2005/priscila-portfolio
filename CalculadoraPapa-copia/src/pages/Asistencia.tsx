import { motion } from 'motion/react'
import { CalendarDays, CalendarX2, ChevronLeft, ChevronRight, CircleDashed, Printer, Search, UserCheck, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CorregirDia } from '../components/CorregirDia'
import { Ayuda, Encabezado, Guia, Pildora, Segmentado } from '../components/ui'
import { LeyendaColores } from '../components/Leyenda'
import { PlanillaImprimible } from '../components/PlanillaImprimible'
import { clave } from '../data/repo'
import { useDatos } from '../data/store'
import type { Operario, Registro } from '../data/types'
import { calcularFilas, resumir } from '../lib/agg'
import { fechaLarga, hoyISO, n0, n1, pct } from '../lib/format'
import { estadoDe, horasNetasJornada } from '../lib/calc'
import { estadoDeRegistro, INFO_ESTADO, tieneProduccion } from '../lib/estados'
import { construirPlanilla, MESES_LARGOS } from '../lib/planilla'

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)

/**
 * Asistencia — responde "¿quién falta cargar hoy?" y "¿cuántas faltas tuvo cada uno?".
 * Un día cuenta como laborable si es lunes a viernes (o sábado si está activado) Y alguien cargó algo ese día:
 * así los feriados o días con la planta cerrada no aparecen como faltas de todos.
 */
export default function Asistencia() {
  const { registros, operarios } = useDatos()
  const [vista, setVista] = useState<'dia' | 'mes'>('dia')
  const [fecha, setFecha] = useState(hoyISO())
  const [mes, setMes] = useState(hoyISO().slice(0, 7))

  // Índice: fecha → operario → registros
  const porDia = useMemo(() => {
    const m = new Map<string, Map<string, Registro[]>>()
    for (const r of registros) {
      const k = r.operarioId ?? `nombre:${r.operario}`
      const d = m.get(r.fecha) ?? new Map()
      d.set(k, [...(d.get(k) ?? []), r])
      m.set(r.fecha, d)
    }
    return m
  }, [registros])

  const claveOp = (o: Operario) => o.id
  const registrosDe = (f: string, o: Operario) => porDia.get(f)?.get(claveOp(o)) ?? porDia.get(f)?.get(`nombre:${o.nombre}`) ?? []

  return (
    <div>
      <Encabezado
        titulo="Asistencia y producción"
        ayuda={
          <>
            <p><b>Por día</b>: la lista del día elegido, separada en <i>Falta cargar</i>, <i>Faltaron</i> y <i>Cargados</i>. Tocá a alguien para cargarlo.</p>
            <p><b>Planilla del mes</b>: lo mismo que la hoja del mes del Excel, con los colores de siempre.</p>
          </>
        }
        bajada="Quién vino, quién faltó y a quién falta cargar. Un día sin registro no es una falta hasta que se marque: puede ser que falte cargarlo."
        acciones={
          <Segmentado
            nombre="vista-asistencia"
            valor={vista}
            onChange={setVista}
            opciones={[
              { valor: 'dia', label: 'Por día' },
              { valor: 'mes', label: 'Planilla del mes' },
            ]}
          />
        }
      />
      <Guia
        id="asistencia"
        pasos={[
          <>Arriba a la derecha elegí <b>Por día</b> o <b>Planilla del mes</b>.</>,
          <>En <b>Por día</b>, los de <b>Falta cargar</b> todavía no tienen nada ese día: tocá el nombre para cargarlo.</>,
          <>En la <b>Planilla</b>, cada cuadrito es un día: el número es el %, el color dice si faltó, vacaciones, etc.</>,
          <>Tocá un cuadrito para <b>abrir ese día</b> y corregirlo. Si un día entero se cargó en la fecha equivocada, tocá la <b>× arriba de la columna</b> para cambiarlo de fecha o quitarlo.</>,
        ]}
      />
      {operarios.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="display text-lg font-semibold">Todavía no hay operarios cargados.</p>
          <p className="mt-1 text-sm text-ink-2">
            Agregalos en <Link className="text-copper underline" to="/configuracion?p=operarios">Fijos → Operarios</Link> (se puede pegar la lista completa).
          </p>
        </div>
      ) : vista === 'dia' ? (
        <VistaDia fecha={fecha} setFecha={setFecha} registrosDe={registrosDe} />
      ) : (
        <VistaMes mes={mes} setMes={setMes} />
      )}
    </div>
  )
}

/* ───────── Un día ───────── */
function VistaDia({ fecha, setFecha, registrosDe }: { fecha: string; setFecha: (f: string) => void; registrosDe: (f: string, o: Operario) => Registro[] }) {
  const { operarios, settings } = useDatos()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [corregirDia, setCorregirDia] = useState(false)
  const activos = operarios.filter((o) => o.activo)

  const grupos = useMemo(() => {
    const presentes: { o: Operario; regs: Registro[] }[] = []
    const faltas: { o: Operario; r: Registro }[] = []
    const sin: Operario[] = []
    for (const o of activos) {
      const regs = registrosDe(fecha, o)
      const falta = regs.find((r) => estadoDeRegistro(r) === 'falta')
      if (falta) faltas.push({ o, r: falta })
      else if (regs.length) presentes.push({ o, regs })
      else sin.push(o)
    }
    return { presentes, faltas, sin }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activos.length, fecha, registrosDe])

  const filtra = (o: Operario) => !q || clave(`${o.nombre} ${o.legajo ?? ''}`).includes(clave(q))
  const mover = (dias: number) => {
    const d = new Date(`${fecha}T12:00:00`)
    d.setDate(d.getDate() + dias)
    setFecha(iso(d))
  }
  const dow = new Date(`${fecha}T12:00:00`).getDay()
  const noLaboral = dow === 0 || (dow === 6 && !settings.trabajaSabado)

  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-center gap-3 p-3">
        <div className="flex items-center gap-1">
          <button className="btn btn-ghost px-2" onClick={() => mover(-1)} aria-label="Día anterior">
            <ChevronLeft className="size-4" />
          </button>
          <input type="date" className="field w-auto py-2" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <button className="btn btn-ghost px-2" onClick={() => mover(1)} aria-label="Día siguiente">
            <ChevronRight className="size-4" />
          </button>
        </div>
        <span className="text-[14px] font-semibold capitalize">{fechaLarga(fecha)}</span>
        {grupos.presentes.length + grupos.faltas.length > 0 && (
          <button
            type="button"
            className="btn btn-ghost py-2 text-[13px]"
            onClick={() => setCorregirDia(true)}
            title="Si este día se cargó en la fecha equivocada, pasalo a otra fecha o quitalo"
          >
            <CalendarDays className="size-4" /> Cambiar fecha / quitar día
          </button>
        )}
        <label className="relative ml-auto min-w-48 flex-1 sm:max-w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input className="field py-2 pl-9" placeholder="Buscar operario" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      {noLaboral && <p className="rounded-xl bg-warn-wash px-4 py-3 text-[13.5px] text-warn">Es fin de semana: si no se trabajó, no hace falta cargar nada.</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Contador icon={<UserCheck className="size-4" />} label="Cargados" n={grupos.presentes.length} total={activos.length} tono="ok" />
        <Contador icon={<CalendarX2 className="size-4" />} label="Faltaron" n={grupos.faltas.length} total={activos.length} tono="bad" />
        <Contador icon={<CircleDashed className="size-4" />} label="Falta cargar" n={grupos.sin.length} total={activos.length} tono="warn" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Columna titulo="Falta cargar" n={grupos.sin.filter(filtra).length} nota="Tocá uno para cargarlo">
          {grupos.sin.filter(filtra).map((o) => (
            <button
              key={o.id}
              onClick={() => nav(`/?op=${o.id}&fecha=${fecha}`)}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[14px] hover:bg-copper-wash"
            >
              <CircleDashed className="size-4 shrink-0 text-warn" />
              <span className="flex-1 truncate">{o.nombre}</span>
              {o.legajo && <span className="text-[12px] text-ink-3 num">{o.legajo}</span>}
            </button>
          ))}
        </Columna>
        <Columna titulo="Faltaron" n={grupos.faltas.filter((x) => filtra(x.o)).length}>
          {grupos.faltas
            .filter((x) => filtra(x.o))
            .map(({ o, r }) => (
              <Link key={o.id} to={`/editar/${r.id}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[14px] hover:bg-paper">
                <CalendarX2 className="size-4 shrink-0 text-bad" />
                <span className="flex-1 truncate">{o.nombre}</span>
                <span className="truncate text-[12px] text-ink-3">{r.motivoAusencia}</span>
              </Link>
            ))}
        </Columna>
        <Columna titulo="Cargados" n={grupos.presentes.filter((x) => filtra(x.o)).length}>
          {grupos.presentes
            .filter((x) => filtra(x.o))
            .map(({ o, regs }) => {
              const filasOp = calcularFilas(regs, settings)
              const res = resumir(filasOp)
              const hayProd = regs.some((r) => tieneProduccion(r))
              const e = INFO_ESTADO[estadoDeRegistro(regs[0])]
              return (
                <Link key={o.id} to={`/editar/${regs[0].id}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[14px] hover:bg-paper">
                  <UserCheck className="size-4 shrink-0 text-ok" />
                  <span className="flex-1 truncate">{o.nombre}</span>
                  {regs.length > 1 && (
                    <span className="rounded-full bg-paper px-1.5 py-0.5 text-[11px] font-medium text-ink-3 ring-1 ring-line num">{regs.length} máq.</span>
                  )}
                  {!e.produce && (
                    <span className="rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1 ring-line" style={{ background: e.color, color: e.texto }}>
                      {e.corto}
                    </span>
                  )}
                  {hayProd && <Pildora estado={estadoDe(res.cumplimiento, settings)}>{pct(res.cumplimiento, 0)}</Pildora>}
                </Link>
              )
            })}
        </Columna>
      </div>
      <LeyendaColores id="dia" />
      <CorregirDia fecha={corregirDia ? fecha : null} onCerrar={() => setCorregirDia(false)} />
    </div>
  )
}

function Contador({ icon, label, n, total, tono }: { icon: React.ReactNode; label: string; n: number; total: number; tono: 'ok' | 'bad' | 'warn' }) {
  const color = { ok: 'text-ok', bad: 'text-bad', warn: 'text-warn' }[tono]
  const barra = { ok: 'bg-ok', bad: 'bg-bad', warn: 'bg-warn' }[tono]
  return (
    <div className="panel p-4">
      <div className={`flex items-center gap-2 text-[13px] font-semibold ${color}`}>
        {icon} {label}
      </div>
      <div className="display mt-1 text-[30px] leading-none font-bold num">
        {n0(n)} <span className="text-[15px] font-medium text-ink-3">de {n0(total)}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper">
        <motion.div className={`h-full rounded-full ${barra}`} initial={{ width: 0 }} animate={{ width: `${total ? (n / total) * 100 : 0}%` }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} />
      </div>
    </div>
  )
}

function Columna({ titulo, n, nota, children }: { titulo: string; n: number; nota?: string; children: React.ReactNode }) {
  return (
    <section className="panel flex max-h-[520px] min-w-0 flex-col">
      <header className="flex items-baseline gap-2 border-b border-line px-4 py-3">
        <h2 className="display text-[16px] font-semibold">{titulo}</h2>
        <span className="text-[13px] text-ink-3 num">{n}</span>
        {nota && <span className="ml-auto text-[12px] text-ink-3">{nota}</span>}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-1.5">{n === 0 ? <p className="px-3 py-6 text-center text-[13px] text-ink-3">Nadie</p> : children}</div>
    </section>
  )
}

/* ───────── Un mes: la planilla, como el Excel ───────── */
function VistaMes({ mes, setMes }: { mes: string; setMes: (m: string) => void }) {
  const { registros, operarios, settings } = useDatos()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [soloFaltas, setSoloFaltas] = useState(false)
  const [diaCorregir, setDiaCorregir] = useState<string | null>(null)
  const [y, m] = mes.split('-').map(Number)
  const netas = horasNetasJornada(settings)
  const p = useMemo(() => construirPlanilla(registros, operarios, settings, y, m, netas), [registros, operarios, settings, y, m, netas])

  // Operarios activos sin nada cargado en el mes (para que se vea que falta cargarlos)
  const sinNada = operarios.filter((o) => o.activo && !p.filas.some((f) => f.clave === o.id))
  const filas = p.filas.filter((f) => (!q || clave(f.nombre).includes(clave(q))) && (!soloFaltas || (f.conteo.falta ?? 0) > 0))

  const mover = (n: number) => {
    const d = new Date(y, m - 1 + n, 1)
    setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  const colorPct = (v: number) => (v >= settings.umbralVerde ? 'text-ok' : v >= settings.umbralAmarillo ? 'text-warn' : 'text-bad')

  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-center gap-3 p-3">
        <div className="flex items-center gap-1">
          <button className="btn btn-ghost px-2" onClick={() => mover(-1)} aria-label="Mes anterior">
            <ChevronLeft className="size-4" />
          </button>
          <span className="display w-40 text-center text-[16px] font-semibold">
            {MESES_LARGOS[m - 1]} {y}
          </span>
          <button className="btn btn-ghost px-2" onClick={() => mover(1)} aria-label="Mes siguiente">
            <ChevronRight className="size-4" />
          </button>
        </div>
        <button className="btn btn-secondary py-2" onClick={() => window.print()} disabled={!p.dias.length} title="Imprime esta planilla en una hoja A4 horizontal">
          <Printer className="size-4" /> Imprimir (A4 horizontal)
        </button>
        <label className="ml-auto flex items-center gap-2 text-[13px]">
          <input type="checkbox" className="accent-[var(--copper)]" checked={soloFaltas} onChange={(e) => setSoloFaltas(e.target.checked)} /> Sólo con faltas
        </label>
        <label className="relative min-w-44 flex-1 sm:max-w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input className="field py-2 pl-9" placeholder="Buscar operario" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="panel p-4">
          <div className="flex items-center gap-1 text-[12px] text-ink-2">
            Promedio del mes
            <Ayuda titulo="Promedio del mes">
              <p><b>Como la planilla</b>: primero se saca el promedio de cada operario y después el promedio de esos promedios. Es como lo calculaba el Excel.</p>
              <p><b>Todos los días</b>: promedio de todos los % del mes juntos. Le da más peso al que trabajó más días.</p>
              <p>Los que tienen "Entra en el promedio: No" (en Fijos → Operarios) quedan afuera.</p>
            </Ayuda>
          </div>
          <div className={`display text-[28px] font-bold num ${p.promedioDePromedios != null ? colorPct(p.promedioDePromedios) : ''}`}>
            {p.promedioDePromedios != null ? `${n1(p.promedioDePromedios)} %` : '—'}
          </div>
          <div className="text-[11.5px] text-ink-3">como la planilla · todos los días: {p.promedioDias != null ? `${n1(p.promedioDias)} %` : '—'}</div>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1 text-[12px] text-ink-2">
            Días trabajados
            <Ayuda>Días del mes en que alguien tiene algo cargado. Si nadie cargó nada un día (feriado, planta cerrada), no cuenta.</Ayuda>
          </div>
          <div className="display text-[28px] font-bold num">{p.dias.length}</div>
          <div className="text-[11.5px] text-ink-3">{p.operariosConProduccion} operarios con producción</div>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1 text-[12px] text-ink-2">
            Faltas
            <Ayuda>Días marcados como "Faltó" (rojo). Las vacaciones no son faltas y se cuentan aparte.</Ayuda>
          </div>
          <div className={`display text-[28px] font-bold num ${(p.conteo.falta ?? 0) ? 'text-bad' : ''}`}>{p.conteo.falta ?? 0}</div>
          <div className="text-[11.5px] text-ink-3">vacaciones: {p.conteo.vacaciones ?? 0}</div>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1 text-[12px] text-ink-2">
            Horas productivas disponibles
            <Ayuda>Cuántas horas de trabajo hubo para producir: operarios que produjeron × horas netas de la jornada (sin descansos) × días trabajados. Es el dato de "horas disponibles" de la planilla.</Ayuda>
          </div>
          <div className="display text-[28px] font-bold num">{n0(p.horasDisponibles)}</div>
          <div className="text-[11.5px] text-ink-3">operarios × {n1(netas)} h × días</div>
        </div>
      </div>

      <section className="panel overflow-hidden">
        {p.dias.length === 0 ? (
          <p className="p-10 text-center text-[14px] text-ink-2">No hay nada cargado en este mes.</p>
        ) : (
          <>
            {/* Encabezado de días (sólo en pantallas grandes, alineado con las celdas) */}
            <div className="hidden items-center border-b border-line px-4 py-2 xl:grid xl:grid-cols-[200px_minmax(0,1fr)_150px] xl:gap-3">
              <span className="plate">Operario</span>
              <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${p.dias.length}, minmax(0, 1fr))` }}>
                {p.dias.map((d) => (
                  <button
                    key={d.fecha}
                    type="button"
                    onClick={() => setDiaCorregir(d.fecha)}
                    title={`${fechaLarga(d.fecha)} · Tocá para cambiar la fecha o quitar este día`}
                    aria-label={`Cambiar fecha o quitar el día ${d.dia}`}
                    className="group flex flex-col items-center justify-center rounded-md py-0.5 text-[11px] font-semibold text-ink-3 transition-colors hover:bg-copper-wash hover:text-copper num"
                  >
                    <span>{d.dia}</span>
                    <span className="mt-0.5 grid size-3.5 place-items-center rounded-full text-ink-3/60 transition-colors group-hover:bg-bad/15 group-hover:text-bad">
                      <X className="size-2.5" strokeWidth={2.5} />
                    </span>
                  </button>
                ))}
              </div>
              <span className="plate text-right">% · faltas</span>
            </div>
            {/* En celular / pantallas medianas: botones por día para cambiar fecha o quitar */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-4 py-2.5 xl:hidden">
              <span className="mr-1 text-[12px] text-ink-3">Cambiar fecha o quitar día:</span>
              {p.dias.map((d) => (
                <button
                  key={d.fecha}
                  type="button"
                  onClick={() => setDiaCorregir(d.fecha)}
                  title={`${fechaLarga(d.fecha)} · Cambiar fecha o quitar`}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-paper px-2 py-0.5 text-[12px] font-semibold text-ink-2 hover:border-copper hover:text-copper num"
                >
                  {d.dia}
                  <X className="size-3 text-ink-3" />
                </button>
              ))}
            </div>
            <ul className="divide-y divide-line">
              {filas.map((f, i) => (
                <motion.li
                  key={f.clave}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: Math.min(i, 25) * 0.012 } }}
                  className="grid gap-2 px-4 py-2.5 xl:grid-cols-[200px_minmax(0,1fr)_150px] xl:items-center xl:gap-3"
                >
                  <div className="flex items-baseline justify-between gap-2 xl:block">
                    <div className="truncate text-[14px] font-medium">
                      {f.nombre}
                      {f.operario?.productivo === false && <span className="ml-1 text-[11px] font-normal text-ink-3">(no cuenta)</span>}
                    </div>
                    <div className="flex items-center gap-3 text-[12.5px] xl:hidden">
                      {f.promedio != null && <b className={`num ${colorPct(f.promedio)}`}>{n1(f.promedio)} %</b>}
                      <span className={`num ${f.conteo.falta ? 'text-bad' : 'text-ink-3'}`}>{f.conteo.falta ?? 0} {(f.conteo.falta ?? 0) === 1 ? "falta" : "faltas"}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-[3px] xl:grid" style={{ gridTemplateColumns: `repeat(${p.dias.length}, minmax(0, 1fr))` }}>
                    {p.dias.map((d) => {
                      const c = f.celdas[d.fecha]
                      const e = c ? INFO_ESTADO[c.estado] : null
                      return (
                        <button
                          key={d.fecha}
                          onClick={() => (c ? nav(`/editar/${c.regs[0].id}`) : nav(`/?op=${f.clave}&fecha=${d.fecha}`))}
                          title={`${d.dia}/${m} · ${c ? (c.valor != null ? `${n1(c.valor)} %${c.regs.length > 1 ? ` (${c.regs.length} máq.)` : ''}${c.estado !== 'produccion' ? ` · ${e!.nombre}` : ''}` : e!.nombre) : 'sin cargar'}`}
                          className={`relative grid h-[30px] w-[30px] place-items-center xl:w-auto rounded-[4px] text-[10.5px] font-semibold ring-1 ring-line transition-transform hover:z-10 hover:scale-110 num ${
                            c?.valor != null && c.estado === 'produccion' ? colorPct(c.valor) : ''
                          }`}
                          style={c && c.estado !== 'produccion' ? { background: c.color, color: e!.texto } : c ? { background: 'var(--surface)' } : { background: 'transparent' }}
                        >
                          <span className="absolute top-[1px] left-[2px] text-[7.5px] font-medium text-ink-3 xl:hidden" style={c && c.estado !== 'produccion' ? { color: e!.texto, opacity: 0.7 } : undefined}>
                            {d.dia}
                          </span>
                          {c?.valor != null ? Math.round(c.valor) : ''}
                        </button>
                      )
                    })}
                  </div>
                  <div className="hidden items-center justify-end gap-3 text-[13px] xl:flex">
                    {f.promedio != null ? <b className={`num ${colorPct(f.promedio)}`}>{n1(f.promedio)} %</b> : <span className="text-ink-3">—</span>}
                    <span className={`w-14 text-right num ${f.conteo.falta ? 'font-semibold text-bad' : 'text-ink-3'}`}>{f.conteo.falta ?? 0} f.</span>
                  </div>
                </motion.li>
              ))}
            </ul>
          </>
        )}
      </section>
      <LeyendaColores conteo={p.conteo} id="planilla" />
      <CorregirDia fecha={diaCorregir} onCerrar={() => setDiaCorregir(null)} />
      {p.dias.length > 0 && <PlanillaImprimible p={p} filas={filas} settings={settings} horasNetas={netas} />}
      {sinNada.length > 0 && p.dias.length > 0 && (
        <p className="px-1 text-[12.5px] text-ink-3">
          Sin nada cargado este mes: {sinNada.slice(0, 12).map((o) => o.nombre).join(', ')}
          {sinNada.length > 12 ? ` y ${sinNada.length - 12} más` : ''}.
        </p>
      )}
    </div>
  )
}
