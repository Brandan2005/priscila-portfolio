import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Briefcase, CalendarDays, Infinity as InfinityIcon, Clapperboard, Clock, Coins, Ear, Gauge, Hash, Languages, Phone, RotateCcw, Shuffle, SpellCheck, Table2, Target, Waves, type LucideIcon } from 'lucide-react'
import { Reviews } from '@/components/Reviews'
import { Back, Say } from '@/components/ui'
import { reviewOf } from '@/lib/explain'
import { Player } from '@/components/Player'
import { useCourse, useSkipped } from '@/lib/courses'
import { activeUnits, drill, edDrill, mixedPractice, verbDrill, type DrillKind } from '@/lib/exercises'
import { isDue } from '@/lib/srs'
import { useApp } from '@/lib/store'
import type { Exercise } from '@/content/types'

const DRILLS: { id: string; label: string; hint: string; icon: LucideIcon }[] = [
  { id: 'mix', label: 'Mezcla de todo', hint: 'De tus unidades activas', icon: Shuffle },
  { id: 'verbs-book', label: 'Pasados frecuentes', hint: 'Los irregulares que más se usan', icon: Table2 },
  { id: 'verbs-A2', label: 'Irregulares A1–A2', hint: 'Los más frecuentes de estos niveles', icon: Table2 },
  { id: 'verbs-B1', label: 'Irregulares hasta B1', hint: 'Pasado y participio', icon: Table2 },
  { id: 'ed', label: 'Sonido de -ed', hint: '/t/, /d/ o /ɪd/', icon: Waves },
  { id: 'teens', label: '13 o 30', hint: 'Oído para -teen y -ty', icon: Hash },
  { id: 'numbers', label: 'Números', hint: 'Del 11 al 100', icon: Hash },
  { id: 'time', label: 'La hora', hint: 'past, to, half, quarter', icon: Clock },
  { id: 'dates', label: 'Fechas', hint: 'the third of May', icon: CalendarDays },
  { id: 'prices', label: 'Precios', hint: 'Libras, euros, dólares', icon: Coins },
  { id: 'spelling', label: 'Deletreo', hint: 'Apellidos letra por letra', icon: SpellCheck },
  { id: 'phone', label: 'Teléfonos', hint: 'Dictado de números', icon: Phone },
]

export function PracticeHub() {
  const cards = useApp((s) => s.cards)
  const mistakes = useApp((s) => s.mistakes)
  const due = Object.values(cards).filter((c) => isDue(c)).length
  return (
    <div className="page">
      <h1>Practicar</h1>
      <Link to="/infinito" className="promo"><span className="promo-ico"><InfinityIcon size={24} /></span><span className="grow"><b>Modo sin fin</b><br /><span className="small">Rondas que nunca se terminan y se adaptan a vos.</span></span></Link>
      <div className="grid2">
        <Link to="/repaso" className="card row nowrap" style={{ textDecoration: 'none' }}>
          <span className="stat-ico" style={{ background: 'var(--green-l)', color: 'var(--green-d)' }}><RotateCcw size={20} /></span>
          <span className="grow"><h3>Repaso espaciado</h3><span className="small muted">{due} palabras para hoy · {Object.keys(cards).length} en total</span></span>
        </Link>
        <Link to="/errores" className="card row nowrap" style={{ textDecoration: 'none' }}>
          <span className="stat-ico" style={{ background: 'var(--tomato-l)', color: 'var(--tomato)' }}><Target size={20} /></span>
          <span className="grow"><h3>Mis errores</h3><span className="small muted">{Object.keys(mistakes).length} ejercicios para corregir</span></span>
        </Link>
      </div>
      <div className="grid3">
        <Link to="/nivel" className="step"><span className="step-ico"><Gauge size={20} /></span><span className="grow"><b>Prueba de nivel</b><br /><span className="tiny muted">A1 a C2, cuando quieras</span></span></Link>
        <Link to="/escucha" className="step"><span className="step-ico"><Ear size={20} /></span><span className="grow"><b>Escucha</b><br /><span className="tiny muted">¿Qué dijeron?</span></span></Link>
        <Link to="/escenas" className="step"><span className="step-ico"><Clapperboard size={20} /></span><span className="grow"><b>Escenas</b><br /><span className="tiny muted">Mirá y contá qué pasó</span></span></Link>
        <Link to="/trabajo" className="step"><span className="step-ico"><Briefcase size={20} /></span><span className="grow"><b>Trabajo</b><br /><span className="tiny muted">Tu rubro y entrevistas</span></span></Link>
      </div>
      <h2>Entrenamientos</h2>
      <div className="grid3">
        {DRILLS.map((d) => (
          <Link key={d.id} to={`/practicar/${d.id}`} className="step">
            <span className="step-ico"><d.icon size={20} /></span>
            <span className="grow"><b>{d.label}</b><br /><span className="tiny muted">{d.hint}</span></span>
          </Link>
        ))}
      </div>
      <div className="row">
        <Link className="btn alt" to="/verbos"><Table2 size={18} /> Tabla de verbos</Link>
        <Link className="btn alt" to="/sonidos"><Languages size={18} /> Tabla de sonidos</Link>
      </div>
    </div>
  )
}

