import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Package, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLeads } from '../../hooks/useLeads';

type CalendarEvent = { date: string, type: 'delivery' | 'warrantyStart' | 'warrantyEnd', title: string, leadId: string };

const CalendarTab: React.FC = () => {
  const { leads } = useLeads();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayEvents, setSelectedDayEvents] = useState<{ dateStr: string, events: CalendarEvent[] } | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday, 1 = Monday...

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Generar eventos desde los leads
  const events = useMemo(() => {
    const list: CalendarEvent[] = [];
    
    leads.forEach(lead => {
      (lead.orders || []).forEach(order => {
        if (order.deliveryDate) {
          list.push({
            date: order.deliveryDate.split('T')[0],
            type: 'delivery',
            title: `Entrega: ${lead.firstName} ${lead.lastName}`,
            leadId: lead.id
          });
        }
        if (order.warrantyStart) {
          list.push({
            date: order.warrantyStart.split('T')[0],
            type: 'warrantyStart',
            title: `Inicio GTIA: ${lead.firstName}`,
            leadId: lead.id
          });
        }
        if (order.warrantyEnd) {
          list.push({
            date: order.warrantyEnd.split('T')[0],
            type: 'warrantyEnd',
            title: `Vence GTIA: ${lead.firstName}`,
            leadId: lead.id
          });
        }
      });
    });
    
    return list;
  }, [leads]);

  // Generar cuadrícula del calendario
  const calendarGrid = [];
  let dayCounter = 1;
  
  for (let i = 0; i < 6; i++) { // Max 6 rows in a month
    const row = [];
    for (let j = 0; j < 7; j++) {
      if (i === 0 && j < firstDayOfMonth) {
        row.push(null);
      } else if (dayCounter > daysInMonth) {
        row.push(null);
      } else {
        const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayCounter).padStart(2, '0')}`;
        const dayEvents = events.filter(e => e.date === dStr);
        row.push({ day: dayCounter, dateStr: dStr, events: dayEvents });
        dayCounter++;
      }
    }
    calendarGrid.push(row);
    if (dayCounter > daysInMonth) break;
  }

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  return (
    <div className="pb-20 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-black text-2xl sm:text-3xl text-[var(--adm-text)] tracking-tight">Calendario</h1>
          <p className="text-[var(--adm-muted)] text-sm font-medium mt-1">
            Entregas programadas y vencimientos de garantía
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-2xl p-1.5 shadow-sm">
          <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-[var(--adm-surface2)] transition-colors">
            <ChevronLeft className="w-5 h-5 text-[var(--adm-muted)]" />
          </button>
          <span className="w-32 text-center font-bold text-sm text-[var(--adm-text)]">
            {monthNames[month]} {year}
          </span>
          <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-[var(--adm-surface2)] transition-colors">
            <ChevronRight className="w-5 h-5 text-[var(--adm-muted)]" />
          </button>
        </div>
      </div>

      <div className="bg-[var(--adm-surface)] rounded-3xl border border-[var(--adm-border)] overflow-hidden shadow-sm">
        {/* Header de días */}
        <div className="grid grid-cols-7 border-b border-[var(--adm-border)] bg-[var(--adm-surface2)]">
          {dayNames.map(name => (
            <div key={name} className="py-3 text-center text-[10px] font-black uppercase tracking-widest text-[var(--adm-muted)]">
              {name}
            </div>
          ))}
        </div>
        
        {/* Cuadrícula */}
        <div className="flex flex-col bg-[var(--adm-surface)]">
          {calendarGrid.map((week, wIdx) => (
            <div key={wIdx} className="grid grid-cols-7 border-b border-[var(--adm-border)] last:border-b-0">
              {week.map((cell, dIdx) => (
                <div 
                  key={dIdx} 
                  className={`min-h-[120px] p-2 border-r border-[var(--adm-border)] last:border-r-0 ${!cell ? 'bg-[var(--adm-surface2)]/50' : cell.events.length > 0 ? 'cursor-pointer hover:bg-[var(--adm-surface2)]/50 transition-colors' : ''}`}
                  onClick={() => {
                    if (cell && cell.events.length > 0) {
                      setSelectedDayEvents(cell);
                    }
                  }}
                >
                  {cell && (
                    <>
                      <span className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full mb-2 ${
                        cell.dateStr === new Date().toISOString().split('T')[0]
                          ? 'bg-brand-500 text-white shadow-md'
                          : 'text-[var(--adm-muted)]'
                      }`}>
                        {cell.day}
                      </span>
                      <div className="flex flex-col gap-1.5 overflow-hidden">
                        {cell.events.map((ev, i) => (
                          <div
                            key={i}
                            className={`px-2 py-1.5 rounded-lg text-[10px] font-bold leading-tight transition-all truncate md:whitespace-normal md:h-auto h-6 md:min-h-0 flex items-center md:items-start md:flex-col gap-1 ${
                              ev.type === 'delivery'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : ev.type === 'warrantyStart'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {ev.type === 'delivery' && <Package className="w-3 h-3" />}
                              {ev.type === 'warrantyStart' && <ShieldCheck className="w-3 h-3" />}
                              {ev.type === 'warrantyEnd' && <ShieldAlert className="w-3 h-3" />}
                              <span className="hidden md:inline uppercase tracking-wider text-[8px] opacity-70">
                                {ev.type === 'delivery' ? 'ENTREGA' : ev.type === 'warrantyStart' ? 'INICIO GTIA' : 'FIN GTIA'}
                              </span>
                            </div>
                            <span className="truncate">{ev.title}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Modal de Detalle del Día */}
      {selectedDayEvents && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedDayEvents(null)} />
          <div className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl shadow-2xl flex flex-col p-6" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
            <button onClick={() => setSelectedDayEvents(null)} className="absolute top-4 right-4 p-2 rounded-lg text-[var(--adm-muted)] hover:bg-[var(--adm-surface2)] transition-colors z-10">
              <X className="w-4 h-4" />
            </button>
            
            <div className="mb-6 mt-2">
               <h2 className="text-xl font-black text-[var(--adm-text)] mb-1">Eventos del día</h2>
               <p className="text-[var(--adm-muted)] font-medium text-sm capitalize">
                 {new Date(selectedDayEvents.dateStr + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
               </p>
            </div>

            <div className="flex flex-col gap-4">
              {selectedDayEvents.events.map((ev, idx) => {
                 const lead = leads.find(l => l.id === ev.leadId);
                 if (!lead) return null;
                 return (
                   <div key={idx} className="bg-[var(--adm-surface2)] rounded-2xl p-4 border border-[var(--adm-border)] flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          ev.type === 'delivery' ? 'bg-blue-100 text-blue-600' :
                          ev.type === 'warrantyStart' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                        }`}>
                          {ev.type === 'delivery' ? <Package className="w-5 h-5" /> : ev.type === 'warrantyStart' ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-bold text-[var(--adm-text)] text-base">{lead.firstName} {lead.lastName}</p>
                          <p className="text-[10px] uppercase tracking-widest text-[var(--adm-muted)] font-bold mt-0.5">
                            {ev.type === 'delivery' ? 'Entrega Programada' : ev.type === 'warrantyStart' ? 'Inicio de Garantía' : 'Vencimiento de Garantía'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="bg-[var(--adm-surface)] p-3 rounded-xl border border-[var(--adm-border)]">
                        <p className="text-sm font-semibold text-[var(--adm-text)] mb-1">{ev.title.replace(/^(Entrega: |Inicio GTIA: |Vence GTIA: )/, '')}</p>
                        <p className="text-xs text-[var(--adm-muted)]">Verifica el panel del cliente para ver la dirección y el estado del equipo.</p>
                      </div>

                      <button
                        onClick={() => { navigate(`/gestion-interna/clientes/detalle/${ev.leadId}`); setSelectedDayEvents(null); }}
                        className="w-full py-2.5 mt-1 rounded-xl text-sm font-bold text-brand-600 bg-brand-50 hover:bg-brand-500 hover:text-white transition-all border border-brand-200 hover:border-brand-500"
                      >
                        Ir al perfil del cliente
                      </button>
                   </div>
                 );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarTab;
