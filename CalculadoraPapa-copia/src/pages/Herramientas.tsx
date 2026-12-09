import { AnimatePresence, motion } from 'motion/react'
import { CalendarClock, Flag, Pause, Play, RotateCcw, Save, Timer } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { Confirmacion } from '../components/Combo'
import { PiezaPicker } from '../components/Pickers'
import { aparecer, Campo, Encabezado, Guia, NumInput, Pildora, Switch, useToast } from '../components/ui'
import { useDatos } from '../data/store'
import { calcularFilas, resumir } from '../lib/agg'
import { tieneProduccion } from '../lib/estados'
import { calcularPlan, calcularTest, estadoDe, horasNetasJornada } from '../lib/calc'
import { fechaLarga, hoyISO, n0, n1, pct } from '../lib/format'

export default function Herramientas() {
  return (
    <div>
      <Encabezado
        titulo="Herramientas"
        bajada="Dos calculadoras que no dependen de un día cargado: el cronómetro sirve para fijar o revisar el estándar de una pieza, y el planificador para saber cuántos días lleva un pedido."
        ayuda={<p>Nada de lo que hagas acá cambia los días cargados. Lo único que guarda algo es el botón <b>Usar como estándar</b>, que cambia el estándar de la pieza en Fijos.</p>}
      />
      <Guia
        id="herramientas"
        pasos={[
          <><b>Cronómetro</b>: elegí la pieza y tocá <b>Iniciar</b> cuando el operario empieza.</>,
          <>Cada vez que termina una pieza, tocá <b>Vuelta</b>. Al final ves cuántos segundos tarda y cuántas hace por hora.</>,
          <>Si el número es mejor que el que figura, podés tocar <b>Usar como estándar</b>.</>,
          <><b>Pedidos</b>: poné cantidad y pieza, y te dice cuántos días lleva y qué día termina.</>,
        ]}
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TestProduccion />
        <Planificador />
      </div>
    </div>
  )
}

