import { useMemo, useState } from 'react'
import { PenLine } from 'lucide-react'
import { Section } from '@/components/ui'
import { WritingEditor } from '@/components/WritingEditor'
import { examWriting } from '@/content/exams'
import type { WritingTask } from '@/content/types'
import { useCourse, useSkipped } from '@/lib/courses'
import { useApp } from '@/lib/store'
import { LEVELS, type Cefr } from '@/content/levels'
import { DIFFICULTY, writingPrompt, type Difficulty } from '@/lib/writingGen'

export function WritingPage() {
  const course = useCourse()
  const skipped = useSkipped(course.id)
  const writings = useApp((s) => s.writings)
  const [task, setTask] = useState<WritingTask>()
  const profile = useApp((s) => s.profile)
  const group = profile.group
  const [level, setLevel] = useState<Cefr>(profile.level)
  const [diff, setDiff] = useState<Difficulty>('media')
  const bookTopics = useMemo(() => (course.source === 'import' ? course.units.filter((u) => u.theme === 'Tema de tu libro').map((u) => u.title.toLowerCase()) : []), [course])
  const groups = useMemo(
    () =>
      course.units
        .filter((u) => !skipped.includes(u.id))
        .map((u) => ({ u, tasks: u.lessons.flatMap((l) => l.writing) }))
        .filter((g) => g.tasks.length),
    [course, skipped],
  )
  const row = (t: WritingTask) => {
    const done = writings.some((w) => w.taskId === t.id)
    return (
      <button key={t.id} className={`step ${done ? 'done' : ''}`} style={{ textAlign: 'left' }} onClick={() => setTask(t)}>
        <span className="step-ico"><PenLine size={20} /></span>
        <span className="grow"><b>{t.title}</b><br /><span className="small muted">{t.min}–{t.max} palabras{done ? ' · guardado' : ''}</span></span>
      </button>
    )
  }
  if (task)
    return (
      <div className="page">
        <button className="back" style={{ background: 'none', border: 0, padding: 0 }} onClick={() => setTask(undefined)}>Todas las consignas</button>
        <WritingEditor key={task.id} task={task} />
      </div>
    )
  return (
    <div className="page">
      <div>
        <h1>Writing</h1>
        <p className="muted">Escribí, contá palabras, revisá errores típicos y guardá tus textos.</p>
      </div>
      <Section title="Sin fin">
        <div className="card stack">
          <p className="small muted">Una consigna nueva cada vez, para tu nivel. {bookTopics.length > 0 && 'Usa los temas de tu libro. '}Elegí la dificultad.</p>
          <div className="row">
            <select className="select" style={{ width: 'auto' }} value={level} onChange={(e) => setLevel(e.target.value as Cefr)} aria-label="Nivel">{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
            {DIFFICULTY.map((d) => <button key={d.id} className={`tab ${d.id === diff ? 'on' : ''}`} onClick={() => setDiff(d.id)}>{d.label}</button>)}
          </div>
          <button className="btn" onClick={() => setTask(writingPrompt(level, group, diff, writings.length + Math.floor(Math.random() * 500), bookTopics))}><PenLine size={18} /> Dame una consigna</button>
        </div>
      </Section>
      <Section title="Estilo examen"><div className="steps">{examWriting.map(row)}</div></Section>
      {groups.map(({ u, tasks }) => (
        <Section key={u.id} title={u.title}><div className="steps">{tasks.map(row)}</div></Section>
      ))}
      {writings.length > 0 && (
        <Section title="Mis textos">
          {writings.map((w) => (
            <details key={w.id} className="card flat">
              <summary><b>{w.title}</b> <span className="small muted">· {w.words} palabras · {new Date(w.at).toLocaleDateString('es-AR')}</span></summary>
              <p className="small" style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{w.text}</p>
              {w.feedback && <div className="note green small" style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{w.feedback}</div>}
            </details>
          ))}
        </Section>
      )}
    </div>
  )
}
