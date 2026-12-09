import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Header({ transparent }) {
  const [solid, setSolid] = useState(!transparent);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  // Keep --header-h in sync so fixed overlays and page offsets line up.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const setVar = () => {
      document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    };
    setVar();
    window.addEventListener('resize', setVar);
    return () => window.removeEventListener('resize', setVar);
  }, []);

  // On home, the header stays transparent for the whole cinematic intro and
  // only turns solid once the pinned sequence hands off to the rest of the
  // page (IntroSequence fires these on its ScrollTrigger onLeave/onEnterBack).
  useEffect(() => {
    if (!transparent) {
      setSolid(true);
      return undefined;
    }
    setSolid(false);
    const onDone = () => setSolid(true);
    const onUndone = () => setSolid(false);
    window.addEventListener('intro:done', onDone);
    window.addEventListener('intro:undone', onUndone);
    return () => {
      window.removeEventListener('intro:done', onDone);
      window.removeEventListener('intro:undone', onUndone);
    };
  }, [transparent]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const linkClass = ({ isActive }) => (isActive ? 'active' : undefined);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header ref={headerRef} className={`site-header ${solid ? 'is-solid' : 'is-transparent'}`}>
      <nav className="nav">
        <Link className="brand-mark" to="/" onClick={closeMenu}>
          <img src="/images/logo.jpg" alt="Torija Propiedades" />
          <span className="tag">Floresta &middot; Desde 1974</span>
        </Link>
        <button
          className={`nav-toggle ${menuOpen ? 'is-open' : ''}`}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className={linkClass} onClick={closeMenu}>
            Inicio
          </NavLink>
          <NavLink to="/quienes-somos" className={linkClass} onClick={closeMenu}>
            Institucional
          </NavLink>
          <NavLink to="/propiedades" className={linkClass} onClick={closeMenu}>
            Propiedades
          </NavLink>
          <NavLink to="/contacto" className={linkClass} onClick={closeMenu}>
            Contacto
          </NavLink>
          <Link className="cta-btn" to="/contacto" onClick={closeMenu}>
            Hablar con Torija
          </Link>
        </div>
      </nav>
    </header>
  );
}
