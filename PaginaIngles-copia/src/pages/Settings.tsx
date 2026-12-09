import { useEffect, useRef, useState } from 'react'
import { Download, LifeBuoy, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Section } from '@/components/ui'
import { jobById } from '@/content/jobs'
import { authError, deleteAccount, logOut, useAccount } from '@/lib/account'
import { useCourse, useSkipped } from '@/lib/courses'
import { getVoices, hasGoogleVoice, onVoices, recognitionSupported, refreshVoices, say, setVoicePrefs, speechSupported, type VoiceChoice } from '@/lib/speech'
import { cancelReminders, remindersAvailable } from '@/lib/reminders'
import { useApp } from '@/lib/store'

function Account() {
  const { user, sync } = useAccount()
  const [sure, setSure] = useState(false)
  const [err, setErr] = useState<string>()
  const label = { idle: 'Tu progreso está en tu cuenta', saving: 'Guardando…', saved: 'Guardado en tu cuenta', offline: 'Sin conexión: se guarda cuando vuelva' }[sync]
  return (
    <Section title="Cuenta">
      <div className="card stack">
        <div className="row between">
          <span className="grow"><b>{user?.email}</b><br /><span className="small muted">{label}</span></span>
          <button className="btn alt sm" onClick={() => void logOut()}>Cerrar sesión</button>
        </div>
        {!sure ? <button className="link" style={{ alignSelf: 'flex-start' }} onClick={() => setSure(true)}>Borrar mi cuenta</button> : (
          <div className="note tomato stack">
            <span>Se borran tu cuenta y todo tu progreso. No se puede deshacer.</span>
            <div className="row">
              <button className="btn warn sm" onClick={() => void deleteAccount().catch((e: unknown) => setErr(authError(e)))}>Sí, borrar todo</button>
              <button className="btn alt sm" onClick={() => setSure(false)}>Cancelar</button>
            </div>
            {err && <span className="small">{err}</span>}
          </div>
        )}
        <Link className="link" style={{ alignSelf: 'flex-start' }} to="/privacidad">Términos y privacidad</Link>
      </div>
    </Section>
  )
}

