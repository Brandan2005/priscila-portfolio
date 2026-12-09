import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Gauge } from 'lucide-react'
import { Mascot } from '@/components/Mascot'
import { Reviews } from '@/components/Reviews'
import { Player } from '@/components/Player'
import { Bar } from '@/components/ui'
import { LEVELS, levelInfo, type Cefr } from '@/content/levels'
import type { Exercise } from '@/content/types'
import { reviewOf, type Review } from '@/lib/explain'
import { addSkills, analyze, batch, decide, estimate, maxLeft, MINUTES, weightOf, type Analysis, type Mode, type SkillStats, type Stage } from '@/lib/placement'
import { useApp } from '@/lib/store'
import { courseForLevel } from '@/lib/courses'

interface Pause {
  stage: Stage
  est: Cefr
  before?: Cefr
  next: Cefr
  left: number
  review: Review[]
  right: number
  count: number
}

export function LevelPage() {
  const nav = useNavigate()
  const { addLevel, addMistake, levels, setCourse, setProfile, profile } = useApp()
  const [items, setItems] = useState<Exercise[]>()
  const [level, setLevel] = useState<Cefr>('A2')
  const [result, setResult] = useState<{ level: Cefr; stages: Stage[]; review: Review[]; partial?: boolean; analysis: Analysis; before: Cefr }>()
  const [pause, setPause] = useState<Pause>()
  const [round, setRound] = useState(0)
  const stages = useRef<Stage[]>([])
  const used = useRef(new Set<Exercise>())
  const reviews = useRef<Review[]>([])
  const skills = useRef<SkillStats>({})
  const mode = useRef<Mode>('quick')
  const [perRound, setPerRound] = useState(MINUTES.quick)
  const kid = profile.group === 'kid'
  const start = (m: Mode = mode.current) => {
    mode.current = m
    setPerRound(MINUTES[m])
    stages.current = []
    reviews.current = []
    skills.current = {}
    used.current = new Set()
    setResult(undefined)
    setPause(undefined)
    setRound(0)
    run(decide([], kid ? 'A1' : undefined).next!)
  }
  const run = (l: Cefr) => {
    setPause(undefined)
    setRound((r) => r + 1)
    setLevel(l)
    setItems(batch(l, used.current, mode.current, kid))
  }
  const finish = (l: Cefr, partial?: boolean) => {
    const review = reviews.current.slice(0, 40)
    addLevel({ at: Date.now(), level: l, stages: stages.current, review, partial })
    setResult({ level: l, stages: stages.current, review, partial, analysis: analyze(stages.current, skills.current, l, partial), before: profile.level })
    setItems(undefined)
    setPause(undefined)
  }
  const onBatch = (right: number, count: number, wrong: Exercise[]) => {
    const before = stages.current.length ? estimate(stages.current) : undefined
    const list = items ?? []
    const total = list.reduce((a, e) => a + weightOf(e), 0)
    const stage = { level, score: total - wrong.reduce((a, e) => a + weightOf(e), 0), total }
    skills.current = addSkills(skills.current, level, list, wrong)
    stages.current = [...stages.current, stage]
    const review = wrong.map(reviewOf)
    reviews.current = [...reviews.current, ...review]
    wrong.forEach((e) => addMistake(e, 'nivel'))
    const d = decide(stages.current)
    if (d.result) return finish(d.result)
    setItems(undefined)
    setPause({ stage, est: estimate(stages.current), before, next: d.next!, left: maxLeft(stages.current, d.next!), review, right, count })
  }
  if (items)
    return <Player key={round} items={items} exam silent lessonId="nivel" title={`Tanda ${round}`} onExit={() => setItems(undefined)} onDone={onBatch} />
  if (pause) {
    const { stage, est, before, next, left, review, right, count } = pause
    const move = !before ? 'Primera medición' : est === before ? 'Te mantenés' : LEVELS.indexOf(est) > LEVELS.indexOf(before) ? 'Subiste' : 'Bajaste'
    return (
      <div className="page">
        <section className="hero">
          <div className="hero-pimbi"><Mascot mood="happy" size={80} /></div>
          <div className="stack">
            <span className="kicker" style={{ color: '#f2b632' }}>Pausa · tanda {round} · {move}</span>
            <h1>Por ahora estás en {est}</h1>
            <p style={{ color: '#d5dfd9' }}>En esta tanda de {stage.level}: {right} de {count} bien.</p>
          </div>
        </section>
        <div className="note small">
          {left === 1 ? 'Falta alrededor de 1 tanda.' : `Faltan alrededor de ${left} tandas.`} Unos {left * perRound} minutos: puede ser un poco más o menos. Tomate un respiro.
        </div>
        <div className="grid2 tight">
          <button className="btn" onClick={() => run(next)}>Seguir con el test</button>
          <button className="btn alt" onClick={() => finish(est, true)}>Terminar acá</button>
        </div>
        <h2>{review.length ? 'Qué corregir de esta tanda' : '¡Sin errores en esta tanda!'}</h2>
        <Reviews list={review} />
      </div>
    )
  }
  const last = levels[0]
  return (
    <div className="page">
      <div>
        <h1>Prueba de nivel</h1>
        <p className="muted">Sube o baja según tus respuestas: gramática, vocabulario, lectura, conversaciones para completar y audios. Podés repetirla cuando quieras.</p>
      </div>
      {result ? (
        <section className="hero">
          <div className="stack">
            <span className="kicker" style={{ color: '#f2b632' }}>Tu nivel estimado</span>
            <h1>{result.level} · {levelInfo[result.level].name}</h1>
            <p style={{ color: '#d5dfd9' }}>{levelInfo[result.level].can}</p>
            <div className="row">
              <button className="btn sun" onClick={() => { setProfile({ level: result.level }); setCourse(courseForLevel(result.level, profile.group)); nav('/curso') }}>Estudiar en {result.level}</button>
              <button className="btn alt" onClick={() => start()}>Repetir</button>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid2">
          <button className="step" style={{ textAlign: 'left' }} onClick={() => start('quick')}><span className="step-ico"><Gauge size={20} /></span><span className="grow"><b>Rápida</b><br /><span className="small muted">Unos 10 minutos</span></span></button>
          <button className="step" style={{ textAlign: 'left' }} onClick={() => start('full')}><span className="step-ico"><Gauge size={20} /></span><span className="grow"><b>Completa</b><br /><span className="small muted">Entre 25 y 30 minutos, más precisa</span></span></button>
        </div>
      )}
      {result && (
        <div className="card flat stack">
          <h3>Tu análisis</h3>
          {result.analysis.skills.map((x) => <div key={x.skill} className="row between"><span>{x.skill}</span><span className="chip sky">{x.level}</span></div>)}
          <span className="small"><b>Confianza {result.analysis.confidence}.</b> {result.analysis.note}</span>
        </div>
      )}
      {result && Math.abs(LEVELS.indexOf(result.level) - LEVELS.indexOf(result.before)) >= 2 && (
        <div className="note small">Este resultado está lejos de tu nivel anterior ({result.before}). Tu curso no cambia hasta que elijas estudiar en {result.level}. Si la prueba la hizo otra persona, que use su propia cuenta: cada cuenta guarda un solo progreso.</div>
      )}
      {result?.partial && <div className="note small">Cortaste antes del final: es una estimación con lo que hiciste hasta acá.</div>}
      {result && <h2>{result.review.length ? `Para mejorar (${result.review.length})` : 'No tuviste errores'}</h2>}
      {result && <Reviews list={result.review} />}
      {result && result.review.length > 0 && <Link className="btn alt" to="/errores">Practicar estos errores</Link>}
      <div className="card flat stack">
        <h3>Los niveles</h3>
        {LEVELS.map((l) => (
          <div key={l} className="line">
            <span className={`chip ${last?.level === l ? 'sun' : ''}`}>{l}</span>
            <span className="grow small"><b>{levelInfo[l].name}.</b> {levelInfo[l].can} <span className="muted">{levelInfo[l].exam}</span></span>
          </div>
        ))}
      </div>
      {levels.length > 0 && (
        <div className="card flat stack">
          <h3>Tu evolución</h3>
          {levels.slice(0, 8).map((r) => (
            <div key={r.at} className="row nowrap">
              <span className="small muted" style={{ width: 88 }}>{new Date(r.at).toLocaleDateString('es-AR')}</span>
              <div className="grow"><Bar value={((LEVELS.indexOf(r.level) + 1) / 6) * 100} sun /></div>
              <b>{r.level}</b>
            </div>
          ))}
        </div>
      )}
      <p className="tiny muted">Es una orientación para elegir qué estudiar. No es un certificado ni reemplaza un examen oficial.</p>
    </div>
  )
}
