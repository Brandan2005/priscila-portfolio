import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { EyeOff } from 'lucide-react'
import { StepNode } from '@/components/StepNode'
import { countSteps, courseStages, isDone, microSteps, nextStep, stepMinutes } from '@/lib/microPath'
import { Bar } from '@/components/ui'
import { courseForLevel, useCourse, useMyCourses, useSkipped } from '@/lib/courses'
import { guideHours, LEVELS, type Cefr } from '@/content/levels'
import { useApp } from '@/lib/store'
import type { Lesson } from '@/content/types'

/** Plan de la unidad: todo lo que entra, lección por lección. */
function UnitPlan({ lessons }: { lessons: Lesson[] }) {
  return (
    <details className="card flat">
      <summary><b>Plan de la unidad</b> <span className="small muted">· qué entra en cada lección</span></summary>
      <div className="stack" style={{ marginTop: 10 }}>
        {lessons.map((l) => {
          const pages = [l.sb && `SB ${l.sb[0] - 1}–${l.sb[1] - 1}`, l.wb && `WB ${l.wb[0] - 1}–${l.wb[1] - 1}`].filter(Boolean).join(' · ')
          const rows: [string, string][] = [
            ['Gramática', l.grammar.map((g) => g.title).join(', ')],
            ['Vocabulario', l.vocab.map((v) => `${v.title} (${v.words.length})`).join(', ')],
            ['Pronunciación', l.sounds.map((s) => s.title).join(', ')],
            ['Writing', l.writing.map((w) => `${w.title} (${w.min}–${w.max})`).join(', ')],
          ]
          return (
            <div key={l.id} className="stack" style={{ gap: 2 }}>
              <div className="row between">
                <Link to={`/leccion/${l.id}`}><b>{l.title}</b></Link>
                {pages && <span className="tiny muted">{pages}</span>}
              </div>
              {l.kind === 'revise' && <span className="small muted">Autoevaluación y test de {l.goals.length} objetivos.</span>}
              {rows.filter(([, v]) => v).map(([k, v]) => <span key={k} className="small"><span className="muted">{k}:</span> {v}</span>)}
            </div>
          )
        })}
      </div>
    </details>
  )
}

const hoursOf = (l: Lesson[]) => Math.max(1, Math.round(l.flatMap(microSteps).reduce((a, m) => a + stepMinutes(m), 0) / 60))

