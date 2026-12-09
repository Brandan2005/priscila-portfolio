import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Back, Say, Section, Table, Tappable } from '@/components/ui'
import { useSheet } from '@/lib/sheet'
import { Player } from '@/components/Player'
import { DialoguePlayer } from '@/components/DialoguePlayer'
import { WritingEditor } from '@/components/WritingEditor'
import { findLesson, useCourse } from '@/lib/courses'
import { listenSession, practiceSession, speakSession } from '@/lib/exercises'
import { microSteps } from '@/lib/microPath'
import { recognitionSupported, say } from '@/lib/speech'
import { useApp, type StepKey } from '@/lib/store'
import { shuffle } from '@/lib/text'
import type { Exercise, Lesson, Word } from '@/content/types'

function useLesson(): Lesson | undefined {
  const { id = '' } = useParams()
  return findLesson(useCourse(), id)?.lesson
}

function StepFrame({ l, title, step, children, doneLabel = 'Listo, ya lo vi' }: { l: Lesson; title: string; step?: StepKey; children: React.ReactNode; doneLabel?: string }) {
  const nav = useNavigate()
  const setStep = useApp((s) => s.setStep)
  const addXp = useApp((s) => s.addXp)
  return (
    <div className="page">
      <Back to="/curso" label="Curso" />
      <h1>{title}</h1>
      {children}
      {step && (
        <button
          className="btn"
          onClick={() => {
            setStep(l.id, step)
            addXp(5)
            nav('/curso')
          }}
        >
          <Check size={18} /> {doneLabel}
        </button>
      )}
    </div>
  )
}

/** Un paso corto del camino: una tanda de ejercicios. */
export function MicroStep() {
  const { key } = useParams()
  const l = useLesson()
  const nav = useNavigate()
  const setStep = useApp((s) => s.setStep)
  const m = l && microSteps(l).find((x) => x.key === key)
  const items = useMemo(() => shuffle(m?.items ?? []), [m])
  if (!l || !m) return <div className="page empty">No encontré ese paso.</div>
  if (m.task) {
    return (
      <div className="page">
        <Back to="/curso" label="Curso" />
        <WritingEditor task={m.task} onSaved={() => { setStep(l.id, m.key); nav('/curso') }} />
      </div>
    )
  }
  return (
    <Player
      items={items}
      lessonId={l.id}
      xp={10}
      title={m.title}
      rule={l.grammar[0]?.summary}
      onExit={() => nav('/curso')}
      onDone={(s, t) => {
        setStep(l.id, m.key, Math.max(1, Math.round((s / Math.max(t, 1)) * 100)))
        nav('/curso')
      }}
    />
  )
}

