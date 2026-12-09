import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { BookOpen, Check, FileText } from 'lucide-react'
import { KIND_ICON } from '@/components/stepIcons'
import { isDone, microHref, microSteps } from '@/lib/microPath'
import { Back, Bar } from '@/components/ui'
import { Player } from '@/components/Player'
import { findLesson, lessonDone, useCourse, useLibrary } from '@/lib/courses'
import { reviseUnits, theoryTest } from '@/lib/exercises'
import { useApp } from '@/lib/store'
import type { Exercise } from '@/content/types'

export function BookLinks({ sb, wb, bank, courseId }: { sb?: [number, number]; wb?: [number, number]; bank?: { label: string; page: number }[]; courseId: string }) {
  const links = useLibrary((s) => s.links[courseId])
  if (!sb && !wb) return null
  if (!links?.sb && !links?.wb) {
    return (
      <div className="note row between">
        <span className="grow small">Subí tu PDF y vas a ver acá las páginas exactas de esta lección.</span>
        <Link className="btn alt sm" to="/importar">Subir libro</Link>
      </div>
    )
  }
  return (
    <div className="row">
      {links.sb && sb && <Link className="btn alt sm" to={`/libro/${links.sb}/${sb[0]}`}><BookOpen size={16} /> Student's Book</Link>}
      {links.wb && wb && <Link className="btn alt sm" to={`/libro/${links.wb}/${wb[0]}`}><FileText size={16} /> Workbook</Link>}
      {links.sb && bank?.map((b) => <Link key={b.label} className="chip" to={`/libro/${links.sb}/${b.page}`}>{b.label}</Link>)}
    </div>
  )
}

export function LessonPage() {
  const { id = '' } = useParams()
  const course = useCourse()
  const hit = findLesson(course, id)
  const nav = useNavigate()
  const progress = useApp((s) => s.progress[id])
  const setStep = useApp((s) => s.setStep)
  const skipped = useApp((s) => s.skipped[course.id])
  const [run, setRun] = useState<Exercise[]>()
  if (!hit) return <div className="page empty">No encontré esa lección.</div>
  const { lesson, unit } = hit
  const steps = microSteps(lesson)
  const pct = lessonDone(lesson, progress) * 100

  if (lesson.kind === 'revise') {
    const units = reviseUnits(course, lesson.id).filter((u) => !skipped?.includes(u.id))
    if (run)
      return (
        <Player
          items={run}
          lessonId={lesson.id}
          xp={25}
          onExit={() => setRun(undefined)}
          onDone={(s, t) => {
            setStep(lesson.id, 'practice', Math.max(1, Math.round((s / t) * 100)))
            setRun(undefined)
          }}
        />
      )
    return (
      <div className="page">
        <Back to="/curso" label="Curso" />
        <div>
          <span className="kicker">{unit.title} · Repaso</span>
          <h1>{lesson.title}</h1>
        </div>
        <BookLinks sb={lesson.sb} bank={lesson.bank} courseId={course.id} />
        <div className="card stack">
          <h2>¿Podés hacer esto en inglés?</h2>
          {lesson.goals.map((g) => (
            <label key={g} className="check-row"><input type="checkbox" /> {g}</label>
          ))}
        </div>
        <div className="card stack">
          <h2>Test de repaso</h2>
          <p className="muted">25 preguntas de {units.map((u) => u.title).join(' y ') || 'las unidades anteriores'}: gramática, vocabulario y corrección de errores.</p>
          {progress?.steps.practice ? <p className="chip green" style={{ alignSelf: 'flex-start' }}>Mejor resultado: {progress.steps.practice}%</p> : null}
          <button className="btn" disabled={!units.length} onClick={() => setRun(theoryTest(units, 25))}>Empezar test</button>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <Back to="/curso" label="Curso" />
      <div className="stack">
        <span className="kicker">{unit.title} · {lesson.kind === 'practical' ? 'Practical English' : `${steps.length} pasos`}</span>
        <h1>{lesson.title}</h1>
        <Bar value={pct} />
      </div>
      <BookLinks sb={lesson.sb} wb={lesson.wb} bank={lesson.bank} courseId={course.id} />
      <div className="card flat stack">
        <h3>Al terminar vas a poder</h3>
        <ul>{lesson.goals.map((g) => <li key={g}>{g}</li>)}</ul>
      </div>
      <div className="steps">
        {steps.map((m) => {
          const done = isDone(m, progress)
          const Icon = KIND_ICON[m.kind]
          return (
            <Link key={m.key} className={`step ${done ? 'done' : ''}`} to={microHref(lesson, m)}>
              <span className="step-ico">{done ? <Check size={20} /> : <Icon size={20} />}</span>
              <span className="grow"><b>{m.title}</b><br /><span className="small muted">{m.hint}</span></span>
            </Link>
          )
        })}
      </div>
      {pct === 100 && (
        <button className="btn sun" onClick={() => {
          const all = course.units.flatMap((u) => u.lessons)
          const n = all[all.findIndex((l) => l.id === id) + 1]
          nav(n ? `/leccion/${n.id}` : '/curso')
        }}>Siguiente lección</button>
      )}
    </div>
  )
}
