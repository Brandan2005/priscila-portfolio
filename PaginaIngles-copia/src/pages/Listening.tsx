import { useMemo, useState } from 'react'
import { DialoguePlayer } from '@/components/DialoguePlayer'
import { Player } from '@/components/Player'
import { LEVELS, type Cefr } from '@/content/levels'
import { talks } from '@/content/listening'
import { jobById } from '@/content/jobs'
import type { Exercise } from '@/content/types'
import { useApp } from '@/lib/store'
import { shuffle } from '@/lib/text'

export function ListeningPage() {
  const profile = useApp((s) => s.profile)
  const rate = useApp((s) => s.settings.rate)
  const update = useApp((s) => s.updateSettings)
  const [lvl, setLvl] = useState<Cefr>(profile.level)
  const [run, setRun] = useState<Exercise[]>()
  const list = useMemo(() => talks.filter((t) => t.level === lvl), [lvl])
  const job = jobById(profile.job)
  const quiz = (): Exercise[] =>
    shuffle(list.flatMap((t) => [
      ...(t.questions ?? []).map((q): Exercise => ({ t: 'audioq', lines: t.lines, q: q.q, a: q.a, o: q.o })),
      ...t.lines.slice(0, 2).map((l): Exercise => ({ t: 'listen', s: l.en, es: l.es })),
    ])).slice(0, 8)
  if (run) return <Player items={run} lessonId="escucha" xp={15} onExit={() => setRun(undefined)} onDone={() => setRun(undefined)} />
  return (
    <div className="page">
      <div>
        <h1>Escucha</h1>
        <p className="muted">Escuchá, respondé qué dijeron y entrená el oído a distintas velocidades.</p>
      </div>
      <div className="tabs">
        {LEVELS.map((l) => <button key={l} className={`tab ${lvl === l ? 'on' : ''}`} onClick={() => setLvl(l)}>{l}</button>)}
      </div>
      <label className="field">Velocidad: {rate.toFixed(2)}
        <input type="range" min={0.5} max={1.2} step={0.05} value={rate} onChange={(e) => update({ rate: Number(e.target.value) })} />
      </label>
      <button className="btn" onClick={() => setRun(quiz())}>¿Qué dijeron? Hacer el desafío {lvl}</button>
      {list.map((t) => <DialoguePlayer key={t.title} d={t} />)}
      <h2>De tu rubro: {job.label}</h2>
      <DialoguePlayer d={job.talk} />
    </div>
  )
}
