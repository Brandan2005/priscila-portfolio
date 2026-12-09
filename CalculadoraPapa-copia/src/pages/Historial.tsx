import { AnimatePresence, motion } from 'motion/react'
import { Download, Pencil, RotateCcw, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ayuda, Encabezado, Guia, Pildora, useToast } from '../components/ui'
import { clave } from '../data/repo'
import type { Registro } from '../data/types'
import { estadoDeRegistro, INFO_ESTADO, tieneProduccion } from '../lib/estados'
import { useDatos } from '../data/store'
import { PROCESOS } from '../data/types'
import { aCSV, calcularFilas, descargar, resumir } from '../lib/agg'
import { duracion, fechaLarga, n0, pct, unidadCorta } from '../lib/format'

export default function Historial() {
  const { registros, anulados, settings } = useDatos()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [proceso, setProceso] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [limite, setLimite] = useState(60)
  const [mostrar, setMostrar] = useState<'todo' | 'completar' | 'ausencias' | 'fallas' | 'papelera'>('todo')

  const filas = useMemo(() => calcularFilas(registros, settings), [registros, settings])
  const filtradas = useMemo(() => {
    const t = q.trim().toLowerCase()
    return filas.filter(
      ({ reg }) =>
        (!t || reg.operario.toLowerCase().includes(t) || reg.piezaNombre.toLowerCase().includes(t) || (reg.puesto ?? '').toLowerCase().includes(t) || clave(INFO_ESTADO[estadoDeRegistro(reg)].nombre).includes(clave(t))) &&
        (!proceso || reg.proceso === proceso) &&
        (mostrar === 'todo' ||
          (mostrar === 'completar' && faltaCompletar(reg)) ||
          (mostrar === 'ausencias' && !tieneProduccion(reg)) ||
          (mostrar === 'fallas' && (reg.defectuosas ?? 0) > 0)) &&
        (!desde || reg.fecha >= desde) &&
        (!hasta || reg.fecha <= hasta),
    )
  }, [filas, q, proceso, desde, hasta, mostrar])
  const cuantosCompletar = useMemo(() => registros.filter(faltaCompletar).length, [registros])
  const res = resumir(filtradas)

  const abrir = (reg: Registro) => nav(soloPct(reg) ? `/editar/${reg.id}?completar=1` : `/editar/${reg.id}`)

  return (
    <div>
      <Encabezado
        titulo="Historial"
        bajada="Todos los días cargados, del más nuevo al más viejo. Desde acá se corrige un error, se completa un día que sólo tiene el %, o se borra."
        ayuda={
          <>
            <p>Usá los filtros para buscar por fecha, operario o pieza, o para ver sólo lo que <b>falta completar</b>, las <b>faltas</b> o los días <b>con fallas</b>.</p>
            <p><b>Completar</b>: para los días cargados sólo con el %, suma la cantidad de piezas, el horario y las fallas.</p>
            <p><b>Corregir</b>: abre el día para cambiar cualquier dato. Cada corrección guarda una copia de cómo estaba antes.</p>
            <p><b>No se puede borrar</b>: si algo se cargó mal, se corrige (por ejemplo, cambiándole el estado o el %).</p>
            <p><b>Exportar</b> baja lo que estás viendo en un archivo que abre Excel. Para el Excel completo y prolijo, andá a Fijos → Datos.</p>
            <p>Cada registro guarda el estándar con el que se midió: si después cambia, los días viejos no se alteran.</p>
          </>
        }
        acciones={
          <button className="btn btn-secondary" disabled={!filtradas.length} onClick={() => descargar(`produccion-${new Date().toISOString().slice(0, 10)}.csv`, aCSV(filtradas))}>
            <Download className="size-4" /> Exportar a Excel (CSV)
          </button>
        }
      />

      <Guia
        id="historial"
        pasos={[
          <>Buscá por <b>nombre</b> o <b>pieza</b>, o elegí las fechas <b>desde</b> y <b>hasta</b>.</>,
          <>Con <b>Mostrar</b> elegís ver todo, sólo lo que <b>falta completar</b>, las <b>faltas</b> o los días <b>con fallas</b>.</>,
          <>En cada día: <b>Completar</b> (si sólo tiene el %) o <b>Corregir</b> (cambiar datos). No se puede borrar: si algo está mal, se corrige.</>,
          <><b>Exportar</b> (arriba) baja lo que estás viendo para abrirlo en Excel.</>,
        ]}
      />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="plate mr-1">Mostrar</span>
        {(
          [
            ['todo', 'Todo'],
            ['completar', `Falta completar${cuantosCompletar ? ` (${n0(cuantosCompletar)})` : ''}`],
            ['ausencias', 'Faltas y otros estados'],
            ['fallas', 'Con piezas falladas'],
            ['papelera', `Papelera${anulados.length ? ` (${n0(anulados.length)})` : ''}`],
          ] as const
        ).map(([v, t]) => (
          <button
            key={v}
            onClick={() => setMostrar(v)}
            aria-pressed={mostrar === v}
            className={`rounded-full border px-3 py-1.5 text-[13px] ${mostrar === v ? 'border-ink bg-ink text-paper' : 'border-line bg-surface hover:border-ink-3'}`}
          >
            {t}
          </button>
        ))}
        {mostrar === 'completar' && (
          <span className="flex items-center gap-1 text-[12.5px] text-ink-2">
            <Ayuda titulo="¿Qué es falta completar?">
              <p>Son días cargados acá <b>sólo con el %</b> (por ejemplo desde "Todos juntos"). Los que vinieron del Excel no aparecen acá, porque la planilla sólo tenía el %.</p>
              <p>Si alguien tiene la cantidad de piezas, el horario o las fallas de ese día, tocá <b>Completar</b> y sumalos. No es obligatorio.</p>
            </Ayuda>
          </span>
        )}
      </div>
      {mostrar !== 'papelera' && (
      <>
      <div className="panel mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_180px_160px_160px]">
        <label className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input className="field pl-9" placeholder="Buscar operario, pieza o puesto" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="field" value={proceso} onChange={(e) => setProceso(e.target.value)} aria-label="Proceso">
          <option value="">Todos los procesos</option>
          {PROCESOS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-[13px] text-ink-2">
          Desde
          <input type="date" className="field min-w-0 flex-1" value={desde} onChange={(e) => setDesde(e.target.value)} aria-label="Desde" />
        </label>
        <label className="flex items-center gap-2 text-[13px] text-ink-2">
          Hasta
          <input type="date" className="field min-w-0 flex-1" value={hasta} onChange={(e) => setHasta(e.target.value)} aria-label="Hasta" />
        </label>
      </div>

      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 px-1 text-[13.5px] text-ink-2">
        <span>
          <b className="num text-ink">{n0(res.registros)}</b> registros
        </span>
        <span>
          Cumplimiento ponderado <b className="num text-ink">{pct(res.cumplimiento)}</b>
        </span>
        <span>
          Perdidos <b className="num text-bad">{duracion(res.minutosPerdidos)}</b>
        </span>
      </div>
      </>
      )}

      {mostrar === 'papelera' ? (
        <Papelera />
      ) : filtradas.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="display text-lg font-semibold">Todavía no hay registros{q || proceso || desde || hasta ? ' con esos filtros' : ''}.</p>
          <p className="mt-1 text-sm text-ink-2">
            Cargá el primero en <Link className="text-copper underline" to="/">Cargar día</Link> o probá con datos de ejemplo desde{' '}
            <Link className="text-copper underline" to="/configuracion">Fijos</Link>.
          </p>
        </div>
      ) : (
        <div className="panel overflow-hidden">
          {/* Celular y pantallas medianas: tarjetas (sin deslizar a los costados) */}
          <ul className="divide-y divide-line 2xl:hidden">
            {filtradas.slice(0, limite).map(({ reg, r }) => (
              <li key={reg.id} className="px-4 py-3.5">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold">{reg.operario}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] text-ink-2">
                      <span className="capitalize">{fechaLarga(reg.fecha)}</span>
                      {reg.demo && <span className="rounded bg-copper-wash px-1.5 text-[10.5px] font-semibold text-copper">DEMO</span>}
                    </div>
                  </div>
                  {!tieneProduccion(reg) ? <ChipEstado reg={reg} /> : <Pildora estado={r.estado}>{pct(r.cumplimiento, 0)}</Pildora>}
                </div>
                {!tieneProduccion(reg) ? (
                  <p className="mt-2 text-[13.5px] text-ink-2">{reg.motivoAusencia ?? reg.notas ?? ''}</p>
                ) : (
                  <>
                    <div className="mt-2 truncate text-[13.5px]">
                      {reg.piezaNombre} <span className="text-ink-3">· {reg.proceso}</span>
                    </div>
                    {reg.cumplimientoDirecto != null ? (
                      <p className="mt-2 rounded-lg bg-paper px-3 py-2 text-[12.5px] text-ink-2">
                        Cargado <b>sólo con el %</b>
                        {reg.origen ? ' (subido del Excel)' : ''}. Se puede completar con la cantidad de piezas y las fallas.
                      </p>
                    ) : (
                    <dl className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-paper px-3 py-2 text-[12px]">
                      <div>
                        <dt className="text-ink-3">Producido</dt>
                        <dd className="num text-[14px] font-semibold">
                          {n0(reg.buenas)} <span className="text-[11px] font-normal text-ink-3">{unidadCorta(reg.unidad)}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-3">Meta</dt>
                        <dd className="num text-[14px]">{n0(r.meta)}</dd>
                      </div>
                      <div>
                        <dt className="text-ink-3">Perdido</dt>
                        <dd className={`num text-[14px] ${r.minutosPerdidos > 0.5 ? 'text-bad' : ''}`}>{r.minutosPerdidos > 0.5 ? duracion(r.minutosPerdidos) : '—'}</dd>
                      </div>
                    </dl>
                    )}
                  </>
                )}
                <div className="mt-2 flex items-center gap-2 text-[12.5px] text-ink-3">
                  {tieneProduccion(reg) && reg.cumplimientoDirecto == null && (
                    <span className="num">
                      {reg.entrada}–{reg.salida}
                      {r.paradasMin > 0 && <span className="text-bad"> · {duracion(r.paradasMin)} parado</span>}
                    </span>
                  )}
                  {(reg.defectuosas ?? 0) > 0 && (
                    <span className="text-bad num">
                      {n0(reg.defectuosas)} con falla{reg.tipoFalla ? ` (${reg.tipoFalla})` : ''}
                    </span>
                  )}
                  <span className="ml-auto">
                    <Acciones reg={reg} onAbrir={() => abrir(reg)} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
          {/* Pantallas grandes: tabla */}
          <div className="hidden 2xl:block">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="border-b border-line text-left">
                  {['Fecha', 'Operario', 'Pieza', 'Horario', 'Producido', 'Meta', 'Cumpl.', 'Perdido', 'Acciones'].map((h, i) => (
                    <th key={h + i} className={`plate px-4 py-3 ${i >= 4 && i <= 7 ? 'text-right' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {filtradas.slice(0, limite).map(({ reg, r }, i) => (
                    <motion.tr
                      key={reg.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { delay: Math.min(i, 20) * 0.015 } }}
                      exit={{ opacity: 0, x: -12 }}
                      className="group border-b border-line/70 last:border-0 hover:bg-paper/70"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        {fechaLarga(reg.fecha)}
                        {reg.demo && <span className="ml-2 rounded bg-copper-wash px-1.5 py-0.5 text-[10.5px] font-semibold text-copper">DEMO</span>}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {reg.operario}
                        {reg.puesto && <div className="text-[12px] font-normal text-ink-3">{reg.puesto}</div>}
                      </td>
                      {!tieneProduccion(reg) ? (
                        <>
                          <td className="px-4 py-3" colSpan={2}>
                            <span>{INFO_ESTADO[estadoDeRegistro(reg)].nombre}</span>
                            <div className="text-[12px] text-ink-3">{reg.motivoAusencia}</div>
                          </td>
                          <td className="px-4 py-3 text-right text-ink-3">—</td>
                          <td className="px-4 py-3 text-right text-ink-3">—</td>
                          <td className="px-4 py-3 text-right">
                            <ChipEstado reg={reg} />
                          </td>
                          <td className="px-4 py-3 text-right text-ink-3">—</td>
                        </>
                      ) : (
                        <>
                      <td className="px-4 py-3">
                        {reg.piezaNombre}
                        <div className="text-[12px] text-ink-3">{reg.proceso}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap num text-ink-2">
                        {reg.cumplimientoDirecto != null ? '—' : `${reg.entrada}–${reg.salida}`}
                        {r.paradasMin > 0 && <div className="text-[12px] text-bad">{duracion(r.paradasMin)} parado</div>}
                      </td>
                      <td className="px-4 py-3 text-right num font-semibold">
                        {reg.cumplimientoDirecto != null ? (
                          <span className="text-[12px] font-normal text-ink-3">sólo %</span>
                        ) : (
                          <>
                            {n0(reg.buenas)} <span className="text-[12px] font-normal text-ink-3">{unidadCorta(reg.unidad)}</span>
                          </>
                        )}
                        {(reg.defectuosas ?? 0) > 0 && <div className="text-[12px] font-normal text-bad">{n0(reg.defectuosas)} con falla</div>}
                      </td>
                      <td className="px-4 py-3 text-right num text-ink-2">{reg.cumplimientoDirecto != null ? '—' : n0(r.meta)}</td>
                      <td className="px-4 py-3 text-right">
                        <Pildora estado={r.estado}>{pct(r.cumplimiento, 0)}</Pildora>
                      </td>
                      <td className="px-4 py-3 text-right num">{r.minutosPerdidos > 0.5 ? duracion(r.minutosPerdidos) : '—'}</td>
                        </>
                      )}
                      <td className="px-2 py-3 text-right whitespace-nowrap">
                        <Acciones reg={reg} onAbrir={() => abrir(reg)} />
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filtradas.length > limite && (
            <div className="border-t border-line p-3 text-center">
              <button className="btn btn-ghost" onClick={() => setLimite((l) => l + 100)}>
                Mostrar más ({filtradas.length - limite} restantes)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ChipEstado({ reg }: { reg: Registro }) {
  const e = INFO_ESTADO[estadoDeRegistro(reg)]
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[12px] font-semibold ring-1 ring-line" style={{ background: e.color, color: e.texto }}>
      {e.corto}
    </span>
  )
}

/** Cargado sólo con el % (sin cantidad): se puede completar */
const soloPct = (r: Registro) => tieneProduccion(r) && r.cumplimientoDirecto != null
/** Cargado en la página sólo con el % (los del Excel no se cuentan: la planilla sólo tenía el %) */
const faltaCompletar = (r: Registro) => soloPct(r) && !r.origen && !r.demo

function Acciones({ reg, onAbrir }: { reg: Registro; onAbrir: () => void }) {
  return (
    <button className={`btn px-2.5 py-1.5 text-[13px] ${soloPct(reg) ? 'btn-secondary text-copper' : 'btn-ghost'}`} onClick={onAbrir}>
      <Pencil className="size-3.5" /> {soloPct(reg) ? 'Completar' : 'Corregir'}
    </button>
  )
}

/** Papelera: días que quedaron reemplazados al subir un Excel ("Usar el Excel"). Nada se borra: se recuperan con un toque. */
function Papelera() {
  const { anulados, repo } = useDatos()
  const toast = useToast()
  const [limite, setLimite] = useState(60)
  if (!anulados.length)
    return (
      <div className="panel p-10 text-center">
        <p className="display text-lg font-semibold">La papelera está vacía.</p>
        <p className="mt-1 text-sm text-ink-2">
          Acá aparecen los días que se quitaron por error o se reemplazaron al subir un Excel. No se borran: se pueden recuperar.
        </p>
      </div>
    )
  const recuperar = async (ids: string[]) => {
    await repo?.restaurarRegistros?.(ids)
    toast(ids.length === 1 ? 'Día recuperado' : `${n0(ids.length)} días recuperados`)
  }
  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
        <p className="mr-auto text-[14px] text-ink-2">
          <b className="text-ink">{n0(anulados.length)}</b> {anulados.length === 1 ? 'registro en la papelera' : 'registros en la papelera'}. No cuentan para los promedios ni en
          la planilla hasta que se recuperen, pero siguen guardados.
        </p>
        {anulados.length > 1 && (
          <button className="btn btn-secondary py-1.5" onClick={() => recuperar(anulados.map((r) => r.id))}>
            <RotateCcw className="size-4" /> Recuperar todos
          </button>
        )}
      </div>
      <ul className="divide-y divide-line">
        {anulados.slice(0, limite).map((r) => {
          const e = INFO_ESTADO[estadoDeRegistro(r)]
          return (
            <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-semibold">{r.operario}</div>
                <div className="text-[12.5px] text-ink-2">
                  <span className="capitalize">{fechaLarga(r.fecha)}</span> ·{' '}
                  {tieneProduccion(r) ? (r.cumplimientoDirecto != null ? `${n0(r.cumplimientoDirecto)} %` : `${n0(r.buenas)} ${unidadCorta(r.unidad)}`) : e.nombre}
                  {r.anulado && <span className="text-ink-3"> · borrado el {new Date(r.anulado).toLocaleDateString('es-AR')}</span>}
                </div>
              </div>
              <button className="btn btn-secondary px-3 py-1.5 text-[13px]" onClick={() => recuperar([r.id])}>
                <RotateCcw className="size-3.5" /> Recuperar
              </button>
            </li>
          )
        })}
      </ul>
      {anulados.length > limite && (
        <div className="border-t border-line p-3 text-center">
          <button className="btn btn-ghost" onClick={() => setLimite((l) => l + 100)}>
            Mostrar más ({anulados.length - limite} restantes)
          </button>
        </div>
      )}
    </div>
  )
}
