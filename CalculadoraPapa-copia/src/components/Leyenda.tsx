import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Palette } from 'lucide-react'
import { useState } from 'react'
import { useDatos } from '../data/store'
import type { EstadoDia } from '../data/types'
import { ESTADOS } from '../lib/estados'

/**
 * "¿Qué significa cada color?" — la leyenda completa, con una frase por color.
 * Se usa en Asistencia (y donde haga falta). Se acuerda si se dejó abierta o cerrada.
 */
export function LeyendaColores({ conteo, id = 'leyenda' }: { conteo?: Partial<Record<EstadoDia, number>>; id?: string }) {
  const { settings } = useDatos()
  const k = `leyenda-${id}`
  const [abierta, setAbierta] = useState(() => {
    try {
      return localStorage.getItem(k) !== 'cerrada'
    } catch {
      return true
    }
  })
  const cambiar = () => {
    setAbierta(!abierta)
    try {
      localStorage.setItem(k, abierta ? 'cerrada' : 'abierta')
    } catch {
      /* nada */
    }
  }
  const dosColores = settings.umbralAmarillo >= settings.umbralVerde
  const pctColores = [
    { cls: 'text-ok', t: `${settings.umbralVerde} % o más`, d: 'Alcanzó la meta.' },
    ...(dosColores ? [] : [{ cls: 'text-warn', t: `${settings.umbralAmarillo} a ${settings.umbralVerde - 1} %`, d: 'Cerca. Le faltó un poco.' }]),
    { cls: 'text-bad', t: `menos de ${dosColores ? settings.umbralVerde : settings.umbralAmarillo} %`, d: 'No alcanzó. Conviene ver qué pasó ese día.' },
  ]
  return (
    <section className="panel overflow-hidden">
      <button onClick={cambiar} aria-expanded={abierta} className="flex w-full items-center gap-2 px-4 py-3 text-left">
        <Palette className="size-4 text-copper" />
        <span className="display flex-1 text-[15px] font-semibold">¿Qué significa cada color?</span>
        <ChevronDown className={`size-4 text-ink-3 transition-transform ${abierta ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {abierta && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="border-t border-line px-4 pt-3 pb-4">
              <p className="plate mb-2">El número dentro del cuadrito (% del día)</p>
              <ul className="mb-4 grid gap-2 sm:grid-cols-3">
                {pctColores.map((c) => (
                  <li key={c.t} className="flex items-start gap-2.5 text-[13px]">
                    <span className={`grid h-7 w-9 shrink-0 place-items-center rounded-[4px] bg-surface text-[11px] font-bold ring-1 ring-line num ${c.cls}`}>
                      {c.cls === 'text-ok' ? '100' : c.cls === 'text-warn' ? '92' : '75'}
                    </span>
                    <span>
                      <b className={c.cls}>{c.t}</b> <span className="text-ink-2">— {c.d}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="plate mb-2">Los cuadritos pintados (días sin % )</p>
              <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {ESTADOS.filter((e) => e.id !== 'produccion').map((e) => (
                  <li key={e.id} className="flex items-start gap-2.5 text-[13px]">
                    <span className="mt-0.5 h-5 w-7 shrink-0 rounded-[4px] ring-1 ring-line" style={{ background: e.color }} />
                    <span>
                      <b>{e.nombre}</b>
                      {conteo && (conteo[e.id] ?? 0) > 0 && <span className="ml-1 text-ink-3 num">({conteo[e.id]} este mes)</span>}
                      <span className="block text-ink-2">{e.explica}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12.5px] text-ink-3">
                Un cuadrito vacío = ese día no se cargó nada para esa persona (no es falta hasta que se marque). Tocá cualquier cuadrito para abrir o cargar ese día.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
