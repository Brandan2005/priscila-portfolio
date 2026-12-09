import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Pencil, Plus, Save, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CampoNumero, Pildora, useToast } from '../components/ui'
import { clave } from '../data/repo'
import { useDatos } from '../data/store'
import type { EstadoDia, Operario, Registro } from '../data/types'
import { calcularFilas, resumir } from '../lib/agg'
import { descansosParaTurno, estadoDe } from '../lib/calc'
import { ESTADOS_ELEGIBLES, estadoDeRegistro, INFO_ESTADO, tieneProduccion } from '../lib/estados'
import { fechaLarga, hoyISO, n0, n1 } from '../lib/format'

interface FilaRapida {
  estado: EstadoDia
  pct: number | ''
  /** Otros % del mismo día (cambió de máquina o tuvo otra producción). El día queda con el promedio. */
  extras: (number | '')[]
  motivo: string
  /** Registro que ya existe ese día (se actualiza en lugar de duplicar) */
  existente?: Registro
  /** Registros de los % extra que ya existen (mismo orden que extras) */
  existentesExtra: Registro[]
  /** Ya cargado por cantidad en "Uno por uno": sólo se muestra, no se pisa */
  porCantidad?: { pct: number | null; id: string; n: number }
  tocado: boolean
}

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)

/**
 * Carga rápida: todos los operarios del día en una sola pantalla, como la planilla del Excel.
 * Por cada uno: estado del día y, si produjo, el %.
 */
