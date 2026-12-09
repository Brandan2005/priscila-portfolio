import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { microHref, type Micro } from '@/lib/microPath'
import { KIND_ICON } from './stepIcons'
import type { Lesson } from '@/content/types'

const OFFSETS = [0, 44, 72, 44, 0, -44, -72, -44]

export function StepNode({ l, m, i, done, current }: { l: Lesson; m: Micro; i: number; done: boolean; current: boolean }) {
  const Icon = KIND_ICON[m.kind]
  const state = done ? 'done' : current ? 'now' : 'todo'
  return (
    <Link to={microHref(l, m)} className="node-wrap" style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }} aria-label={`${m.title}: ${m.hint}`}>
      <div className={`node k-${m.kind} ${state}`}>
        <span>{done ? <Check size={26} strokeWidth={3} /> : <Icon size={26} />}</span>
      </div>
      {current && <span className="chip sun">Seguí acá</span>}
      <span className="node-label">{m.title}</span>
    </Link>
  )
}
