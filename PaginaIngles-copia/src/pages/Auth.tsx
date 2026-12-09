import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BirthField } from '@/components/BirthField'
import { Logo } from '@/components/Logo'
import { Mascot } from '@/components/Mascot'
import { authError, logIn, logInGoogle, resetPassword, signUp } from '@/lib/account'
import { needsAdult, validBirth } from '@/lib/age'
import { native } from '@/lib/firebase'
import { useApp } from '@/lib/store'

/** Entrada a la app: la cuenta guarda el progreso en todos los dispositivos. */
export function AuthPage() {
  const [mode, setMode] = useState<'in' | 'up'>('up')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [birth, setBirth] = useState('')
  const [terms, setTerms] = useState(false)
  const [err, setErr] = useState<string>()
  const [note, setNote] = useState<string>()
  const [busy, setBusy] = useState(false)
  const setProfile = useApp((s) => s.setProfile)
  const up = mode === 'up'
  const minor = validBirth(birth) && needsAdult(birth)
  const ready = !up || (validBirth(birth) && terms && !minor)

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true)
    setErr(undefined)
    try {
      if (up) setProfile({ birth })
      await fn()
    } catch (e) {
      setErr(authError(e))
      setBusy(false)
    }
  }
  const submit = () => {
    if (up && pass.length < 8) return setErr('Usá una contraseña de al menos 8 caracteres.')
    void run(() => (up ? signUp(email, pass) : logIn(email, pass)))
  }
  const forgot = async () => {
    if (!email.trim()) return setErr('Escribí tu email y volvé a tocar acá.')
    setErr(undefined)
    await resetPassword(email).catch(() => undefined)
    // El mensaje es el mismo exista o no la cuenta: no revela quién está registrado.
    setNote('Si hay una cuenta con ese email, te mandamos un enlace para cambiar la contraseña.')
  }

  return (
    <div className="auth">
      <div className="auth-side">
        <div className="brand-big"><Logo size={46} /><b>PMB English</b><span className="beta">Beta</span></div>
        <Mascot mood="talk" size={150} />
        <h1>Practice makes better.</h1>
        <p>Un camino de A1 a nativo para tu edad y tu trabajo. Subí tus libros en PDF y convertilos en un curso.</p>
      </div>
      <form className="auth-card" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <div className="seg">
          <button type="button" className={up ? 'on' : ''} onClick={() => { setMode('up'); setErr(undefined) }}>Crear cuenta</button>
          <button type="button" className={!up ? 'on' : ''} onClick={() => { setMode('in'); setErr(undefined) }}>Ya tengo cuenta</button>
        </div>
        {up && <BirthField value={birth} onChange={setBirth} />}
        {minor && <div className="note small" role="alert">Por ahora PMB English es para mayores de 13 años.</div>}
        <label className="field">Email<input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field">Contraseña<input className="input" type="password" autoComplete={up ? 'new-password' : 'current-password'} required value={pass} onChange={(e) => setPass(e.target.value)} /></label>
        {up && <label className="check-row small"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /> <span>Acepto los <Link to="/terminos">términos</Link> y la <Link to="/privacidad">política de privacidad</Link>.</span></label>}
        {err && <div className="note tomato small" role="alert">{err}</div>}
        {note && <div className="note green small">{note}</div>}
        <button className="btn block" disabled={busy || !ready}>{busy ? 'Un momento…' : up ? 'Empezar' : 'Entrar'}</button>
        {!up && <button type="button" className="link" onClick={() => void forgot()}>Me olvidé la contraseña</button>}
        {!native && (
          <>
            <div className="or"><span>o</span></div>
            <button type="button" className="btn alt block" disabled={busy || !ready} onClick={() => void run(logInGoogle)}>Seguir con Google</button>
          </>
        )}
      </form>
    </div>
  )
}
