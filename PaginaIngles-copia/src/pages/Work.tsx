import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnswerCheck } from '@/components/AnswerCheck'
import { DialoguePlayer } from '@/components/DialoguePlayer'
import { Player } from '@/components/Player'
import { Say, Section, Tappable } from '@/components/ui'
import { bandOf, interview, jobById, jobs, selfIntro } from '@/content/jobs'
import type { Exercise } from '@/content/types'
import { say } from '@/lib/speech'
import { useApp } from '@/lib/store'
import { sample, shuffle } from '@/lib/text'

function Interview() {
  const level = useApp((s) => s.profile.level)
  const band = bandOf(level)
  const [i, setI] = useState(0)
  const q = interview[i]!
  useEffect(() => {
    say(q.q)
  }, [q])
  return (
    <div className="card stack">
      <span className="kicker">Pregunta {i + 1} de {interview.length}</span>
      <p className="q"><Tappable text={q.q} /></p>
      <p className="small muted">{q.tip}</p>
      <div className="row"><Say text={q.q} /></div>
      <AnswerCheck key={i} question={q.q} model={q.answers[band]} onNext={() => setI((i + 1) % interview.length)} />
    </div>
  )
}

export function WorkPage() {
  const { profile, setProfile, addCards } = useApp()
  const job = jobById(profile.job)
  const band = bandOf(profile.level)
  const [tab, setTab] = useState<'rubro' | 'intro' | 'entrevista'>('rubro')
  const [run, setRun] = useState<Exercise[]>()
  const [f, setF] = useState({ name: profile.name, job: '', years: '', goal: '' })
  const text = useMemo(() => selfIntro(f, band), [f, band])
  const quiz = (): Exercise[] => {
    const ws = job.words
    return shuffle([
      ...sample(ws, 5).map((w): Exercise => {
        const o = sample(ws.filter((x) => x !== w), 2).map((x) => x.es)
        return { t: 'mc', q: `¿Qué significa «${w.w}»?`, a: w.es, o: shuffle([w.es, ...o]) }
      }),
      ...sample(job.phrases, 4).map((p): Exercise => ({ t: 'order', s: p.en, es: p.es })),
      ...sample(job.phrases, 3).map((p): Exercise => ({ t: 'speak', s: p.en, es: p.es })),
      ...job.talk.lines.slice(0, 2).map((l): Exercise => ({ t: 'listen', s: l.en, es: l.es })),
    ])
  }
  if (run) return <Player items={run} lessonId={job.id} xp={15} onExit={() => setRun(undefined)} onDone={() => setRun(undefined)} />
  return (
    <div className="page">
      <Link to="/trabajo/entrevista" className="promo"><span className="grow"><b>Entrevista completa de 2 horas</b><br /><span className="small">Todas las etapas, del saludo al mail de agradecimiento.</span></span></Link>
      <div>
        <h1>Inglés para tu trabajo</h1>
        <p className="muted">{job.why}</p>
      </div>
      <label className="field">Mi rubro
        <select className="select" value={job.id} onChange={(e) => setProfile({ job: e.target.value })}>
          {jobs.map((j) => <option key={j.id} value={j.id}>{j.label}</option>)}
        </select>
      </label>
      <div className="tabs">
        {([['rubro', 'Mi rubro'], ['intro', 'Presentarme'], ['entrevista', 'Entrevista']] as const).map(([k, l]) => (
          <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'rubro' && (
        <div className="stack lg">
          <div className="card stack">
            <h2>Misiones</h2>
            {job.mission.map((m) => (
              <Link key={m} to="/tutor" className="step" state={{ scenario: m }}><span className="grow"><b>{m}</b></span><span className="chip sky">Practicar</span></Link>
            ))}
          </div>
          <button className="btn" onClick={() => setRun(quiz())}>Practicar palabras y frases de {job.label}</button>
          <DialoguePlayer d={job.talk} />
          <Section title="Palabras" right={<button className="btn alt sm" onClick={() => addCards(job.words, job.id)}>Sumar al repaso</button>}>
            <div className="card flat">
              {job.words.map((w) => (
                <div key={w.w} className="line" style={{ alignItems: 'center' }}>
                  <Say text={w.w} sm />
                  <span className="grow"><b>{w.w}</b> {w.ipa && <span className="ipa">/{w.ipa}/</span>}</span>
                  <span className="small">{w.es}</span>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Frases">
            <div className="card flat">
              {job.phrases.map((p) => (
                <div key={p.en} className="line"><Say text={p.en} sm /><div className="grow"><Tappable text={p.en} className="en" /><div className="small muted">{p.es}</div></div></div>
              ))}
            </div>
          </Section>
        </div>
      )}
      {tab === 'intro' && (
        <div className="card stack">
          <h2>Tu presentación en nivel {profile.level}</h2>
          <p className="small muted">Completá en inglés. A medida que subas de nivel, la presentación se vuelve más sofisticada.</p>
          <div className="grid2">
            <label className="field">Nombre<input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
            <label className="field">Trabajo (con a/an)<input className="input" placeholder="a software developer" value={f.job} onChange={(e) => setF({ ...f, job: e.target.value })} /></label>
            <label className="field">Años de experiencia<input className="input" placeholder="five" value={f.years} onChange={(e) => setF({ ...f, years: e.target.value })} /></label>
            <label className="field">Qué querés lograr<input className="input" placeholder="work with international clients" value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })} /></label>
          </div>
          <div className="note green row nowrap" style={{ alignItems: 'flex-start' }}><Say text={text} sm /><Tappable text={text} /></div>
          <button className="btn alt sm" style={{ alignSelf: 'flex-start' }} onClick={() => setRun([{ t: 'speak', s: text }])}>Practicar en voz alta</button>
        </div>
      )}
      {tab === 'entrevista' && <Interview />}
    </div>
  )
}
