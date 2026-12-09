// src/components/layout/Navbar.tsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Zap, ChevronDown } from 'lucide-react';
import { Button } from '../ui/Button';

const navLinks = [
  { label: 'Inicio', href: '/' },
  { label: 'Catálogo', href: '/catalogo' },
  { label: 'Calculadora', href: '/calculadora' },
  { label: 'Quiénes Somos', href: '/quienes-somos' },
  { label: 'Contacto', href: '/contacto' },
];

// Al apuntar o tocar "Catálogo" adelantamos la descarga: cuando haga clic ya está listo.
const preloadCatalog = (href: string) => {
  if (href !== '/catalogo') return;
  import('../../pages/public/Catalogo');
  import('../../lib/catalogCache').then((m) => m.prefetchPublicCatalog()).catch(() => {});
};

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    // Resetear el estado al cambiar de ruta
    setScrolled(false);

    const handleScroll = () => {
      // En el inicio: el Hero dura 300vh (~2.8 pantallas).
      // El header se oscurece SOLO cuando el usuario termina de scrollear el Hero.
      // En cualquier otra página: se oscurece rápido (50px).
      const scrollThreshold = isHomePage
        ? window.innerHeight * 2.8
        : 50;

      setScrolled(window.scrollY > scrollThreshold);
    };

    // Correr una vez al montar para el caso de recargar con scroll parcial
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname, isHomePage]);

  useEffect(() => setMobileOpen(false), [location]);

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-dark-950/90 backdrop-blur-xl border-b border-dark-800 shadow-2xl'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <img src="/logo.png" alt="La Red" className={`h-10 w-auto object-contain transition-all duration-300 ${scrolled ? 'invert brightness-0' : ''}`} />
            </Link>

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onMouseEnter={() => preloadCatalog(link.href)}
                  onTouchStart={() => preloadCatalog(link.href)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location.pathname === link.href
                      ? 'text-orange-500 bg-orange-600/10'
                      : 'text-dark-300 hover:text-white hover:bg-dark-800'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* CTA */}
            <div className="hidden lg:flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">Ingresar</Button>
              </Link>
              <Link to="/contacto">
                <Button variant="primary" size="sm">Solicitar Cotización</Button>
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg text-dark-300 hover:text-white hover:bg-dark-800 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 z-30 bg-dark-950/95 backdrop-blur-xl border-b border-dark-800 px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onTouchStart={() => preloadCatalog(link.href)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location.pathname === link.href
                      ? 'text-orange-500 bg-orange-600/10'
                      : 'text-dark-300 hover:text-white hover:bg-dark-800'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-dark-800 mt-2 pt-3 flex flex-col gap-2">
                <Link to="/login">
                  <Button variant="secondary" size="md" fullWidth>Ingresar</Button>
                </Link>
                <Link to="/contacto">
                  <Button variant="primary" size="md" fullWidth>Solicitar Cotización</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
