import { X, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const ESTADO_DOT = {
  'Pendiente':  { bg: 'bg-yellow-500', label: 'Pendiente' },
  'Agendado':   { bg: 'bg-blue-500',   label: 'Agendado'  },
  'En proceso': { bg: 'bg-orange-500', label: 'En proceso'},
  'Finalizado': { bg: 'bg-green-500',  label: 'Finalizado'},
  'Cancelado':  { bg: 'bg-red-500',    label: 'Cancelado' },
}

export default function DayModal({ date, eventos, onClose, onEditarCliente }) {
  const titulo = format(date, "EEEE d 'de' MMMM yyyy", { locale: es })

  // Ordenar por horario
  const eventosOrdenados = [...eventos].sort((a, b) => {
    const ha = a.resource?.horario || ''
    const hb = b.resource?.horario || ''
    return ha.localeCompare(hb)
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="glass border border-white/10 rounded-3xl w-full max-w-lg 
                      flex flex-col overflow-hidden shadow-2xl max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
          <div>
            <h2 className="font-display font-bold text-lg text-white capitalize">{titulo}</h2>
            <p className="text-white/40 text-xs mt-0.5">
              {eventosOrdenados.length} servicio{eventosOrdenados.length !== 1 ? 's' : ''} agendado{eventosOrdenados.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl">
            <X size={20} />
          </button>
        </div>

        {/* Eventos */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-3">
          {eventosOrdenados.length === 0 ? (
            <div className="text-center py-10 text-white/30">
              No hay servicios agendados para este día
            </div>
          ) : (
            eventosOrdenados.map((evento) => {
              const c = evento.resource
              const estadoInfo = ESTADO_DOT[c?.estado] || ESTADO_DOT['Pendiente']
              return (
                <button
                  key={c?.id || evento.title}
                  onClick={() => onEditarCliente && c && onEditarCliente(c)}
                  className="w-full text-left glass-orange rounded-2xl p-4 border border-brand-500/15 
                             hover:border-brand-500/40 transition-all duration-200 group"
                >
                  {/* Horario */}
                  {c?.horario && (
                    <div className="flex items-center gap-1.5 text-brand-400 text-xs font-semibold mb-2">
                      <Clock size={12} />
                      {c.horario} hs
                    </div>
                  )}

                  {/* Título del servicio */}
                  <div className="font-semibold text-white text-sm mb-1">
                    {c?.tipoArtefacto} {c?.marca}
                  </div>

                  {/* Cliente + Personal */}
                  <div className="text-white/60 text-xs space-y-0.5">
                    <div>👤 {c?.nombre} {c?.apellido}</div>
                    {c?.personalAsignado && (
                      <div>🔧 {c?.personalAsignado}</div>
                    )}
                    {c?.direccion && (
                      <div>📍 {c?.direccion}</div>
                    )}
                  </div>

                  {/* Estado */}
                  <div className="flex items-center gap-1.5 mt-3">
                    <div className={`w-2 h-2 rounded-full ${estadoInfo.bg}`} />
                    <span className="text-xs text-white/50">{estadoInfo.label}</span>
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/8">
          <button onClick={onClose} className="btn-secondary w-full text-sm">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
