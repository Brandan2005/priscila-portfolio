/* Actividades como las de los libros: textos con banco, tablas, clasificar, rodear y más. */
import { useEffect, useMemo, useState } from 'react'
import { Volume2 } from 'lucide-react'
import type { Exercise } from '@/content/types'
import { say } from '@/lib/speech'
import { normalize, shuffle } from '@/lib/text'

interface Result { ok: boolean; correct?: string; why?: string }
type Base = { locked: boolean; setCheck: (fn: (() => Result) | null) => void }
type Of<T extends Exercise['t']> = Base & { ex: Extract<Exercise, { t: T }> }

const same = (a = '', b = '') => normalize(a) === normalize(b)

function Hear({ text }: { text: string }) {
  return <button className="btn alt" onClick={() => say(text)}><Volume2 size={18} /> Escuchar</button>
}

export function Cloze({ ex, locked, setCheck }: Of<'cloze'>) {
  const bank = useMemo(() => shuffle(ex.bank), [ex])
  const [fill, setFill] = useState<(string | undefined)[]>(() => ex.answers.map(() => undefined))
  const full = fill.every(Boolean)
  useEffect(() => {
    setCheck(full ? () => ({ ok: ex.answers.every((a, i) => same(a, fill[i])), correct: ex.answers.join(', ') }) : null)
  }, [full, fill, ex, setCheck])
  const put = (w: string) => {
    const i = fill.findIndex((x) => !x)
    if (i >= 0 && !locked) setFill(fill.map((x, k) => (k === i ? w : x)))
  }
  return (
    <>
      <p className="kicker">{ex.say ? 'Escuchá y completá' : 'Completá el texto con las palabras'}</p>
      {ex.say && <Hear text={ex.say} />}
      {ex.title && <h3>{ex.title}</h3>}
      <div className="card flat cloze">
        {ex.parts.map((p, i) => (
          <span key={i}>
            {p}
            {i < ex.answers.length && (
              <button className={`blank ${fill[i] ? 'on' : ''} ${locked ? (same(fill[i], ex.answers[i]) ? 'right' : 'wrong') : ''}`} disabled={locked} onClick={() => setFill(fill.map((x, k) => (k === i ? undefined : x)))} aria-label={`Hueco ${i + 1}`}>
                {fill[i] ?? `${i + 1}`}
              </button>
            )}
          </span>
        ))}
      </div>
      <div className="tiles">
        {bank.map((w, i) => {
          const used = fill.filter((x) => x === w).length >= bank.slice(0, i + 1).filter((x) => x === w).length
          return <button key={i} className={`tile ${used ? 'ghost' : ''}`} disabled={locked} onClick={() => put(w)}>{w}</button>
        })}
      </div>
    </>
  )
}

export function Circle({ ex, locked, setCheck }: Of<'circle'>) {
  const [sel, setSel] = useState<string>()
  useEffect(() => { setCheck(sel ? () => ({ ok: sel === ex.a, correct: ex.a, why: ex.why }) : null) }, [sel, ex, setCheck])
  return (
    <>
      <p className="kicker">Rodeá la forma correcta</p>
      <p className="q">
        {ex.before}
        <span className="pick">
          {ex.o.map((o) => <button key={o} disabled={locked} className={`${sel === o ? 'on' : ''} ${locked && o === ex.a ? 'right' : ''} ${locked && sel === o && o !== ex.a ? 'wrong' : ''}`} onClick={() => setSel(o)}>{o}</button>)}
        </span>
        {ex.after}
      </p>
    </>
  )
}

export function TrueFalse({ ex, locked, setCheck }: Of<'tf'>) {
  const [ans, setAns] = useState<Record<number, boolean>>({})
  const full = Object.keys(ans).length === ex.items.length
  useEffect(() => {
    setCheck(full ? () => ({ ok: ex.items.every((x, i) => ans[i] === x.ok), correct: ex.items.map((x) => (x.ok ? 'V' : 'F')).join(' ') }) : null)
  }, [full, ans, ex, setCheck])
  return (
    <>
      <p className="kicker">Leé y marcá verdadero o falso</p>
      <div className="card flat small">{ex.text}</div>
      {ex.items.map((x, i) => (
        <div key={i} className="tf-row">
          <span className="grow">{x.s}</span>
          {[true, false].map((v) => (
            <button key={String(v)} disabled={locked} className={`tf ${ans[i] === v ? 'on' : ''} ${locked && x.ok === v ? 'right' : ''} ${locked && ans[i] === v && x.ok !== v ? 'wrong' : ''}`} onClick={() => setAns({ ...ans, [i]: v })}>{v ? 'V' : 'F'}</button>
          ))}
        </div>
      ))}
    </>
  )
}

