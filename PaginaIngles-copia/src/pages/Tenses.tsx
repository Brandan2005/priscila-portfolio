import { useMemo, useState } from 'react'
import { Player } from '@/components/Player'
import { Back, Say } from '@/components/ui'
import { tenseDrill, tenseGroups, tenses } from '@/content/tenses'
import { conjugate } from '@/content/verbs'
import { useApp } from '@/lib/store'
import type { Exercise } from '@/content/types'

export function TensesPage() {
  const level = useApp((s) => s.profile.level)
  const [verb, setVerb] = useState('work')
  const [run, setRun] = useState<Exercise[]>()
  const c = useMemo(() => conjugate(verb.trim() || 'work'), [verb])
  if (run) return <Player items={run} lessonId="tiempos" xp={12} title="Tiempos verbales" onExit={() => setRun(undefined)} onDone={() => setRun(undefined)} />
  return (
    <div className="page">
      <Back to="/verbos" label="Verbos" />
      <div>
        <h1>Tiempos verbales</h1>
        <p className="muted">Presente, pasado, futuro, condicionales y voz pasiva, con cualquier verbo.</p>
      </div>
      <label className="field">Escribí un verbo en inglés
        <input className="input" value={verb} onChange={(e) => setVerb(e.target.value.toLowerCase())} autoCapitalize="none" />
      </label>
      {c.es && <p className="small muted">{c.base}: {c.es} · pasado {c.past} · participio {c.pp}</p>}
      <button className="btn" onClick={() => setRun(tenseDrill(level))}>Practicar tiempos de mi nivel</button>
      {tenseGroups.map((g) => (
        <section key={g} className="stack">
          <h2>{g}</h2>
          {tenses.filter((t) => t.group === g).map((t) => (
            <details key={t.id} className="card flat">
              <summary><b>{t.name}</b> <span className="chip sky">{t.level}</span> <span className="small muted">{t.es}</span></summary>
              <div className="stack" style={{ marginTop: 10, gap: 6 }}>
                <p className="small">{t.use}</p>
                <p className="small muted">Palabras que ayudan: {t.signals}</p>
                {[t.yes(c), t.no(c), t.ask(c)].map((x) => <div key={x} className="line"><Say text={x} sm /><span>{x}</span></div>)}
              </div>
            </details>
          ))}
        </section>
      ))}
    </div>
  )
}
