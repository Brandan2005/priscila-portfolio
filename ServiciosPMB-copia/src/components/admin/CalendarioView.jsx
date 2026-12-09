import { useState, useMemo } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import DayModal from './DayModal'

// ── Localización en español ────────────────────────────────────────────────────
const locales = { es }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

// ── Colores por estado ─────────────────────────────────────────────────────────
const ESTADO_COLORS = {
  'Pendiente':  { bg: '#d97706', border: '#b45309', text: '#fff' },
  'Agendado':   { bg: '#2563eb', border: '#1d4ed8', text: '#fff' },
  'En proceso': { bg: '#ea580c', border: '#c2410c', text: '#fff' },
  'Finalizado': { bg: '#059669', border: '#047857', text: '#fff' },
  'Cancelado':  { bg: '#dc2626', border: '#b91c1c', text: '#fff' },
}

const LEYENDA = [
  { estado: 'Pendiente',  color: '#d97706' },
  { estado: 'Agendado',   color: '#2563eb' },
  { estado: 'En proceso', color: '#ea580c' },
  { estado: 'Finalizado', color: '#059669' },
  { estado: 'Cancelado',  color: '#dc2626' },
]

// ── Mensajes en español ────────────────────────────────────────────────────────
const messages = {
  allDay: 'Todo el día', previous: 'Atrás', next: 'Adelante', today: 'Hoy',
  month: 'Mes', week: 'Semana', day: 'Día', agenda: 'Agenda',
  date: 'Fecha', time: 'Hora', event: 'Servicio',
  noEventsInRange: 'Sin servicios en este período',
  showMore: (total) => `+${total} más`,
}

