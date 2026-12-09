import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Back } from '@/components/ui'
import { APP_VERSION, SUPPORT_EMAIL } from '@/config'
import { useAccount } from '@/lib/account'

const TOPICS = ['Algo no funciona', 'No entiendo una parte', 'Mi cuenta o mi progreso', 'Una idea para mejorar', 'Otra cosa']

export function SupportPage() {
  const [topic, setTopic] = useState(TOPICS[0]!)
  const [text, setText] = useState('')
  const email = useAccount((s) => s.user?.email)
  const device = navigator.userAgent.slice(0, 120)
  const body = `${text}\n\n---\nVersión: ${APP_VERSION}\nCuenta: ${email ?? 'sin sesión'}\nDispositivo: ${device}`
  const href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`PMB English: ${topic}`)}&body=${encodeURIComponent(body)}`
  return (
    <div className="page">
      <Back to="/" label="Volver" />
      <div>
        <h1>Soporte</h1>
        <p className="muted">PMB English está en beta y sigue creciendo. Si algo falla, tenés un comentario o se te ocurre una mejora, contanos: con eso armamos las próximas actualizaciones.</p>
      </div>
      <div className="card stack">
        <label className="field">¿Sobre qué es?
          <select className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="field">Contanos qué pasó
          <textarea className="textarea" style={{ minHeight: 130 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Qué estabas haciendo y qué esperabas que pasara" />
        </label>
        <a className="btn block" href={href}><Mail size={18} /> Escribir el mail</a>
        <p className="small muted">Se abre tu correo con el mensaje listo: ahí podés <b>adjuntar capturas o imágenes</b> y sumar lo que quieras. Incluye la versión de la app y tu dispositivo para ayudarnos a encontrar el problema; podés borrarlos antes de enviar. También podés escribir a <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </div>
      <p className="tiny muted center">Versión {APP_VERSION}</p>
    </div>
  )
}
