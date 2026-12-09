import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 21s7-7.1 7-12a7 7 0 1 0-14 0c0 4.9 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.4" />
    </svg>
  );
}
function DocIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 4h16v16H4z" />
      <path d="M8 9h8M8 13h8M8 17h4" />
    </svg>
  );
}

const timeline = [
  {
    year: '1974',
    text: (
      <>
        Torija Propiedades abre su local propio en la esquina de <b>Chivilcoy y Magari&ntilde;os Cervantes</b>,
        frente a la Plaza Ciudad de Udine.
      </>
    ),
  },
  {
    year: '1981',
    text: (
      <>
        El local es inaugurado formalmente por el <b>intendente de la Ciudad de Udine</b> (Italia), sellando el
        v&iacute;nculo del barrio con su ciudad hermana.
      </>
    ),
  },
  {
    year: '2010',
    text: (
      <>
        Nestor Torija se incorpora a <b>CUCIBA</b>, sumando esa membres&iacute;a a su rol dentro de la C&aacute;mara
        Inmobiliaria Argentina.
      </>
    ),
  },
  {
    year: 'Hoy',
    text: 'Seguimos en Floresta, con la misma matrícula y la cartera de propiedades creciendo en los barrios vecinos.',
  },
];

export default function QuienesSomos() {
  return (
    <main className="wrap page-offset">
      <Reveal className="page-header">
        <p className="breadcrumb">Inicio &middot; Institucional</p>
        <p className="eyebrow">Desde 1974</p>
        <h1>Torija Propiedades, un s&iacute;mbolo de Floresta</h1>
        <p className="lede">
          Medio siglo en la misma esquina, con el mismo compromiso: asesorar con seriedad, cercan&iacute;a y respaldo
          legal integral en cada operaci&oacute;n.
        </p>
      </Reveal>

      <Reveal as="section" className="institucional" style={{ marginTop: 70 }}>
        <div className="inst-photo">
          <img src="/images/about.jpg" alt="Fachada de una vivienda cl&aacute;sica de Floresta" />
        </div>
        <div>
          <p className="eyebrow">Instituci&oacute;n</p>
          <h2>Nestor Omar Torija</h2>
          <p className="lede" style={{ marginTop: 14 }}>
            Martillero P&uacute;blico Nacional, matr&iacute;cula N&deg; 563. Integrante de la C&aacute;mara
            Inmobiliaria Argentina (CIA) y de CUCIBA desde 2010. La empresa transmite a sus clientes y potenciales
            clientes su experiencia, seriedad y asesoramiento integral desde el punto de vista legal, logrando de
            esta forma fidelidad con sus clientes.
          </p>
          <div className="press-row">
            <span>Clar&iacute;n</span>
            <span>La Naci&oacute;n</span>
            <span>Perfil</span>
            <span>Sistema Computarizado Hamer</span>
          </div>
          <div className="timeline">
            {timeline.map((t) => (
              <div className="tl-item" key={t.year}>
                <div className="tl-year mono">{t.year}</div>
                <div className="tl-text">{t.text}</div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <section style={{ marginTop: 100 }}>
        <Reveal as="div" className="section-head">
          <div>
            <p className="eyebrow">C&oacute;mo trabajamos</p>
            <h2>Lo que no cambi&oacute; en 50 a&ntilde;os</h2>
          </div>
        </Reveal>
        <Reveal as="div" className="pillars" stagger={0.1}>
          <div className="pillar">
            <ClockIcon />
            <h3>Experiencia</h3>
            <p>Cinco d&eacute;cadas operando en los mismos barrios, con publicaciones habituales en Clar&iacute;n, La Naci&oacute;n y Perfil.</p>
          </div>
          <div className="pillar">
            <PinIcon />
            <h3>Transparencia</h3>
            <p>El estado real de cada propiedad &mdash; disponible, reservada, vendida o alquilada &mdash; siempre visible, sin sorpresas.</p>
          </div>
          <div className="pillar">
            <DocIcon />
            <h3>Asesoramiento legal integral</h3>
            <p>Acompa&ntilde;amiento desde la tasaci&oacute;n hasta la escritura, como integrantes de la C&aacute;mara Inmobiliaria Argentina.</p>
          </div>
        </Reveal>
      </section>

      <Reveal as="div" className="cta-band">
        <div>
          <h2>&iquest;Quer&eacute;s conocernos en persona?</h2>
          <p>Te esperamos en Chivilcoy y Magari&ntilde;os Cervantes, frente a la Plaza Ciudad de Udine.</p>
        </div>
        <Link className="cta-btn" to="/contacto">
          Ver c&oacute;mo llegar
        </Link>
      </Reveal>
    </main>
  );
}
