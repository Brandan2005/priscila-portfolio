// src/pages/private/admin/AdminCalendario.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon, List, ChevronLeft, ChevronRight,
  Zap, AlertTriangle, RefreshCw, ShieldAlert, Clock, CheckCircle2,
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { getServices, getUsers, getGenerators } from '../../../lib/firestore';
import type { Service, AppUser, Generator } from '../../../types';
import {
  format, addMonths, subMonths, isSameMonth, isSameYear,
  differenceInMonths, parseISO, isPast, isBefore, addDays,
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameDay, isToday,
} from 'date-fns';
import { es } from 'date-fns/locale';

type ViewMode = 'grilla' | 'agenda';

interface Recommendation {
  id: string;
  type: 'programa_vence' | 'garantia_vence' | 'garantia_vencida' | 'service_vencido';
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  urgency: number; // lower = more urgent, for sorting
}

// ── Day cell for grid view ────────────────────────────────────────────────────
function DayCell({
  day,
  currentMonth,
  dayServices,
  onDayClick,
}: {
  day: Date;
  currentMonth: Date;
  dayServices: Service[];
  onDayClick: (day: Date, services: Service[]) => void;
}) {
  const isCurrentMonth = isSameMonth(day, currentMonth);
  const isOurToday = isToday(day);
  const hasPending = dayServices.some((s) => s.estado === 'pendiente');
  const hasCompleted = dayServices.some((s) => s.estado === 'completado');

  return (
    <button
      onClick={() => dayServices.length > 0 && onDayClick(day, dayServices)}
      className={`min-h-[80px] p-1.5 text-left border-r border-b border-slate-100 dark:border-slate-700/50 transition-colors last:border-r-0 ${isCurrentMonth ? 'bg-white dark:bg-slate-800' : 'bg-slate-50/50 dark:bg-slate-800/30'} ${dayServices.length > 0 ? 'hover:bg-orange-50/40 dark:hover:bg-orange-900/5 cursor-pointer' : 'cursor-default'}`}
    >
      {/* Day number */}
      <span className={`inline-flex items-center justify-center w-7 h-7 text-xs font-semibold rounded-full mb-1 ${isOurToday ? 'bg-orange-500 text-white' : isCurrentMonth ? 'text-slate-700 dark:text-slate-300' : 'text-slate-300 dark:text-slate-600'}`}>
        {format(day, 'd')}
      </span>
      {/* Service dots/pills */}
      <div className="space-y-0.5">
        {dayServices.slice(0, 3).map((s) => (
          <div
            key={s.id}
            className={`text-[10px] font-medium px-1.5 py-0.5 rounded truncate ${s.estado === 'completado' ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' : isPast(parseISO(s.fecha)) ? 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400'}`}
          >
            {s.generator_modelo || s.tipo_servicio || 'Service'}
          </div>
        ))}
        {dayServices.length > 3 && (
          <div className="text-[10px] text-slate-400 dark:text-slate-500 pl-1">+{dayServices.length - 3} más</div>
        )}
      </div>
    </button>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function AdminCalendario() {
  const [services, setServices] = useState<Service[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('grilla');

  // Day detail popover
  const [selectedDay, setSelectedDay] = useState<{ date: Date; services: Service[] } | null>(null);

  useEffect(() => {
    Promise.all([getServices(), getUsers(), getGenerators()]).then(([s, u, g]) => {
      setServices(s);
      setUsers(u);
      setGenerators(g);
      setLoading(false);
    });
  }, []);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToday = () => setCurrentDate(new Date());

  const getClientName = (uid: string) => users.find((u) => u.uid === uid)?.nombre ?? 'Cliente';
  const getGeneratorInfo = (id: string) => generators.find((g) => g.id === id);
  const getTechName = (svc: Service) => svc.tecnico_nombres?.[0] || svc.tecnico_nombre || '—';

  // Month services (for agenda view)
  const monthServices = services.filter((s) => {
    if (!s.fecha) return false;
    const date = parseISO(s.fecha);
    return isSameMonth(date, currentDate) && isSameYear(date, currentDate);
  }).sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

  // Calendar grid days
  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const getDayServices = (day: Date) =>
    services.filter((s) => s.fecha && isSameDay(parseISO(s.fecha), day));

  // ── Build recommendations ──────────────────────────────────────────────────
  const recommendations = useMemo<Recommendation[]>(() => {
    const recs: Recommendation[] = [];
    const now = new Date();
    const in30 = addDays(now, 30);

    // 1) Programa A/B próximos a vencer o ya vencidos
    services
      .filter((s) => s.estado === 'completado' && s.proxima_fecha &&
        (s.tipo_servicio === 'Programa A' || s.tipo_servicio === 'Programa B'))
      .forEach((s) => {
        const fecha = parseISO(s.proxima_fecha!);
        const vencido = isPast(fecha);
        const proximo = !vencido && isBefore(fecha, in30);
        if (!vencido && !proximo) return;

        recs.push({
          id: `prog-${s.id}`,
          type: 'programa_vence',
          icon: <RefreshCw className="w-4 h-4" />,
          title: `${s.tipo_servicio} — ${s.generator_modelo || s.generator_id}`,
          description: vencido
            ? `Venció el ${format(fecha, 'dd MMMM yyyy', { locale: es })} (${differenceInMonths(now, fecha)} meses de retraso)`
            : `Vence el ${format(fecha, 'dd MMMM yyyy', { locale: es })}`,
          color: vencido
            ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400'
            : 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-900/30 text-amber-700 dark:text-amber-400',
          urgency: vencido ? 0 : 1,
        });
      });

    // 2) Services pendientes con fecha vencida
    services
      .filter((s) => s.estado === 'pendiente' && s.fecha && isPast(parseISO(s.fecha)))
      .forEach((s) => {
        recs.push({
          id: `svenc-${s.id}`,
          type: 'service_vencido',
          icon: <Clock className="w-4 h-4" />,
          title: `Service pendiente vencido — ${s.generator_modelo || s.generator_id}`,
          description: `Programado para el ${format(parseISO(s.fecha), 'dd MMM yyyy', { locale: es })} · Técnico: ${getTechName(s)}`,
          color: 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400',
          urgency: 0,
        });
      });

    // 3) Garantías de equipos
    generators
      .filter((g) => g.garantia_hasta && (g.estado === 'entregado' || g.estado === 'exterior'))
      .forEach((g) => {
        const fecha = parseISO(g.garantia_hasta!);
        const vencida = isPast(fecha);
        const proxima = !vencida && isBefore(fecha, in30);
        if (!vencida && !proxima) return;

        recs.push({
          id: `gar-${g.id}`,
          type: vencida ? 'garantia_vencida' : 'garantia_vence',
          icon: <ShieldAlert className="w-4 h-4" />,
          title: `Garantía ${vencida ? 'vencida' : 'próxima a vencer'} — ${g.modelo}`,
          description: `${vencida ? 'Venció' : 'Vence'} el ${format(fecha, 'dd MMMM yyyy', { locale: es })} · Serie: ${g.serie}`,
          color: vencida
            ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400'
            : 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900/30 text-blue-700 dark:text-blue-400',
          urgency: vencida ? 0 : 2,
        });
      });

    return recs.sort((a, b) => a.urgency - b.urgency);
  }, [services, generators]);

  const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white capitalize transition-colors">
              {format(currentDate, 'MMMM yyyy', { locale: es })}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
              {monthServices.length} servicios este mes · {recommendations.length} alertas activas
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* View toggle */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
              <button
                onClick={() => setViewMode('grilla')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${viewMode === 'grilla' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                <CalendarIcon className="w-4 h-4" /> Grilla
              </button>
              <button
                onClick={() => setViewMode('agenda')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${viewMode === 'agenda' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                <List className="w-4 h-4" /> Agenda
              </button>
            </div>
            {/* Navigation */}
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={prevMonth} icon={<ChevronLeft className="w-4 h-4" />} />
              <Button variant="outline" size="sm" onClick={goToday}>Hoy</Button>
              <Button variant="outline" size="sm" onClick={nextMonth} icon={<ChevronRight className="w-4 h-4" />} />
            </div>
          </div>
        </div>

        {/* ── Recommendations Panel ────────────────────────────────── */}
        {!loading && recommendations.length > 0 && (
          <section className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden transition-colors">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Panel de Recomendaciones</h2>
              <span className="ml-auto w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold shrink-0">
                {recommendations.length}
              </span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {recommendations.slice(0, 6).map((rec, i) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`flex items-start gap-3 px-5 py-3.5 ${rec.color}`}
                >
                  <div className="shrink-0 mt-0.5">{rec.icon}</div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{rec.title}</p>
                    <p className="text-xs opacity-80 mt-0.5">{rec.description}</p>
                  </div>
                </motion.div>
              ))}
              {recommendations.length > 6 && (
                <p className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400 text-center">
                  +{recommendations.length - 6} alertas adicionales
                </p>
              )}
            </div>
          </section>
        )}

        {/* ── Loading skeleton ─────────────────────────────────────── */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* ── GRILLA VIEW ───────────────────────────────────────── */}
            {viewMode === 'grilla' && (
              <motion.div
                key="grilla"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm transition-colors"
              >
                {/* Weekday headers */}
                <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="py-2.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 border-r border-slate-100 dark:border-slate-700/50 last:border-r-0">
                      {day}
                    </div>
                  ))}
                </div>
                {/* Days grid */}
                <div className="grid grid-cols-7">
                  {calendarDays.map((day) => (
                    <DayCell
                      key={day.toISOString()}
                      day={day}
                      currentMonth={currentDate}
                      dayServices={getDayServices(day)}
                      onDayClick={(d, svcs) => setSelectedDay({ date: d, services: svcs })}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── AGENDA VIEW ──────────────────────────────────────── */}
            {viewMode === 'agenda' && (
              <motion.div
                key="agenda"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {monthServices.length === 0 ? (
                  <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
                    <CalendarIcon className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
                    <p className="text-slate-500 dark:text-slate-400">No hay servicios programados este mes</p>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm transition-colors">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 transition-colors">
                            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4">Fecha</th>
                            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4">Cliente / Equipo</th>
                            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4">Tipo</th>
                            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4">Estado</th>
                            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4 hidden sm:table-cell">Técnico</th>
                          </tr>
                        </thead>
                        <tbody>
                          {monthServices.map((s, i) => {
                            const gen = getGeneratorInfo(s.generator_id);
                            const isPastDate = s.fecha && isPast(parseISO(s.fecha)) && s.estado === 'pendiente';
                            return (
                              <motion.tr
                                key={s.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: i * 0.03 }}
                                className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                              >
                                <td className="px-5 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <CalendarIcon className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                                    <span className={`text-sm font-medium ${isPastDate ? 'text-red-500' : 'text-slate-900 dark:text-white'}`}>
                                      {s.fecha ? format(parseISO(s.fecha), 'dd/MM/yyyy') : '—'}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-5 py-4">
                                  <p className="text-sm font-bold text-slate-900 dark:text-white">{getClientName(s.cliente_id)}</p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">{s.generator_modelo || gen?.modelo || '—'}</p>
                                </td>
                                <td className="px-5 py-4">
                                  <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${s.tipo_servicio === 'Programa A' || s.tipo_servicio === 'Programa B' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                    {s.tipo_servicio || '—'}
                                  </span>
                                </td>
                                <td className="px-5 py-4">
                                  <Badge
                                    variant={s.estado === 'completado' ? 'green' : isPastDate ? 'red' : 'gray'}
                                    size="sm"
                                  >
                                    {s.estado === 'completado' ? 'Completado' : isPastDate ? 'Atrasado' : 'Pendiente'}
                                  </Badge>
                                </td>
                                <td className="px-5 py-4 hidden sm:table-cell">
                                  <p className="text-sm text-slate-600 dark:text-slate-400">{getTechName(s)}</p>
                                </td>
                              </motion.tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* ── Day detail popover (grid mode click) ──────────────────── */}
        <AnimatePresence>
          {selectedDay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
              onClick={() => setSelectedDay(null)}
            >
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
              <motion.div
                initial={{ scale: 0.96, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 20 }}
                className="relative z-10 w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-orange-500" />
                    <h3 className="font-bold text-slate-900 dark:text-white capitalize">
                      {format(selectedDay.date, "EEEE dd 'de' MMMM", { locale: es })}
                    </h3>
                  </div>
                  <button onClick={() => setSelectedDay(null)} className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">✕</button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700/50 max-h-80 overflow-y-auto">
                  {selectedDay.services.map((s) => {
                    const isPastDate = isPast(parseISO(s.fecha)) && s.estado === 'pendiente';
                    return (
                      <div key={s.id} className="px-5 py-4">
                        <div className="flex items-start justify-between gap-3 mb-1">
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{getClientName(s.cliente_id)}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{s.generator_modelo || '—'}</p>
                          </div>
                          <Badge variant={s.estado === 'completado' ? 'green' : isPastDate ? 'red' : 'gray'} size="sm">
                            {s.estado === 'completado' ? 'Completado' : isPastDate ? 'Atrasado' : 'Pendiente'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-orange-400" />{s.tipo_servicio || '—'}</span>
                          <span>Técnico: {getTechName(s)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
