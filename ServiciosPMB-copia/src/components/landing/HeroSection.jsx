import { MapPin, ShieldCheck } from 'lucide-react'

const MARCAS = ['Orbis', 'Universal', 'Domec']

export default function HeroSection() {
  const scrollToContact = () => {
    document.querySelector('#contacto')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="inicio"
      className="bg-white pt-20 lg:pt-0 min-h-screen flex items-center"
    >
      <div className="max-w-6xl mx-auto px-4 w-full py-16 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center min-h-screen lg:min-h-0 lg:py-24">

          {/* ── Columna izquierda: Texto ─────────────────────────── */}
          <div className="order-2 lg:order-1">

            {/* Badge CABA */}
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 
                            rounded-full px-4 py-2 mb-6">
              <MapPin size={14} className="text-blue-600" />
              <span className="text-blue-700 text-sm font-semibold">
                Cobertura exclusiva: Capital Federal (CABA)
              </span>
            </div>

            {/* Título */}
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-slate-800 
                           leading-tight mb-5">
              Servicio Técnico
              <span className="text-blue-600"> Oficial de Gas </span>
              en CABA
            </h1>

            {/* Bajada */}
            <p className="text-slate-600 text-lg leading-relaxed mb-6">
              Reparamos estufas, cocinas y calefones con el respaldo oficial de las
              marcas líderes. Técnicos certificados, repuestos originales y garantía
              en todos los trabajos.
            </p>

            {/* Badge Oficial */}
            <div className="flex items-center gap-2 mb-6">
              <ShieldCheck size={18} className="text-green-600 shrink-0" />
              <span className="text-green-700 text-sm font-semibold">
                Servicio Técnico Oficial Certificado
              </span>
            </div>

            {/* Marcas */}
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <span className="text-slate-500 text-sm mr-1">Servicio oficial de:</span>
              {MARCAS.map((marca) => (
                <span
                  key={marca}
                  className="bg-slate-100 text-slate-700 border border-slate-200 
                             px-3 py-1 rounded-lg text-sm font-semibold"
                >
                  {marca}
                </span>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={scrollToContact}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold 
                           px-8 py-4 rounded-xl text-base shadow-md hover:shadow-lg 
                           transition-all duration-200 text-center"
              >
                Solicitar Turno Gratis
              </button>
              <a
                href="https://wa.me/5491100000000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 bg-green-500 
                           hover:bg-green-600 text-white font-semibold px-8 py-4 
                           rounded-xl text-base shadow-md hover:shadow-lg 
                           transition-all duration-200"
              >
                {/* WhatsApp Icon */}
                <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Consultar por WhatsApp
              </a>
            </div>
          </div>

          {/* ── Columna derecha: Imagen ──────────────────────────── */}
          <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg">
              {/* Imagen principal */}
              <img
                src="/tecnico_gas.png"
                alt="Técnico profesional realizando una reparación de artefacto a gas"
                className="w-full h-[420px] lg:h-[520px] object-cover rounded-3xl shadow-xl"
              />

              {/* Badge flotante: experiencia */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-lg 
                              border border-gray-100 px-5 py-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-slate-800 font-bold text-sm leading-tight">+500 reparaciones</p>
                  <p className="text-slate-500 text-xs">en Capital Federal</p>
                </div>
              </div>

              {/* Badge flotante: garantía */}
              <div className="absolute -top-4 -right-4 bg-blue-600 rounded-2xl shadow-lg 
                              px-4 py-3 text-center">
                <p className="text-white font-extrabold text-lg leading-none">90</p>
                <p className="text-blue-200 text-xs font-medium">días de</p>
                <p className="text-white text-xs font-semibold">garantía</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
