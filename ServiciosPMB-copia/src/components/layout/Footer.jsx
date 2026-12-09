import { Flame, MapPin } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-slate-800 border-t border-slate-700">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Flame size={15} className="text-white" />
            </div>
            <span className="font-display font-bold text-white">
              PMB <span className="text-blue-400">Servicios</span>
            </span>
          </div>

          {/* Info */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-blue-400" />
              Cobertura exclusiva: CABA
            </span>
            <span className="hidden sm:block text-slate-600">•</span>
            <span>Servicio Técnico Oficial — Orbis · Universal · Domec</span>
          </div>

          {/* Year */}
          <p className="text-xs text-slate-500">
            © {year} PMB Servicios. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
