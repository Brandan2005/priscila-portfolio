import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <img src="/images/logo.jpg" alt="Torija Propiedades" style={{ height: 40 }} />
            <p className="foot-legal">
              Nestor Omar Torija &middot; Martillero P&uacute;blico Nacional, matr&iacute;cula N&deg; 563.
              Integrante de la C&aacute;mara Inmobiliaria Argentina (CIA) y de CUCIBA desde 2010.
            </p>
          </div>
          <div className="foot-col">
            <h4>Navegaci&oacute;n</h4>
            <Link to="/">Inicio</Link>
            <Link to="/quienes-somos">Institucional</Link>
            <Link to="/propiedades">Propiedades</Link>
            <Link to="/contacto">Contacto</Link>
          </div>
          <div className="foot-col">
            <h4>Contacto</h4>
            <Link to="/contacto">Chivilcoy y Magari&ntilde;os Cervantes, Floresta</Link>
            <a href="tel:+541140000000">+54 11 4000&ndash;0000</a>
            <a href="mailto:info@torijabienesraices.com.ar">info@torijabienesraices.com.ar</a>
          </div>
        </div>
        <div className="foot-bottom">
          <span>&copy; Torija Propiedades &mdash; desde 1974</span>
          <span>Base de desarrollo, todav&iacute;a no es el sitio en producci&oacute;n</span>
        </div>
      </div>
    </footer>
  );
}
