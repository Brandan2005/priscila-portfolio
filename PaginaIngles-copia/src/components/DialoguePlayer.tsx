import { useEffect, useMemo, useRef, useState } from 'react'
import { Play, Snail, Square } from 'lucide-react'
import type { Dialogue } from '@/content/types'
import { sayAsync, stopSpeech } from '@/lib/speech'
import { Say, Tappable } from './ui'

export function DialoguePlayer({ d }: { d: Dialogue }) {
  const [i, setI] = useState(-1)
  const [show, setShow] = useState(false)
  const [ans, setAns] = useState<Record<number, string>>({})
  const stop = useRef(false)
  const voices = useMemo(() => [...new Set(d.lines.map((x) => x.who))], [d])
  useEffect(() => () => { stop.current = true; stopSpeech() }, [])
  const playAll = async (rate?: number) => {
    stop.current = false
    for (let k = 0; k < d.lines.length; k++) {
      if (stop.current) break
      setI(k)
      await sayAsync(d.lines[k]!.en, { alt: voices.indexOf(d.lines[k]!.who), rate })
    }
    setI(-1)
  }
  return (
    <section className="card stack">
      <div className="row between">
        <h2>{d.title}</h2>
        <button className="btn sm" onClick={() => { if (i >= 0) { stop.current = true; stopSpeech(); setI(-1) } else void playAll() }}>
          {i >= 0 ? <><Square size={16} /> Parar</> : <><Play size={16} /> Escuchar</>}
        </button>
      </div>
      <p className="small muted">Primero escuchalo sin leer. Si algo no se entiende, repetilo despacio o abrí el texto.</p>
      <button className="btn alt sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShow(!show)}>{show ? 'Ocultar texto' : 'Mostrar texto'}</button>
      {i < 0 && <button className="btn alt sm" style={{ alignSelf: 'flex-start' }} onClick={() => void playAll(0.65)}><Snail size={16} /> Despacio</button>}
      {show && d.lines.map((x, k) => (
        <div key={k} className="line" style={k === i ? { background: 'var(--sky-l)', borderRadius: 8 } : undefined}>
          <Say text={x.en} sm />
          <div className="grow">
            <div className="bubble-who">{x.who}</div>
            <Tappable text={x.en} className="en" />
            {x.es && <div className="small muted">{x.es}</div>}
          </div>
        </div>
      ))}
      {d.questions?.map((q, k) => (
        <div key={k} className="stack">
          <b>{q.q}</b>
          <div className="opts">
            {q.o.map((o) => {
              const sel = ans[k] === o
              return (
                <button key={o} className={`opt ${sel ? (o === q.a ? 'right' : 'wrong') : ''}`} onClick={() => setAns({ ...ans, [k]: o })}>{o}</button>
              )
            })}
          </div>
          {ans[k] && <div className={`note small ${ans[k] === q.a ? 'green' : 'tomato'}`}>{ans[k] === q.a ? '¡Correcto!' : `No es así. La respuesta es: ${q.a}. Volvé a escuchar o abrí el texto para encontrarla.`}</div>}
        </div>
      ))}
    </section>
  )
}
