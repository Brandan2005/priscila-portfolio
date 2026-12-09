import { motion } from 'motion/react'
import { CalendarPlus, CheckCheck, FileSpreadsheet, GitCompareArrows, History } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useDatos } from '../data/store'
import type { Operario } from '../data/types'
import { INFO_ESTADO } from '../lib/estados'
import { fechaLarga, n0, n1 } from '../lib/format'
import { planDeImportacion, type Celda, type Comparacion } from '../lib/importar'
import { Ayuda, useToast } from './ui'

const corta = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function VerCelda({ c }: { c: Celda }) {
  if (c.estado === 'produccion') return <b className="num">{c.valor != null ? `${n1(c.valor)} %` : '—'}</b>
  const e = INFO_ESTADO[c.estado]
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-3.5 w-5 rounded-[3px] ring-1 ring-line" style={{ background: e.color }} />
      {e.nombre}
    </span>
  )
}

/**
 * Panel que aparece después de elegir el Excel: dice qué hay de nuevo, qué ya estaba y
 * qué está distinto, y deja elegir en cada diferencia. No borra nada que no esté en el Excel.
 */
export function ImportarExcel({
  archivo,
  comparacion: c,
  operariosNuevos,
  avisos,
  historico,
  onCerrar,
}: {
  archivo: string
  comparacion: Comparacion
  operariosNuevos: Operario[]
  avisos: string[]
  /** El Excel es de un año anterior a lo que ya hay en la página */
  historico?: { anio: number; anioPagina: number }
  onCerrar: () => void
}) {
  const { repo } = useDatos()
  const toast = useToast()
  const [usarExcel, setUsarExcel] = useState<Set<string>>(new Set())
  const [guardando, setGuardando] = useState(false)
  const [verTodos, setVerTodos] = useState(false)
  const plan = useMemo(() => planDeImportacion(c, usarExcel), [c, usarExcel])
  const cambios = usarExcel.size
  const nada = c.nuevos.length === 0 && c.conflictos.length === 0
  const lista = verTodos ? c.conflictos : c.conflictos.slice(0, 30)

  const elegir = (k: string, excel: boolean) =>
    setUsarExcel((s) => {
      const n = new Set(s)
      if (excel) n.add(k)
      else n.delete(k)
      return n
    })

  async function importar() {
    if (!repo) return
    setGuardando(true)
    try {
      const usados = new Set(plan.guardar.map((r) => r.operarioId))
      const ops = operariosNuevos.filter((o) => usados.has(o.id))
      if (ops.length) await repo.guardarOperarios(ops)
      // Todo lo que entra queda marcado con su tanda (archivo + fecha), para poder identificarlo después
      const lote = `${archivo} · ${new Date().toLocaleString('es-AR')}`
      if (plan.guardar.length) await repo.guardarRegistros(plan.guardar.map((r) => ({ ...r, lote })))
      // Si se eligió "Usar el Excel" y el día de la página tenía otro registro, ése no se borra: va a la papelera (y queda su copia)
      if (plan.reemplazados.length) await repo.anularRegistros?.(plan.reemplazados, `reemplazado al subir ${archivo}`)
      toast(`Listo: ${n0(c.nuevos.length)} días nuevos${cambios ? ` y ${cambios} cambiados` : ''}`)
      onCerrar()
    } catch (e) {
      console.error(e)
      toast('Se cortó la importación. Volvé a subir el Excel: lo que ya entró no se duplica.', 'warn')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="panel overflow-hidden ring-2 ring-copper/40">
      <header className="flex flex-wrap items-center gap-2 border-b border-line bg-copper/[0.06] px-5 py-3">
        <FileSpreadsheet className="size-4.5 text-copper" />
        <h3 className="display mr-auto text-[17px] font-semibold">Revisá antes de subir: {archivo}</h3>
        <Ayuda titulo="¿Cómo funciona?">
          <p>La página compara el Excel con lo que ya tiene, día por día y persona por persona.</p>
          <p><b>Nuevos</b>: no estaban → se agregan.</p>
          <p><b>Iguales</b>: ya estaban igual → no se tocan.</p>
          <p><b>Distintos</b>: el Excel dice otra cosa que la página → vos elegís cuál queda.</p>
          <p>Lo que está en la página y no en el Excel <b>no se borra nunca</b>.</p>
        </Ayuda>
      </header>

      <div className="space-y-4 p-5">
        {historico ? (
          <div className="rounded-xl border border-ok/30 bg-ok/[0.06] p-3 text-[14px]">
            <p className="font-semibold">
              <History className="mr-1.5 inline size-4 align-[-3px] text-ok" />
              Este Excel es de {historico.anio}: se guarda como <b>historial</b>.
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13px] text-ink-2">
              <li>Cada día queda en su fecha de {historico.anio}. <b>No cambia nada de lo cargado en {historico.anioPagina}</b>.</li>
              <li>Sirve para el Dashboard: comparar {historico.anioPagina} contra {historico.anio}, mes contra mes.</li>
              {operariosNuevos.length > 0 && (
                <li>
                  Los {operariosNuevos.length} operarios que hoy no están en la lista ({operariosNuevos.map((o) => o.nombre).join(', ')}) entran <b>de baja</b>: no aparecen para cargar, pero su historial queda.
                </li>
              )}
            </ul>
          </div>
        ) : c.ultimaFechaPagina && (
          <p className="rounded-lg bg-paper px-3 py-2 text-[14px]">
            La página ya tiene datos <b>hasta el {fechaLarga(c.ultimaFechaPagina)}</b>.
            {c.desde && (
              <>
                {' '}
                Del Excel se agregan los días que faltan{c.desde === c.hasta ? <> (el {corta(c.desde)})</> : <> (del {corta(c.desde)} al {corta(c.hasta!)})</>}.
              </>
            )}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-line p-3">
            <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ok">
              <CalendarPlus className="size-4" /> Nuevos (se agregan)
            </div>
            <div className="display text-[26px] font-bold num">{n0(c.nuevos.length)}</div>
            <div className="text-[12px] text-ink-3">
              {operariosNuevos.length ? `incluye ${operariosNuevos.length} operarios ${historico ? 'de antes (entran de baja)' : 'nuevos'}` : 'días-persona'}
            </div>
          </div>
          <div className="rounded-xl border border-line p-3">
            <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-2">
              <CheckCheck className="size-4" /> Iguales (no se tocan)
            </div>
            <div className="display text-[26px] font-bold num">{n0(c.iguales)}</div>
            <div className="text-[12px] text-ink-3">ya estaban cargados igual</div>
          </div>
          <div className={`rounded-xl border p-3 ${c.conflictos.length ? 'border-warn/50 bg-warn/[0.06]' : 'border-line'}`}>
            <div className={`flex items-center gap-1.5 text-[12.5px] font-semibold ${c.conflictos.length ? 'text-warn' : 'text-ink-2'}`}>
              <GitCompareArrows className="size-4" /> Distintos (elegís vos)
            </div>
            <div className="display text-[26px] font-bold num">{n0(c.conflictos.length)}</div>
            <div className="text-[12px] text-ink-3">{c.conflictos.length ? 'abajo, uno por uno' : 'ninguno'}</div>
          </div>
        </div>

        {avisos.map((a) => (
          <p key={a} className="text-[13px] font-medium text-warn">
            ⚠ {a}
          </p>
        ))}

        {c.conflictos.length > 0 && (
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <p className="mr-auto text-[14px]">
                Estos días están <b>distintos</b> en el Excel y en la página. ¿Cuál queda?
              </p>
              <button className="btn btn-ghost py-1.5 text-[13px]" onClick={() => setUsarExcel(new Set())}>
                Dejar todos como en la página
              </button>
              <button className="btn btn-ghost py-1.5 text-[13px]" onClick={() => setUsarExcel(new Set(c.conflictos.map((x) => x.clave)))}>
                Cambiar todos por el Excel
              </button>
            </div>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {lista.map((x) => {
                const excel = usarExcel.has(x.clave)
                return (
                  <li key={x.clave} className="grid gap-2 px-3 py-2.5 text-[13.5px] md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                    <div className="min-w-0">
                      <div className="font-medium">
                        {corta(x.fecha)} · {x.nombre}
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[12.5px] text-ink-2">
                        <span>
                          En la página: <VerCelda c={x.pagina} />
                        </span>
                        <span>
                          En el Excel: <VerCelda c={x.excel} />
                        </span>
                      </div>
                    </div>
                    <div role="radiogroup" aria-label={`Qué dato queda para ${x.nombre} el ${corta(x.fecha)}`} className="inline-flex rounded-lg border border-line bg-paper p-0.5 text-[12.5px] font-semibold">
                      <button
                        role="radio"
                        aria-checked={!excel}
                        onClick={() => elegir(x.clave, false)}
                        className={`rounded-md px-2.5 py-1 ${!excel ? 'bg-ink text-paper' : 'text-ink-3 hover:text-ink'}`}
                      >
                        Dejar la página
                      </button>
                      <button
                        role="radio"
                        aria-checked={excel}
                        onClick={() => elegir(x.clave, true)}
                        className={`rounded-md px-2.5 py-1 ${excel ? 'bg-copper text-paper' : 'text-ink-3 hover:text-ink'}`}
                      >
                        Usar el Excel
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
            {c.conflictos.length > lista.length && (
              <button className="btn btn-ghost mt-2 w-full" onClick={() => setVerTodos(true)}>
                Ver los {c.conflictos.length - lista.length} restantes
              </button>
            )}
          </div>
        )}

        <p className="text-[12.5px] text-ink-3">Lo que está cargado en la página y no aparece en el Excel queda como está.</p>

        <div className="flex flex-wrap gap-2">
          {nada ? (
            <>
              <p className="mr-auto self-center text-[14px] font-medium text-ok">Este Excel no trae nada nuevo: todo ya está cargado igual.</p>
              <button className="btn btn-secondary" onClick={onCerrar}>
                Cerrar
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-primary" onClick={importar} disabled={guardando || (!c.nuevos.length && !cambios)}>
                {guardando
                  ? 'Subiendo…'
                  : c.nuevos.length
                    ? `Agregar ${n0(c.nuevos.length)} días nuevos${cambios ? ` y cambiar ${cambios}` : ''}`
                    : `Cambiar ${cambios} ${cambios === 1 ? 'día' : 'días'}`}
              </button>
              <button className="btn btn-ghost" onClick={onCerrar} disabled={guardando}>
                Cancelar
              </button>
            </>
          )}
        </div>
      </div>
    </motion.section>
  )
}
