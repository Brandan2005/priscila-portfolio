import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Briefcase, GraduationCap, Plane, Sparkles, type LucideIcon } from 'lucide-react'
import { jobs } from '@/content/jobs'
import { LEVELS, levelInfo, type Cefr } from '@/content/levels'
import { Mascot } from '@/components/Mascot'
import { BirthField } from '@/components/BirthField'
import { INTERESTS, groupOf, needsAdult, validBirth } from '@/lib/age'
import { courseForLevel } from '@/lib/courses'
import { logOut } from '@/lib/account'
import { useApp, type Goal } from '@/lib/store'

const GOALS: { id: Goal; label: string; hint: string; icon: LucideIcon }[] = [
  { id: 'cambridge', label: 'Rendir un examen', hint: 'Parciales, certificaciones, instituto', icon: GraduationCap },
  { id: 'work', label: 'Mi trabajo', hint: 'Hablar con clientes o conseguir empleo', icon: Briefcase },
  { id: 'travel', label: 'Viajar', hint: 'Arreglármelas afuera', icon: Plane },
  { id: 'interest', label: 'Porque quiero aprender', hint: 'A mi ritmo', icon: Sparkles },
]

export function WelcomePage() {
  const nav = useNavigate()
  const { setProfile, setCourse, profile } = useApp()
  const [step, setStep] = useState(0)
  const [name, setName] = useState(profile.name)
  const [goal, setGoal] = useState<Goal>(profile.goal)
  const [job, setJob] = useState(profile.job)
  const [books, setBooks] = useState(profile.books)
  const [birth, setBirth] = useState(profile.birth)
  /** Quien se registró con email ya la cargó y aceptó: acá solo se pide si falta. */
  const asked = useState(() => !!profile.birth)[0]
  const [likes, setLikes] = useState<string[]>(profile.interests)
  const group = validBirth(birth) ? groupOf(birth) : profile.group
  const finish = (level?: Cefr) => {
    setProfile({ name, goal, job: group === 'adult' ? job : 'general', books, birth, interests: likes, done: true, ...(level ? { level } : {}) })
    if (level) setCourse(courseForLevel(level, group))
    nav(level ? (books ? '/importar' : '/') : '/nivel')
  }
  const toggle = (x: string) => setLikes(likes.includes(x) ? likes.filter((y) => y !== x) : [...likes, x])
  const goals = group === 'kid' ? GOALS.filter((g) => g.id !== 'work') : GOALS
  return (
    <div className="page" style={{ maxWidth: 620 }}>
      <span className="kicker">Paso {step + 1} de 4</span>
      {step === 0 && (
        <div className="stack">
          <Mascot mood="talk" size={92} />
          <h1>¡Hola! Soy Pimbi. ¿Cómo te llamás?</h1>
          <p className="muted">Con tu edad armo un plan que tenga sentido para vos: no aprende igual un chico que un adulto.</p>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" aria-label="Tu nombre" />
          {!asked && <BirthField value={birth} onChange={setBirth} />}
          {!asked && validBirth(birth) && needsAdult(birth) && (
            <div className="note stack"><span>Por ahora PMB English es para mayores de 13 años.</span><button className="btn alt sm" onClick={() => void logOut()}>Salir</button></div>
          )}
          <button className="btn" disabled={!name.trim() || !validBirth(birth) || needsAdult(birth)} onClick={() => setStep(1)}>Seguir <ArrowRight size={18} /></button>
        </div>
      )}
      {step === 1 && (
        <div className="stack">
          <h1>¿Para qué querés inglés?</h1>
          <div className="steps">
            {goals.map((g) => (
              <button key={g.id} className={`step ${goal === g.id ? 'done' : ''}`} style={{ textAlign: 'left' }} onClick={() => { setGoal(g.id); setStep(2) }}>
                <span className="step-ico"><g.icon size={20} /></span>
                <span className="grow"><b>{g.label}</b><br /><span className="small muted">{g.hint}</span></span>
              </button>
            ))}
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="stack">
          {group === 'adult' ? (
            <>
              <h1>¿A qué te dedicás?</h1>
              <p className="muted">Así las situaciones y las palabras son las que vas a usar de verdad.</p>
              <div className="grid2">
                {jobs.map((j) => (
                  <button key={j.id} className={`step ${job === j.id ? 'done' : ''}`} style={{ textAlign: 'left' }} onClick={() => { setJob(j.id); setStep(3) }}>
                    <span className="grow"><b>{j.label}</b></span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1>¿Qué te gusta?</h1>
              <p className="muted">Elegí lo que quieras. Así las charlas y las escenas son de tu mundo.</p>
              <div className="row">
                {INTERESTS[group].map((x) => <button key={x} className={`chip big ${likes.includes(x) ? 'sun' : ''}`} onClick={() => toggle(x)}>{x}</button>)}
              </div>
              <button className="btn" onClick={() => setStep(3)}>Seguir <ArrowRight size={18} /></button>
            </>
          )}
        </div>
      )}
      {step === 3 && (
        <div className="stack">
          <h1>¿Cómo querés estudiar?</h1>
          <div className="steps">
            <button className={`step ${books ? 'done' : ''}`} style={{ textAlign: 'left' }} onClick={() => setBooks(true)}>
              <span className="step-ico"><BookOpen size={20} /></span>
              <span className="grow"><b>Con mis libros</b><br /><span className="small muted">Subo mis PDFs y sigo mi cursada</span></span>
            </button>
            <button className={`step ${!books ? 'done' : ''}`} style={{ textAlign: 'left' }} onClick={() => setBooks(false)}>
              <span className="step-ico"><Sparkles size={20} /></span>
              <span className="grow"><b>Sin libros</b><br /><span className="small muted">La app me arma una ruta según mi nivel</span></span>
            </button>
          </div>
          <h2>¿Sabés tu nivel?</h2>
          <button className="btn" onClick={() => finish()}>No, tomarme la prueba de nivel</button>
          <div className="row">
            {LEVELS.map((l) => <button key={l} className="btn alt sm" title={levelInfo[l].name} onClick={() => finish(l)}>{l}</button>)}
          </div>
        </div>
      )}
    </div>
  )
}
