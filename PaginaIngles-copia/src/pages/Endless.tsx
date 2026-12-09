import { useMemo, useState } from 'react'
import { Infinity as Forever } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LEVELS } from '@/content/levels'
import { Mascot } from '@/components/Mascot'
import { Player } from '@/components/Player'
import { Back } from '@/components/ui'
import { useCourse } from '@/lib/courses'
import { endlessRound, nextLevel } from '@/lib/endless'
import { microSteps } from '@/lib/microPath'
import { useApp } from '@/lib/store'

export function EndlessPage() {
  const { level, group } = useApp((s) => s.profile)
  const rounds = useApp((s) => s.endless)
  const addRound = useApp((s) => s.addEndless)
  const mistakes = useApp((s) => s.mistakes)
  const course = useCourse()
  const book = useMemo(() => (course.source === 'import' ? course.units.flatMap((u) => u.lessons).flatMap(microSteps).flatMap((m) => m.items ?? []) : []), [course])
  const [now, setNow] = useState(level)
  const [playing, setPlaying] = useState(0)
  const [last, setLast] = useState<string>()
  const items = useMemo(() => (playing ? endlessRound(now, group, Object.values(mistakes).map((m) => m.ex), book) : []), [playing, now, group, mistakes, book])
  if (playing)
    return (
      <Player
        key={playing}
        items={items}
        lessonId="sin-fin"
        xp={12}
        title={`Ronda ${rounds + 1} · ${now}`}
        onExit={() => setPlaying(0)}
        onDone={(s, t) => {
          addRound()
          const n = nextLevel(now, s, t)
          setLast(n === now ? `Seguís en ${now}.` : `La próxima ronda es ${n}.`)
          setNow(n)
          setPlaying(0)
        }}
      />
    )
  return (
    <div className="page">
      <Back to="/practicar" label="Practicar" />
      <section className="hero">
        <div className="hero-pimbi"><Mascot mood="happy" size={84} /></div>
        <div className="stack">
          <span className="kicker" style={{ color: '#f2b632' }}><Forever size={14} /> Sin fin</span>
          <h1>{rounds} rondas</h1>
          <p style={{ color: '#d5dfd9' }}>Nunca se termina: te va mezclando ejercicios y sube o baja según cómo te va. Nivel {now}.{book.length > 0 && ` Usa también tu ${course.title}.`}</p>
          {last && <p style={{ color: '#fff' }}>{last}</p>}
          {LEVELS.indexOf(now) > LEVELS.indexOf(level) && <Link className="btn alt sm" to="/nivel">Vas por encima de tu nivel: medilo de nuevo</Link>}
          <div className="row"><button className="btn sun" onClick={() => setPlaying(Date.now())}>{rounds ? 'Otra ronda' : 'Empezar'}</button></div>
        </div>
      </section>
    </div>
  )
}
