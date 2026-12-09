import { useEffect, useState } from 'react'
import { Check, Timer } from 'lucide-react'
import { AnswerCheck } from '@/components/AnswerCheck'
import { HelpWord } from '@/components/HelpWord'
import { Back, Bar, Say, Tappable } from '@/components/ui'
import { interviewStages, interviewTotal, type Stage } from '@/content/interview'
import { say } from '@/lib/speech'
import { useApp } from '@/lib/store'

const LESSON = 'entrevista'

function Run({ stage, onExit }: { stage: Stage; onExit: () => void }) {
  const steps = useApp((s) => s.progress[LESSON]?.steps)
  const setStep = useApp((s) => s.setStep)
  const addXp = useApp((s) => s.addXp)
  const first = Math.max(0, stage.q.findIndex((_, i) => !steps?.[`${stage.id}-${i}`]))
  const [i, setI] = useState(first)
  const q = stage.q[i]!
  useEffect(() => { say(q.q) }, [q])
  const next = (score: number) => {
    setStep(LESSON, `${stage.id}-${i}`, Math.max(1, score))
    addXp(5)
    if (i + 1 < stage.q.length) setI(i + 1)
    else onExit()
  }
  return (
    <div className="page">
      <button className="back" style={{ background: 'none', border: 0, padding: 0 }} onClick={onExit}>Volver a las etapas</button>
      <span className="kicker">{stage.title} · {i + 1} de {stage.q.length}</span>
      <Bar value={((i + 1) / stage.q.length) * 100} />
      <div className="card stack">
        <p className="q"><Tappable text={q.q} /></p>
        <div className="row"><Say text={q.q} /><Say text={q.q} slow label="Escuchar despacio" /></div>
        <p className="small muted">{q.tip}</p>
      </div>
      <AnswerCheck key={`${stage.id}-${i}`} question={q.q} model={q.model} onNext={next} />
      <HelpWord />
    </div>
  )
}

export function InterviewSimPage() {
  const [stage, setStage] = useState<Stage>()
  const steps = useApp((s) => s.progress[LESSON]?.steps) ?? {}
  const done = Object.keys(steps).length
  if (stage) return <Run stage={stage} onExit={() => setStage(undefined)} />
  const minutes = interviewStages.reduce((a, s) => a + s.minutes, 0)
  return (
    <div className="page">
      <Back to="/trabajo" label="Trabajo" />
      <div>
        <h1>Entrevista completa</h1>
        <p className="muted">Un simulacro de punta a punta: {interviewStages.length} etapas y {interviewTotal} preguntas, para unas 2 horas de práctica. Escuchá, respondé hablando o escribiendo y compará con un ejemplo. Podés hacerla por partes.</p>
      </div>
      <div className="stack" style={{ gap: 6 }}><b>{done} de {interviewTotal} preguntas · unos {minutes} min</b><Bar value={(done / interviewTotal) * 100} sun /></div>
      <div className="steps">
        {interviewStages.map((s) => {
          const n = s.q.filter((_, i) => steps[`${s.id}-${i}`]).length
          const full = n === s.q.length
          return (
            <button key={s.id} className={`step ${full ? 'done' : ''}`} style={{ textAlign: 'left' }} onClick={() => setStage(s)}>
              <span className="step-ico">{full ? <Check size={20} /> : <Timer size={20} />}</span>
              <span className="grow"><b>{s.title}</b><br /><span className="small muted">{n} de {s.q.length} · {s.minutes} min · {s.intro}</span></span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
