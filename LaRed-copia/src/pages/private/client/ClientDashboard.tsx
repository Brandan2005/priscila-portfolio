// src/pages/private/client/ClientDashboard.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap, Wrench, Calendar, CheckCircle,
  AlertTriangle, Clock, ChevronRight, Info, Package
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { StatCard } from '../../../components/ui/Card';
import { getCategoryLabel, getGeneratorImage } from '../../../data/catalog';
import { useAuth } from '../../../context/AuthContext';
import { subscribeGenerators, getServices } from '../../../lib/firestore';
import type { Generator, Service } from '../../../types';
import { differenceInDays, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { hasServiceCoverage } from '../../../utils/coverage';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function ClientDashboard() {
  const { appUser } = useAuth();
  const navigate = useNavigate();
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!appUser?.uid) return;
    const unsub = subscribeGenerators(appUser.uid, (gens) => {
      setGenerators(gens);
      setLoading(false);
    });
    return unsub;
  }, [appUser]);

  useEffect(() => {
    if (!appUser?.uid) return;
    getServices({ cliente_id: appUser.uid }).then(setServices);
  }, [appUser]);

  const completedServices = services.filter((s) => s.estado === 'completado');
  const pendingServices = services.filter((s) => s.estado === 'pendiente');

  const isCovered = hasServiceCoverage(appUser?.direccion_provincia, appUser?.direccion_barrio);

  const getServiceAlert = (gen: Generator) => {
    if (!gen.proxima_servicio) return null;
    const days = differenceInDays(parseISO(gen.proxima_servicio), new Date());
    if (days < 0) return { type: 'overdue', days: Math.abs(days) };
    if (days <= 30) return { type: 'soon', days };
    return null;
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display font-bold text-3xl lg:text-4xl text-slate-900 dark:text-white tracking-tight transition-colors">
              Buenos días, {appUser?.nombre ?? 'Cliente'}
            </h1>
          </motion.div>
        </div>

        {/* Info Banner */}
        {!isCovered ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-8">
            <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800/30 rounded-2xl p-5 flex items-start sm:items-center gap-4 shadow-sm transition-colors">
              <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center shrink-0 transition-colors">
                <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Fuera de Zona de Cobertura</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                  Tu ubicación actual se encuentra fuera de nuestra zona de servicio técnico presencial. Podés utilizar este panel para gestionar el inventario de tus equipos, consultar manuales o contactar al soporte remoto.
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-8">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-2xl p-4 flex items-start sm:items-center gap-4 shadow-sm transition-colors">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center shrink-0 transition-colors">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">
                Aquí podés ver el estado de tus equipos y los próximos mantenimientos. 
                Si un equipo requiere atención, verás una alerta naranja.
              </p>
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-3 gap-2 sm:gap-4 mb-8"
        >
          <motion.div variants={item}>
            <StatCard label="Mis Equipos" value={generators.length} icon={<Zap className="w-4 h-4 sm:w-5 sm:h-5" />} color="orange" />
          </motion.div>
          {isCovered ? (
            <>
              <motion.div variants={item}>
                <StatCard label="Mantenimientos" value={completedServices.length} icon={<CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />} color="green" />
              </motion.div>
              <motion.div variants={item}>
                <StatCard label="Próximos Turnos" value={pendingServices.length} icon={<Clock className="w-4 h-4 sm:w-5 sm:h-5" />} color="blue" />
              </motion.div>
            </>
          ) : (
            <>
              <motion.div variants={item}>
                <Link to="/catalogo" className="block h-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 sm:p-5 hover:border-orange-500 transition-colors group shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-600" />
                  <div className="flex flex-col h-full justify-center">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Package className="w-5 h-5 text-orange-600 dark:text-orange-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Catálogo</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">Ver Equipos</p>
                  </div>
                </Link>
              </motion.div>
              <motion.div variants={item}>
                <a href="https://wa.me/5491100000000" target="_blank" rel="noopener noreferrer" className="block h-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 sm:p-5 hover:border-green-500 transition-colors group shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-600" />
                  <div className="flex flex-col h-full justify-center">
                    <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-500/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Wrench className="w-5 h-5 text-green-600 dark:text-green-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Contacto</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">Soporte Remoto</p>
                  </div>
                </a>
              </motion.div>
            </>
          )}
        </motion.div>

        {/* Alerts */}
        {generators.some((g) => getServiceAlert(g)) && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10 space-y-4">
            {generators.map((gen) => {
              const alert = getServiceAlert(gen);
              if (!alert) return null;
              
              const isOverdue = alert.type === 'overdue';
              
              return (
                <div key={`alert-${gen.id}`} className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm relative overflow-hidden transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isOverdue ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' : 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'}`}>
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg transition-colors">¡Atención! Tu generador {gen.modelo} necesita un service.</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 transition-colors">
                        {isOverdue 
                          ? `El mantenimiento está atrasado por ${alert.days} días. Por favor, coordiná una visita.` 
                          : `Faltan ${alert.days} días para el próximo mantenimiento preventivo.`}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate('/contacto')}
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold rounded-xl transition-colors shrink-0 shadow-md shadow-orange-600/20"
                  >
                    Agendar ahora
                  </button>
                </div>
              );
            })}
          </motion.div>
        )}

        {/* My Generators */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white transition-colors">Mis Equipos</h2>
            {isCovered && (
              <Link to="/cliente/historial" className="text-sm text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 flex items-center gap-1 font-bold transition-colors">
                Ver historial completo <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl h-64 animate-pulse shadow-sm" />
              ))}
            </div>
          ) : generators.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
              <div className="w-20 h-20 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
                <Zap className="w-10 h-10 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 transition-colors">No tenés equipos asignados aún</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto transition-colors">Comunicate con nuestro equipo de soporte para registrar tu generador y comenzar a realizar el seguimiento.</p>
              <button 
                onClick={() => navigate('/contacto')}
                className="mt-6 px-6 py-2.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-medium rounded-xl transition-colors"
              >
                Contactar a soporte
              </button>
            </div>
          ) : (
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {generators.map((gen) => {
                const alert = getServiceAlert(gen);
                return (
                  <motion.div
                    key={gen.id}
                    variants={item}
                    onClick={() => navigate(`/cliente/equipo/${gen.id}`)}
                    className="group bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden hover:border-orange-500 dark:hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/10 transition-all duration-300 cursor-pointer flex flex-col"
                  >
                    {/* Top image area */}
                    <div className="h-48 bg-slate-100 dark:bg-slate-900/50 flex items-center justify-center relative overflow-hidden transition-colors p-4">
                      {gen.imagen_url || getGeneratorImage(gen.tipo) ? (
                         <img src={gen.imagen_url || getGeneratorImage(gen.tipo)!} alt={gen.modelo} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <Zap className="w-12 h-12 text-slate-300 dark:text-slate-600 transition-colors" />
                      )}
                      
                      {/* Status Badges Overlay */}
                      <div className="absolute top-3 left-3 flex gap-2">
                         <Badge variant="orange" size="sm" className="shadow-sm backdrop-blur-md bg-white/90 dark:bg-slate-900/90">{gen.kva} KVA</Badge>
                      </div>
                      
                      {alert && (
                        <div className="absolute top-3 right-3">
                          <Badge variant={alert.type === 'overdue' ? 'red' : 'yellow'} dot size="sm" className="shadow-sm backdrop-blur-md bg-white/90 dark:bg-slate-900/90">
                            {alert.type === 'overdue' ? 'Service vencido' : 'Service próximo'}
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-500 transition-colors">
                          {gen.modelo}
                        </h3>
                        <Badge variant="green" size="sm">Operativo</Badge>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 line-clamp-1 transition-colors">{gen.direccion}</p>

                      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-slate-700 transition-colors">
                        {gen.proxima_servicio ? (
                          <div className="flex items-center gap-3 bg-orange-50/50 dark:bg-orange-900/10 p-3 rounded-xl border border-orange-100 dark:border-orange-900/30 transition-colors">
                            <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center shrink-0 transition-colors">
                              <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">Próximo Service</p>
                              <p className="text-sm text-slate-900 dark:text-white font-bold transition-colors">
                                {format(parseISO(gen.proxima_servicio), 'dd MMM yyyy', { locale: es })}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50 transition-colors">
                            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 transition-colors">
                              <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">Próximo Service</p>
                              <p className="text-sm text-slate-900 dark:text-slate-300 font-medium transition-colors">No programado</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
