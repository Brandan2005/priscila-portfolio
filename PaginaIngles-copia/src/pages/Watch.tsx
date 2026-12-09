import { Back } from '@/components/ui'
import { bandOf } from '@/content/jobs'
import { LEVELS } from '@/content/levels'
import { watchList, watchTips } from '@/content/watch'
import { useApp } from '@/lib/store'

export function WatchPage() {
  const { level, group } = useApp((s) => s.profile)
  const i = LEVELS.indexOf(level)
  const mine = watchList.filter((w) => w.ages.includes(group))
  const now = mine.filter((w) => Math.abs(LEVELS.indexOf(w.from) - i) <= 1 && LEVELS.indexOf(w.from) <= i + 1)
  const later = mine.filter((w) => !now.includes(w) && LEVELS.indexOf(w.from) > i)
  const card = (w: (typeof mine)[number]) => (
    <div key={w.title} className="card flat stack" style={{ gap: 4 }}>
      <div className="row between"><b>{w.title}</b><span className="chip sky">{w.from}</span></div>
      <span className="small muted">{w.kind}</span>
      <span className="small">{w.why}</span>
    </div>
  )
  return (
    <div className="page">
      <Back to="/" label="Volver" />
      <div>
        <h1>Mirar y aprender</h1>
        <p className="muted">Series y películas para tu nivel ({level}). Revisá la clasificación por edad y dónde se pueden ver en tu país.</p>
      </div>
      <div className="note small">{watchTips[bandOf(level)]}</div>
      <div className="grid2">{now.map(card)}</div>
      {later.length > 0 && <><h2>Para cuando subas de nivel</h2><div className="grid2">{later.map(card)}</div></>}
    </div>
  )
}