export function SettingsPage() {
  const course = useCourse()
  const skipped = useSkipped(course.id)
  const s = useApp((x) => x.settings)
  const profile = useApp((x) => x.profile)
  const update = useApp((x) => x.updateSettings)
  const toggleSkip = useApp((x) => x.toggleSkip)
  const finish = useApp((x) => x.finishOnboarding)
  const [, force] = useState(0)
  const [note, setNote] = useState<string>()
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => {
    void refreshVoices()
    return onVoices(() => force((n) => n + 1))
  }, [])
  /** Se escucha al elegir: la elección se nota enseguida. */
  const pickVoice = (voice: VoiceChoice) => {
    update({ voice })
    setVoicePrefs({ voice, rate: s.rate, accent: s.accent, pitch: s.pitch })
    say('Hello! This is how I sound.')
  }

  const exportData = () => {
    const { xp, streak, lastActive, days, activeCourse, progress, skipped: sk, cards, mistakes, writings, exams, saved, settings, profile: pr, levels } = useApp.getState()
    const blob = new Blob([JSON.stringify({ xp, streak, lastActive, days, activeCourse, progress, skipped: sk, cards, mistakes, writings, exams, saved, profile: pr, levels, settings }, null, 1)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `pmb-english-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const importData = async (f: File) => {
    try {
      if (f.size > 20 * 1024 * 1024) throw new Error('muy grande')
      useApp.getState().importAll(JSON.parse(await f.text()))
      setNote('Copia restaurada.')
    } catch {
      setNote('Ese archivo no es una copia válida.')
    }
  }
  return (
    <div className="page">
      <h1>Ajustes</h1>
      <div className="card row between">
        <span className="grow"><b>{profile.name || 'Tu perfil'}</b> · {profile.level} · {jobById(profile.job).label}</span>
        <Link className="btn alt sm" to="/bienvenida">Cambiar perfil</Link>
      </div>
      <Account />
      <Link to="/soporte" className="step"><span className="step-ico"><LifeBuoy size={20} /></span><span className="grow"><b>Soporte</b><br /><span className="small muted">Contanos un problema o una idea</span></span></Link>
      <Section title="Unidades de tu cursada">
        <div className="card stack" id="unidades">
          <p className="muted small">Destildá las que no vas a ver este año en {course.title}. Se sacan del camino, de los repasos, de los writings y de los parciales.</p>
          {course.units.map((u) => (
            <label key={u.id} className="check-row">
              <input type="checkbox" checked={!skipped.includes(u.id)} onChange={() => { toggleSkip(course.id, u.id); finish() }} />
              <span className="grow"><b>{u.title}</b> <span className="small muted">{u.theme}</span></span>
            </label>
          ))}
          <button className="btn alt sm" style={{ alignSelf: 'flex-start' }} onClick={finish}>Listo, son estas</button>
        </div>
      </Section>
      <Section title="Parcial">
        <div className="card grid2">
          <label className="field">Nombre<input className="input" value={s.examName} onChange={(e) => update({ examName: e.target.value })} /></label>
          <label className="field">Fecha<input type="date" className="input" value={s.examDate ?? ''} onChange={(e) => update({ examDate: e.target.value || undefined })} /></label>
          <label className="field">Meta diaria de puntos<input type="number" min={10} step={10} className="input" value={s.dailyGoal} onChange={(e) => update({ dailyGoal: Number(e.target.value) || 40 })} /></label>
          <label className="field">Límites de writing de tu instituto<input className="input" value={s.writingLimits.join(', ')} onChange={(e) => update({ writingLimits: e.target.value.split(',').map((x) => Number(x.trim())).filter((x) => x > 0) })} /></label>
        </div>
      </Section>
      <Section title="Voz">
        <div className="card stack">
          {!speechSupported() || getVoices().length === 0 ? <div className="note">Este navegador no tiene voces en inglés disponibles. En iPhone, Mac, Android y Chrome suelen estar incluidas.</div> : null}
          <div className="seg">
            <button className={s.voice === 'female' ? 'on' : ''} onClick={() => pickVoice('female')}>Mujer</button>
            <button className={s.voice === 'male' ? 'on' : ''} onClick={() => pickVoice('male')}>Hombre</button>
          </div>
          {!hasGoogleVoice() && getVoices().length > 0 && <p className="small muted">Este dispositivo no tiene las voces de Google, así que usamos la más clara que encontramos. En iPhone podés bajar una mejor en Ajustes → Accesibilidad → Contenido leído → Voces → Inglés.</p>}
          <label className="field">Velocidad: {s.rate.toFixed(2)}
            <input type="range" min={0.5} max={1.2} step={0.05} value={s.rate} onChange={(e) => update({ rate: Number(e.target.value) })} />
          </label>
          <label className="field">Tono: {s.pitch.toFixed(1)}
            <input type="range" min={0.7} max={1.4} step={0.1} value={s.pitch} onChange={(e) => update({ pitch: Number(e.target.value) })} onPointerUp={() => say('Hello! This is how I sound.')} />
          </label>
          <label className="check-row"><input type="checkbox" checked={s.autoplay} onChange={(e) => update({ autoplay: e.target.checked })} /> Reproducir el audio automáticamente en los ejercicios</label>
          <label className="check-row"><input type="checkbox" checked={s.showIpa} onChange={(e) => update({ showIpa: e.target.checked })} /> Mostrar pronunciación fonética</label>
          <div className="row">
            <button className="btn alt sm" onClick={() => say('Hello! This is how I sound. Nice to meet you.')}>Probar voz</button>
            <span className="small muted">Reconocimiento de voz: {recognitionSupported() ? 'disponible' : 'no disponible en este navegador'}</span>
          </div>
        </div>
      </Section>
      {remindersAvailable() && profile.group !== 'kid' && (
        <Section title="Recordatorios">
          <div className="card stack">
            <p className="small muted">Un aviso por día como máximo, a la hora que elijas.</p>
            <label className="field">Avisarme
              <select className="select" value={s.remindHour ?? ''} onChange={(e) => {
                const h = e.target.value === '' ? null : Number(e.target.value)
                update({ remindHour: h })
                if (h === null) void cancelReminders()
              }}>
                <option value="">Nunca</option>
                {[8, 10, 12, 15, 18, 19, 20, 21, 22].map((h) => <option key={h} value={h}>A las {h}:00</option>)}
              </select>
            </label>
          </div>
        </Section>
      )}
      <Section title="Apariencia">
        <div className="card">
          <label className="field">Tema
            <select className="select" value={s.theme} onChange={(e) => update({ theme: e.target.value as 'auto' | 'light' | 'dark' })}>
              <option value="auto">Automático</option>
              <option value="light">Claro</option>
              <option value="dark">Oscuro</option>
            </select>
          </label>
        </div>
      </Section>
      <Section title="Copia de seguridad">
        <div className="card stack">
          <p className="small muted">Tu progreso se guarda solo en tu cuenta. Esta copia en un archivo es opcional. Los PDFs no se incluyen.</p>
          <div className="row">
            <button className="btn alt sm" onClick={exportData}><Download size={16} /> Exportar progreso</button>
            <button className="btn alt sm" onClick={() => file.current?.click()}><Upload size={16} /> Importar progreso</button>
            <input ref={file} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void importData(f) }} />
          </div>
          {note && <p className="small">{note}</p>}
        </div>
      </Section>
    </div>
  )
}
