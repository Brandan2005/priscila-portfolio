import { History, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDatos } from '../data/store'
import type { Registro, Version } from '../data/types'
import { estadoDeRegistro, INFO_ESTADO, tieneProduccion } from '../lib/estados'
import { n0, n1, unidadCorta } from '../lib/format'
import { Ayuda, useToast } from './ui'

/** Cómo era el día, en una línea: "Produjo · 95 %" / "2.300 pz · 07:30–16:30" / "Faltó" */
function resumen(r: Registro): string {
  const e = INFO_ESTADO[estadoDeRegistro(r)]
  const partes: string[] = [e.nombre]
  if (tieneProduccion(r)) {
    if (r.cumplimientoDirecto != null) partes.push(`${n1(r.cumplimientoDirecto)} %`)
    else partes.push(`${n0(r.buenas)} ${unidadCorta(r.unidad)}`, `${r.entrada}–${r.salida}`)
    if (r.defectuosas) partes.push(`${n0(r.defectuosas)} con falla`)
  }
  if (r.motivoAusencia) partes.push(r.motivoAusencia)
  if (r.anulado) partes.push('(en la papelera)')
  return partes.join(' · ')
}

/**
 * "Cambios anteriores": cada vez que se corrige un día, se guarda cómo estaba antes.
 * Acá se ven y se puede volver a cualquiera (volver también guarda una copia: nada se pierde).
 */
export function CambiosAnteriores({ id, onVolver }: { id: string; onVolver?: (r: Registro) => void }) {
  const { repo, registros } = useDatos()
  const toast = useToast()
  const [versiones, setVersiones] = useState<Version[] | null>(null)
  const actual = registros.find((r) => r.id === id)

  useEffect(() => {
    let vivo = true
    repo
      ?.leerVersiones(id)
      .then((v) => vivo && setVersiones(v))
      .catch(() => vivo && setVersiones([]))
    return () => {
      vivo = false
    }
    // se vuelve a leer cuando el día cambia (después de guardar o de volver a una versión)
  }, [repo, id, actual?.actualizado])

  if (!versiones?.length) return null
  return (
    <section className="panel p-5">
      <h3 className="display flex items-center gap-2 text-[16px] font-semibold">
        <History className="size-4.5 text-copper" /> Cambios anteriores ({versiones.length})
        <Ayuda titulo="Cambios anteriores">
          <p>Cada vez que se corrige este día, la página guarda cómo estaba antes. Esas copias no se pueden borrar.</p>
          <p>Si alguien lo cambió por error, tocá <b>Volver a esta versión</b>.</p>
        </Ayuda>
      </h3>
      {actual && <p className="mt-1 text-[13px] text-ink-2">Ahora: {resumen(actual)}</p>}
      <ul className="mt-3 divide-y divide-line">
        {versiones.map((v) => {
          const antes = v.antes as Registro
          return (
            <li key={v.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px]">{resumen(antes)}</div>
                <div className="text-[12px] text-ink-3">
                  Así estaba hasta el {new Date(v.guardado).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}
                  {v.motivo ? ` · ${v.motivo}` : ''}
                </div>
              </div>
              <button
                className="btn btn-ghost px-2.5 py-1.5 text-[13px]"
                onClick={async () => {
                  if (!repo) return
                  await repo.guardarRegistro({ ...antes, actualizado: Date.now() })
                  onVolver?.(antes)
                  toast('Listo: el día volvió a esa versión (la anterior quedó guardada)')
                }}
              >
                <RotateCcw className="size-3.5" /> Volver a esta versión
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
