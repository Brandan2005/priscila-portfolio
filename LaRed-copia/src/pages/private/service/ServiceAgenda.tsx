// src/pages/private/service/ServiceAgenda.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Wrench, Clock, AlertTriangle, ChevronRight, ChevronLeft, MapPin,
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../../context/AuthContext';
import { subscribeServices, getUsers, getGenerators } from '../../../lib/firestore';
import type { Service, AppUser, Generator } from '../../../types';
import {
  format, parseISO, isPast, isToday, isSameDay, differenceInCalendarDays,
  startOfWeek, endOfWeek, eachDayOfInterval, startOfMonth, endOfMonth,
  addMonths, subMonths, isSameMonth,
} from 'date-fns';
import { es } from 'date-fns/locale';

type Tab = 'dia' | 'semana' | 'mes';

export default function ServiceAgenda() {
  const { appUser } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<AppUser[]>([]);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('dia');
  const [monthCursor, setMonthCursor] = useState(new Date());

  useEffect(() => {
    if (!appUser?.uid) return;
    const unsub = subscribeServices({ tecnico_id: appUser.uid }, (svcs) => {
      setServices(svcs.filter((s) => s.estado === 'pendiente'));
      setLoading(false);
    });
    Promise.all([getUsers('cliente'), getGenerators()]).then(([c, g]) => {
      setClients(c);
      setGenerators(g);
    });
    return unsub;
  }, [appUser]);

  const getClientName = (uid: string) => {
    const c = clients.find((c) => c.uid === uid);
    return c ? `${c.nombre} ${c.apellido || ''}`.trim() : 'Cliente';
  };
  const getGenAddress = (id: string) => generators.find((g) => g.id === id)?.direccion;
  const goToClient = (svc: Service) => navigate(`/service/cliente/${svc.cliente_id}?servicio=${svc.id}`);

  const vencidos = services
    .filter((s) => s.fecha && isPast(parseISO(s.fecha)) && !isToday(parseISO(s.fecha)))
    .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  const hoy = services.filter((s) => s.fecha && isToday(parseISO(s.fecha)));

  const weekDays = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, []);
  const getDayServices = (day: Date) => services.filter((s) => s.fecha && isSameDay(parseISO(s.fecha), day));

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(monthCursor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(monthCursor), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [monthCursor]);

  const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">Mi Agenda</h1>
          <p className="text-slate-500 dark:text-dark-400 text-sm mt-1">Todos los services que tenés asignados</p>
        </motion.div>

        <div className="flex gap-2 mb-6 p-1 bg-slate-100 dark:bg-dark-800/50 rounded-xl border border-slate-200 dark:border-dark-700 w-fit">
          {(['dia', 'semana', 'mes'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all duration-200 ${
                tab === t ? 'bg-white dark:bg-dark-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-dark-400 hover:text-slate-700 dark:hover:text-dark-200'
              }`}
            >
              {t === 'dia' ? 'Día' : t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl animate-pulse" />)}</div>
        ) : (
          <AnimatePresence mode="wait">
            {/* ── DÍA ── */}
            {tab === 'dia' && (
              <motion.div key="dia" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="space-y-5">
                {vencidos.length > 0 && (
                  <section className="bg-white dark:bg-dark-800 border border-red-500/30 rounded-2xl overflow-hidden shadow-sm">
                    <div className="flex items-center gap-2 px-5 py-3.5 border-b border-red-500/20 bg-red-500/5">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      <h2 className="font-semibold text-sm text-slate-900 dark:text-white">Atrasados — hacelos apenas puedas</h2>
                      <span className="ml-auto w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{vencidos.length}</span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-dark-700/50">
                      {vencidos.map((s) => {
                        const dias = differenceInCalendarDays(new Date(), parseISO(s.fecha));
                        return (
                          <button key={s.id} onClick={() => goToClient(s)} className="w-full flex items-center gap-3 px-5 py-3.5 text-left hover:bg-red-500/5 transition-colors">
                            <Clock className="w-4 h-4 text-red-500 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{getClientName(s.cliente_id)} — {s.generator_modelo}</p>
                              <p className="text-xs text-red-500 mt-0.5">Vencido hace {dias} día{dias === 1 ? '' : 's'}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-300 dark:text-dark-600 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                <section className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl overflow-hidden shadow-sm">
                  <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100 dark:border-dark-700/50">
                    <h2 className="font-semibold text-sm text-slate-900 dark:text-white capitalize">
                      {format(new Date(), "EEEE d 'de' MMMM", { locale: es })}
                    </h2>
                  </div>
                  {hoy.length === 0 ? (
                    <div className="text-center py-10">
                      <Wrench className="w-8 h-8 text-slate-300 dark:text-dark-700 mx-auto mb-2" />
                      <p className="text-sm text-slate-400 dark:text-dark-500">No tenés services programados para hoy</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-dark-700/50">
                      {hoy.map((s) => (
                        <button key={s.id} onClick={() => goToClient(s)} className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-dark-700/50 transition-colors border-l-2 border-transparent hover:border-orange-500">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{getClientName(s.cliente_id)}</p>
                            <p className="text-xs text-slate-500 dark:text-dark-400 flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" />{getGenAddress(s.generator_id) || 'Sin dirección'} · {s.generator_modelo} · {s.tipo_servicio}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 dark:text-dark-600 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </motion.div>
            )}

            {/* ── SEMANA ── */}
            {tab === 'semana' && (
              <motion.div key="semana" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                  {weekDays.map((day) => {
                    const dayServices = getDayServices(day);
                    const today = isToday(day);
                    return (
                      <div key={day.toISOString()} className={`rounded-xl border p-2.5 min-h-[110px] ${today ? 'border-orange-500' : 'border-slate-200 dark:border-dark-700'} bg-white dark:bg-dark-800`}>
                        <p className="text-[10px] font-bold uppercase text-slate-400 dark:text-dark-500">{format(day, 'EEE', { locale: es })}</p>
                        <p className={`text-base font-extrabold mb-2 ${today ? 'text-orange-500' : 'text-slate-900 dark:text-white'}`}>{format(day, 'd')}</p>
                        <div className="space-y-1">
                          {dayServices.map((s) => (
                            <button
                              key={s.id}
                              onClick={() => goToClient(s)}
                              className="w-full text-left text-[10px] font-semibold px-1.5 py-1 rounded-md bg-orange-500/10 text-orange-600 dark:text-orange-400 truncate"
                            >
                              {getClientName(s.cliente_id).split(' ')[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-400 dark:text-dark-500 mt-4">
                  Los atrasados de días anteriores siguen apareciendo en la pestaña Día hasta que los completes.
                </p>
              </motion.div>
            )}

            {/* ── MES ── */}
            {tab === 'mes' && (
              <motion.div key="mes" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white capitalize">{format(monthCursor, 'MMMM yyyy', { locale: es })}</h2>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="sm" onClick={() => setMonthCursor((d) => subMonths(d, 1))} icon={<ChevronLeft className="w-4 h-4" />} />
                    <Button variant="outline" size="sm" onClick={() => setMonthCursor(new Date())}>Hoy</Button>
                    <Button variant="outline" size="sm" onClick={() => setMonthCursor((d) => addMonths(d, 1))} icon={<ChevronRight className="w-4 h-4" />} />
                  </div>
                </div>
                <div className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl overflow-hidden shadow-sm">
                  <div className="grid grid-cols-7 border-b border-slate-200 dark:border-dark-700 bg-slate-50 dark:bg-dark-800/80">
                    {WEEKDAYS.map((d) => (
                      <div key={d} className="py-2 text-center text-[11px] font-semibold text-slate-500 dark:text-dark-400 border-r border-slate-100 dark:border-dark-700/50 last:border-r-0">{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7">
                    {monthDays.map((day) => {
                      const dayServices = getDayServices(day);
                      const inMonth = isSameMonth(day, monthCursor);
                      const today = isToday(day);
                      return (
                        <button
                          key={day.toISOString()}
                          onClick={() => dayServices.length === 1 ? goToClient(dayServices[0]) : dayServices.length > 1 && goToClient(dayServices[0])}
                          className={`min-h-[74px] p-1.5 text-left border-r border-b border-slate-100 dark:border-dark-700/50 last:border-r-0 ${inMonth ? 'bg-white dark:bg-dark-800' : 'bg-slate-50/50 dark:bg-dark-800/30'} ${dayServices.length > 0 ? 'hover:bg-orange-50/50 dark:hover:bg-orange-900/5 cursor-pointer' : 'cursor-default'}`}
                        >
                          <span className={`inline-flex items-center justify-center w-6 h-6 text-xs font-semibold rounded-full mb-1 ${today ? 'bg-orange-500 text-white' : inMonth ? 'text-slate-700 dark:text-dark-300' : 'text-slate-300 dark:text-dark-600'}`}>
                            {format(day, 'd')}
                          </span>
                          <div className="space-y-0.5">
                            {dayServices.slice(0, 2).map((s) => {
                              const late = isPast(parseISO(s.fecha)) && !isToday(parseISO(s.fecha));
                              return (
                                <div key={s.id} className={`text-[9.5px] font-medium px-1 py-0.5 rounded truncate ${late ? 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400'}`}>
                                  {getClientName(s.cliente_id).split(' ')[0]}
                                </div>
                              );
                            })}
                            {dayServices.length > 2 && <div className="text-[9px] text-slate-400 dark:text-dark-500 pl-1">+{dayServices.length - 2}</div>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </DashboardLayout>
  );
}