/* ───────── Test de producción con cronómetro ───────── */
function TestProduccion() {
  const { piezas, settings, repo } = useDatos()
  const toast = useToast()
  const [piezaId, setPiezaId] = useState('')
  const [std, setStd] = useState<number | ''>(40)
  const [guardando, setGuardando] = useState(false)
  const [min, setMin] = useState<number | ''>(1)
  const [seg, setSeg] = useState<number | ''>(26)
  const [cant, setCant] = useState<number | ''>(1)
  const [term, setTerm] = useState<number | ''>(6)

  // Cronómetro
  const [corriendo, setCorriendo] = useState(false)
  const [ms, setMs] = useState(0)
  const inicio = useRef(0)
  // Vueltas: cada toque en "Vuelta" = una pieza terminada; se guarda cuánto tardó esa pieza (ms)
  const [vueltas, setVueltas] = useState<number[]>([])
  const ultimaMarca = useRef(0)
  useEffect(() => {
    if (!corriendo) return
    inicio.current = performance.now() - ms
    let raf = 0
    const tick = () => {
      setMs(performance.now() - inicio.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corriendo])

  /** Pasa un total en ms a los campos Minutos / Segundos (con un decimal) */
  function volcar(totalMs: number, piezasHechas?: number) {
    const totalSeg = totalMs / 1000
    setMin(Math.floor(totalSeg / 60))
    setSeg(Math.round((totalSeg % 60) * 10) / 10)
    if (piezasHechas != null) setCant(piezasHechas)
  }

  function vuelta() {
    const ahora = performance.now() - inicio.current
    const dur = ahora - ultimaMarca.current
    if (dur < 300) return // evita doble toque accidental
    ultimaMarca.current = ahora
    setVueltas((v) => {
      const nv = [...v, dur]
      // Los campos de abajo pasan a ser: piezas = vueltas, tiempo = suma de las vueltas
      volcar(nv.reduce((a, x) => a + x, 0), nv.length)
      return nv
    })
  }

  function parar() {
    setCorriendo(false)
    // Sin vueltas: se usa el tiempo total. Con vueltas: cuentan sólo las piezas terminadas.
    if (vueltas.length === 0) volcar(Math.round(ms / 1000) * 1000)
  }

  function reiniciar() {
    setCorriendo(false)
    setMs(0)
    setVueltas([])
    ultimaMarca.current = 0
  }

  const statsVueltas = useMemo(() => {
    if (!vueltas.length) return null
    const seg = vueltas.map((v) => v / 1000)
    const total = seg.reduce((a, x) => a + x, 0)
    const prom = total / seg.length
    return { n: seg.length, prom, min: Math.min(...seg), max: Math.max(...seg), porHora: 3600 / prom, iMin: seg.indexOf(Math.min(...seg)), iMax: seg.indexOf(Math.max(...seg)) }
  }, [vueltas])

  const netas = horasNetasJornada(settings)
  const t = calcularTest({
    minutos: Number(min) || 0,
    segundos: Number(seg) || 0,
    piezas: Number(cant) || 0,
    estandarHora: Number(std) || 0,
    terminalesPorPieza: Number(term) || 0,
    horasNetasJornada: netas,
  })
  const pieza = piezas.find((p) => p.id === piezaId)
  const reloj = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms / 1000) % 60)).padStart(2, '0')}.${String(Math.floor((ms % 1000) / 100))}`

  return (
    <motion.section variants={aparecer} initial="hidden" animate="show" custom={0} className="panel min-w-0 p-5 sm:p-6">
      <h2 className="display flex items-start gap-2 text-[19px] leading-tight font-semibold sm:text-[20px]">
        <Timer className="mt-0.5 size-5 shrink-0 text-copper" /> Cronómetro: ¿el estándar es real?
      </h2>
      <p className="mt-1 text-[13.5px] text-ink-2">
        Para una pieza nueva, o cuando alguien dice “ese número es imposible”: se cronometra cuánto tarda en hacer una o varias piezas y se compara contra el estándar. Si
        conviene, se guarda como nuevo estándar.
      </p>

      <div className="mt-5 rounded-xl bg-rail p-3 text-[#F7F4EE] sm:p-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="display min-w-0 flex-1 text-[34px] leading-none font-bold num sm:text-[40px]">{reloj}</div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            {corriendo ? (
              <>
                <button className="btn btn-primary flex-1 py-3 sm:flex-none sm:py-2.5" onClick={vuelta}>
                  <Flag className="size-4" /> Vuelta
                </button>
                <button className="btn flex-1 bg-[#F7F4EE] py-3 text-[#1C1A17] sm:flex-none sm:py-2.5" onClick={parar}>
                  <Pause className="size-4" /> Parar
                </button>
              </>
            ) : (
              <button className="btn btn-primary flex-1 py-3 sm:flex-none sm:py-2.5" onClick={() => setCorriendo(true)}>
                <Play className="size-4" /> {ms > 0 ? 'Seguir' : 'Iniciar'}
              </button>
            )}
            <button className="btn text-[#9a9285] hover:text-[#F7F4EE]" onClick={reiniciar} aria-label="Reiniciar">
              <RotateCcw className="size-4" />
            </button>
          </div>
        </div>
        {corriendo && vueltas.length === 0 && (
          <p className="mt-2 text-[12.5px] text-[#9a9285]">Tocá “Vuelta” cada vez que termina una pieza para medir cuánto tarda cada una.</p>
        )}
        {corriendo && vueltas.length > 0 && (
          <p className="mt-2 text-[12.5px] text-[#9a9285] num">
            Pieza {vueltas.length + 1} en curso: {((ms - ultimaMarca.current) / 1000).toFixed(1).replace('.', ',')} s
          </p>
        )}
      </div>

      <AnimatePresence initial={false}>
        {statsVueltas && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mt-4 rounded-xl border border-line">
              <dl className="grid grid-cols-2 gap-3 border-b border-line p-3 sm:grid-cols-4">
                <div>
                  <dt className="text-[12px] text-ink-2">Piezas (vueltas)</dt>
                  <dd className="display text-[22px] font-bold num">{statsVueltas.n}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-2">Promedio por pieza</dt>
                  <dd className="display text-[22px] font-bold num">{n1(statsVueltas.prom)} s</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-2">Piezas por hora</dt>
                  <dd className="display text-[22px] font-bold text-copper num">{n0(statsVueltas.porHora)}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-2">Más rápida / lenta</dt>
                  <dd className="text-[15px] font-semibold num">
                    <span className="text-ok">{n1(statsVueltas.min)}</span> / <span className="text-bad">{n1(statsVueltas.max)}</span> s
                  </dd>
                </div>
              </dl>
              <ol className="max-h-56 overflow-y-auto">
                {[...vueltas].reverse().map((v, k) => {
                  const i = vueltas.length - 1 - k
                  const acumulado = vueltas.slice(0, i + 1).reduce((a, x) => a + x, 0) / 1000
                  const marca = vueltas.length > 1 && (i === statsVueltas.iMin ? 'ok' : i === statsVueltas.iMax ? 'bad' : null)
                  return (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-[56px_1fr_1fr] items-center border-t border-line/60 px-3 py-1.5 text-[14px] first:border-t-0 num"
                    >
                      <span className="text-ink-3">#{i + 1}</span>
                      <span className={`font-semibold ${marca === 'ok' ? 'text-ok' : marca === 'bad' ? 'text-bad' : ''}`}>{n1(v / 1000)} s</span>
                      <span className="text-right text-ink-3">total {n1(acumulado)} s</span>
                    </motion.li>
                  )
                })}
              </ol>
            </div>
            <p className="mt-2 text-[12.5px] text-ink-3">
              Con vueltas, los cálculos de abajo usan sólo las piezas terminadas: el tiempo después de la última vuelta no cuenta.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-5 grid grid-cols-2 items-end gap-4 sm:grid-cols-4">
        <Campo label="Minutos">{(i) => <NumInput id={i} value={min} onChange={setMin} />}</Campo>
        <Campo label="Segundos" error={t.segundosInvalidos ? 'Entre 0 y 59' : null}>
          {(i) => <NumInput id={i} value={seg} onChange={setSeg} />}
        </Campo>
        <Campo label="Piezas en la prueba">{(i) => <NumInput id={i} value={cant} onChange={setCant} />}</Campo>
        <Campo label="Terminales x pieza">{(i) => <NumInput id={i} value={term} onChange={setTerm} />}</Campo>
        <Campo label="Pieza (para el estándar)" className="col-span-2">
          {(i) => (
            <PiezaPicker
              id={i}
              value={piezaId || null}
              limpiable
              placeholder="Opcional: elegí una pieza"
              onChange={(p) => {
                setPiezaId(p?.id ?? '')
                if (p) setStd(p.estandarHora)
              }}
            />
          )}
        </Campo>
        <Campo label="Estándar por hora" className="col-span-2">
          {(i) => <NumInput id={i} value={std} onChange={(v) => setStd(v)} suffix="/h" />}
        </Campo>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-3">
        <Res label="Seg por pieza" v={t.segPorPieza} fmt={n1} />
        <Res label="Por hora" v={t.porHora} fmt={n1} />
        <Res label={`Por jornada (${hs(netas)} h netas)`} v={t.porJornada} fmt={n0} />
        <Res label="Terminales por hora" v={t.terminalesHora} fmt={n0} />
        <div className="col-span-2">
          <div className="text-[12px] text-ink-2">Contra el estándar</div>
          <div className="mt-1 flex items-center gap-3">
            <span className="display text-[28px] font-bold">
              <AnimatedNumber value={t.vsEstandar == null ? null : t.vsEstandar * 100} format={(v) => `${n1(v)} %`} />
            </span>
            {t.vsEstandar != null && (
              <Pildora estado={estadoDe(t.vsEstandar, settings)}>{t.vsEstandar >= settings.umbralVerde / 100 ? 'Alcanza' : 'No alcanza'}</Pildora>
            )}
          </div>
        </div>
      </div>
      {pieza && t.porHora != null && (
        <div className="mt-4">
          <button className="btn btn-secondary w-full" onClick={() => setGuardando(true)}>
            <Save className="size-4" /> Usar {n0(t.porHora)}/h como estándar de {pieza.nombre}
          </button>
          <Confirmacion
            abierto={guardando}
            onNo={() => setGuardando(false)}
            si="Sí, cambiar estándar"
            no="Cancelar"
            onSi={async () => {
              await repo?.guardarPieza({ ...pieza, estandarHora: Math.round(t.porHora!) })
              setStd(Math.round(t.porHora!))
              setGuardando(false)
              toast(`Nuevo estándar de ${pieza.nombre}: ${n0(t.porHora)}/h`)
            }}
          >
            ¿Cambiar el estándar de <b>{pieza.nombre}</b> ({pieza.proceso}) de {n0(pieza.estandarHora)}/h a <b>{n0(t.porHora)}/h</b>? Los registros ya guardados no cambian; sólo los
            que se carguen desde ahora. Conviene cronometrar varias piezas y no una sola.
          </Confirmacion>
        </div>
      )}
    </motion.section>
  )
}

/* ───────── Planificador de pedidos ───────── */
function Planificador() {
  const { piezas, settings, registros } = useDatos()
  const [piezaId, setPiezaId] = useState(piezas.find((p) => p.proceso === 'General')?.id ?? '')
  const [std, setStd] = useState<number | ''>(piezas.find((p) => p.proceso === 'General')?.estandarHora ?? 300)
  const [cantidad, setCantidad] = useState<number | ''>(3100)
  const [operarios, setOperarios] = useState<number | ''>(1)
  const [eficiencia, setEficiencia] = useState<number | ''>(100)
  const [inicio, setInicio] = useState(hoyISO())
  const [sabado, setSabado] = useState(settings.trabajaSabado)
  const netas = horasNetasJornada(settings)
  // Eficiencia real histórica de esa pieza (cumplimiento ponderado de los registros cargados)
  const real = useMemo(() => {
    if (!piezaId) return null
    const fs = calcularFilas(registros.filter((r) => r.piezaId === piezaId && tieneProduccion(r) && r.cumplimientoDirecto == null), settings)
    return fs.length >= 3 ? { c: resumir(fs).cumplimiento, n: fs.length } : null
  }, [registros, piezaId, settings])
  const stdEf = (Number(std) || 0) * ((Number(eficiencia) || 0) / 100)
  const p = calcularPlan({
    cantidad: Number(cantidad) || 0,
    estandarHora: stdEf,
    operarios: Number(operarios) || 1,
    horasNetasJornada: netas,
    inicio,
    trabajaSabado: sabado,
  })

  return (
    <motion.section variants={aparecer} initial="hidden" animate="show" custom={1} className="panel min-w-0 p-5 sm:p-6">
      <h2 className="display flex items-start gap-2 text-[19px] leading-tight font-semibold sm:text-[20px]">
        <CalendarClock className="mt-0.5 size-5 shrink-0 text-copper" /> Pedidos: ¿qué día está listo?
      </h2>
      <p className="mt-1 text-[13.5px] text-ink-2">
        Para responderle a un cliente: cuántas horas y jornadas lleva un pedido y qué día termina. Usa horas <b>netas</b> por jornada ({hs(netas)} h = {hs(settings.jornadaHoras)} h −
        descansos) y la eficiencia real de la pieza.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <Campo label="Cantidad a producir" className="col-span-2">
          {(i) => <NumInput id={i} value={cantidad} onChange={setCantidad} className="text-lg font-semibold" />}
        </Campo>
        <Campo label="Pieza" className="col-span-2">
          {(i) => (
            <PiezaPicker
              id={i}
              value={piezaId || null}
              onChange={(pz) => {
                setPiezaId(pz?.id ?? '')
                if (pz) setStd(pz.estandarHora)
              }}
            />
          )}
        </Campo>
        <Campo label="Estándar por hora">{(i) => <NumInput id={i} value={std} onChange={setStd} suffix="/h" />}</Campo>
        <Campo label="Operarios / máquinas">{(i) => <NumInput id={i} value={operarios} onChange={setOperarios} />}</Campo>
        <Campo
          label="Eficiencia esperada"
          hint={
            real?.c != null ? (
              <button type="button" className="text-copper hover:underline" onClick={() => setEficiencia(Math.round(real.c! * 100))}>
                Usar la real de esta pieza: {pct(real.c, 0)} ({real.n} registros)
              </button>
            ) : (
              'Con 3 registros o más de la pieza, se calcula sola.'
            )
          }
        >
          {(i) => <NumInput id={i} value={eficiencia} onChange={setEficiencia} suffix="%" />}
        </Campo>
        <Campo label="Empieza">{(i) => <input id={i} type="date" className="field" value={inicio} onChange={(e) => setInicio(e.target.value)} />}</Campo>
        <label className="col-span-2 flex items-center gap-3 text-[14px]">
          <Switch on={sabado} onChange={setSabado} label="Trabaja sábados" /> Se trabaja los sábados
        </label>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-3">
        <Res label="Horas de trabajo" v={p.horasNetas} fmt={n1} />
        <Res label="Jornadas" v={p.jornadas} fmt={n1} />
        <div className="col-span-2 sm:col-span-1">
          <div className="text-[12px] text-ink-2">Termina</div>
          <div className="display mt-1 text-[20px] font-bold">{p.fin ? fechaLarga(p.fin) : '—'}</div>
        </div>
      </div>
      {p.horasNetas != null && (
        <p className="mt-3 text-[12.5px] text-ink-3">
          Con 8 h brutas (como hacía el Excel) daría {n1((Number(cantidad) || 0) / ((Number(std) || 1) * (Number(operarios) || 1)) / 8)} jornadas: no descontaba
          descansos ni contemplaba la eficiencia real ({pct((Number(eficiencia) || 0) / 100, 0)}).
        </p>
      )}
    </motion.section>
  )
}

const hs = (h: number) => new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(h)

function Res({ label, v, fmt }: { label: string; v: number | null; fmt: (n: number) => string }) {
  return (
    <div>
      <div className="text-[12px] text-ink-2">{label}</div>
      <div className="display mt-1 text-[24px] leading-tight font-bold">
        <AnimatedNumber value={v} format={fmt} />
      </div>
    </div>
  )
}
