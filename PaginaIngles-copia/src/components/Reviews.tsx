import { Check } from 'lucide-react'
import type { Review } from '@/lib/explain'

export function Reviews({ list }: { list: Review[] }) {
  return (
    <div className="stack">
      {list.map((r, i) => (
        <div key={i} className="card flat stack" style={{ gap: 4 }}>
          <span className="small muted">{r.q}</span>
          {r.a && <b className="row nowrap"><Check size={16} color="var(--green)" /> {r.a}</b>}
          <span className="small">{r.why}</span>
          {r.lines && <span className="small muted">{r.lines}</span>}
        </div>
      ))}
    </div>
  )
}
