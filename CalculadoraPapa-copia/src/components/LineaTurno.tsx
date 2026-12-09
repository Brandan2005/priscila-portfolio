import { motion, useReducedMotion } from 'motion/react'
import { aHHMM, aMinutos, type ResultadoDia } from '../lib/calc'
import { duracion } from '../lib/format'

/**
 * "¿Dónde se fue cada minuto?" — reparte el tiempo presente entre producción (según estándar),
 * ritmo bajo, paradas no planificadas y descansos.
 */
export function LineaTurno({ r, entrada, salida, sinProduccion }: { r: ResultadoDia; entrada: string; salida: string; sinProduccion?: boolean }) {
  const reduce = useReducedMotion()
  const total = r.presenteMin
  if (total <= 0) {
    return (
      <div className="rounded-xl border border-dashed border-line p-4 text-sm text-ink-2">
        Cargá hora de entrada y salida para ver cómo se repartió el turno.
      </div>
    )
  }
  const ritmo = sinProduccion ? 0 : Math.max(0, r.perdidaRitmoMin)
  const produccion = Math.max(0, r.marchaMin - ritmo)
  const segs = [
    { k: 'prod', label: sinProduccion ? 'Para producir' : 'Producción', min: produccion, cls: sinProduccion ? 'bg-copper-wash' : 'bg-ok' },
    { k: 'ritmo', label: 'Ritmo bajo', min: ritmo, cls: 'bg-warn' },
    { k: 'paradas', label: 'Paradas', min: r.paradasMin, cls: 'bg-bad' },
    { k: 'desc', label: 'Descansos', min: r.descansosMin, cls: 'hatch bg-line' },
  ]

  // marcas de hora en punto
  const a = aMinutos(entrada) ?? 0
  const marcas: { left: number; label: string }[] = []
  const primera = Math.ceil(a / 60) * 60
  for (let t = primera; t < a + total; t += 60) {
    const left = ((t - a) / total) * 100
    if (left > 6 && left < 94) marcas.push({ left, label: aHHMM(t).slice(0, 2) })
  }

  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-ink-2 num">
        <span>Entrada {entrada}</span>
        <span>{duracion(total)}</span>
        <span>Salida {salida}</span>
      </div>
      <div className="relative">
        <div className="flex h-7 w-full overflow-hidden rounded-lg bg-paper ring-1 ring-line">
          {segs.map((s, i) =>
            s.min > 0 ? (
              <motion.div
                key={s.k}
                className={`h-full ${s.cls} relative`}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${(s.min / total) * 100}%` }}
                transition={{ duration: 0.8, delay: reduce ? 0 : i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                title={`${s.label}: ${duracion(s.min)}`}
                style={{ boxShadow: i > 0 ? 'inset 1px 0 0 var(--surface)' : undefined }}
              />
            ) : null,
          )}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-7">
          {marcas.map((m) => (
            <div key={m.left} className="absolute top-0 h-full border-l border-surface/60" style={{ left: `${m.left}%` }}>
              <span className="absolute top-8 -translate-x-1/2 text-[10px] text-ink-3 num">{m.label}h</span>
            </div>
          ))}
        </div>
      </div>
      <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
        {segs.map((s) => (
          <li key={s.k} className="flex items-center gap-2">
            <span className={`inline-block size-2.5 rounded-sm ${s.cls}`} />
            <span className="text-ink-2">{s.label}</span>
            <span className="ml-auto num font-medium">{duracion(s.min)}</span>
          </li>
        ))}
      </ul>
      {!sinProduccion && r.perdidaRitmoMin < -0.5 && (
        <p className="mt-2 text-[13px] text-ok">
          Trabajó más rápido que el estándar: le ganó {duracion(-r.perdidaRitmoMin)} al reloj.
        </p>
      )}
    </div>
  )
}