export function DrillPage() {
  const { kind = 'mix' } = useParams()
  const nav = useNavigate()
  const course = useCourse()
  const skipped = useSkipped(course.id)
  const items = useMemo((): Exercise[] => {
    if (kind === 'mix') return mixedPractice(activeUnits(course, skipped), 15)
    if (kind.startsWith('verbs-')) return verbDrill(kind.slice(6) as 'book' | 'A2' | 'B1', 14)
    if (kind === 'ed') return edDrill(12)
    return drill(kind as DrillKind, 10)
  }, [kind, course, skipped])
  return <Player items={items} lessonId={kind} onExit={() => nav('/practicar')} onDone={() => nav('/practicar')} />
}

export function ReviewPage() {
  const { cards, gradeCard, addXp } = useApp()
  const [queue] = useState(() => Object.values(cards).filter((c) => isDue(c)).sort((a, b) => a.due - b.due).slice(0, 30))
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const c = queue[i]
  const grade = (g: 0 | 1 | 2 | 3) => {
    if (!c) return
    gradeCard(c.id, g)
    addXp(2)
    setFlip(false)
    setI(i + 1)
  }
  return (
    <div className="page">
      <Back to="/practicar" label="Practicar" />
      <h1>Repaso de palabras</h1>
      {!c ? (
        <div className="card empty">
          {queue.length ? '¡Terminaste el repaso de hoy!' : 'No hay palabras pendientes. Abrí Vocabulario en una lección para sumarlas.'}
        </div>
      ) : (
        <div className="stack">
          <p className="center muted small">{i + 1} de {queue.length}</p>
          <div className="card flash" onClick={() => setFlip(true)}>
            <span className="big">{flip ? c.w : c.es}</span>
            {flip && c.ipa && <span className="ipa">/{c.ipa}/</span>}
            {!flip && <span className="tiny muted">¿Cómo se dice en inglés? Pensalo y tocá para ver</span>}
            {flip && <Say text={c.w} />}
          </div>
          {flip && (
            <div className="grid2" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <button className="btn warn" onClick={() => grade(0)}>No la sabía</button>
              <button className="btn alt" onClick={() => grade(1)}>Me costó</button>
              <button className="btn" onClick={() => grade(2)}>Bien</button>
              <button className="btn sun" onClick={() => grade(3)}>Fácil</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function MistakesPage() {
  const mistakes = useApp((s) => s.mistakes)
  const clear = useApp((s) => s.clearMistake)
  const [run, setRun] = useState<Exercise[]>()
  const list = Object.values(mistakes).sort((a, b) => b.times - a.times)
  if (run)
    return (
      <Player
        items={run}
        lessonId="errores"
        onExit={() => setRun(undefined)}
        onDone={(_, __, wrong) => {
          const bad = new Set(wrong.map((w) => JSON.stringify(w)))
          for (const m of list) if (run.some((r) => r === m.ex) && !bad.has(JSON.stringify(m.ex))) clear(m.id)
          setRun(undefined)
        }}
      />
    )
  return (
    <div className="page">
      <Back to="/practicar" label="Practicar" />
      <h1>Mis errores</h1>
      {list.length > 0 && <Reviews list={list.map((m) => reviewOf(m.ex))} />}
      {list.length === 0 ? (
        <div className="card empty">Todavía no hay errores guardados. Cuando te equivoques, van a aparecer acá para que los recuperes.</div>
      ) : (
        <>
          <p className="muted">Lo que respondas bien sale de la lista.</p>
          <button className="btn" onClick={() => setRun(list.slice(0, 15).map((m) => m.ex))}>Practicar {Math.min(15, list.length)} errores</button>
        </>
      )}
    </div>
  )
}
