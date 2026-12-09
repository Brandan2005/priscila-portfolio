import { groupNames, phonemes, type Phoneme } from '@/content/sounds'
import { useSheet } from '@/lib/sheet'
import { Say } from '@/components/ui'

export function SoundsPage() {
  const open = useSheet((s) => s.open)
  const groups = Object.keys(groupNames) as Phoneme['group'][]
  return (
    <div className="page wide">
      <div>
        <h1>Sonidos del inglés</h1>
        <p className="muted">Los {phonemes.length} sonidos del inglés británico, con consejos para hispanohablantes.</p>
      </div>
      {groups.map((g) => (
        <section key={g} className="stack">
          <h2>{groupNames[g]}</h2>
          <div className="grid2">
            {phonemes.filter((p) => p.group === g).map((p) => (
              <div key={p.ipa} className="card flat stack" style={{ gap: 6 }}>
                <div className="row between nowrap">
                  <span style={{ fontSize: '1.5rem', fontFamily: 'var(--font-ipa)' }}>/{p.ipa}/</span>
                  <span className="grow"><button className="word-link" data-word={p.key} onClick={() => open(p.key)}>{p.key}</button></span>
                  <Say text={p.key} sm />
                </div>
                <p className="small muted">{p.tip}</p>
                <div className="row">
                  {p.words.map((w) => <button key={w} className="chip sky" data-word={w} onClick={() => open(w)}>{w}</button>)}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
