import { Check, X } from 'lucide-react'
import type { Feedback } from '@/lib/feedback'

/** La misma devolución en toda la app. */
export function Verdict({ f }: { f: Feedback }) {
  return (
    <div className={`verdict ${f.tone}`} role="status">
      <div className="row between nowrap"><b>{f.title}</b><span className="chip">{f.score}%</span></div>
      {f.checks.map((c) => (
        <div key={c.label} className="row nowrap small" style={{ alignItems: 'flex-start' }}>
          {c.ok ? <Check size={16} color="var(--green)" style={{ flex: 'none' }} /> : <X size={16} color="var(--tomato)" style={{ flex: 'none' }} />}
          <span className="grow">{c.label}{c.detail && <span className="muted"> · {c.detail}</span>}</span>
        </div>
      ))}
      <span className="tiny muted">Corrección automática: orienta, pero no detecta todo.</span>
    </div>
  )
}