export function CoursePage() {
  const course = useCourse()
  const skipped = useSkipped(course.id)
  const courses = useMyCourses()
  const { progress, setCourse, toggleSkip, profile } = useApp()
  const ladder = LEVELS.map((l) => ({ l, id: courseForLevel(l, profile.group) }))
  const up = ladder[ladder.findIndex((x) => x.id === course.id) + 1]
  const active = course.units.filter((u) => !skipped.includes(u.id)).flatMap((u) => u.lessons)
  const nextHit = nextStep(active, progress)
  const count = countSteps(active, progress)
  const finished = active.length > 0 && !nextHit
  const [closed, setClosed] = useState<string[]>([])
  const stages = courseStages(course.units)
  const guide = course.id.startsWith('path-') ? guideHours[course.cefr as Cefr] : undefined
  const [picked, setPicked] = useState<number>()
  const auto = Math.max(0, stages.findIndex((g) => g.some((u) => u.lessons.some((l) => l === nextHit?.lesson))))
  const stage = Math.min(picked ?? auto, stages.length - 1)
  useEffect(() => {
    document.querySelector('.node.now')?.scrollIntoView({ block: 'center' })
  }, [course.id])
  return (
    <div className="page">
      <div className="row between">
        <div>
          <span className="kicker">{course.level} · {course.cefr}</span>
          <h1>{course.title}</h1>
        </div>
        {courses.some((c) => !c.id.startsWith('path-')) && (
          <select className="select" style={{ width: 'auto' }} value={course.id} onChange={(e) => { setPicked(undefined); setCourse(e.target.value) }} aria-label="Curso">
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        )}
      </div>
      {course.id.startsWith('path-') && (
        <div className="ladder" role="list" aria-label="Niveles">
          {ladder.map(({ l, id }) => <button key={l} className={`ladder-step ${id === course.id ? 'on' : ''}`} onClick={() => { setPicked(undefined); setCourse(id) }}>{l}</button>)}
        </div>
      )}
      <div className="path-sum">
        <b>{count.done} de {count.total} pasos · unas {hoursOf(active)} horas</b>
        {guide && <span className="small muted">Como referencia, llegar a {course.cefr} desde cero lleva {guide} horas de estudio en total, sumando clases y tareas. Varía según cada persona.</span>}
        <Bar value={(count.done / Math.max(count.total, 1)) * 100} sun />
      </div>
      {stages.length > 1 && (
        <div className="tabs" aria-label="Etapas">
          {stages.map((_, i) => <button key={i} className={`tab ${i === stage ? 'on' : ''}`} onClick={() => setPicked(i)}>Etapa {i + 1} · {hoursOf(stages[i]!.flatMap((u) => u.lessons))} h</button>)}
        </div>
      )}
      {(stages[stage] ?? []).map((u) => {
        const off = skipped.includes(u.id)
        const c = countSteps(u.lessons, progress)
        const open = !off && !closed.includes(u.id)
        const mins = Math.round(u.lessons.flatMap(microSteps).reduce((a, m) => a + stepMinutes(m), 0) / 5) * 5
        return (
          <section key={u.id} className="stack">
            <div className={`unit-head ${off ? 'off' : ''}`}>
              <button className="unit-open" onClick={() => setClosed(closed.includes(u.id) ? closed.filter((x) => x !== u.id) : [...closed, u.id])} aria-expanded={open}>
                <h2>{u.title}</h2>
                <p className="small" style={{ opacity: 0.85 }}>{off ? 'Fuera de tu cursada' : `${c.done} de ${c.total} pasos · unos ${mins} min · ${u.theme ?? ''}`}</p>
              </button>
              <button className="chip" onClick={() => toggleSkip(course.id, u.id)} title={off ? 'Volver a incluir' : 'Sacar de mi cursada'}>
                <EyeOff size={14} /> {off ? 'Incluir' : 'No la veo'}
              </button>
            </div>
            {!off && <Bar value={(c.done / Math.max(c.total, 1)) * 100} />}
            {open && (
              <>
                {u.lessons.map((l) => (
                  <div key={l.id} className="stack">
                    {u.lessons.length > 1 && <Link to={`/leccion/${l.id}`} className="lesson-tag">{l.title}</Link>}
                    <div className="path">
                      {microSteps(l).map((m, i) => (
                        <StepNode key={m.key} l={l} m={m} i={i} done={isDone(m, progress[l.id])} current={nextHit?.lesson === l && nextHit.step.key === m.key} />
                      ))}
                    </div>
                  </div>
                ))}
                <UnitPlan lessons={u.lessons} />
              </>
            )}
          </section>
        )
      })}
      {stage === stages.length - 1 && <Link to="/infinito" className="promo"><span className="grow"><b>Esto no termina acá</b><br /><span className="small">Seguí con rondas sin fin y consignas nuevas.</span></span></Link>}
      {finished && (
        <section className="hero">
          <div className="stack">
            <span className="kicker" style={{ color: '#f2b632' }}>¡Terminaste {course.title}!</span>
            <h2 style={{ color: '#fff' }}>{up ? `Ahora seguís en ${up.l}` : 'Llegaste a lo más alto del camino'}</h2>
            <div className="row">
              {up && <button className="btn sun" onClick={() => setCourse(up.id)}>Seguir subiendo</button>}
              <Link className="btn alt" to="/nivel">Medir mi nivel</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
