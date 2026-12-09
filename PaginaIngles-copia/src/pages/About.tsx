import { Link } from 'react-router-dom'
import { Mascot } from '@/components/Mascot'
import { Back } from '@/components/ui'
import { APP_VERSION, SUPPORT_EMAIL } from '@/config'

export function AboutPage() {
  return (
    <div className="page">
      <Back to="/" label="Volver" />
      <div className="tutor-head">
        <Mascot mood="happy" size={72} />
        <div className="grow">
          <h1>Sobre nosotros</h1>
          <p className="muted small">Practice makes better</p>
        </div>
      </div>
      <div className="card stack">
        <p>PMB English nació con una idea simple: que aprender inglés se adapte a tu edad, a tu trabajo y a tus libros, y no al revés.</p>
        <p>Es un proyecto nuevo y está en beta. La idea es que siga creciendo: sumar lecciones, escenas y mejoras a partir de lo que nos cuentan quienes la usan.</p>
        <h3>¿Por qué hay publicidad?</h3>
        <p>La publicidad nos ayuda a sostener el proyecto y a seguir mejorándola, para que aprender pueda seguir siendo gratis. Aparece solo al terminar una actividad, nunca en el medio.</p>
        <h3>Sumate a mejorarla</h3>
        <p>Si encontrás un error, tenés un consejo o se te ocurre algo que te gustaría ver, escribinos. Podés adjuntar capturas de pantalla. Tu mensaje nos ayuda a armar las próximas actualizaciones.</p>
        <Link className="btn block" to="/soporte">Escribirnos</Link>
        <p className="small muted center">{SUPPORT_EMAIL}</p>
      </div>
      <p className="tiny muted center">Versión {APP_VERSION} · <Link to="/privacidad">Privacidad</Link> · <Link to="/terminos">Términos</Link></p>
    </div>
  )
}
