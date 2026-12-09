// src/pages/private/client/ClientGeneratorTimeline.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Zap, Wrench, Calendar, MapPin, 
  CheckCircle, FileText, Camera
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Badge } from '../../../components/ui/Badge';
import { getGenerator, getServices } from '../../../lib/firestore';
import { useAuth } from '../../../context/AuthContext';
import type { Generator, Service } from '../../../types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { getGeneratorImage } from '../../../data/catalog';

export default function ClientGeneratorTimeline() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { appUser } = useAuth();
  const [generator, setGenerator] = useState<Generator | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !appUser?.uid) return;

    const fetchData = async () => {
      try {
        const genData = await getGenerator(id);
        if (genData) {
          setGenerator(genData);
          // Filtramos también por cliente: las reglas solo dejan leer los services propios,
          // y una consulta sin ese filtro se rechaza completa.
          const svcs = await getServices({ generator_id: id, cliente_id: appUser?.uid });
          // Only show completed services in timeline for clients to avoid confusion
          setServices(svcs.filter(s => s.estado === 'completado' || s.estado === 'pendiente'));
        }
      } catch (error) {
        console.error("Error fetching timeline:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, appUser?.uid]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!generator) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Equipo no encontrado</h2>
          <p className="text-slate-500 dark:text-dark-400 mb-6">El equipo que intentas buscar no existe o no tenés acceso.</p>
          <button onClick={() => navigate('/cliente')} className="text-orange-500 hover:underline">Volver a Mis Equipos</button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Top bar back button */}
        <button 
          onClick={() => navigate('/cliente')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:text-dark-400 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>

        {/* Generator Header Card */}
        <div className="bg-white dark:bg-dark-800 rounded-3xl border border-slate-200 dark:border-dark-700 overflow-hidden mb-12 shadow-sm">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-1/3 bg-slate-100 dark:bg-dark-900 aspect-video md:aspect-square flex items-center justify-center relative p-6">
              {generator.imagen_url || getGeneratorImage(generator.tipo) ? (
                <img src={generator.imagen_url || getGeneratorImage(generator.tipo)!} alt={generator.modelo} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
              ) : (
                <Zap className="w-16 h-16 text-slate-300 dark:text-dark-700" />
              )}
            </div>
            <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
              <div className="flex items-start justify-between mb-2">
                <Badge variant="orange">{generator.kva} KVA</Badge>
                <Badge variant="green">Operativo</Badge>
              </div>
              <h1 className="font-display font-bold text-3xl md:text-4xl text-slate-900 dark:text-white mb-2">
                {generator.modelo}
              </h1>
              <p className="text-slate-500 dark:text-dark-400 font-mono text-sm mb-6">
                S/N: {generator.serie || 'No registrada'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-dark-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-slate-500 dark:text-dark-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-dark-400">Ubicación</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-1">{generator.direccion}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-dark-700 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-slate-500 dark:text-dark-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-dark-400">Instalación</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {generator.instalacion_fecha ? format(parseISO(generator.instalacion_fecha), 'dd/MM/yyyy') : 'No registrada'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Section */}
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white mb-8">Historial de Mantenimiento</h2>
          
          {services.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-dark-700 border-dashed">
              <Wrench className="w-12 h-12 text-slate-300 dark:text-dark-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-dark-400 font-medium">Aún no hay mantenimientos registrados.</p>
              <p className="text-sm text-slate-400 mt-1">Cuando los técnicos realicen un service, aparecerá aquí.</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-200 dark:border-dark-700 ml-4 md:ml-6 space-y-10 pb-8">
              {services.map((svc, idx) => (
                <motion.div 
                  key={svc.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative pl-8 md:pl-12"
                >
                  {/* Timeline dot */}
                  <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-orange-500 border-4 border-slate-50 dark:border-dark-900" />
                  
                  <div className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl p-5 md:p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-orange-500">
                            {format(parseISO(svc.fecha_completado || svc.fecha), "dd 'de' MMMM, yyyy", { locale: es })}
                          </span>
                          {svc.estado === 'pendiente' && (
                            <Badge variant="blue" size="sm">Pendiente</Badge>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {svc.tipo_servicio || 'Mantenimiento Preventivo'}
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500 dark:text-dark-400">Realizado por</p>
                        <p className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-1.5 justify-end">
                          <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                          {svc.tecnico_nombre || 'Técnico Autorizado'}
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-dark-900 rounded-xl p-4 mb-4 border border-slate-100 dark:border-dark-700/50">
                      <div className="flex items-start gap-3">
                        <FileText className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        <p className="text-sm text-slate-600 dark:text-dark-300">
                          {svc.notas || 'Mantenimiento realizado según protocolo de fábrica. Equipo funcionando en parámetros normales.'}
                        </p>
                      </div>
                    </div>

                    {/* Checkmarks overview */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`w-3.5 h-3.5 ${svc.aceite_cambiado ? 'text-green-500' : 'text-slate-300 dark:text-dark-600'}`} />
                        <span className={svc.aceite_cambiado ? 'text-slate-700 dark:text-dark-300' : 'text-slate-400 dark:text-dark-500'}>Cambio de Aceite</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`w-3.5 h-3.5 ${svc.filtros_cambiados ? 'text-green-500' : 'text-slate-300 dark:text-dark-600'}`} />
                        <span className={svc.filtros_cambiados ? 'text-slate-700 dark:text-dark-300' : 'text-slate-400 dark:text-dark-500'}>Filtros Nuevos</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`w-3.5 h-3.5 ${svc.bujias_cambiadas ? 'text-green-500' : 'text-slate-300 dark:text-dark-600'}`} />
                        <span className={svc.bujias_cambiadas ? 'text-slate-700 dark:text-dark-300' : 'text-slate-400 dark:text-dark-500'}>Bujías</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`w-3.5 h-3.5 ${svc.correa_cambiada ? 'text-green-500' : 'text-slate-300 dark:text-dark-600'}`} />
                        <span className={svc.correa_cambiada ? 'text-slate-700 dark:text-dark-300' : 'text-slate-400 dark:text-dark-500'}>Correa</span>
                      </div>
                    </div>

                    {/* Photos */}
                    {svc.fotos_urls && svc.fotos_urls.length > 0 && (
                      <div>
                        <h4 className="text-xs font-medium text-slate-500 dark:text-dark-400 mb-2 flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5" /> Fotos del reporte
                        </h4>
                        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                          {svc.fotos_urls.map((url, i) => (
                            <a 
                              key={i} 
                              href={url} 
                              target="_blank" 
                              rel="noreferrer"
                              className="shrink-0 block w-20 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-dark-700 hover:border-orange-500 transition-colors"
                            >
                              <img src={url} alt="Foto service" className="w-full h-full object-cover" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
