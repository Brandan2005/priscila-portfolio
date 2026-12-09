import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Inicio',         href: '#hero' },
  { label: 'Catálogo',       href: '#catalogo' },
  { label: 'Comparar',       href: '#comparar' },
  { label: 'Calculadora',    href: '/calculadora', external: true },
  { label: 'FAQ',            href: '#faq' },
  { label: 'Contacto',       href: '#contacto' },
  { label: 'Quiénes Somos',  href: '/quienes-somos', external: true },
];

// Link especial con badge
const COMING_SOON_LINK = { label: 'Generac', href: '#', badge: 'Próximamente' };

const Navbar: React.FC = () => {
  const [scrolled, setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveHash(location.pathname);
      return;
    }
    
    // Intersection Observer for home sections
    const sectionIds = NAV_LINKS.filter(l => l.href.startsWith('#')).map(l => l.href.substring(1));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveHash(`#${entry.target.id}`);
        }
      });
    }, { rootMargin: '-30% 0px -70% 0px' });

    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, external?: boolean) => {
    e.preventDefault();
    setMobileOpen(false);
    
    if (external || !href.startsWith('#')) {
      navigate(href);
      return;
    }

    if (location.pathname !== '/') {
      // Si no estamos en el home y clickeamos un link con hash, navegamos a home con un setTimeout para el scroll
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(href.replace('#', ''));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      // Si estamos en home, hacemos scroll directo
      const el = document.getElementById(href.replace('#', ''));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 1024) setMobileOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled
            ? 'rgba(219, 234, 254, 0.95)' // Celeste un poco más marcado al hacer scroll
            : 'rgba(224, 242, 254, 0.88)', // Celeste suave glass de base
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(186, 230, 253, 0.85)',
          boxShadow: scrolled
            ? '0 4px 20px -2px rgba(14, 165, 233, 0.15), 0 2px 6px -1px rgba(0, 0, 0, 0.05)'
            : '0 2px 12px -2px rgba(14, 165, 233, 0.08)',
        }}
      >
        <nav className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          {/* Logo oficial Bluetti */}
          <a href="#hero" onClick={(e) => handleNavClick(e, '#hero')} className="flex items-center group mr-8" aria-label="BluettiAR inicio">
            <img
              src="https://www.profesionalreview.com/wp-content/uploads/2023/05/bluetti-logo.png"
              alt="Bluetti"
              className="h-8 object-contain group-hover:opacity-80 transition-opacity duration-200"
              onError={(e) => {
                const t = e.currentTarget as HTMLImageElement;
                t.style.display = 'none';
                (t.nextSibling as HTMLElement)!.style.display = 'flex';
              }}
            />
            {/* Fallback si la imagen no carga */}
            <span className="hidden items-center gap-2 font-bold text-slate-900 text-lg tracking-tight">
              Bluetti<span className="text-brand-600">AR</span>
            </span>
          </a>

          {/* Desktop links */}
          <ul className="hidden lg:flex items-center gap-4 bg-white/60 p-1.5 rounded-2xl border border-sky-200/60 shadow-xs">
            {NAV_LINKS.map((l) => {
              const isActive = activeHash === l.href;
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => handleNavClick(e, l.href, l.external)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? 'text-brand-600 bg-sky-100/70 border-b-2 border-brand-500 rounded-b-sm'
                        : 'text-slate-700 hover:text-brand-600 hover:bg-sky-100/70 border-b-2 border-transparent rounded-b-sm'
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              );
            })}
            {/* Generac — Próximamente */}
            <li>
              <span className="relative px-4 py-1.5 rounded-xl text-sm text-slate-400 font-semibold cursor-not-allowed flex items-center gap-2">
                {COMING_SOON_LINK.label}
                <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-amber-900 px-1.5 py-0.5 rounded-full">
                  {COMING_SOON_LINK.badge}
                </span>
              </span>
            </li>
          </ul>

          {/* CTA + hamburger */}
          <div className="flex items-center gap-3">
            <a href="#contacto" onClick={(e) => handleNavClick(e, '#contacto')} className="hidden lg:inline-flex items-center btn-primary text-xs font-bold py-1.5 px-4 leading-none shadow-sm hover:shadow-md whitespace-nowrap">
              Consultar ahora
            </a>
            <button
              onClick={() => setMobileOpen(v => !v)}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl
                         text-slate-700 hover:text-slate-900 bg-white/70 border border-sky-200
                         hover:bg-sky-100 transition-all shadow-xs"
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      <div
        className="fixed inset-0 z-40 lg:hidden"
        style={{ pointerEvents: mobileOpen ? 'auto' : 'none', opacity: mobileOpen ? 1 : 0,
                 transition: 'opacity 0.2s' }}
      >
        <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
        <div
          className="absolute top-20 left-4 right-4 rounded-3xl overflow-hidden
                     bg-sky-50/95 border border-sky-200 shadow-2xl backdrop-blur-xl"
          style={{
            transform: mobileOpen ? 'translateY(0)' : 'translateY(-10px)',
            transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <ul className="p-3 flex flex-col gap-1">
            {NAV_LINKS.map((l) => {
              const isActive = activeHash === l.href;
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => handleNavClick(e, l.href, l.external)}
                    className={`block px-4 py-3 rounded-2xl transition-all text-sm font-semibold whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-50 text-brand-600 border border-blue-200'
                        : 'text-slate-800 hover:text-brand-600 hover:bg-sky-100'
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              );
            })}
            {/* Generac — Próximamente (mobile) */}
            <li>
              <span className="flex items-center gap-2 px-4 py-3 rounded-2xl text-slate-400 text-sm font-semibold cursor-not-allowed">
                {COMING_SOON_LINK.label}
                <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-amber-900 px-1.5 py-0.5 rounded-full">
                  {COMING_SOON_LINK.badge}
                </span>
              </span>
            </li>
          </ul>
          <div className="p-3 pt-0 mt-2">
            <a href="#contacto" onClick={(e) => handleNavClick(e, '#contacto')}
               className="btn-primary w-full justify-center text-sm py-3 rounded-2xl">
              Consultar ahora
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
