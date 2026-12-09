import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Mic, PenLine, FileQuestion } from 'lucide-react'
import { Say, Section, Tappable } from '@/components/ui'
import { AnswerCheck } from '@/components/AnswerCheck'
import { Player } from '@/components/Player'
import { WritingEditor } from '@/components/WritingEditor'
import { argentinaNotes, examGuides, examTips, examWriting, oralTopics } from '@/content/exams'
import type { Exercise, WritingTask } from '@/content/types'
import { useCourse, useSkipped } from '@/lib/courses'
import { activeUnits, describe, theoryTest } from '@/lib/exercises'
import { recognitionSupported, say } from '@/lib/speech'
import { useApp } from '@/lib/store'
import { sample } from '@/lib/text'

function Oral() {
  const course = useCourse()
  const skipped = useSkipped(course.id)
  const [qs, setQs] = useState<string[]>()
  const [i, setI] = useState(0)
  const [rec, setRec] = useState<MediaRecorder>()
  const [url, setUrl] = useState<string>()
  const [err, setErr] = useState<string>()
  const addExam = useApp((s) => s.addExam)
  const [scores, setScores] = useState<number[]>([])
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
  const start = () => {
    setScores([])
    const units = activeUnits(course, skipped)
    const fromLessons = units.flatMap((u) => u.lessons.flatMap((l) => l.speaking))
    const list = [...oralTopics.flatMap((t) => sample(t.questions, 1)), ...sample(fromLessons, 3)]
    setQs(list)
    setI(0)
    setUrl(undefined)
    say(list[0]!)
  }
  const record = async () => {
    setErr(undefined)
    if (rec) {
      rec.stop()
      setRec(undefined)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream)
      const chunks: Blob[] = []
      r.ondataavailable = (e) => chunks.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        setUrl(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })))
      }
      r.start()
      setRec(r)
    } catch {
      setErr('No pude usar el micrófono. Revisá el permiso del navegador.')
    }
  }
  if (!qs)
    return (
      <div className="card stack">
        <h2>Simulacro oral</h2>
        <p className="muted">El examinador te hace 8 preguntas en voz alta. Respondé con oraciones completas, grabate y escuchate después.</p>
        <button className="btn" onClick={start}><Mic size={18} /> Empezar simulacro</button>
        <h3>Temas frecuentes</h3>
        {oralTopics.map((t) => (
          <details key={t.title}>
            <summary><b>{t.title}</b></summary>
            {t.questions.map((q) => (
              <div key={q} className="line"><Say text={q} sm /><Tappable text={q} className="grow" /></div>
            ))}
          </details>
        ))}
      </div>
    )
  const q = qs[i]
  if (!q)
    return (
      <div className="card stack center">
        <h2>Terminaste el simulacro</h2>
        <div className="score-ring" style={{ background: 'var(--sun-l)', margin: '0 auto' }}>{avg}%</div>
        <p className="muted">{avg >= 80 ? '¡Muy bien! Respondiste con claridad.' : avg >= 50 ? 'Vas bien. Sumá detalles y revisá los errores marcados.' : 'A practicar: usá oraciones completas y agregá un ejemplo.'}</p>
        <button className="btn" onClick={() => { addExam({ id: String(Date.now()), kind: 'oral', title: 'Simulacro oral', score: qs.length, total: qs.length, at: Date.now() }); setQs(undefined) }}>Listo</button>
      </div>
    )
  return (
    <div className="card stack">
      <span className="kicker">Pregunta {i + 1} de {qs.length}</span>
      <p className="q"><Tappable text={q} /></p>
      <div className="row">
        <Say text={q} />
        <Say text={q} slow />
        <button className={`btn sm ${rec ? 'warn' : 'alt'}`} onClick={() => void record()}><Mic size={16} /> {rec ? 'Detener' : 'Grabar mi respuesta'}</button>
      </div>
      {url && <audio src={url} controls style={{ width: '100%' }} />}
      {err && <div className="note tomato">{err}</div>}
      {!recognitionSupported() && <p className="tiny muted">Tu navegador no tiene reconocimiento de voz; grabarte funciona igual.</p>}
      <AnswerCheck key={i} question={q} onNext={(sc) => { const n = i + 1; setScores((x) => [...x, sc]); setI(n); setUrl(undefined); if (qs[n]) say(qs[n]!) }} />
    </div>
  )
}

