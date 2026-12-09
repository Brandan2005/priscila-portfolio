import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

/** Número que "rueda" hasta el valor nuevo cada vez que cambia un dato. */
export function AnimatedNumber({
  value,
  format,
  className,
}: {
  value: number | null | undefined
  format: (v: number) => string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const mv = useMotionValue(value ?? 0)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (value == null || !Number.isFinite(value)) {
      el.textContent = '—'
      return
    }
    if (reduce) {
      mv.set(value)
      el.textContent = format(value)
      return
    }
    const c = animate(mv, value, {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = format(v)
      },
    })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce])

  return (
    <span ref={ref} className={`num ${className ?? ''}`}>
      {value == null || !Number.isFinite(value) ? '—' : format(value)}
    </span>
  )
}
