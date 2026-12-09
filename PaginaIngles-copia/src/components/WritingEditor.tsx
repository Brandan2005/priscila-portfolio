import { useEffect, useMemo, useRef, useState } from 'react'
import { Eye, Save, Sparkles, Timer } from 'lucide-react'
import { withDeep, writingFeedback, type Feedback } from '@/lib/feedback'
import { deepIssues } from '@/lib/grammarCheck'
import { Verdict } from './Verdict'
import type { WritingTask } from '@/content/types'
import { writingCriteria } from '@/content/exams'
import { ask, hasAI } from '@/lib/ai'
import { useApp } from '@/lib/store'
import { countWords } from '@/lib/text'
import { checkWriting, connectorsUsed, repeatedWords } from '@/lib/writingCheck'

const AI_SYSTEM = `Sos profesora de inglés en Argentina y preparás para exámenes internacionales. Corregís a una alumna de nivel inicial.
Respondé en español rioplatense, breve y concreto, con este formato:
1. Una frase sobre qué salió bien.
2. Errores: lista "texto original → corrección: motivo".
3. Nota orientativa de 0 a 5 en Content, Communicative Achievement, Organisation y Language.
4. El texto corregido completo.`

export function WritingEditor({ task, onSaved, examMode }: { task: WritingTask; onSaved?: () => void; examMode?: boolean }) {
  const saveWriting = useApp((s) => s.saveWriting)
  const addXp = useApp((s) => s.addXp)
  const prev = useApp((s) => s.writings.find((w) => w.taskId === task.id))
  const [text, setText] = useState(prev?.text ?? '')
  const [checked, setChecked] = useState<string[]>(prev?.checks ?? [])
  const [review, setReview] = useState(false)
  const [result, setResult] = useState<Feedback>()
  const [model, setModel] = useState(false)
  const [ai, setAi] = useState<string | undefined>(prev?.feedback)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  const [left, setLeft] = useState<number>()
  const tick = useRef<number>(undefined)
  const words = countWords(text)
  const ok = words >= task.min && words <= task.max
  const issues = useMemo(() => (review ? checkWriting(text) : []), [review, text])
  const repeats = useMemo(() => (review ? repeatedWords(text) : []), [review, text])
  const links = useMemo(() => (review ? connectorsUsed(text) : []), [review, text])

  useEffect(() => () => window.clearInterval(tick.current), [])
  const startTimer = () => {
    setLeft(Math.max(5, Math.round(task.max / 8)) * 60)
    window.clearInterval(tick.current)
    tick.current = window.setInterval(() => setLeft((n) => (n && n > 0 ? n - 1 : 0)), 1000)
  }
  const save = () => {
    saveWriting({ id: prev?.id ?? `${task.id}-${Date.now()}`, taskId: task.id, title: task.title, text, words, at: Date.now(), feedback: ai, checks: checked })
    if (!prev) addXp(20)
    const first = writingFeedback(text, task)
    setResult(first)
    void deepIssues(text).then((x) => setResult((cur) => (cur === first ? withDeep(first, x) : cur)))
    setReview(true)
    setModel(!examMode)
  }
  const correct = async () => {
    setBusy(true)
    setErr(undefined)
    try {
      setAi(await ask(`Consigna: ${task.prompt}\nPalabras pedidas: ${task.min} a ${task.max}.\n\nTexto de la alumna:\n${text}`, AI_SYSTEM))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'La IA no respondió.')
    }
    setBusy(false)
  }

  return (
    <section className="card stack">
      <div className="row between">
        <h2>{task.title}</h2>
        <span className="chip sun">{task.min}–{task.max} palabras</span>
      </div>
      <p>{task.prompt}</p>
      <div className="stack" style={{ gap: 0 }}>
        {task.must.map((m) => (
          <label key={m} className="check-row small">
            <input type="checkbox" checked={checked.includes(m)} onChange={(e) => setChecked(e.target.checked ? [...checked, m] : checked.filter((x) => x !== m))} />
            {m}
          </label>
        ))}
      </div>
      <textarea className="textarea" value={text} onChange={(e) => { setText(e.target.value); setReview(false); setResult(undefined) }} placeholder="Escribí acá…" spellCheck={false} aria-label="Tu texto" />
      <div className="row between">
        <span className={`wc ${text ? (ok ? 'ok' : 'bad') : ''}`}>{words} <span className="small muted">palabras</span></span>
        {left !== undefined ? (
          <span className="chip tomato"><Timer size={14} /> {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
        ) : (
          <button className="btn alt sm" onClick={startTimer}><Timer size={16} /> Tiempo de examen</button>
        )}
      </div>
      <div className="row">
        <button className="btn sm" disabled={!text.trim()} onClick={() => setReview(true)}>Revisar errores típicos</button>
        {hasAI() && <button className="btn sm sun" disabled={!text.trim() || busy} onClick={() => void correct()}>
          <Sparkles size={16} /> {busy ? 'Corrigiendo…' : 'Corregir con IA'}
        </button>}
        {!examMode && task.model && <button className="btn alt sm" onClick={() => setModel(!model)}><Eye size={16} /> {model ? 'Ocultar' : 'Ver'} modelo</button>}
        <button className="btn alt sm" disabled={!text.trim()} onClick={save}><Save size={16} /> Terminar y ver devolución</button>
      </div>
      {result && <Verdict f={result} />}
      {result && onSaved && <button className="btn" onClick={onSaved}>Continuar</button>}
      {review && (
        <div className="stack">
          {issues.length === 0 ? (
            <div className="note green">No encontré errores típicos. Igual revisá que respondas todo lo que pide la consigna.</div>
          ) : (
            <div className="note tomato stack" style={{ gap: 6 }}>
              <b>Revisá esto ({issues.length})</b>
              {issues.map((i, k) => <div key={k} className="small"><b>{i.match}</b>: {i.msg}</div>)}
            </div>
          )}
          <div className="note sky small">
            <b>Conectores:</b> {links.length ? links.join(', ') : 'ninguno: sumá and, but, because, then'}
            {repeats.length > 0 && <div><b>Palabras repetidas:</b> {repeats.join(', ')}</div>}
          </div>
          <div className="small muted">
            Los exámenes evalúan: {writingCriteria.map((c) => c.name).join(', ')}.
          </div>
        </div>
      )}
      {err && <div className="note tomato">{err}</div>}
      {ai && <div className="note green small" style={{ whiteSpace: 'pre-wrap' }}>{ai}</div>}
      {model && <div className="note small" style={{ whiteSpace: 'pre-wrap' }}>{task.model}</div>}
    </section>
  )
}
