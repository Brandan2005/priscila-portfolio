import { useEffect, useState } from 'react'
import { Logo } from './Logo'
import { Mascot } from './Mascot'

const MOBILE = window.matchMedia('(max-width: 860px)').matches

/** Apertura de la app: en el teléfono es una pantalla completa; en la compu, un instante. */
export function Splash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [min, setMin] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setMin(true), MOBILE ? 1500 : 700)
    return () => clearTimeout(t)
  }, [])
  const out = ready && min
  useEffect(() => {
    if (!out) return
    const t = setTimeout(onDone, 420)
    return () => clearTimeout(t)
  }, [out, onDone])
  return (
    <div className={`splash ${out ? 'out' : ''}`} role="status" aria-label="Cargando PMB English">
      <div className="splash-in">
        {MOBILE ? <Mascot mood="happy" size={132} /> : <Logo size={84} />}
        <b>PMB English</b>
        <span>Practice makes better</span>
      </div>
    </div>
  )
}
