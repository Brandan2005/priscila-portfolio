// src/pages/private/service/ServiceDashboard.tsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Wrench, CheckCircle2, Clock, AlertTriangle, ChevronRight,
  CalendarDays, MapPin, CalendarClock,
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';
import { subscribeServices, getUsers, getGenerators } from '../../../lib/firestore';
import type { Service, AppUser, Generator } from '../../../types';
import {
  format, parseISO, isPast, isToday, isWithinInterval, addDays, differenceInCalendarDays,
} from 'date-fns';
import { es } from 'date-fns/locale';

export default function ServiceDashboard() {
  const { appUser } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [clients, setClients] = useState<AppUser[]>([]);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!appUser?.uid) return;
    const unsub = subscribeServices({ tecnico_id: appUser.uid }, (svcs) => {
      setServices(svcs);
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

  const pendientes = services.filter((s) => s.estado === 'pendiente');
  const vencidos = pendientes.filter((s) => s.fecha && isPast(parseISO(s.fecha)) && !isToday(parseISO(s.fecha)));
  const hoy = pendientes.filter((s) => s.fecha && isToday(parseISO(s.fecha)));
  const estaSemana = pendientes.filter((s) => s.fecha &&
    isWithinInterval(parseISO(s.fecha), { start: new Date(), end: addDays(new Date(), 7) }) &&
    !isToday(parseISO(s.fecha))
  );
  const completadosMes = services.filter((s) => {
    if (s.estado !== 'completado' || !s.fecha_completado) return false;
    const d = parseISO(s.fecha_completado);
    const n = new Date();
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
  }).length;

  const STATS = [
    { label: 'Hoy', value: hoy.length, icon: CalendarDays, tone: 'accent' as const },
    { label: 'Sin completar', value: vencidos.length, icon: AlertTriangle, tone: 'danger' as const },
    { label: 'Esta semana', value: estaSemana.length, icon: Clock, tone: 'neutral' as const },
    { label: 'Completados / mes', value: completadosMes, icon: CheckCircle2, tone: 'neutral' as const },
  ];

  const goToClient = (svc: Service) => navigate(`/service/cliente/${svc.cliente_id}?servicio=${svc.id}`);

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <p className="text-slate-500 dark:text-dark-400 text-sm mb-1">Hola, {appUser?.nombre}</p>
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white">Resumen</h1>
        <p className="text-slate-500 dark:text-dark-400 text-sm mt-1 capitalize">
          {format(new Date(), "EEEE d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`p-4 rounded-2xl border text-center ${
              s.tone === 'danger' && s.value > 0
                ? 'border-red-500/40 bg-red-500/10'
                : 'bg-white dark:bg-dark-800 border-slate-200 dark:border-dark-700'
            }`}
          >
            <div className={`flex justify-center mb-1 ${
              s.tone === 'danger' ? (s.value > 0 ? 'text-red-500' : 'text-slate-400 dark:text-dark-500') :
              s.tone === 'accent' ? 'text-orange-500' : 'text-slate-400 dark:text-dark-500'
            }`}>
              <s.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mb-0.5">{s.value}</p>
            <p className="text-xs text-slate-500 dark:text-dark-400">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Alerts */}
          <AnimatePresence>
            {vencidos.length > 0 && (
              <motion.section
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white dark:bg-dark-800 border border-red-500/30 rounded-2xl overflow-hidden shadow-sm"
              >
                <div className="flex items-center gap-2 px-5 py-3.5 border-b border-red-500/20 bg-red-500/5">
                  <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                  <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Tenés formularios sin completar</h2>
                  <span className="ml-auto w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold shrink-0">
                    {vencidos.length}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-dark-700/50">
                  {vencidos.map((s, i) => {
                    const dias = differenceInCalendarDays(new Date(), parseISO(s.fecha));
                    return (
                      <motion.button
                        key={s.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={() => goToClient(s)}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-left hover:bg-red-500/5 transition-colors"
                      >
                        <Clock className="w-4 h-4 text-red-500 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {getClientName(s.cliente_id)} — {s.generator_modelo || 'Generador'}
                          </p>
                          <p className="text-xs text-red-500 mt-0.5">
                            El service era el {format(parseISO(s.fecha), 'dd MMM', { locale: es })} · hace {dias} día{dias === 1 ? '' : 's'} sin completar
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 dark:text-dark-600 shrink-0" />
                      </motion.button>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Agenda de hoy */}
          <section className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl overflow-hidden shadow-sm">
            <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100 dark:border-dark-700/50">
              <CalendarDays className="w-4 h-4 text-orange-500 shrink-0" />
              <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Tu agenda de hoy</h2>
              <span className="ml-auto text-xs text-slate-400 dark:text-dark-500">{hoy.length} visita{hoy.length === 1 ? '' : 's'}</span>
            </div>
            {hoy.length === 0 ? (
              <div className="text-center py-10">
                <Wrench className="w-8 h-8 text-slate-300 dark:text-dark-700 mx-auto mb-2" />
                <p className="text-sm text-slate-400 dark:text-dark-500">No tenés services programados para hoy</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-dark-700/50">
                {hoy.map((s, i) => (
                  <motion.button
                    key={s.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => goToClient(s)}
                    className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-dark-700/50 transition-colors border-l-2 border-transparent hover:border-orange-500"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{getClientName(s.cliente_id)}</p>
                      <p className="text-xs text-slate-500 dark:text-dark-400 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {getGenAddress(s.generator_id) || 'Sin dirección'} · {s.generator_modelo || 'Generador'}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-orange-500/10 text-orange-500 shrink-0">HOY</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 dark:text-dark-600 shrink-0" />
                  </motion.button>
                ))}
              </div>
            )}
          </section>

          {/* Próximos */}
          {estaSemana.length > 0 && (
            <section className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl overflow-hidden shadow-sm">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100 dark:border-dark-700/50">
                <CalendarClock className="w-4 h-4 text-slate-400 dark:text-dark-500 shrink-0" />
                <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Próximos días</h2>
                <button onClick={() => navigate('/service/agenda')} className="ml-auto text-xs font-semibold text-orange-500 hover:text-orange-600">
                  Ver agenda completa
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-dark-700/50">
                {estaSemana.slice(0, 4).map((s, i) => (
                  <motion.button
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => goToClient(s)}
                    className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-dark-700/50 transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-500 dark:text-dark-400 w-16 shrink-0">
                      {format(parseISO(s.fecha), 'dd MMM', { locale: es })}
                    </span>
                    <span className="text-sm text-slate-700 dark:text-dark-300 flex-1 truncate">{getClientName(s.cliente_id)} · {s.generator_modelo}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 dark:text-dark-600 shrink-0" />
                  </motion.button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
