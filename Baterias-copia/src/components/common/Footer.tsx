import React from 'react';
import { ArrowUp } from 'lucide-react';

const Footer: React.FC = () => {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer
      className="relative pt-16 pb-10 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #07142e 0%, #050e21 100%)',
        borderTop: '1px solid rgba(59, 130, 246, 0.25)',
      }}
    >
      {/* Top glowing line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(14, 165, 233, 0.6), transparent)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <img src="https://www.profesionalreview.com/wp-content/uploads/2023/05/bluetti-logo.png" alt="Bluetti ARG" className="h-8 object-contain brightness-0 invert opacity-90" />
            </div>
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm mb-6">
              Distribuidores oficiales de estaciones de energía y baterías Bluetti en Argentina.
              Energía limpia, confiable, silenciosa y siempre disponible para hogares y empresas.
            </p>
            <div className="flex gap-3">
              <a
                href="https://www.instagram.com/bluetti.arg/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-xl bg-white/10 border border-white/15
                           flex items-center justify-center text-slate-200
                           hover:text-white hover:bg-brand-500/40 hover:border-cyan-400/50
                           transition-all duration-200 shadow-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              Productos
            </h4>
            <ul className="flex flex-col gap-2.5">
              {[
                { name: 'Portátiles', href: '/#catalogo' },
                { name: 'Para Casa', href: '/#catalogo' },
                { name: 'Expansión', href: '/#catalogo' },
                { name: 'Comparador de Modelos', href: '/#comparar' },
              ].map((l) => (
                <li key={l.name}>
                  <a
                    href={l.href}
                    className="text-slate-300 hover:text-cyan-300 text-sm font-medium transition-colors"
                  >
                    {l.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              Soporte y Más
            </h4>
            <ul className="flex flex-col gap-2.5">
              {[
                { name: 'Preguntas Frecuentes', href: '/#faq' },
                { name: 'Contacto y Asesoramiento', href: '/#contacto' },
                { name: 'Garantía Oficial', href: '/#faq' },
              ].map((l) => (
                <li key={l.name}>
                  <a
                    href={l.href}
                    className="text-slate-300 hover:text-cyan-300 text-sm font-medium transition-colors"
                  >
                    {l.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4
                        pt-8 border-t border-blue-900/50">
          <p className="text-slate-400 text-xs">
            © {new Date().getFullYear()} BluettiAR · Todos los derechos reservados.
          </p>
          <button
            onClick={scrollTop}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15
                       text-slate-200 hover:text-white text-xs font-semibold transition-all group"
            aria-label="Volver arriba"
          >
            Volver arriba
            <div className="w-5 h-5 rounded-lg bg-cyan-500/20 flex items-center justify-center
                            group-hover:bg-cyan-500 group-hover:text-slate-900 transition-colors">
              <ArrowUp className="w-3 h-3" />
            </div>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
