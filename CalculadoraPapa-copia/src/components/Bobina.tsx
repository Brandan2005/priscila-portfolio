import { motion, useReducedMotion } from 'motion/react'
import type { Estado } from '../lib/calc'
import { pct } from '../lib/format'
import { AnimatedNumber } from './AnimatedNumber'

const COLOR: Record<Estado, string> = {
  ok: 'var(--ok)',
  warn: 'var(--warn)',
  bad: 'var(--bad)',
  vacio: 'var(--ink-3)',
}
export const ETIQUETA: Record<Estado, string> = {
  ok: 'Alcanzó',
  warn: 'Cerca de la meta',
  bad: 'No alcanzó',
  vacio: 'Sin datos',
}

/**
 * Indicador de cumplimiento con forma de bobina: un arco de 270° que se "enrolla".
 * Pasado el 100 % se dibuja una segunda vuelta más fina en cobre.
 */
export function Bobina({ valor, estado, size = 220 }: { valor: number | null; estado: Estado; size?: number }) {
  const reduce = useReducedMotion()
  const r = 84
  const c = 2 * Math.PI * r
  const arco = 0.75 // 270°
  const v = Math.max(0, valor ?? 0)
  const principal = Math.min(1, v)
  const extra = Math.min(1, Math.max(0, v - 1))
  const trans = reduce ? { duration: 0 } : { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const }

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" width={size} height={size} className="-rotate-[225deg]" aria-hidden>
        {/* carrete: marcas cada 10 % */}
        {Array.from({ length: 11 }).map((_, i) => {
          const a = (i / 10) * arco * 2 * Math.PI
          const x1 = 100 + Math.cos(a) * 99
          const y1 = 100 + Math.sin(a) * 99
          const x2 = 100 + Math.cos(a) * (i % 5 === 0 ? 92 : 95)
          const y2 = 100 + Math.sin(a) * (i % 5 === 0 ? 92 : 95)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink-3)" strokeWidth={i % 5 === 0 ? 1.6 : 1} />
        })}
        <circle cx="100" cy="100" r={r} fill="none" stroke="var(--line)" strokeWidth="14" strokeDasharray={`${c * arco} ${c}`} strokeLinecap="round" />
        <motion.circle
          cx="100"
          cy="100"
          r={r}
          fill="none"
          stroke={COLOR[estado]}
          strokeWidth="14"
          strokeLinecap="round"
          initial={false}
          animate={{ strokeDasharray: `${c * arco * principal} ${c}`, opacity: principal > 0 ? 1 : 0 }}
          transition={trans}
        />
        <motion.circle
          cx="100"
          cy="100"
          r={r - 13}
          fill="none"
          stroke="var(--copper)"
          strokeWidth="5"
          strokeLinecap="round"
          initial={false}
          animate={{ strokeDasharray: `${c * ((r - 13) / r) * arco * extra} ${c}`, opacity: extra > 0 ? 1 : 0 }}
          transition={trans}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="display text-[44px] leading-none font-bold" style={{ color: COLOR[estado] }}>
            <AnimatedNumber value={valor == null ? null : valor * 100} format={(x) => pct(x / 100, 1).replace(' %', '')} />
            {valor != null && <span className="text-[22px] font-semibold opacity-80">%</span>}
          </div>
          <div className="plate mt-2">{ETIQUETA[estado]}</div>
          {valor != null && <div className="sr-only">{pct(valor)}</div>}
        </div>
      </div>
    </div>
  )
}
