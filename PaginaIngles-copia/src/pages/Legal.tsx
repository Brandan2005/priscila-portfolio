import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Back } from '@/components/ui'
import { LEGAL_DATE, SUPPORT_EMAIL } from '@/config'

const Mail = () => <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>

function Doc({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="page legal">
      <Back to="/" label="Volver" />
      <h1>{title}</h1>
      <p className="small muted">Última actualización: {LEGAL_DATE}</p>
      <nav className="row small">
        <Link to="/privacidad">Privacidad</Link>
        <Link to="/terminos">Términos</Link>
        <Link to="/borrar-cuenta">Borrar mi cuenta</Link>
      </nav>
      {children}
    </div>
  )
}

export function PrivacyPage() {
  return (
    <Doc title="Política de privacidad">
      <p>PMB English es una app para aprender inglés. Acá explicamos qué datos usamos, para qué y qué podés hacer con ellos. Por cualquier consulta, escribinos a <Mail />.</p>
      <h2>Qué datos guardamos</h2>
      <ul>
        <li><b>Cuenta:</b> tu email y, si entrás con Google, tu nombre. La contraseña la administra Firebase y nosotros no podemos verla.</li>
        <li><b>Perfil:</b> tu nombre, mes y año de nacimiento, objetivo, rubro, nivel e intereses.</li>
        <li><b>Estudio:</b> avance, puntos, palabras, errores, resultados y textos que escribas en la app.</li>
      </ul>
      <h2>Qué no guardamos en nuestros servidores</h2>
      <ul>
        <li>Los PDFs y libros que subís: se procesan y quedan solo en tu dispositivo, por derechos de autor y privacidad. En tu cuenta guardamos solo el nombre del archivo y una huella que permite reconocerlo y reconectar tu avance. Esa huella no permite reconstruir el libro.</li>
        <li>Lo que grabás al practicar: tu voz la procesa tu dispositivo o el servicio de voz de su sistema.</li>
        <li>Lo que conversás con la IA descargable: corre en tu dispositivo.</li>
      </ul>
      <h2>Para qué los usamos</h2>
      <p>Para darte acceso a tu cuenta, guardar tu progreso, adaptar el plan a tu edad y nivel, responder consultas y, en las apps, mostrar publicidad. No vendemos tus datos.</p>
      <h2>Publicidad</h2>
      <p>La app para teléfonos puede mostrar anuncios de Google AdMob al terminar una actividad. AdMob puede usar el identificador publicitario de tu dispositivo y datos técnicos, según tus opciones de consentimiento. Podés limitarlo desde los ajustes de tu teléfono. No mostramos anuncios cuando no conocemos la edad. La web no tiene publicidad.</p>
      <h2>Con quién se comparten</h2>
      <ul>
        <li><b>Google Firebase:</b> cuenta y almacenamiento. Los datos pueden guardarse en servidores fuera de la Argentina.</li>
        <li><b>Google AdMob:</b> publicidad en las apps.</li>
        <li><b>dictionaryapi.dev y MyMemory:</b> reciben solo la palabra que buscás, si no está en el diccionario interno.</li>
        <li><b>Hugging Face y GitHub:</b> desde ahí se descarga la IA opcional.</li>
      </ul>
      <h2>Edad mínima</h2>
      <p>PMB English es para personas de 13 años o más. No buscamos recolectar datos de menores de 13. Si creés que un menor de esa edad creó una cuenta, escribinos y la borramos.</p>
      <h2>Cuánto tiempo los guardamos</h2>
      <p>Mientras tengas tu cuenta. Al borrarla, eliminamos tu cuenta y tu progreso de nuestra base de datos.</p>
      <h2>Tus derechos</h2>
      <p>Podés acceder a tus datos, corregirlos o borrarlos desde la app o escribiendo a <Mail />. En la Argentina, la Agencia de Acceso a la Información Pública es el organismo de control de la Ley 25.326 y recibe denuncias por incumplimientos.</p>
      <h2>Seguridad</h2>
      <p>La conexión va cifrada y cada cuenta solo puede acceder a sus propios datos. Ningún sistema es infalible: si detectamos un problema que te afecte, te vamos a avisar.</p>
      <h2>Cambios</h2>
      <p>Si cambiamos esta política, actualizamos la fecha y avisamos en la app cuando el cambio sea importante.</p>
    </Doc>
  )
}

export function TermsPage() {
  return (
    <Doc title="Términos de uso">
      <p>Al usar PMB English aceptás estos términos. Si no estás de acuerdo, no uses la app.</p>
      <h2>Versión beta</h2>
      <p>La app está en prueba. Puede tener errores, cambiar o dejar de estar disponible. Te recomendamos no depender solo de ella para una fecha importante.</p>
      <h2>Tu cuenta</h2>
      <p>Cuidá tu contraseña y usá datos reales. Tenés que tener 13 años o más.</p>
      <h2>Tus libros y archivos</h2>
      <p>Subí solo materiales que tengas derecho a usar y únicamente para tu estudio personal. Se procesan en tu dispositivo y no los recibimos. Sos responsable de lo que subas.</p>
      <h2>Uso permitido</h2>
      <p>No intentes acceder a datos ajenos, dañar el servicio, copiar el contenido de la app para otro producto ni usarla para algo ilegal.</p>
      <h2>Contenido</h2>
      <p>Los textos, ejercicios, ilustraciones y la marca de PMB English pertenecen a sus creadores. Te damos permiso para usarlos para aprender, no para revenderlos.</p>
      <h2>Sin relación con terceros</h2>
      <p>PMB English es independiente. No está asociada ni avalada por editoriales ni por entidades examinadoras.</p>
      <h2>Resultados</h2>
      <p>La prueba de nivel es orientativa y no es un certificado. El tutor y las correcciones automáticas pueden equivocarse. No garantizamos aprobar un examen.</p>
      <h2>Publicidad</h2>
      <p>La versión gratuita para teléfonos puede incluir anuncios.</p>
      <h2>Responsabilidad</h2>
      <p>La app se ofrece tal como está. En la medida en que la ley lo permita, no respondemos por daños indirectos ni por pérdidas causadas por fallas ajenas a nuestro control. Esto no limita los derechos que te da la ley de defensa del consumidor.</p>
      <h2>Fin del uso</h2>
      <p>Podés borrar tu cuenta cuando quieras. Podemos suspender cuentas que incumplan estos términos.</p>
      <h2>Ley aplicable</h2>
      <p>Se aplican las leyes de la República Argentina. Consultas: <Mail />.</p>
    </Doc>
  )
}

export function DeleteAccountPage() {
  return (
    <Doc title="Borrar tu cuenta">
      <p>Podés borrar tu cuenta de PMB English y todos sus datos cuando quieras.</p>
      <h2>Desde la app</h2>
      <ol>
        <li>Entrá con tu cuenta.</li>
        <li>Andá a <b>Más → Ajustes → Cuenta</b>.</li>
        <li>Tocá <b>Borrar mi cuenta</b> y confirmá.</li>
      </ol>
      <h2>Por mail</h2>
      <p>Si no podés entrar, escribí a <Mail /> desde el email de tu cuenta, con el asunto «Borrar mi cuenta».</p>
      <h2>Qué se borra</h2>
      <p>Tu cuenta, tu perfil y todo tu progreso. Los PDFs están solo en tu dispositivo: se eliminan al desinstalar la app.</p>
    </Doc>
  )
}
