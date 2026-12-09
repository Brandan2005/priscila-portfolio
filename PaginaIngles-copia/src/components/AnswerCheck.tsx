import { useState } from 'react'
import { Mic } from 'lucide-react'
import { answerFeedback, withDeep, type Feedback } from '@/lib/feedback'
import { deepIssues } from '@/lib/grammarCheck'
import { listenOnce, recognitionSupported } from '@/lib/speech'
import { countWords } from '@/lib/text'
import { Say, Tappable } from './ui'
import { Verdict } from './Verdict'

/** Respuesta abierta, hablada o escrita, siempre con devolución antes de seguir. */
export function AnswerCheck({ question, model, onNext, next = 'Siguiente pregunta' }: { question: string; model?: string; onNext: (score: number) => void; next?: string }) {
  const [text, setText] = useState('')
  const [mic, setMic] = useState(false)
  const [f, setF] = useState<Feedback>()
  const talk = async () => {
    setMic(true)
    try {
      const heard = await listenOnce().promise
      if (heard[0]) setText((t) => `${t} ${heard[0]}`.trim())
    } catch { /* sin permiso: sigue por escrito */ }
    setMic(false)
  }
  return (
    <div className="stack">
      <textarea className="textarea" style={{ minHeight: 110 }} value={text} onChange={(e) => { setText(e.target.value); setF(undefined) }} placeholder="Tu respuesta en inglés" aria-label="Tu respuesta" />
      <div className="row between">
        <span className="small muted">{countWords(text)} palabras</span>
        {recognitionSupported() && <button className={`btn sm ${mic ? 'warn' : 'alt'}`} onClick={() => void talk()}><Mic size={16} /> Hablar</button>}
      </div>
      {!f && <button className="btn" disabled={!text.trim()} onClick={() => {
        const first = answerFeedback(text, question, model)
        setF(first)
        void deepIssues(text).then((x) => setF((cur) => (cur === first ? withDeep(first, x) : cur)))
      }}>Ver devolución</button>}
      {f && <Verdict f={f} />}
      {f && model && <div className="note row nowrap" style={{ alignItems: 'flex-start' }}><Say text={model} sm /><span className="grow"><span className="kicker">Una respuesta posible</span><br /><Tappable text={model} /></span></div>}
      {f && <button className="btn" onClick={() => { const s = f.score; setText(''); setF(undefined); onNext(s) }}>{next}</button>}
    </div>
  )
}