export function GrammarStep() {
  const l = useLesson()
  if (!l) return null
  return (
    <StepFrame l={l} title="Gramática" step="learn">
      {l.grammar.map((g) => (
        <section key={g.id} className="card stack">
          <h2>{g.title}</h2>
          <p>{g.summary}</p>
          <ul>{g.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          {g.tables?.map((t, i) => <Table key={i} head={t.head} rows={t.rows} />)}
          <h3>Ejemplos</h3>
          {g.examples.map((e) => (
            <div key={e.en} className="line">
              <Say text={e.en} sm />
              <div className="grow">
                <Tappable text={e.en} className="en" />
                <div className="small muted">{e.es}</div>
              </div>
            </div>
          ))}
          {g.errors && g.errors.length > 0 && (
            <>
              <h3>Errores típicos</h3>
              {g.errors.map((e) => (
                <div key={e.bad} className="stack" style={{ gap: 2 }}>
                  <div className="err-row"><span className="bad">{e.bad}</span><span className="good">{e.good}</span></div>
                  <span className="small muted">{e.why}</span>
                </div>
              ))}
            </>
          )}
        </section>
      ))}
    </StepFrame>
  )
}

function Flashcards({ ws, onClose }: { ws: Word[]; onClose: () => void }) {
  const deck = useMemo(() => shuffle(ws), [ws])
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const w = deck[i]
  useEffect(() => {
    if (w) say(w.w)
  }, [w])
  if (!w) return <button className="btn" onClick={onClose}>Terminé</button>
  return (
    <div className="stack">
      <p className="center muted small">{i + 1} de {deck.length}</p>
      <div className="card flash" onClick={() => setFlip(!flip)}>
        <span className="big">{flip ? w.es : w.w}</span>
        {!flip && w.ipa && <span className="ipa">/{w.ipa}/</span>}
        {flip && w.ex && <span className="muted">{w.ex}</span>}
        <span className="tiny muted">Tocá para {flip ? 'ver en inglés' : 'ver la traducción'}</span>
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Say text={w.w} />
        <Say text={w.w} slow />
        <button className="btn" onClick={() => { setFlip(false); setI(i + 1) }}>Siguiente</button>
      </div>
    </div>
  )
}

export function VocabStep() {
  const l = useLesson()
  const addCards = useApp((s) => s.addCards)
  const showIpa = useApp((s) => s.settings.showIpa)
  const open = useSheet((s) => s.open)
  const [cards, setCards] = useState(false)
  const all = useMemo(() => l?.vocab.flatMap((v) => v.words).filter((w) => w.es) ?? [], [l])
  useEffect(() => {
    if (l) addCards(all, l.id)
  }, [l, all, addCards])
  if (!l) return null
  return (
    <StepFrame l={l} title="Vocabulario" step="vocab">
      <div className="row">
        <button className="btn alt sm" onClick={() => setCards(!cards)}>{cards ? 'Ver lista' : 'Modo tarjetas'}</button>
        <span className="small muted">Estas {all.length} palabras ya entraron a tu repaso.</span>
      </div>
      {cards ? (
        <Flashcards ws={all} onClose={() => setCards(false)} />
      ) : (
        l.vocab.map((s) => (
          <Section key={s.title} title={s.title}>
            <div className="card flat">
              {s.words.map((w) => (
                <div key={w.w} className="line" style={{ alignItems: 'center' }}>
                  <Say text={w.w.replace(' – ', ', ')} sm />
                  <div className="grow">
                    <b>{w.w}</b> {showIpa && w.ipa && <span className="ipa">/{w.ipa}/</span>}
                    {w.ex && <div className="small muted">{w.ex}</div>}
                  </div>
                  {w.es ? <span className="small" style={{ textAlign: 'right' }}>{w.es}</span> : <button className="chip sky" onClick={() => open(w.w)}>Traducir</button>}
                </div>
              ))}
            </div>
          </Section>
        ))
      )}
      {l.phrases.length > 0 && !cards && (
        <Section title="Frases para aprender">
          <div className="card flat">
            {l.phrases.map((p) => (
              <div key={p.en} className="line">
                <Say text={p.en} sm />
                <div className="grow">
                  <Tappable text={p.en} className="en" />
                  <div className="small muted">{p.es}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
    </StepFrame>
  )
}

export function SoundsStep() {
  const l = useLesson()
  const [run, setRun] = useState<Exercise[]>()
  if (!l) return null
  if (run) return <Player items={run} lessonId={l.id} xp={10} onExit={() => setRun(undefined)} onDone={() => setRun(undefined)} />
  return (
    <StepFrame l={l} title="Pronunciación" step="sounds">
      <p className="muted">Escuchá cada palabra y después probá decirla: te avisamos si se entendió.</p>
      {recognitionSupported() && <button className="btn sun" onClick={() => setRun(l.sounds.flatMap((s) => s.words).filter((w) => !w.includes('_')).slice(0, 8).map((s): Exercise => ({ t: 'speak', s })))}>Probar mi pronunciación</button>}
      {l.sounds.map((s) => (
        <section className="card stack" key={s.title}>
          <h3>{s.title}</h3>
          {s.note && <p className="small muted">{s.note}</p>}
          <div className="row">
            {s.words.map((w) => (
              <button key={w} className="chip sky" onClick={() => say(w.replace(/_/g, ' '))}>{w.replace(/_/g, ' ‿ ')}</button>
            ))}
          </div>
        </section>
      ))}
    </StepFrame>
  )
}

function usePlayerStep(l: Lesson | undefined, step: StepKey, build: (l: Lesson) => Exercise[]) {
  const nav = useNavigate()
  const setStep = useApp((s) => s.setStep)
  const [items] = useState(() => (l ? build(l) : []))
  return {
    items,
    onExit: () => nav('/curso'),
    onDone: (s: number, t: number) => {
      if (l) setStep(l.id, step, Math.max(1, Math.round((s / Math.max(t, 1)) * 100)))
      nav('/curso')
    },
  }
}

export function PracticeStep() {
  const l = useLesson()
  const p = usePlayerStep(l, 'practice', (x) => practiceSession(x, 14))
  if (!l) return null
  return <Player {...p} lessonId={l.id} xp={15} rule={l.grammar[0]?.summary} />
}

export function ListenStep() {
  const l = useLesson()
  const [run, setRun] = useState<Exercise[]>()
  const setStep = useApp((s) => s.setStep)
  if (!l) return null
  if (run) return <Player items={run} lessonId={l.id} xp={15} onExit={() => setRun(undefined)} onDone={(s, t) => { setStep(l.id, 'listen', Math.max(1, Math.round((s / t) * 100))); setRun(undefined) }} />
  return (
    <StepFrame l={l} title="Listening">
      {l.dialogues.map((d) => <DialoguePlayer key={d.title} d={d} />)}
      <button className="btn" onClick={() => setRun(listenSession(l))}>Hacer dictado y escucha</button>
    </StepFrame>
  )
}

export function SpeakStep() {
  const l = useLesson()
  const [run, setRun] = useState<Exercise[]>()
  const setStep = useApp((s) => s.setStep)
  if (!l) return null
  if (run) return <Player items={run} lessonId={l.id} xp={15} onExit={() => setRun(undefined)} onDone={() => { setStep(l.id, 'speak'); setRun(undefined) }} />
  return (
    <StepFrame l={l} title="Speaking">
      <button className="btn" onClick={() => setRun(speakSession(l))}>Repetir frases en voz alta</button>
      <section className="card stack">
        <h2>Preguntas para responder</h2>
        <p className="small muted">Respondé con oraciones completas y agregá un detalle, como en el oral.</p>
        {l.speaking.map((q) => (
          <div key={q} className="line">
            <Say text={q} sm />
            <Tappable text={q} className="en grow" />
          </div>
        ))}
      </section>
    </StepFrame>
  )
}

export function WriteStep() {
  const l = useLesson()
  const setStep = useApp((s) => s.setStep)
  if (!l) return null
  return (
    <StepFrame l={l} title="Writing">
      {l.writing.map((t) => <WritingEditor key={t.id} task={t} onSaved={() => setStep(l.id, 'write')} />)}
    </StepFrame>
  )
}
