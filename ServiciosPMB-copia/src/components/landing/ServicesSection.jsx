import { Thermometer, Flame, Droplets, CheckCircle } from 'lucide-react'

const SERVICIOS = [
  {
    id: 'estufas',
    icon: Thermometer,
    title: 'Estufas a Gas',
    description:
      'Reparación y mantenimiento de estufas a gas de todas las marcas. Control de válvulas, quemadores, termostatos y sistemas de encendido.',
    features: ['Diagnóstico sin cargo', 'Repuestos originales', 'Garantía 90 días'],
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-500',
    accent: 'border-t-orange-400',
  },
  {
    id: 'cocinas',
    icon: Flame,
    title: 'Cocinas a Gas',
    description:
      'Servicio completo para cocinas: reparación de hornos, quemadores y sistemas de encendido. Calibración y ajuste profesional.',
    features: ['Revisión de hornos', 'Sellado de gas', 'Técnicos certificados'],
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    accent: 'border-t-blue-500',
  },
  {
    id: 'calefones',
    icon: Droplets,
    title: 'Calefones a Gas',
    description:
      'Reparación de calefones instantáneos y de acumulación. Limpieza de intercambiadores, regulación de llama piloto y más.',
    features: ['Limpieza profunda', 'Control de presión', 'Garantía de trabajo'],
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-500',
    accent: 'border-t-sky-500',
  },
]

const MARCAS = [
  { nombre: 'Orbis', descripcion: 'Servicio Oficial Autorizado' },
  { nombre: 'Universal', descripcion: 'Servicio Oficial Autorizado' },
  { nombre: 'Domec', descripcion: 'Servicio Oficial Autorizado' },
]

export default function ServicesSection() {
  return (
    <section className="bg-slate-50 py-20 px-4">
      <div className="max-w-6xl mx-auto">

        {/* ── Header de sección ── */}
        <div className="text-center mb-14">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold 
                           uppercase tracking-widest rounded-full px-4 py-1.5 mb-4">
            Nuestros Servicios
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-800 mb-4">
            Solo trabajamos con <span className="text-blue-600">tres artefactos</span>
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto text-base">
            Nos especializamos para ofrecerte el mejor servicio posible.
            Técnicos expertos en cada uno de estos equipos a gas.
          </p>
        </div>

        {/* ── Cards de servicios ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {SERVICIOS.map((servicio) => {
            const Icon = servicio.icon
            return (
              <div
                key={servicio.id}
                className={`bg-white border border-gray-200 border-t-4 ${servicio.accent} 
                            rounded-2xl p-7 shadow-sm hover:shadow-md transition-shadow duration-300`}
              >
                {/* Ícono */}
                <div className={`w-13 h-13 w-12 h-12 rounded-xl ${servicio.iconBg} 
                                 flex items-center justify-center mb-5`}>
                  <Icon size={24} className={servicio.iconColor} />
                </div>

                {/* Título */}
                <h3 className="font-display font-bold text-xl text-slate-800 mb-3">
                  {servicio.title}
                </h3>

                {/* Descripción */}
                <p className="text-slate-500 text-sm leading-relaxed mb-5">
                  {servicio.description}
                </p>

                {/* Features */}
                <ul className="space-y-2">
                  {servicio.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle size={14} className="text-green-500 shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        {/* ── Marcas Oficiales ── */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
          <p className="text-center text-slate-500 text-xs font-bold uppercase tracking-widest mb-6">
            Somos Servicio Técnico Oficial de
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MARCAS.map((marca) => (
              <div
                key={marca.nombre}
                className="flex items-center justify-center gap-3 bg-slate-50 
                           border border-gray-200 rounded-xl p-4"
              >
                <div className="w-3 h-3 rounded-full bg-blue-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 text-base">{marca.nombre}</p>
                  <p className="text-slate-400 text-xs">{marca.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
          {[
            { value: '+500', label: 'Equipos reparados' },
            { value: '3', label: 'Marcas oficiales' },
            { value: '90', label: 'Días de garantía' },
            { value: 'CABA', label: 'Zona de cobertura' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-gray-200 rounded-2xl p-5 text-center shadow-sm"
            >
              <div className="font-display font-extrabold text-3xl text-blue-600 mb-1">
                {stat.value}
              </div>
              <div className="text-slate-500 text-xs">{stat.label}</div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
