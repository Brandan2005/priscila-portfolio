import { Link, Navigate } from 'react-router-dom'
import { Mascot } from '@/components/Mascot'
import { SceneArt } from '@/components/SceneArt'
import { scenes } from '@/content/scenes'
import { ArrowRight, BookOpen, CalendarDays, Check, Flame, PenLine, RotateCcw, Sparkles, Target } from 'lucide-react'
import { Bar } from '@/components/ui'
import { jobById } from '@/content/jobs'
import { LEVELS } from '@/content/levels'
import { lessonDone, useCourse, useLibrary, useSkipped } from '@/lib/courses'
import { countSteps, microHref, nextStep } from '@/lib/microPath'
import { isDue } from '@/lib/srs'
import { useApp } from '@/lib/store'
import { daysUntil, todayKey } from '@/lib/text'

export function HomePage() {
  const course = useCourse()
  const skipped = useSkipped(course.id)
  const stories = useLibrary((s) => s.stories)
  const books = useLibrary((s) => s.books)
  const { xp, streak, days, settings, progress, cards, mistakes, onboarded, profile } = useApp()
  const units = course.units.filter((u) => !skipped.includes(u.id))
  const lessons = units.flatMap((u) => u.lessons)
  const { total, done } = countSteps(lessons, progress)
  const nextHit = nextStep(lessons, progress)
  const next = nextHit?.lesson
  const due = Object.values(cards).filter((c) => isDue(c)).length
  const errs = Object.keys(mistakes).length
  const todayXp = days[todayKey()] ?? 0
  const pct = total ? Math.round((done / total) * 100) : 0
  const daysLeft = settings.examDate ? daysUntil(settings.examDate) : undefined
  const pending = lessons.filter((l) => lessonDone(l, progress[l.id]) < 1).length

  const job = jobById(profile.job)
  const mission = job.mission[new Date().getDate() % job.mission.length]!
  const up = LEVELS[LEVELS.indexOf(profile.level) + 1]
  if (!profile.done) return <Navigate to="/bienvenida" replace />
  const kid = profile.group === 'kid'
  const mine = scenes.filter((s) => !s.ages || s.ages.includes(profile.group)).slice(0, 6)
  const plan: { label: string; hint: string; to: string; state?: object; done: boolean }[] = [
    ...(nextHit ? [{ label: nextHit.step.title, hint: `Próximo paso · ${nextHit.lesson.title}`, to: microHref(nextHit.lesson, nextHit.step), done: false }] : []),
    { label: 'Repaso', hint: due ? `${due} palabras para hoy` : 'Sin palabras pendientes', to: '/repaso', done: due === 0 },
    kid ? { label: 'Charlá con Pimbi', hint: 'Cinco minutos en inglés', to: '/tutor', done: false }
      : { label: mission, hint: `Misión · ${job.label}`, to: '/tutor', state: { scenario: mission }, done: false },
  ]

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-pimbi"><Mascot mood="happy" size={92} /></div>
        <div className="stack">
          <span className="kicker" style={{ color: '#f2b632' }}>{profile.name ? `Hola, ${profile.name} · ` : ''}{course.title}</span>
          <h1>{nextHit ? nextHit.step.title : '¡Terminaste este nivel!'}</h1>{next && <span style={{ color: '#d5dfd9' }}>{next.title}</span>}
          {next && (
            <div className="row">
              <Link className="btn sun" to={microHref(next, nextHit!.step)}>
                {done ? 'Continuar' : 'Empezar'} <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
        <div className="stat" style={{ textAlign: 'right' }}>
          <b>{pct}%</b>
          <span className="small muted">{done} de {total} pasos</span>
        </div>
      </section>

      <section className="stack">
        <span className="kicker">Tu plan de hoy</span>
        <div className="today">
          {plan.map((t) => (
            <Link key={t.label} to={t.to} state={t.state} className={`today-item ${t.done ? 'done' : ''}`}>
              <span className="today-check">{t.done && <Check size={15} strokeWidth={3} />}</span>
              <span className="grow"><b>{t.label}</b><br /><span className="small muted">{t.hint}</span></span>
              <ArrowRight size={17} />
            </Link>
          ))}
        </div>
      </section>

      {!books.length && (
        <Link to="/importar" className="promo">
          <span className="promo-ico"><BookOpen size={24} /></span>
          <span className="grow"><b>Subí tu libro en PDF</b><br /><span className="small">La app lo lee entero y arma temas, actividades, resúmenes y parciales, en tu dispositivo.</span></span>
          <ArrowRight size={18} />
        </Link>
      )}

      <section className="stack">
        <div className="row between"><span className="kicker">Escenas para vos</span><Link className="small" to="/escenas">Ver todas</Link></div>
        <div className="carousel">
          {mine.map((s) => (
            <Link key={s.id} to={`/escenas/${s.id}`} className="card scene-card">
              <SceneArt frame={s.frames[0]!} still />
              <div className="row between"><b>{s.title}</b><span className="chip sky">{s.level}</span></div>
            </Link>
          ))}
        </div>
      </section>

      {!next && up && (
        <div className="note green row between">
          <span className="grow">Terminaste esta etapa. Es un buen momento para subir a {up}.</span>
          <Link className="btn sm" to="/nivel">Medir mi nivel</Link>
        </div>
      )}

      {!onboarded && !course.id.startsWith('path-') && (
        <div className="note sky row between">
          <span className="grow">¿Hay unidades de este año que no vas a ver? Marcalas y las saco del plan, los repasos y los parciales.</span>
          <Link className="btn sm" to="/ajustes#unidades">Elegir unidades</Link>
        </div>
      )}

      <div className="stats">
        <div className="card stat-card">
          <div className="stat-ico" style={{ background: 'var(--tomato-l)', color: 'var(--tomato)' }}><Flame size={20} /></div>
          <div className="stat"><b>{streak}</b><span className="tiny muted">días seguidos</span></div>
        </div>
        <div className="card stat-card">
          <div className="stat-ico" style={{ background: 'var(--sun-l)', color: 'var(--sun-d)' }}><Sparkles size={20} /></div>
          <div className="stat"><b>{xp}</b><span className="tiny muted">puntos</span></div>
        </div>
        <div className="card stat-card">
          <div className="stat-ico" style={{ background: 'var(--green-l)', color: 'var(--green-d)' }}><Target size={20} /></div>
          <div className="grow stack" style={{ gap: 4 }}>
            <span className="tiny muted">Hoy: {todayXp}/{settings.dailyGoal}</span>
            <Bar value={(todayXp / settings.dailyGoal) * 100} sun />
          </div>
        </div>
      </div>

      {daysLeft !== undefined && daysLeft >= 0 && (
        <div className="card row between">
          <div className="row nowrap">
            <div className="stat-ico" style={{ background: 'var(--sky-l)', color: 'var(--sky)' }}><CalendarDays size={20} /></div>
            <div>
              <h3>{daysLeft === 0 ? `Hoy: ${settings.examName}` : `Faltan ${daysLeft} días para ${settings.examName}`}</h3>
              <p className="small muted">
                {pending > 0 ? `Te quedan ${pending} lecciones: unas ${Math.max(1, Math.ceil(pending / Math.max(daysLeft, 1)))} por día.` : 'Ya hiciste todas: dedicá tiempo a simular el parcial.'}
              </p>
            </div>
          </div>
          <Link className="btn alt sm" to="/examen">Simular</Link>
        </div>
      )}

      <div className="grid2">
        <Link to="/repaso" className="step">
          <span className="step-ico"><RotateCcw size={20} /></span>
          <span className="grow"><b>Repaso de palabras</b><br /><span className="small muted">{due ? `${due} para hoy` : 'Nada pendiente'}</span></span>
          <ArrowRight size={18} />
        </Link>
        <Link to="/errores" className="step">
          <span className="step-ico"><Target size={20} /></span>
          <span className="grow"><b>Mis errores</b><br /><span className="small muted">{errs ? `${errs} para corregir` : 'Sin errores guardados'}</span></span>
          <ArrowRight size={18} />
        </Link>
        <Link to="/writing" className="step">
          <span className="step-ico"><PenLine size={20} /></span>
          <span className="grow"><b>Writing</b><br /><span className="small muted">Consignas con límite de palabras</span></span>
          <ArrowRight size={18} />
        </Link>
        <Link to="/biblioteca" className="step">
          <span className="step-ico"><BookOpen size={20} /></span>
          <span className="grow"><b>Libros y cuentos</b><br /><span className="small muted">{stories.length ? stories.map((s) => s.title).join(', ') : 'Subí tus PDFs'}</span></span>
          <ArrowRight size={18} />
        </Link>
      </div>

    </div>
  )
}
