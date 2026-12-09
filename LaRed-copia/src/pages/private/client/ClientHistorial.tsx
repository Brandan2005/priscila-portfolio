// src/pages/private/client/ClientHistorial.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wrench, Calendar, Clock, CheckCircle, ChevronDown,
  ChevronUp, Camera, AlertCircle, Package
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Badge, statusToBadge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { useAuth } from '../../../context/AuthContext';
import { getServices, getGenerators } from '../../../lib/firestore';
import type { Service, Generator } from '../../../types';
import { format, parseISO, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ClientHistorial() {
  const { appUser } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [photoModal, setPhotoModal] = useState<string[] | null>(null);
  const [genFilter, setGenFilter] = useState('todos');

  useEffect(() => {
    if (!appUser?.uid) return;
    Promise.all([
      getServices({ cliente_id: appUser.uid }),
      getGenerators(appUser.uid),
    ]).then(([s, g]) => {
      setServices(s);
      setGenerators(g);
      setLoading(false);
    });
  }, [appUser]);

  const filtered = genFilter === 'todos'
    ? services
    : services.filter((s) => s.generator_id === genFilter);

  const getGen = (id: string) => generators.find((g) => g.id === id);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white mb-1 transition-colors">Historial de Services</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">Todos los mantenimientos de tus equipos</p>
          </motion.div>
        </div>

        {/* Generator filter */}
        {generators.length > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6">
            <button
              onClick={() => setGenFilter('todos')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${genFilter === 'todos' ? 'bg-orange-600 text-white shadow-md' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'}`}
            >
              Todos los equipos
            </button>
            {generators.map((g) => (
              <button
                key={g.id}
                onClick={() => setGenFilter(g.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${genFilter === g.id ? 'bg-orange-600 text-white shadow-md' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'}`}
              >
                {g.modelo}
              </button>
            ))}
          </div>
        )}

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8">
          {[
            { label: 'Total services', value: filtered.length, icon: <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />, color: 'text-orange-500' },
            { label: 'Completados', value: filtered.filter(s => s.estado === 'completado').length, icon: <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />, color: 'text-green-500' },
            { label: 'Pendientes', value: filtered.filter(s => s.estado === 'pendiente').length, icon: <Clock className="w-4 h-4 sm:w-5 sm:h-5" />, color: 'text-blue-500' },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 sm:p-5 text-center shadow-sm transition-colors flex flex-col items-center">
              <div className={`flex justify-center mb-1 sm:mb-3 ${stat.color}`}>{stat.icon}</div>
              <p className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-0.5 sm:mb-1 transition-colors">{stat.value}</p>
              <p className="text-[10px] sm:text-sm leading-tight text-slate-500 dark:text-slate-400 transition-colors">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Timeline */}
        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-24 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl animate-pulse shadow-sm" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
            <Package className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
            <p className="text-slate-500 dark:text-slate-400 transition-colors">No hay servicios registrados aún</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-5 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block transition-colors" />

            <div className="space-y-4">
              {filtered.map((svc, i) => {
                const gen = getGen(svc.generator_id);
                const badge = statusToBadge(svc.estado);
                const isExpanded = expandedId === svc.id;

                return (
                  <motion.div
                    key={svc.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="sm:pl-12 relative"
                  >
                    {/* Timeline dot */}
                    <div className={`absolute left-3.5 top-6 w-3 h-3 rounded-full border-2 hidden sm:block ${
                      svc.estado === 'completado' ? 'bg-green-500 border-green-500' :
                      svc.estado === 'pendiente' ? 'bg-orange-500 border-orange-500' :
                      'bg-blue-500 border-blue-500'
                    }`} />

                    <div className={`bg-white dark:bg-slate-800 border rounded-2xl overflow-hidden transition-all duration-300 shadow-sm ${
                      isExpanded ? 'border-orange-500 shadow-orange-500/10' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}>
                      {/* Header row */}
                      <button
                        className="w-full flex items-start justify-between gap-4 p-5 text-left"
                        onClick={() => setExpandedId(isExpanded ? null : svc.id)}
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center shrink-0 transition-colors">
                            <Wrench className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white text-base leading-tight mb-1 transition-colors">{svc.tipo_servicio || 'Mantenimiento'}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">{gen?.modelo ?? 'Equipo'} · {gen?.direccion ?? ''}</p>
                            <div className="flex items-center gap-3 mt-3">
                              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 transition-colors">
                                <Calendar className="w-4 h-4 text-orange-500" />
                                {svc.fecha ? format(parseISO(svc.fecha), 'dd MMM yyyy', { locale: es }) : '—'}
                              </span>
                              {svc.fotos_urls?.length > 0 && (
                                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 transition-colors">
                                  <Camera className="w-4 h-4 text-blue-500" />{svc.fotos_urls.length} foto{svc.fotos_urls.length !== 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <Badge variant={badge.variant} dot size="sm" className="hidden sm:inline-flex">{badge.label}</Badge>
                          <div className={`p-1.5 rounded-lg transition-colors ${isExpanded ? 'bg-orange-100 dark:bg-orange-900/30' : 'bg-slate-100 dark:bg-slate-700'}`}>
                             {isExpanded ? <ChevronUp className="w-5 h-5 text-orange-600 dark:text-orange-400" /> : <ChevronDown className="w-5 h-5 text-slate-500 dark:text-slate-400" />}
                          </div>
                        </div>
                      </button>

                      {/* Expanded content */}
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="border-t border-slate-100 dark:border-slate-700/50 p-6 space-y-6 bg-slate-50/50 dark:bg-transparent transition-colors"
                        >
                          {/* Checklist */}
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 transition-colors">Trabajos realizados</p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {[
                                { key: 'aceite_cambiado', label: 'Aceite' },
                                { key: 'filtros_cambiados', label: 'Filtros' },
                                { key: 'bujias_cambiadas', label: 'Bujías' },
                                { key: 'correa_cambiada', label: 'Correa' },
                              ].map(({ key, label }) => (
                                <div key={key} className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium transition-colors ${
                                  (svc as any)[key] ? 'text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30' : 'text-slate-500 dark:text-slate-500 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                                }`}>
                                  <CheckCircle className="w-4 h-4 shrink-0" />
                                  {label}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Status */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 transition-colors">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2 transition-colors">Refrigerante</p>
                              <p className={`text-sm font-medium flex items-center gap-2 ${svc.refrigerante_nivel === 'ok' ? 'text-green-600 dark:text-green-400' : svc.refrigerante_nivel === 'bajo' ? 'text-orange-500' : 'text-red-500'}`}>
                                {svc.refrigerante_nivel === 'ok' ? '✅ OK' : svc.refrigerante_nivel === 'bajo' ? '⚠️ Bajo' : '🚨 Crítico'}
                              </p>
                            </div>
                            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 transition-colors">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2 transition-colors">Batería</p>
                              <p className={`text-sm font-medium flex items-center gap-2 ${svc.bateria_estado === 'ok' ? 'text-green-600 dark:text-green-400' : svc.bateria_estado === 'desgastada' ? 'text-orange-500' : 'text-blue-500'}`}>
                                {svc.bateria_estado === 'ok' ? '✅ OK' : svc.bateria_estado === 'desgastada' ? '⚠️ Desgastada' : '🔋 Reemplazada'}
                              </p>
                            </div>
                          </div>

                          {/* Notes */}
                          {svc.notas && (
                            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 transition-colors">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2 transition-colors">Observaciones del técnico</p>
                              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed transition-colors">{svc.notas}</p>
                            </div>
                          )}

                          {/* Próximo service */}
                          {svc.proxima_fecha && (
                            <div className="flex items-center gap-3 p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-xl transition-colors">
                              <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center shrink-0">
                                <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                              </div>
                              <div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium transition-colors">Próximo service programado</p>
                                <p className="text-base font-bold text-slate-900 dark:text-white transition-colors">
                                  {format(parseISO(svc.proxima_fecha), "dd 'de' MMMM yyyy", { locale: es })}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Photos */}
                          {svc.fotos_urls?.length > 0 && (
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 transition-colors">
                                Fotos del service ({svc.fotos_urls.length})
                              </p>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {svc.fotos_urls.map((url, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => setPhotoModal(svc.fotos_urls)}
                                    className="aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-700 hover:opacity-80 transition-opacity border border-slate-200 dark:border-slate-600 shadow-sm"
                                  >
                                    <img src={url} alt="" className="w-full h-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Photo lightbox */}
      <Modal isOpen={!!photoModal} onClose={() => setPhotoModal(null)} title="Fotos del service" size="xl">
        {photoModal && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {photoModal.map((url, i) => (
              <a key={i} href={url} target="_blank" rel="noreferrer" className="block group">
                <img src={url} alt={`Foto ${i + 1}`} className="w-full aspect-square object-cover rounded-xl group-hover:opacity-90 transition-opacity shadow-md" />
              </a>
            ))}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
