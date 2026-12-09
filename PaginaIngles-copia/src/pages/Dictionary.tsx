import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Say } from '@/components/ui'
import { useSheet } from '@/lib/sheet'
import { glossary } from '@/content/glossary'
import { useApp } from '@/lib/store'

export function DictionaryPage() {
  const [q, setQ] = useState('')
  const open = useSheet((s) => s.open)
  const saved = useApp((s) => s.saved)
  const results = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (n.length < 2) return []
    const seen = new Set<string>()
    const hits = [...glossary().values()].filter((w) => {
      const m = w.w.toLowerCase().includes(n) || w.es.toLowerCase().includes(n)
      if (!m || seen.has(w.w)) return false
      seen.add(w.w)
      return true
    })
    return hits.slice(0, 40)
  }, [q])
  return (
    <div className="page">
      <div>
        <h1>Diccionario</h1>
        <p className="muted">Buscá en inglés o en español. Tocá una palabra para oírla y ver su significado.</p>
      </div>
      <form className="row nowrap" onSubmit={(e) => { e.preventDefault(); if (q.trim()) open(q.trim()) }}>
        <Search size={18} className="muted" />
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escribí una palabra" autoCapitalize="off" aria-label="Buscar palabra" />
        <button className="btn sm">Buscar</button>
      </form>
      {results.length > 0 && (
        <div className="card flat">
          {results.map((w) => (
            <div key={w.w} className="line" style={{ alignItems: 'center', cursor: 'pointer' }} onClick={() => open(w.w.replace(/^(a|an|the)\s+/i, ''))}>
              <Say text={w.w} sm />
              <span className="grow"><b>{w.w}</b> {w.ipa && <span className="ipa">/{w.ipa}/</span>}</span>
              <span className="small muted">{w.es}</span>
            </div>
          ))}
        </div>
      )}
      {q.trim().length >= 2 && !results.length && <div className="note sky">No está en el glosario del curso. Tocá Buscar para consultarla en línea.</div>}
      {saved.length > 0 && (
        <section className="stack">
          <h2>Guardadas</h2>
          <div className="card flat">
            {saved.map((w) => (
              <div key={w.w} className="line" style={{ alignItems: 'center' }}>
                <Say text={w.w} sm />
                <span className="grow"><b>{w.w}</b></span>
                <span className="small muted">{w.es}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
