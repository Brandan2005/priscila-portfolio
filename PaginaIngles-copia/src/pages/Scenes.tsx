import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Play, Sparkles } from 'lucide-react'
import { HelpWord } from '@/components/HelpWord'
import { Verdict } from '@/components/Verdict'
import { answerFeedback, type Feedback } from '@/lib/feedback'
import { SceneArt } from '@/components/SceneArt'
import { Back, Say, Tappable } from '@/components/ui'
import { bandOf } from '@/content/jobs'
import { scenes } from '@/content/scenes'
import { ask, hasAI } from '@/lib/ai'
import { sayAsync, stopSpeech } from '@/lib/speech'
import { useApp } from '@/lib/store'
import { countWords } from '@/lib/text'
import { checkWriting } from '@/lib/writingCheck'

export function ScenesPage() {
  const group = useApp((x) => x.profile.group)
  const mine = scenes.filter((s) => !s.ages || s.ages.includes(group))
  const [level, setLevel] = useState<string>('Todas')
  const levels = ['Todas', ...new Set(mine.map((s) => s.level))]
  const list = mine.filter((s) => level === 'Todas' || s.level === level)
  return (
    <div className="page">
      <div>
        <h1>Escenas</h1>
        <p className="muted">Mirá la historia, escuchala y después contá vos qué pasó. Sirve para el oral y el writing.</p>
      </div>
      <div className="tabs">
        {levels.map((l) => <button key={l} className={`tab ${l === level ? 'on' : ''}`} onClick={() => setLevel(l)}>{l}</button>)}
      </div>
      <div className="grid2">
        {list.map((s) => (
          <Link key={s.id} to={`/escenas/${s.id}`} className="card scene-card">
            <SceneArt frame={s.frames[0]!} still />
            <div className="row between"><b>{s.title}</b><span className="chip sky">{s.level}</span></div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function ScenePage() {
  const { id } = useParams()
  const s = scenes.find((x) => x.id === id)
  const level = useApp((x) => x.profile.level)
  const addXp = useApp((x) => x.addXp)
  const band = bandOf(level)
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [phase, setPhase] = useState<'watch' | 'ask' | 'tell'>('watch')
  const [ans, setAns] = useState<Record<number, string>>({})
  const [text, setText] = useState('')
  const [model, setModel] = useState(false)
  const [result, setResult] = useState<Feedback>()
  const [ai, setAi] = useState<string>()
  const stop = useRef(false)
  const issues = useMemo(() => (text.trim() ? checkWriting(text) : []), [text])
  useEffect(() => () => { stop.current = true; stopSpeech() }, [])
  if (!s) return <div className="page empty">No encontré esa escena.</div>
  const f = s.frames[i]!
  const playAll = async () => {
    stop.current = false
    setPlaying(true)
    for (let k = 0; k < s.frames.length && !stop.current; k++) {
      setI(k)
      await sayAsync(s.frames[k]!.caption)
      await new Promise((ok) => setTimeout(ok, 700))
    }
    setPlaying(false)
    if (!stop.current) setPhase('ask')
  }
  return (
    <div className="page">
      <Back to="/escenas" label="Escenas" />
      <h1>{s.title}</h1>
      <div className="player-cinema">
        <div className="story-bars" aria-hidden="true">
          {s.frames.map((_, k) => <i key={k} className={k < i ? 'past' : k === i && playing ? 'now' : k === i ? 'past' : ''}><b /></i>)}
        </div>
        <button className="cinema-tap" aria-label="Siguiente plano" onClick={() => { if (!playing && i < s.frames.length - 1) setI(i + 1) }}><SceneArt key={i} frame={f} /></button>
        <div className="subtitle"><span><Tappable text={f.caption} /></span></div>
      </div>
      {phase === 'watch' && (
        <>
          <div className="row between">
            <button className="icon-btn" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Anterior"><ChevronLeft size={20} /></button>
            <button className="btn" disabled={playing} onClick={() => void playAll()}><Play size={18} /> {playing ? 'Reproduciendo…' : 'Ver con audio'}</button>
            <button className="icon-btn" disabled={i === s.frames.length - 1} onClick={() => setI(i + 1)} aria-label="Siguiente"><ChevronRight size={20} /></button>
          </div>
          <button className="btn alt" onClick={() => { stopSpeech(); setPhase('ask') }}>Ya la vi: ¿qué pasó?</button>
        </>
      )}
      {phase === 'ask' && (
        <div className="stack">
          {s.q.map((q, k) => (
            <div key={k} className="stack">
              <b>{q.q}</b>
              <div className="opts">
                {q.o.map((o) => (
                  <button key={o} className={`opt ${ans[k] === o ? (o === q.a ? 'right' : 'wrong') : ''}`} onClick={() => setAns({ ...ans, [k]: o })}>{o}</button>
                ))}
              </div>
              {ans[k] && <div className={`note small ${ans[k] === q.a ? 'green' : 'tomato'}`}>{ans[k] === q.a ? '¡Correcto!' : `No es así. La respuesta es: ${q.a}.`}</div>}
            </div>
          ))}
          <button className="btn" onClick={() => setPhase('tell')}>Ahora contalo vos</button>
        </div>
      )}
      {phase === 'tell' && (
        <div className="stack">
          <h2>What happened?</h2>
          <p className="muted">Contalo con tus palabras, en voz alta o por escrito.</p>
          <div className="row">{s.help.map((w) => <span key={w} className="chip sky"><Tappable text={w} /></span>)}</div>
          <HelpWord />
          <textarea className="textarea" style={{ minHeight: 130 }} value={text} onChange={(e) => { setText(e.target.value); setResult(undefined) }} placeholder="First, …" aria-label="Tu relato" />
          <div className="row between">
            <span className="small muted">{countWords(text)} palabras</span>
            <div className="row">
              {hasAI() && <button className="btn sun sm" disabled={!text.trim()} onClick={() => { setAi('Leyendo…'); ask(`Story: ${s.frames.map((x) => x.caption).join(' ')}\nA student (${level}) retold it: ${text}\nIn three short lines, say what is good and correct any mistakes.`).then(setAi).catch(() => setAi('La IA no respondió.')) }}><Sparkles size={16} /> Opinión de la IA</button>}
              <button className="btn sm" disabled={!text.trim()} onClick={() => { setResult(answerFeedback(text, s.frames.map((x) => x.caption).join(' '), s.retell[band])); setModel(true); addXp(10) }}>Ver devolución</button>
            </div>
          </div>
          {result && <Verdict f={result} />}
          {!result && issues.length > 0 && <div className="note tomato small">{issues.slice(0, 5).map((x, k) => <div key={k}><b>{x.match}</b>: {x.msg}</div>)}</div>}
          {ai && <div className="note green small" style={{ whiteSpace: 'pre-wrap' }}>{ai}</div>}
          {model && <div className="note row nowrap" style={{ alignItems: 'flex-start' }}><Say text={s.retell[band]} sm /><Tappable text={s.retell[band]} /></div>}
        </div>
      )}
    </div>
  )
}
