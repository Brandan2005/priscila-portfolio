import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookmarkPlus, ChevronLeft, Snail, Volume2, X } from 'lucide-react'
import { exampleOf, localLookup, lookup, type Entry } from '@/lib/dictionary'
import { useSheet } from '@/lib/sheet'
import { say } from '@/lib/speech'
import { cardId, useApp } from '@/lib/store'

export function Say({ text, sm, slow, label }: { text: string; sm?: boolean; slow?: boolean; label?: string }) {
  return (
    <button
      type="button"
      className={`icon-btn ${sm ? 'sm' : ''}`}
      aria-label={label ?? `Escuchar: ${text}`}
      title="Escuchar"
      onClick={(e) => {
        e.stopPropagation()
        say(text, slow ? { rate: 0.6 } : {})
      }}
    >
      {slow ? <Snail size={sm ? 16 : 20} /> : <Volume2 size={sm ? 16 : 20} />}
    </button>
  )
}

/** Texto en inglés con cada palabra tocable. */
export function Tappable({ text, className }: { text: string; className?: string }) {
  const open = useSheet((s) => s.open)
  const parts = useMemo(() => text.split(/(\s+|[.,!?;:()"“”…—–/])/), [text])
  return (
    <span className={className}>
      {parts.map((p, i) =>
        /[A-Za-z]/.test(p) ? (
          <span
            key={i}
            className="tw"
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation()
              open(p)
            }}
            onKeyDown={(e) => e.key === 'Enter' && open(p)}
          >
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  )
}

export function WordSheet() {
  const { word, close } = useSheet()
  return word ? <SheetBody key={word} word={word} close={close} /> : null
}

function SheetBody({ word, close }: { word: string; close: () => void }) {
  // Lo que está en el glosario se ve al instante; internet solo suma detalles.
  const [entry, setEntry] = useState<Entry | undefined>(() => {
    const l = localLookup(word)
    return l ? { w: l.w, es: l.es, ipa: l.ipa, defs: [], source: 'local' } : undefined
  })
  const [loading, setLoading] = useState(true)
  const example = useMemo(() => exampleOf(word), [word])
  const addCards = useApp((s) => s.addCards)
  const cards = useApp((s) => s.cards)
  const toggleSaved = useApp((s) => s.toggleSaved)
  /** Primero se pregunta: intentar recordar ayuda a fijar la palabra. */
  const [knows, setKnows] = useState<boolean>()
  const inReview = !!cards[cardId(word)]

  useEffect(() => {
    let live = true
    say(word)
    lookup(word)
      .then((e) => live && setEntry(e))
      .catch(() => live && setEntry({ w: word, defs: [], source: 'local' }))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [word])

  // La que no conocés entra sola al repaso, aunque la búsqueda termine después.
  useEffect(() => {
    if (knows === false && entry?.es) addCards([{ w: entry.w, es: entry.es, ipa: entry.ipa }])
  }, [knows, entry, addCards])

  const has = entry ? !!cards[cardId(entry.w)] : false
  const playReal = () => {
    if (entry?.audio) void new Audio(entry.audio).play().catch(() => say(entry.w))
    else say(entry?.w ?? word)
  }
  return (
    <div className="sheet-back" onClick={close}>
      <div className="sheet stack" role="dialog" aria-label={`Palabra ${word}`} onClick={(e) => e.stopPropagation()}>
        <div className="row between nowrap">
          <div className="grow">
            <h2>{entry?.w ?? word}</h2>
          </div>
          <button className="icon-btn" onClick={playReal} aria-label="Escuchar pronunciación">
            <Volume2 size={20} />
          </button>
          <button className="icon-btn plain" onClick={close} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>
        {knows === undefined && !inReview ? (
          <div className="stack">
            <p className="q">¿Conocés esta palabra?</p>
            <div className="grid2 tight">
              <button className="btn" onClick={() => setKnows(true)}>Sí, la conozco</button>
              <button className="btn alt" onClick={() => setKnows(false)}>No, decime</button>
            </div>
          </div>
        ) : (
        <>
        {knows !== undefined && <span className={`chip ${knows ? 'green' : 'sky'}`} style={{ alignSelf: 'flex-start' }}>{knows ? '¡Bien! Confirmalo:' : 'Va a tu repaso para que no se te olvide'}</span>}
        {loading && !entry?.es && <p className="muted">Buscando…</p>}
        {entry?.es && <div><span className="kicker">Significa</span><p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{entry.es}</p></div>}
        <div className="row nowrap">
          <span className="grow"><span className="kicker">Se pronuncia</span><br />{entry?.ipa ? <span className="ipa" style={{ fontSize: '1.1rem' }}>/{entry.ipa}/</span> : <span className="small muted">Escuchala y repetila</span>}</span>
          <button className="btn alt sm" onClick={playReal}><Volume2 size={16} /> Normal</button>
          <button className="btn alt sm" onClick={() => say(entry?.w ?? word, { rate: 0.55 })}><Snail size={16} /> Lento</button>
        </div>
        {!loading && !entry?.es && !entry?.defs.length && !example && (
          <p className="muted">No la encontré. Puede faltar conexión o ser un nombre propio.</p>
        )}
        {example && (
          <div className="row nowrap" style={{ alignItems: 'flex-start' }}>
            <span className="grow"><span className="kicker">Se usa así</span><br /><b>{example.en}</b>{example.es && <><br /><span className="small muted">{example.es}</span></>}</span>
            <Say text={example.en} sm />
          </div>
        )}
        {entry?.defs.map((d, i) => (
          <div key={i} className="small">
            <span className="chip">{d.pos}</span> {d.def}
            {d.ex && <div className="muted">«{d.ex}»</div>}
          </div>
        ))}
        {entry && (
          <div className="row">
            <button
              className="btn sm"
              disabled={has || !entry.es}
              onClick={() => {
                addCards([{ w: entry.w, es: entry.es ?? '', ipa: entry.ipa }])
                toggleSaved({ w: entry.w, es: entry.es ?? '', ipa: entry.ipa })
              }}
            >
              <BookmarkPlus size={16} /> {has ? 'Ya está en tu repaso' : 'Agregar al repaso'}
            </button>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  )
}

export function Back({ to, label = 'Volver' }: { to?: string; label?: string }) {
  const nav = useNavigate()
  if (to)
    return (
      <Link className="back" to={to}>
        <ChevronLeft size={18} /> {label}
      </Link>
    )
  return (
    <button className="back" style={{ background: 'none', border: 0, padding: 0 }} onClick={() => nav(-1)}>
      <ChevronLeft size={18} /> {label}
    </button>
  )
}

export function Bar({ value, sun }: { value: number; sun?: boolean }) {
  return (
    <div className={`bar ${sun ? 'sun' : ''}`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table className="t">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="stack">
      <div className="row between">
        <h2>{title}</h2>
        {right}
      </div>
      {children}
    </section>
  )
}
