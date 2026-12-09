import { useState } from 'react'
import { LifeBuoy } from 'lucide-react'
import { toEnglish } from '@/lib/dictionary'
import { Say } from './ui'

/** «No me sale la palabra»: ayuda en medio de una tarea. */
export function HelpWord() {
  const [q, setQ] = useState('')
  const [out, setOut] = useState<{ w: string; ipa?: string }[]>()
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    setOut(await toEnglish(q))
    setBusy(false)
  }
  return (
    <form className="card flat stack" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); void go() }}>
      <div className="row nowrap small"><LifeBuoy size={16} /> <b>¿No te sale una palabra?</b></div>
      <div className="row nowrap">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escribila en español" aria-label="Palabra en español" />
        <button className="btn sm" disabled={busy || !q.trim()}>Ayuda</button>
      </div>
      {out?.length === 0 && <p className="small muted">No la encontré. Probá con otra palabra.</p>}
      {out?.map((w) => (
        <div key={w.w} className="row nowrap"><Say text={w.w} sm /><b>{w.w}</b>{w.ipa && <span className="ipa">/{w.ipa}/</span>}</div>
      ))}
    </form>
  )
}