export function CargaRapida() {
  const { repo, registros, operarios, settings } = useDatos()
  const toast = useToast()
  const [fecha, setFecha] = useState(hoyISO())
  const [q, setQ] = useState('')
  const [sector, setSector] = useState('')
  const [filas, setFilas] = useState<Record<string, FilaRapida>>({})
  const [guardando, setGuardando] = useState(false)

  const sectores = useMemo(() => [...new Set(operarios.map((o) => o.sector).filter(Boolean) as string[])].sort(), [operarios])
  const lista = useMemo(
    () =>
      operarios
        .filter((o) => o.activo && (!sector || o.sector === sector))
        .sort((a, b) => Number(a.productivo === false) - Number(b.productivo === false) || a.nombre.localeCompare(b.nombre, 'es')),
    [operarios, sector],
  )

  // Precargar lo que ya hay ese día
  useEffect(() => {
    const delDia = registros.filter((r) => r.fecha === fecha)
    const nuevo: Record<string, FilaRapida> = {}
    for (const o of operarios) {
      const regs = delDia.filter((r) => r.operarioId === o.id || (!r.operarioId && clave(r.operario) === clave(o.nombre)))
      const directos = regs.filter((r) => r.cumplimientoDirecto != null).sort((a, b) => a.creado - b.creado || a.id.localeCompare(b.id))
      const directo = directos[0]
      const otroEstado = regs.find((r) => !INFO_ESTADO[estadoDeRegistro(r)].produce)
      const porCant = regs.filter((r) => r.cumplimientoDirecto == null && tieneProduccion(r))
      const resCant = porCant.length ? resumir(calcularFilas(porCant, settings)) : null
      nuevo[o.id] = {
        estado: otroEstado ? estadoDeRegistro(otroEstado) : 'produccion',
        pct: directo?.cumplimientoDirecto ?? '',
        extras: directos.slice(1).map((r) => r.cumplimientoDirecto ?? ''),
        existentesExtra: directos.slice(1),
        motivo: otroEstado?.motivoAusencia ?? settings.motivosAusencia[0] ?? '',
        existente: directo ?? otroEstado,
        porCantidad: porCant.length ? { pct: resCant?.cumplimiento != null ? resCant.cumplimiento * 100 : null, id: porCant[0].id, n: porCant.length } : undefined,
        tocado: false,
      }
    }
    setFilas(nuevo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fecha, registros.length, operarios.length])

  const upd = (id: string, c: Partial<FilaRapida>) => setFilas((f) => ({ ...f, [id]: { ...f[id], ...c, tocado: true } }))
  const visibles = lista.filter((o) => !q || clave(`${o.nombre} ${o.legajo ?? ''}`).includes(clave(q)))
  const cambios = Object.values(filas).filter((f) => f.tocado).length

  const stats = useMemo(() => {
    let cargados = 0
    let faltas = 0
    const pcts: number[] = []
    for (const o of lista) {
      const f = filas[o.id]
      if (!f) continue
      if (f.porCantidad) {
        cargados++
        if (f.porCantidad.pct != null) pcts.push(f.porCantidad.pct)
      } else if (f.pct !== '' && INFO_ESTADO[f.estado].conPct) {
        cargados++
        const p = promedioFila(f)
        if (o.productivo !== false && p != null) pcts.push(p)
      } else if (f.estado !== 'produccion') {
        cargados++
        if (f.estado === 'falta') faltas++
      }
    }
    return { cargados, faltas, promedio: pcts.length ? pcts.reduce((a, x) => a + x, 0) / pcts.length : null }
  }, [filas, lista])

  async function guardar() {
    if (!repo) return
    setGuardando(true)
    const ahora = Date.now()
    const aGuardar: Registro[] = []
    const sinBorrar: string[] = []
    for (const o of operarios) {
      const f = filas[o.id]
      if (!f?.tocado || f.porCantidad) continue
      const id = f.existente?.id ?? `rap-${o.id}-${fecha}`
      const base = {
        id,
        fecha,
        operario: o.nombre,
        operarioId: o.id,
        piezaId: '',
        piezaNombre: 'Carga rápida',
        proceso: 'General' as const,
        unidad: 'piezas' as const,
        estandarHora: 0,
        entrada: settings.turnoEntrada,
        paradas: [],
        buenas: 0,
        defectuosas: 0,
        creado: f.existente?.creado ?? ahora,
        actualizado: ahora,
      }
      const conPct = INFO_ESTADO[f.estado].conPct
      if (f.estado === 'produccion' && f.pct === '') {
        // Nada se borra: si ya había un % cargado y lo dejaron vacío, queda el que estaba
        if (f.existente) sinBorrar.push(o.nombre)
        continue
      }
      if (conPct && f.pct !== '') {
        const conPctBase = {
          ...base,
          estadoDia: f.estado,
          salida: settings.turnoSalida,
          descansos: descansosParaTurno(settings.descansos, settings.turnoEntrada, settings.turnoSalida),
        }
        aGuardar.push({ ...conPctBase, cumplimientoDirecto: Number(f.pct), puesto: f.extras.some((x) => x !== '') ? 'Máquina 1' : f.existente?.puesto })
        // Cada % extra es otro registro del mismo día, con la misma jornada: así el día queda con el promedio simple
        f.extras.forEach((v, k) => {
          const ya = f.existentesExtra[k]
          if (v === '') {
            if (ya) sinBorrar.push(o.nombre)
            return
          }
          aGuardar.push({
            ...conPctBase,
            id: ya?.id ?? `rap-${o.id}-${fecha}-${k + 2}`,
            creado: ya?.creado ?? ahora + k + 1,
            cumplimientoDirecto: Number(v),
            puesto: ya?.puesto ?? `Máquina ${k + 2}`,
          })
        })
      } else {
        aGuardar.push({
          ...base,
          estadoDia: f.estado,
          cumplimientoDirecto: undefined,
          ausente: f.estado === 'falta' || undefined,
          motivoAusencia: f.estado === 'falta' ? f.motivo : undefined,
          salida: settings.turnoEntrada,
          descansos: [],
        })
      }
    }
    try {
      if (aGuardar.length) await repo.guardarRegistros(aGuardar)
      setFilas((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, { ...v, tocado: false }])))
      toast(`Día guardado: ${aGuardar.length} ${aGuardar.length === 1 ? 'cambio' : 'cambios'}`)
      if (sinBorrar.length)
        toast(`No se borra nada: ${sinBorrar.join(', ')} ${sinBorrar.length === 1 ? 'queda' : 'quedan'} con el % que ya tenía. Para cambiarlo, poné el número nuevo.`, 'warn')
    } catch (e) {
      console.error(e)
      toast('No se pudo guardar. Revisá la conexión.', 'warn')
    } finally {
      setGuardando(false)
    }
  }

  const mover = (n: number) => {
    const d = new Date(`${fecha}T12:00:00`)
    d.setDate(d.getDate() + n)
    setFecha(iso(d))
  }

  return (
    <div className="space-y-4">
      <div className="panel flex flex-wrap items-center gap-3 p-3">
        <div className="flex items-center gap-1">
          <button className="btn btn-ghost px-2" onClick={() => mover(-1)} aria-label="Día anterior" disabled={cambios > 0}>
            <ChevronLeft className="size-4" />
          </button>
          <input type="date" className="field w-auto py-2" value={fecha} onChange={(e) => setFecha(e.target.value)} disabled={cambios > 0} />
          <button className="btn btn-ghost px-2" onClick={() => mover(1)} aria-label="Día siguiente" disabled={cambios > 0}>
            <ChevronRight className="size-4" />
          </button>
        </div>
        <span className="text-[14px] font-semibold capitalize">{fechaLarga(fecha)}</span>
        {sectores.length > 1 && (
          <select className="field w-auto py-2" value={sector} onChange={(e) => setSector(e.target.value)} aria-label="Sector">
            <option value="">Todos los sectores</option>
            {sectores.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        <label className="relative ml-auto min-w-44 flex-1 sm:max-w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input className="field py-2 pl-9" placeholder="Buscar operario" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="panel p-3 sm:p-4">
          <div className="text-[12px] text-ink-2">Cargados</div>
          <div className="display text-[24px] font-bold num">
            {stats.cargados}
            <span className="text-[14px] font-medium text-ink-3"> / {lista.length}</span>
          </div>
        </div>
        <div className="panel p-3 sm:p-4">
          <div className="text-[12px] text-ink-2">Promedio del día</div>
          <div className="display text-[24px] font-bold num">{stats.promedio != null ? `${n1(stats.promedio)} %` : '—'}</div>
        </div>
        <div className="panel p-3 sm:p-4">
          <div className="text-[12px] text-ink-2">Faltas</div>
          <div className={`display text-[24px] font-bold num ${stats.faltas ? 'text-bad' : ''}`}>{stats.faltas}</div>
        </div>
      </div>

      {lista.length === 0 ? (
        <div className="panel p-8 text-center text-[14px] text-ink-2">
          No hay operarios activos. Agregalos en <Link to="/configuracion?p=operarios" className="text-copper underline">Fijos → Operarios</Link> o subí la planilla de Excel en{' '}
          <Link to="/configuracion?p=datos" className="text-copper underline">Fijos → Datos</Link>.
        </div>
      ) : (
        <ul className="panel divide-y divide-line overflow-hidden">
          {visibles.map((o, i) => (
            <FilaOperario key={o.id} o={o} f={filas[o.id]} onChange={(c) => upd(o.id, c)} n={i + 1} />
          ))}
        </ul>
      )}

      <div className="sticky bottom-20 z-20 lg:bottom-4">
        <button className="btn btn-primary w-full py-3.5 text-[15px] shadow-lg" onClick={guardar} disabled={!cambios || guardando}>
          <Save className="size-4" /> {guardando ? 'Guardando…' : cambios ? `Guardar día (${cambios} ${cambios === 1 ? 'cambio' : 'cambios'})` : 'Sin cambios para guardar'}
        </button>
      </div>
    </div>
  )
}

/** Promedio de todos los % cargados de la persona en el día (si cambió de máquina) */
function promedioFila(f: FilaRapida): number | null {
  const vs = [f.pct, ...f.extras].filter((v): v is number => v !== '')
  return vs.length ? vs.reduce((a, v) => a + Number(v), 0) / vs.length : null
}

/**
 * "+ Otro %": si en el día cambió de máquina o tuvo otra producción, se carga un % por cada una
 * y el día queda con el promedio (ej.: 50, 80 y 70 → 66,7 %).
 */
function OtrosPct({ f, nombre, onChange }: { f: FilaRapida; nombre: string; onChange: (c: Partial<FilaRapida>) => void }) {
  const { settings } = useDatos()
  const prom = promedioFila(f)
  const hayExtras = f.extras.length > 0
  const setExtra = (k: number, v: number | '') => onChange({ extras: f.extras.map((x, j) => (j === k ? v : x)) })
  return (
    <>
      {f.extras.map((v, k) => (
        <motion.div key={k} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-24">
          <CampoNumero
            value={v}
            onChange={(x) => setExtra(k, x)}
            placeholder={`${k + 2}.ª`}
            ariaLabel={`% de ${nombre} en la máquina ${k + 2}`}
            className="field py-2 pr-7 text-right text-[15px] font-semibold num"
          />
          {/* Sólo se puede sacar un casillero nuevo (lo ya guardado no se borra) */}
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-ink-3">%</span>
          {!f.existentesExtra[k] && (
            <button
              type="button"
              className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-ink text-paper"
              onClick={() => onChange({ extras: f.extras.filter((_, j) => j !== k) })}
              aria-label={`Sacar el % ${k + 2}`}
              title="Sacar este casillero"
            >
              <X className="size-3" />
            </button>
          )}
        </motion.div>
      ))}
      {(f.pct !== '' || hayExtras) && <button
        type="button"
        className="btn btn-ghost shrink-0 px-2 py-1.5 text-[12.5px]"
        onClick={() => onChange({ extras: [...f.extras, ''] })}
        title="Si cambió de máquina o tuvo otra producción en el día: cargá un % por cada una y se saca el promedio"
      >
        <Plus className="size-3.5" /> Otro %
      </button>}
      {hayExtras && prom != null && (
        <span className="flex items-center gap-1 text-[12.5px] text-ink-2">
          Promedio del día <Pildora estado={estadoDe(prom / 100, settings)}>{n1(prom)} %</Pildora>
        </span>
      )}
    </>
  )
}

function FilaOperario({ o, f, onChange, n }: { o: Operario; f?: FilaRapida; onChange: (c: Partial<FilaRapida>) => void; n: number }) {
  const { settings } = useDatos()
  if (!f) return null
  const info = INFO_ESTADO[f.estado]
  return (
    <li className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-4 ${f.tocado ? 'bg-copper-wash/40' : ''}`}>
      <span className="w-6 text-right text-[12px] text-ink-3 num">{n}</span>
      <div className="min-w-0 flex-1 basis-40">
        <div className="truncate text-[14.5px] font-medium">{o.nombre}</div>
        {o.productivo === false && <div className="text-[11.5px] text-ink-3">No cuenta para el promedio</div>}
      </div>
      {f.porCantidad ? (
        <div className="flex items-center gap-2 text-[13px] text-ink-2">
          Cargado con detalle{f.porCantidad.n > 1 ? ` (${f.porCantidad.n} máq.)` : ''}
          {f.porCantidad.pct != null && <Pildora estado={estadoDe(f.porCantidad.pct / 100, settings)}>{n0(f.porCantidad.pct)} %</Pildora>}
          <Link to={`/editar/${f.porCantidad.id}`} className="btn btn-ghost px-2 py-1 text-[12.5px]">
            <Pencil className="size-3.5" /> Ver o corregir
          </Link>
        </div>
      ) : (
        <div className="flex w-full flex-wrap items-center gap-2 pl-9 sm:w-auto sm:pl-0">
          <span className="size-3 shrink-0 rounded-sm ring-1 ring-line" style={{ background: info.color }} aria-hidden />
          <select
            className="field w-auto min-w-0 flex-1 py-2 text-[14px] sm:w-44 sm:flex-none"
            value={f.estado}
            onChange={(e) => onChange({ estado: e.target.value as EstadoDia })}
            aria-label={`Estado de ${o.nombre}`}
          >
            {ESTADOS_ELEGIBLES.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre}
              </option>
            ))}
            {f.estado === 'otro' && <option value="otro">Otro (del Excel)</option>}
          </select>
          <AnimatePresence mode="popLayout" initial={false}>
            {INFO_ESTADO[f.estado].conPct ? (
              <motion.div key="pct" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative w-24">
                <CampoNumero
                  value={f.pct}
                  onChange={(v) => onChange({ pct: v })}
                  placeholder={f.estado === 'produccion' ? '%' : 'opcional'}
                  ariaLabel={`% de ${o.nombre}`}
                  className="field py-2 pr-7 text-right text-[15px] font-semibold num"
                />
                <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-ink-3">%</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
          {INFO_ESTADO[f.estado].conPct && (
            <OtrosPct f={f} nombre={o.nombre} onChange={onChange} />
          )}
          <AnimatePresence mode="popLayout" initial={false}>
            {INFO_ESTADO[f.estado].conPct ? null : f.estado === 'falta' ? (
              <motion.select
                key="motivo"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="field w-36 py-2 text-[13px]"
                value={f.motivo}
                onChange={(e) => onChange({ motivo: e.target.value })}
                aria-label="Motivo"
              >
                {settings.motivosAusencia.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </motion.select>
            ) : (
              <span className="w-24 text-center text-[12px] text-ink-3">sin %</span>
            )}
          </AnimatePresence>
          {f.existente && f.existente.cumplimientoDirecto != null && !f.tocado && (
            <Link
              to={`/editar/${f.existente.id}?completar=1`}
              className="btn btn-ghost shrink-0 px-2 py-1 text-[12.5px] text-copper"
              title="Sumarle la cantidad de piezas, el horario o las fallas a este día"
            >
              <Pencil className="size-3.5" /> Completar
            </Link>
          )}
        </div>
      )}
    </li>
  )
}