export function SortWords({ ex, locked, setCheck }: Of<'sort'>) {
  const words = useMemo(() => shuffle(ex.cols.flatMap((c) => c.words)), [ex])
  const [place, setPlace] = useState<Record<string, number>>({})
  const [sel, setSel] = useState<string>()
  const full = Object.keys(place).length === words.length
  useEffect(() => {
    setCheck(full ? () => ({ ok: ex.cols.every((c, i) => c.words.every((w) => place[w] === i)), correct: ex.cols.map((c) => `${c.title}: ${c.words.join(', ')}`).join(' · ') }) : null)
  }, [full, place, ex, setCheck])
  const rest = words.filter((w) => place[w] === undefined)
  return (
    <>
      <p className="kicker">Tocá una palabra y después su columna</p>
      <div className="tiles">{rest.map((w) => <button key={w} className={`tile ${sel === w ? 'sel' : ''}`} disabled={locked} onClick={() => setSel(w)}>{w}</button>)}</div>
      <div className="cols">
        {ex.cols.map((c, i) => (
          <div key={c.title} className="col" onClick={() => { if (sel && !locked) { setPlace({ ...place, [sel]: i }); setSel(undefined) } }}>
            <button className="col-head" disabled={locked}>{c.title}</button>
            {words.filter((w) => place[w] === i).map((w) => (
              <button key={w} className={`chip ${locked ? (c.words.includes(w) ? 'green' : 'tomato') : ''}`} disabled={locked} onClick={(e) => { e.stopPropagation(); const n = { ...place }; delete n[w]; setPlace(n) }}>{w}</button>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}

export function LineOrder({ ex, locked, setCheck }: Of<'dorder'>) {
  const pool = useMemo(() => shuffle(ex.lines), [ex])
  const [got, setGot] = useState<string[]>([])
  useEffect(() => {
    setCheck(got.length === ex.lines.length ? () => ({ ok: ex.lines.every((l, i) => l === got[i]), correct: ex.lines.map((l, i) => `${i + 1}. ${l}`).join(' ') }) : null)
  }, [got, ex, setCheck])
  return (
    <>
      <p className="kicker">{ex.say ? 'Escuchá y tocá las líneas en orden' : 'Tocá las líneas en el orden correcto'}</p>
      {ex.say && <Hear text={ex.lines.join(' ')} />}
      <div className="opts">
        {pool.map((l) => {
          const n = got.indexOf(l)
          return <button key={l} className={`opt ${n >= 0 ? 'sel' : ''}`} disabled={locked} onClick={() => setGot(n >= 0 ? got.filter((x) => x !== l) : [...got, l])}>{n >= 0 && <b>{n + 1}. </b>}{l}</button>
        })}
      </div>
    </>
  )
}

export function TableFill({ ex, locked, setCheck }: Of<'table'>) {
  const blanks = useMemo(() => ex.rows.flatMap((r, i) => r.flatMap((c, k) => (typeof c === 'string' ? [] : [{ id: `${i}-${k}`, a: c.a }]))), [ex])
  const [v, setV] = useState<Record<string, string>>({})
  const full = blanks.every((b) => v[b.id]?.trim())
  useEffect(() => {
    setCheck(full ? () => ({ ok: blanks.every((b) => same(b.a, v[b.id])), correct: blanks.map((b) => b.a).join(', ') }) : null)
  }, [full, v, blanks, setCheck])
  return (
    <>
      <p className="kicker">Completá la tabla</p>
      <div className="table-wrap">
        <table className="t">
          <thead><tr>{ex.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
          <tbody>
            {ex.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, k) => (
                  <td key={k}>{typeof c === 'string' ? c : <input className="input cell" disabled={locked} value={v[`${i}-${k}`] ?? ''} autoCapitalize="off" autoComplete="off" aria-label="Celda" onChange={(e) => setV({ ...v, [`${i}-${k}`]: e.target.value })} />}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Options({ o, a, sel, setSel, locked }: { o: string[]; a: string; sel?: string; setSel: (s: string) => void; locked: boolean }) {
  return <div className="opts">{o.map((x) => <button key={x} disabled={locked} className={`opt ${sel === x ? 'sel' : ''} ${locked && x === a ? 'right' : ''} ${locked && sel === x && x !== a ? 'wrong' : ''}`} onClick={() => setSel(x)}>{x}</button>)}</div>
}

export function PicChoice({ ex, locked, setCheck }: Of<'pic'>) {
  const [sel, setSel] = useState<string>()
  const o = useMemo(() => shuffle(ex.o), [ex])
  useEffect(() => { setCheck(sel ? () => ({ ok: sel === ex.a, correct: ex.a }) : null) }, [sel, ex, setCheck])
  return (
    <>
      <p className="kicker">¿Qué es?</p>
      <div className="big-emoji" role="img" aria-label="Imagen">{ex.emoji}</div>
      <Options o={o} a={ex.a} sel={sel} setSel={setSel} locked={locked} />
    </>
  )
}

export function ClockChoice({ ex, locked, setCheck }: Of<'clock'>) {
  const [sel, setSel] = useState<string>()
  const o = useMemo(() => shuffle(ex.o), [ex])
  useEffect(() => { setCheck(sel ? () => ({ ok: sel === ex.a, correct: ex.a }) : null) }, [sel, ex, setCheck])
  const hr = ((ex.h % 12) + ex.m / 60) * 30
  const mn = ex.m * 6
  return (
    <>
      <p className="kicker">¿Qué hora es?</p>
      <svg viewBox="0 0 120 120" width="170" height="170" style={{ alignSelf: 'center' }} role="img" aria-label="Reloj">
        <circle cx="60" cy="60" r="56" fill="var(--card)" stroke="var(--ink)" strokeWidth="4" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="60" y1="10" x2="60" y2={i % 3 ? 15 : 19} stroke="var(--ink)" strokeWidth="2.5" transform={`rotate(${i * 30} 60 60)`} />)}
        <line x1="60" y1="60" x2="60" y2="32" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hr} 60 60)`} />
        <line x1="60" y1="60" x2="60" y2="18" stroke="var(--tomato)" strokeWidth="3" strokeLinecap="round" transform={`rotate(${mn} 60 60)`} />
        <circle cx="60" cy="60" r="4" fill="var(--ink)" />
      </svg>
      <Options o={o} a={ex.a} sel={sel} setSel={setSel} locked={locked} />
    </>
  )
}

export function TickAll({ ex, locked, setCheck }: Of<'tick'>) {
  const o = useMemo(() => shuffle(ex.o), [ex])
  const [sel, setSel] = useState<string[]>([])
  useEffect(() => {
    setCheck(sel.length ? () => ({ ok: sel.length === ex.a.length && ex.a.every((a) => sel.includes(a)), correct: ex.a.join(', ') }) : null)
  }, [sel, ex, setCheck])
  return (
    <>
      <p className="kicker">Marcá todas las correctas</p>
      <p className="q">{ex.q}</p>
      {ex.text && <div className="card flat small">{ex.text}</div>}
      <div className="opts">
        {o.map((x) => <button key={x} disabled={locked} className={`opt ${sel.includes(x) ? 'sel' : ''} ${locked && ex.a.includes(x) ? 'right' : ''} ${locked && sel.includes(x) && !ex.a.includes(x) ? 'wrong' : ''}`} onClick={() => setSel(sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x])}>{sel.includes(x) ? '☑ ' : '☐ '}{x}</button>)}
      </div>
    </>
  )
}

export function Recall({ ex, locked, setCheck }: Of<'recall'>) {
  const [hide, setHide] = useState(false)
  const [v, setV] = useState('')
  useEffect(() => { setCheck(hide && v.trim() ? () => ({ ok: same(v.replace(/[.!?]$/, ''), ex.s.replace(/[.!?]$/, '')), correct: ex.s }) : null) }, [hide, v, ex, setCheck])
  return (
    <>
      <p className="kicker">Leé, tapá y escribí de memoria</p>
      {!hide ? (
        <>
          <p className="q">{ex.s}</p>
          {ex.es && <p className="muted">{ex.es}</p>}
          <button className="btn alt" onClick={() => setHide(true)}>Tapar y escribir</button>
        </>
      ) : (
        <>
          {ex.es && <p className="q">{ex.es}</p>}
          <input className="input" autoFocus disabled={locked} value={v} autoCapitalize="off" autoComplete="off" placeholder="Escribí la frase" onChange={(e) => setV(e.target.value)} />
        </>
      )}
    </>
  )
}

export function CrossOut({ ex, locked, setCheck }: Of<'cross'>) {
  const [sel, setSel] = useState<number>()
  useEffect(() => {
    setCheck(sel !== undefined ? () => ({ ok: sel === ex.at, correct: ex.words.filter((_, i) => i !== ex.at).join(' ') }) : null)
  }, [sel, ex, setCheck])
  return (
    <>
      <p className="kicker">Tachá la palabra que sobra</p>
      <div className="tiles">
        {ex.words.map((w, i) => <button key={i} disabled={locked} className={`tile ${sel === i ? 'cut' : ''} ${locked && i === ex.at ? 'right' : ''}`} onClick={() => setSel(i)}>{w}</button>)}
      </div>
    </>
  )
}