function Theory() {
  const course = useCourse()
  const skipped = useSkipped(course.id)
  const units = activeUnits(course, skipped)
  const [picked, setPicked] = useState<string[]>(() => units.map((u) => u.id))
  const [n, setN] = useState(30)
  const [run, setRun] = useState<Exercise[]>()
  const [result, setResult] = useState<{ s: number; t: number; wrong: Exercise[] }>()
  const addExam = useApp((s) => s.addExam)
  const history = useApp((s) => s.exams)
  if (run)
    return (
      <Player
        items={run}
        exam
        lessonId="parcial"
        xp={30}
        onExit={() => setRun(undefined)}
        onDone={(s, t, wrong) => {
          addExam({ id: String(Date.now()), kind: 'teoria', title: 'Teoría escrita', score: s, total: t, at: Date.now() })
          setResult({ s, t, wrong })
          setRun(undefined)
        }}
      />
    )
  const sel = units.filter((u) => picked.includes(u.id))
  return (
    <div className="card stack">
      <h2>Teoría escrita</h2>
      <p className="muted">Como en el parcial: sin correcciones hasta el final. Elegí las unidades que entran.</p>
      <div className="row">
        {units.map((u) => (
          <button key={u.id} className={`chip ${picked.includes(u.id) ? 'green' : ''}`} onClick={() => setPicked(picked.includes(u.id) ? picked.filter((x) => x !== u.id) : [...picked, u.id])}>
            {u.title}
          </button>
        ))}
      </div>
      <label className="field">Cantidad de preguntas
        <select className="select" value={n} onChange={(e) => setN(Number(e.target.value))}>
          {[15, 30, 50].map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </label>
      <button className="btn" disabled={!sel.length} onClick={() => setRun(theoryTest(sel, n))}><FileQuestion size={18} /> Empezar</button>
      {result && (
        <div className="note stack">
          <b>Resultado: {result.s} de {result.t} ({Math.round((result.s / result.t) * 100)}%)</b>
          {result.wrong.map((w, k) => <div key={k} className="small">{describe(w)}</div>)}
        </div>
      )}
      {history.filter((h) => h.kind === 'teoria').length > 0 && (
        <p className="small muted">
          Últimos: {history.filter((h) => h.kind === 'teoria').slice(0, 5).map((h) => `${Math.round((h.score / h.total) * 100)}%`).join(' · ')}
        </p>
      )}
    </div>
  )
}

function WritingExam() {
  const limits = useApp((s) => s.settings.writingLimits)
  const [task, setTask] = useState<WritingTask>()
  const custom = useMemo(
    () =>
      limits.filter((n) => ![50, 60, 100].includes(n)).map((n): WritingTask => ({
        id: `x-${n}`,
        title: `Writing de parcial: ${n} palabras`,
        kind: 'exam',
        prompt: 'Write about a special day in your life. Say when it was, where you were, who you were with and why it was special.',
        min: Math.round(n * 0.9),
        max: Math.round(n * 1.1),
        must: ['Cuándo', 'Dónde', 'Con quién', 'Por qué fue especial'],
      })),
    [limits],
  )
  if (task)
    return (
      <div className="stack">
        <button className="back" style={{ background: 'none', border: 0 }} onClick={() => setTask(undefined)}>Elegir otra consigna</button>
        <WritingEditor task={task} examMode />
      </div>
    )
  return (
    <div className="stack">
      {[...examWriting, ...custom].map((t) => (
        <button key={t.id} className="step" style={{ textAlign: 'left' }} onClick={() => setTask(t)}>
          <span className="step-ico"><PenLine size={20} /></span>
          <span className="grow"><b>{t.title}</b><br /><span className="small muted">{t.min}–{t.max} palabras</span></span>
        </button>
      ))}
    </div>
  )
}

export function ExamPage() {
  const [tab, setTab] = useState<'teoria' | 'oral' | 'writing' | 'guia'>('teoria')
  return (
    <div className="page">
      <div>
        <h1>Parciales y exámenes</h1>
        <p className="muted">Simulá las tres partes: oral, teoría escrita y writing.</p>
      </div>
      <div className="tabs">
        {([['teoria', 'Teoría'], ['oral', 'Oral'], ['writing', 'Writing'], ['guia', 'Guía']] as const).map(([k, l]) => (
          <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'teoria' && <Theory />}
      {tab === 'oral' && <Oral />}
      {tab === 'writing' && <WritingExam />}
      {tab === 'guia' && (
        <div className="stack lg">
          {examGuides.map((g) => (
            <Section key={g.id} title={g.title} right={<span className="chip sky">{g.cefr}</span>}>
              {g.note && <div className="note small">{g.note}</div>}
              <div className="grid2">
                {g.papers.map((p) => (
                  <div className="card flat stack" key={p.name} style={{ gap: 6 }}>
                    <div className="row between"><h3>{p.name}</h3><span className="chip">{p.weight}</span></div>
                    <span className="small muted">{p.time}</span>
                    <ul className="small">{p.parts.map((x) => <li key={x}>{x}</li>)}</ul>
                  </div>
                ))}
              </div>
            </Section>
          ))}
          <Section title="En Argentina">
            <div className="card flat"><ul>{argentinaNotes.map((n) => <li key={n}>{n}</li>)}</ul></div>
          </Section>
          <Section title="Consejos">
            <div className="grid2">
              {examTips.map((t) => (
                <div className="card flat" key={t.title}><h3>{t.title}</h3><p className="small muted">{t.body}</p></div>
              ))}
            </div>
          </Section>
          <p className="tiny muted">
            Formatos orientativos: confirmá siempre los datos con tu centro de examen.
          </p>
        </div>
      )}
      <Link className="btn alt" to="/writing">Ver todas las consignas de writing</Link>
    </div>
  )
}
