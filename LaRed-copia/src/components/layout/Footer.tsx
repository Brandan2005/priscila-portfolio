// src/components/layout/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Phone, Mail, MapPin } from 'lucide-react';

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);

export const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-950 border-t border-dark-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-orange-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" fill="currentColor" />
              </div>
              <span className="font-display font-bold text-xl text-white">
                La <span className="text-orange-500">Red</span>
              </span>
            </Link>
            <p className="text-sm text-dark-400 leading-relaxed mb-4">
              Especialistas en generadores Generac para Argentina. Venta, instalación y mantenimiento profesional.
            </p>
            <div className="flex items-center gap-3">
              <a href="https://www.instagram.com/generadoreslared/?hl=es-la" target="_blank" rel="noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-dark-800 text-dark-400 hover:text-[#E1306C] hover:bg-dark-700 transition-colors">
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a href="https://www.facebook.com/generadoreslared?mibextid=ViGcVu" target="_blank" rel="noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-dark-800 text-dark-400 hover:text-[#1877F2] hover:bg-dark-700 transition-colors">
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a href="https://www.youtube.com/@generadoreslared" target="_blank" rel="noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-dark-800 text-dark-400 hover:text-[#FF0000] hover:bg-dark-700 transition-colors">
                <YoutubeIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Generadores */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Generadores</h3>
            <ul className="space-y-2">
              {['Inverter', 'Residenciales', 'Comerciales', 'Industriales', 'Diesel'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/catalogo?categoria=${cat.toLowerCase()}`}
                    className="text-sm text-dark-400 hover:text-orange-500 transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Empresa */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Empresa</h3>
            <ul className="space-y-2">
              {[
                { label: 'Quiénes Somos', href: '/quienes-somos' },
                { label: 'Catálogo Completo', href: '/catalogo' },
                { label: 'Contacto', href: '/contacto' },
                { label: 'Portal de Clientes', href: '/login' },
              ].map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-sm text-dark-400 hover:text-orange-500 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contacto</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-dark-400">
                <Phone className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>+54 11 6206-5380</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-dark-400">
                <Mail className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>info@lared.com</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-dark-400">
                <MapPin className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>Buenos Aires, Argentina</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-dark-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-dark-500">© 2024 La Red. Todos los derechos reservados.</p>
          <p className="text-xs text-dark-600">Distribuidor Oficial Generac Argentina</p>
        </div>
      </div>
    </footer>
  );
};