// ── Custom Toolbar (Estilo Google Calendar) ────────────────────────────────────
function CustomToolbar({ label, onNavigate, onView, view, views }) {
  const goToBack = () => onNavigate('PREV')
  const goToNext = () => onNavigate('NEXT')
  const goToToday = () => onNavigate('TODAY')

  return (
    <div className="rbc-toolbar flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-white dark:bg-slate-900 rounded-2xl p-4 border border-gray-200 dark:border-white/8 shadow-sm dark:shadow-none">
      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
        <div className="flex items-center gap-1.5 w-full sm:w-auto justify-center sm:justify-start">
          <button onClick={goToToday} className="px-4 font-semibold mr-1 bg-slate-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 rounded-lg transition-colors">
            Hoy
          </button>
          <div className="flex items-center rounded-lg border border-gray-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 overflow-hidden">
            <button onClick={goToBack} className="p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 border-r border-gray-200 dark:border-white/10 transition-colors">
              <ChevronLeft size={18} />
            </button>
            <button onClick={goToNext} className="p-1.5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <span className="rbc-toolbar-label font-bold text-xl text-slate-800 dark:text-slate-200 capitalize">
          {label}
        </span>
      </div>

      <div className="flex items-center rounded-lg border border-gray-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 overflow-hidden">
        {views.map((name) => (
          <button
            key={name}
            onClick={() => onView(name)}
            className={`px-4 py-1.5 text-sm font-medium transition-colors border-r last:border-r-0 border-gray-200 dark:border-white/10 ${
              view === name 
                ? 'bg-blue-100 text-blue-700 dark:bg-brand-500/20 dark:text-brand-400' 
                : 'text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-white/10'
            }`}
          >
            {messages[name]}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function CalendarioView({ clientes, onEditarCliente }) {
  const [diaSeleccionado, setDiaSeleccionado] = useState(null)
  const [eventosDia, setEventosDia] = useState([])

  // ── Convertir clientes a eventos del calendario ────────────────────────────
  const eventos = useMemo(() => {
    return clientes
      .filter((c) => c.fecha)
      .map((c) => {
        const [year, month, day] = c.fecha.split('-').map(Number)
        let start = new Date(year, month - 1, day, 8, 0)
        let end   = new Date(year, month - 1, day, 9, 0)

        if (c.horario) {
          const [h, m] = c.horario.split(':').map(Number)
          start = new Date(year, month - 1, day, h, m)
          end   = new Date(year, month - 1, day, h + 1, m)
        }

        return {
          id:       c.id,
          title:    `${c.tipoArtefacto || ''} ${c.marca || ''} — ${c.nombre || ''} ${c.apellido || ''}`,
          start,
          end,
          resource: c,
        }
      })
  }, [clientes])

  // ── Estilo de evento según estado ─────────────────────────────────────────
  const eventStyleGetter = (evento) => {
    const estado = evento.resource?.estado || 'Pendiente'
    const colors = ESTADO_COLORS[estado] || ESTADO_COLORS['Pendiente']
    return {
      style: {
        backgroundColor: colors.bg,
        borderLeft: `3px solid ${colors.border}`,
        color: colors.text,
        borderRadius: '6px',
        fontSize: '0.72rem',
        fontWeight: '600',
        padding: '2px 6px',
      },
    }
  }

  // ── Click en un día ────────────────────────────────────────────────────────
  const handleSelectSlot = ({ start }) => {
    const eventosDiaFiltrados = eventos.filter((ev) => {
      const s = ev.start
      return (
        s.getFullYear() === start.getFullYear() &&
        s.getMonth()    === start.getMonth()    &&
        s.getDate()     === start.getDate()
      )
    })
    setDiaSeleccionado(start)
    setEventosDia(eventosDiaFiltrados)
  }

  // ── Click en un evento ────────────────────────────────────────────────────
  const handleSelectEvent = (evento) => {
    const s = evento.start
    const eventosDiaFiltrados = eventos.filter((ev) => {
      const es = ev.start
      return (
        es.getFullYear() === s.getFullYear() &&
        es.getMonth()    === s.getMonth()    &&
        es.getDate()     === s.getDate()
      )
    })
    setDiaSeleccionado(s)
    setEventosDia(eventosDiaFiltrados)
  }

  return (
    <div className="space-y-5">
      {/* Estilos forzados para Modo Oscuro en Calendario */}
      <style>{`
        .dark .rbc-month-view, .dark .rbc-time-view, .dark .rbc-month-row, 
        .dark .rbc-day-bg, .dark .rbc-header {
          border-color: #334155 !important;
        }
        .dark .rbc-day-bg {
          background-color: transparent !important;
        }
        .dark .rbc-off-range-bg {
          background-color: #020617 !important;
        }
        .dark .rbc-header, .dark .rbc-date-cell, .dark .rbc-btn-group_button {
          color: #f1f5f9 !important;
        }
        .dark .rbc-today {
          background-color: rgba(37,99,235,0.1) !important;
        }
        .dark .rbc-day-bg:hover {
          background-color: #1e293b !important;
        }
      `}</style>

      {/* Leyenda y UX Tooltip */}
      <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 rounded-2xl px-5 py-3 border border-gray-200 dark:border-white/8 shadow-sm dark:shadow-none">
        <div className="flex items-center gap-1.5 relative group">
          <span className="text-slate-500 dark:text-white/40 text-xs font-bold uppercase tracking-wider">
            Estados:
          </span>
          <HelpCircle size={14} className="text-slate-400 dark:text-white/30 cursor-help" />
          {/* Tooltip UX */}
          <div className="absolute left-0 bottom-full mb-2 w-56 p-2.5 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 font-normal">
            Hacé clic en cualquier evento o día en blanco para ver y editar la agenda detallada de ese día.
          </div>
        </div>

        <div className="w-px h-4 bg-gray-300 dark:bg-white/10 mx-1 hidden sm:block" />

        {LEYENDA.map(({ estado, color }) => (
          <div key={estado} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm shadow-sm" style={{ backgroundColor: color }} />
            <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">{estado}</span>
          </div>
        ))}
      </div>

      {/* Calendario */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-gray-200 dark:border-white/8 shadow-sm dark:shadow-none" style={{ height: '700px' }}>
        <Calendar
          localizer={localizer}
          events={eventos}
          startAccessor="start"
          endAccessor="end"
          culture="es"
          messages={messages}
          views={['month', 'week', 'agenda']}
          defaultView="month"
          selectable
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventStyleGetter}
          components={{
            toolbar: CustomToolbar
          }}
          style={{ height: '100%' }}
        />
      </div>

      {/* Modal de día */}
      {diaSeleccionado && (
        <DayModal
          date={diaSeleccionado}
          eventos={eventosDia}
          onClose={() => setDiaSeleccionado(null)}
          onEditarCliente={(c) => {
            setDiaSeleccionado(null)
            onEditarCliente(c)
          }}
        />
      )}
    </div>
  )
}
