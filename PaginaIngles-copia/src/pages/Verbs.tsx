import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Say, Table } from '@/components/ui'
import { conjugate, irregulars, regulars } from '@/content/verbs'

const LEVELS = ['Todos', 'Libro', 'A1', 'A2', 'B1', 'B2'] as const

export function VerbsPage() {
  const [tab, setTab] = useState<'irr' | 'reg' | 'rules'>('irr')
  const [q, setQ] = useState('')
  const [lvl, setLvl] = useState<(typeof LEVELS)[number]>('Todos')
  const needle = q.trim().toLowerCase()
  const irr = useMemo(
    () =>
      irregulars.filter(
        (v) =>
          (lvl === 'Todos' || (lvl === 'Libro' ? v.book : v.lvl === lvl)) &&
          (!needle || [v.base, v.past, v.pp, v.es].some((x) => x.toLowerCase().includes(needle))),
      ),
    [lvl, needle],
  )
  const reg = useMemo(() => regulars.filter((v) => !needle || v.base.includes(needle) || v.past.includes(needle) || v.es.toLowerCase().includes(needle)), [needle])
  const conj = needle && !needle.includes(' ') ? conjugate(needle) : undefined
  return (
    <div className="page wide">
      <div className="row between">
        <div>
          <h1>Verbos</h1>
          <p className="muted">{irregulars.length} irregulares · {regulars.length} regulares frecuentes</p>
        </div>
        <Link className="btn sm" to="/practicar/verbs-A2">Practicar</Link>
      </div>
      <div className="row nowrap">
        <Search size={18} className="muted" />
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscá en inglés o en español, o escribí cualquier verbo" aria-label="Buscar verbo" />
      </div>
      {conj && (
        <div className="card stack">
          <div className="row between">
            <h3>{conj.base}{conj.es ? ` · ${conj.es}` : ''}</h3>
            <span className={`chip ${conj.irregular ? 'tomato' : 'green'}`}>{conj.irregular ? 'Irregular' : 'Regular'}</span>
          </div>
          <Table
            head={['Base', 'He / she / it', '-ing', 'Pasado', 'Participio']}
            rows={[[conj.base, conj.third, conj.ing, conj.past, conj.pp]]}
          />
          {conj.sound && <p className="small muted">La terminación -ed suena {conj.sound}.</p>}
          {!conj.known && <p className="small muted">No está en la tabla: lo conjugué con las reglas de los regulares. Si es un verbo irregular poco común, revisalo en el diccionario.</p>}
        </div>
      )}
      <div className="tabs">
        <button className={`tab ${tab === 'irr' ? 'on' : ''}`} onClick={() => setTab('irr')}>Irregulares</button>
        <button className={`tab ${tab === 'reg' ? 'on' : ''}`} onClick={() => setTab('reg')}>Regulares</button>
        <button className={`tab ${tab === 'rules' ? 'on' : ''}`} onClick={() => setTab('rules')}>Reglas</button>
      </div>
      {tab === 'irr' && (
        <>
          <div className="tabs">
            {LEVELS.map((l) => (
              <button key={l} className={`chip ${lvl === l ? 'sun' : ''}`} onClick={() => setLvl(l)}>{l}</button>
            ))}
          </div>
          <div className="table-wrap">
            <table className="t">
              <thead>
                <tr><th></th><th>Base</th><th>Pasado</th><th>Participio</th><th className="no-m">Español</th></tr>
              </thead>
              <tbody>
                {irr.map((v) => (
                  <tr key={v.base}>
                    <td style={{ width: 44 }}><Say text={`${v.base}, ${v.past.split(' / ')[0]!.replace(' /red/', '')}, ${v.pp.split(' / ')[0]!.replace(' /red/', '')}`} sm /></td>
                    <td><b>{v.base}</b>{v.book && <span className="chip green" style={{ marginLeft: 6 }}>libro</span>}<div className="tiny muted only-m">{v.es}</div></td>
                    <td>{v.past}</td>
                    <td>{v.pp}</td>
                    <td className="muted no-m">{v.es}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab === 'reg' && (
        <div className="table-wrap">
          <table className="t">
            <thead><tr><th></th><th>Base</th><th>Pasado</th><th>-ed</th><th className="no-m">Español</th></tr></thead>
            <tbody>
              {reg.map((v) => (
                <tr key={v.base}>
                  <td style={{ width: 44 }}><Say text={`${v.base}, ${v.past}`} sm /></td>
                  <td><b>{v.base}</b>{v.book && <span className="chip green" style={{ marginLeft: 6 }}>libro</span>}<div className="tiny muted only-m">{v.es}</div></td>
                  <td>{v.past}</td>
                  <td className="ipa">{v.sound}</td>
                  <td className="muted no-m">{v.es}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'rules' && (
        <div className="stack">
          <div className="note sky">Los regulares son miles, así que acá están los más frecuentes y las reglas. Si escribís cualquier verbo en el buscador, te lo conjugo.</div>
          <div className="card stack">
            <h3>Pasado de los regulares</h3>
            <Table head={['Regla', 'Ejemplo']} rows={[['Regla general: + ed', 'work → worked'], ['Termina en e: + d', 'live → lived'], ['Consonante + y: cambia a -ied', 'study → studied'], ['Vocal + y: + ed', 'play → played'], ['Una vocal + una consonante: se duplica', 'stop → stopped'], ['Termina en l (británico): se duplica', 'travel → travelled']]} />
          </div>
          <div className="card stack">
            <h3>Cómo suena -ed</h3>
            <Table head={['Sonido', 'Cuándo', 'Ejemplos']} rows={[['/ɪd/', 'Después de t o d: suma una sílaba', 'wanted, needed'], ['/t/', 'Después de p, k, f, s, sh, ch, x', 'worked, watched'], ['/d/', 'En el resto de los casos', 'played, lived']]} />
          </div>
          <div className="card stack">
            <h3>Forma -ing</h3>
            <Table head={['Regla', 'Ejemplo']} rows={[['Regla general: + ing', 'read → reading'], ['Termina en e: se quita', 'drive → driving'], ['Termina en ie: -ying', 'lie → lying'], ['Una vocal + una consonante: se duplica', 'swim → swimming']]} />
          </div>
          <div className="card stack">
            <h3>Tercera persona (he, she, it)</h3>
            <Table head={['Regla', 'Ejemplo']} rows={[['Regla general: + s', 'work → works'], ['Termina en ch, sh, s, x, o: + es', 'watch → watches, go → goes'], ['Consonante + y: -ies', 'study → studies'], ['Irregular', 'have → has']]} />
          </div>
        </div>
      )}
    </div>
  )
}
