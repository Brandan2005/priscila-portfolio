import { ShieldCheck } from 'lucide-react'

/** Qué queda en el dispositivo y qué queda en la cuenta. */
export function BookNote() {
  return (
    <div className="note sky small row nowrap" style={{ alignItems: 'flex-start' }}>
      <ShieldCheck size={18} style={{ flex: 'none' }} />
      <span>Tus libros se guardan <b>solo en este dispositivo</b>, por derechos de autor y por tu privacidad. Tu <b>avance sí queda en tu cuenta</b>: en otro dispositivo, volvé a subir el mismo archivo y seguís donde estabas.</span>
    </div>
  )
}
