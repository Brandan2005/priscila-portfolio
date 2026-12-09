import { useState } from 'react';
import Reveal from '../components/Reveal.jsx';

export default function Contacto() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <main className="wrap page-offset">
      <Reveal className="page-header">
        <p className="breadcrumb">Inicio &middot; Contacto</p>
        <p className="eyebrow">Habl&aacute; con nosotros</p>
        <h1>Te asesoramos sin vueltas</h1>
        <p className="lede">
          Escribinos por el formulario, por Whatsapp o pas&aacute; por el local &mdash; el mismo de siempre, frente a
          la Plaza Ciudad de Udine.
        </p>
      </Reveal>

      <div className="contact-grid">
        <Reveal as="form" className="contact-form" onSubmit={handleSubmit}>
          <div>
            <h2 style={{ fontSize: '1.3rem' }}>Dejanos tu consulta</h2>
            <p className="lede" style={{ fontSize: '.95rem', marginTop: 6 }}>
              Te respondemos en el d&iacute;a, de lunes a s&aacute;bado.
            </p>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="c-nombre">Nombre y apellido</label>
              <input id="c-nombre" name="nombre" type="text" placeholder="Tu nombre" required />
            </div>
            <div className="field">
              <label htmlFor="c-telefono">Tel&eacute;fono</label>
              <input id="c-telefono" name="telefono" type="tel" placeholder="11 1234-5678" required />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="c-email">Email</label>
              <input id="c-email" name="email" type="email" placeholder="vos@email.com" required />
            </div>
            <div className="field">
              <label htmlFor="c-motivo">Motivo de consulta</label>
              <select id="c-motivo" name="motivo" defaultValue="Quiero comprar o alquilar">
                <option>Quiero comprar o alquilar</option>
                <option>Quiero vender o poner en alquiler</option>
                <option>Tasaci&oacute;n de una propiedad</option>
                <option>Otra consulta</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="c-mensaje">Mensaje</label>
            <textarea id="c-mensaje" name="mensaje" placeholder="Cont&aacute;nos qu&eacute; est&aacute;s buscando&hellip;" required />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <button className="cta-btn" type="submit">
              Enviar mensaje
            </button>
            <p className="form-note">Al enviar aceptas que te contactemos por tel&eacute;fono o email.</p>
          </div>
          {sent && (
            <p className="form-success">&iexcl;Gracias! Recibimos tu consulta y te vamos a contactar a la brevedad.</p>
          )}
        </Reveal>

        <Reveal as="div" className="contact-info-card" delay={0.1}>
          <div className="contact-info">
            <h2>Informaci&oacute;n de contacto</h2>
            <div className="contact-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M12 21s7-7.1 7-12a7 7 0 1 0-14 0c0 4.9 7 12 7 12Z" />
                <circle cx="12" cy="9" r="2.4" />
              </svg>
              <div>
                <div className="k">Direcci&oacute;n</div>
                <div className="v">Chivilcoy y Magari&ntilde;os Cervantes, Floresta, CABA</div>
              </div>
            </div>
            <div className="contact-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h2.2a1 1 0 0 1 .95.68L8.6 8a1 1 0 0 1-.27 1.02L6.8 10.5a12.6 12.6 0 0 0 6.7 6.7l1.48-1.53A1 1 0 0 1 16 15.4l3.32.95a1 1 0 0 1 .68.95v2.2A1.5 1.5 0 0 1 18.5 21C10 21 3 14 3 5.5Z" />
              </svg>
              <div>
                <div className="k">Whatsapp / Tel&eacute;fono</div>
                <div className="v">+54 11 4000&ndash;0000</div>
              </div>
            </div>
            <div className="contact-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3.5 2" />
              </svg>
              <div>
                <div className="k">Horario</div>
                <div className="v">Lunes a viernes 9 a 18 &middot; S&aacute;bados 9 a 13</div>
              </div>
            </div>
            <div className="contact-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <div>
                <div className="k">Email</div>
                <div className="v">info@torijabienesraices.com.ar</div>
              </div>
            </div>
            <a className="cta-btn" style={{ width: 'fit-content' }} href="https://wa.me/541140000000" target="_blank" rel="noreferrer">
              Escribinos por Whatsapp
            </a>
          </div>
          <div className="map-illustration">
            <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice">
              <rect width="400" height="320" fill="#3A1016" />
              <g stroke="rgba(247,236,214,.16)" strokeWidth="2">
                <line x1="0" y1="60" x2="400" y2="60" />
                <line x1="0" y1="150" x2="400" y2="150" />
                <line x1="0" y1="240" x2="400" y2="240" />
                <line x1="90" y1="0" x2="90" y2="320" />
                <line x1="220" y1="0" x2="220" y2="320" />
                <line x1="320" y1="0" x2="320" y2="320" />
              </g>
              <rect x="96" y="66" width="118" height="78" fill="rgba(247,236,214,.08)" />
              <rect x="226" y="156" width="88" height="78" fill="rgba(247,236,214,.08)" />
              <circle cx="220" cy="150" r="7" fill="#F0B429" />
              <path d="M220 150 m0 -20 a20 20 0 1 1 -0.1 0 z" fill="none" stroke="#F0B429" strokeWidth="2" opacity=".45" />
            </svg>
            <span className="map-caption">Mapa ilustrativo &middot; a integrar con Google Maps</span>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
