// src/pages/private/service/CompletarService.tsx
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Camera, Upload, X, CheckCircle, AlertCircle, Lock, MapPin, Wrench, ArrowLeft,
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { getService, getGenerator, getUser, updateService, updateGenerator } from '../../../lib/firestore';
import { fileToDataUrl } from '../../../lib/upload';
import type { Service, Generator, AppUser } from '../../../types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface FormData {
  tipo_servicio: string;
  horas_motor: number;
  aceite_cambiado: boolean;
  filtros_cambiados: boolean;
  bujias_cambiadas: boolean;
  correa_cambiada: boolean;
  refrigerante_nivel: 'ok' | 'bajo' | 'critico';
  bateria_estado: 'ok' | 'desgastada' | 'reemplazada';
  notas: string;
  proxima_fecha: string;
}

interface PhotoItem { file: File; preview: string; }

export default function CompletarService() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();

  const [service, setService] = useState<Service | null>(null);
  const [generator, setGenerator] = useState<Generator | null>(null);
  const [client, setClient] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset } = useForm<FormData>();

  useEffect(() => {
    if (!serviceId) return;
    getService(serviceId).then(async (svc) => {
      if (!svc) { setLoading(false); return; }
      setService(svc);
      const [gen, cli] = await Promise.all([
        getGenerator(svc.generator_id),
        getUser(svc.cliente_id),
      ]);
      setGenerator(gen);
      setClient(cli);
      reset({
        tipo_servicio: svc.tipo_servicio || 'Mantenimiento Preventivo',
        horas_motor: svc.horas_motor || gen?.horas_motor || 0,
        aceite_cambiado: svc.aceite_cambiado || false,
        filtros_cambiados: svc.filtros_cambiados || false,
        bujias_cambiadas: svc.bujias_cambiadas || false,
        correa_cambiada: svc.correa_cambiada || false,
        refrigerante_nivel: svc.refrigerante_nivel || 'ok',
        bateria_estado: svc.bateria_estado || 'ok',
        notas: svc.notas || '',
        proxima_fecha: svc.proxima_fecha || '',
      });
      if (svc.fotos_urls?.length) {
        setPhotos(svc.fotos_urls.map((url) => ({ file: null as any, preview: url })));
      }
      setLoading(false);
    });
  }, [serviceId, reset]);

  const locked = service?.estado === 'completado' || justSaved;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      const preview = await fileToDataUrl(file);
      setPhotos((prev) => [...prev, { file, preview }]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  const removePhoto = (i: number) => setPhotos((prev) => prev.filter((_, idx) => idx !== i));

  const onSubmit = async (data: FormData) => {
    if (!service) return;
    setSubmitting(true);
    setError('');
    try {
      const urls = photos.map((p) => p.preview);
      await updateService(service.id, {
        tipo_servicio: data.tipo_servicio,
        horas_motor: Number(data.horas_motor),
        aceite_cambiado: data.aceite_cambiado,
        filtros_cambiados: data.filtros_cambiados,
        bujias_cambiadas: data.bujias_cambiadas,
        correa_cambiada: data.correa_cambiada,
        refrigerante_nivel: data.refrigerante_nivel,
        bateria_estado: data.bateria_estado,
        notas: data.notas,
        fotos_urls: urls,
        // Firestore rechaza `undefined`: el campo solo se manda si hay fecha.
        ...(data.proxima_fecha ? { proxima_fecha: data.proxima_fecha } : {}),
        estado: 'completado',
        fecha_completado: new Date().toISOString(),
      });
      if (generator) {
        const proxima = data.proxima_fecha || generator.proxima_servicio;
        await updateGenerator(generator.id, {
          horas_motor: Number(data.horas_motor),
          ...(proxima ? { proxima_servicio: proxima } : {}),
        });
      }
      setService((s) => s ? { ...s, estado: 'completado', fecha_completado: new Date().toISOString() } : s);
      setJustSaved(true);
    } catch (err) {
      setError('Error al guardar el service. Intentá de nuevo.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-xl mx-auto space-y-4">
          <div className="h-6 w-40 bg-slate-200 dark:bg-dark-700 rounded animate-pulse" />
          <div className="h-24 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl animate-pulse" />
          <div className="h-64 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl animate-pulse" />
        </div>
      </DashboardLayout>
    );
  }

  if (!service) {
    return (
      <DashboardLayout>
        <div className="max-w-xl mx-auto text-center py-20">
          <p className="text-slate-500 dark:text-dark-400">No se encontró este service.</p>
          <Button variant="primary" size="md" className="mt-4" onClick={() => navigate('/service/agenda')}>Volver a mi agenda</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>

        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">Completar Service</h1>
          <p className="text-slate-500 dark:text-dark-400 text-sm mt-1">Esta visita ya está asignada — solo tenés que cargar lo que hiciste.</p>
        </motion.div>

        {/* Fixed context strip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl p-4 mb-6"
        >
          <p className="text-sm font-bold text-slate-900 dark:text-white">{client ? `${client.nombre} ${client.apellido || ''}`.trim() : 'Cliente'}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-slate-500 dark:text-dark-400">
            {generator?.direccion && (
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{generator.direccion}</span>
            )}
            <span className="flex items-center gap-1"><Wrench className="w-3 h-3" />{generator?.modelo || service.generator_modelo}</span>
            <span>{service.fecha ? format(parseISO(service.fecha), "dd 'de' MMMM yyyy", { locale: es }) : ''}</span>
          </div>
        </motion.div>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <fieldset disabled={locked} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">Tipo</label>
                <select
                  {...register('tipo_servicio')}
                  className="w-full bg-white dark:bg-dark-800 border border-slate-300 dark:border-dark-600 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors disabled:opacity-60"
                >
                  <option>Mantenimiento Preventivo</option>
                  <option>Mantenimiento Correctivo</option>
                  <option>Instalación</option>
                  <option>Inspección</option>
                  <option>Garantía</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">Horas de motor</label>
                <input
                  {...register('horas_motor', { valueAsNumber: true })}
                  type="number"
                  className="w-full bg-white dark:bg-dark-800 border border-slate-300 dark:border-dark-600 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Trabajos realizados</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { field: 'aceite_cambiado', label: 'Aceite cambiado' },
                  { field: 'filtros_cambiados', label: 'Filtros cambiados' },
                  { field: 'bujias_cambiadas', label: 'Bujías cambiadas' },
                  { field: 'correa_cambiada', label: 'Correa cambiada' },
                ].map(({ field, label }) => (
                  <label key={field} className="flex items-center gap-3 p-3.5 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl cursor-pointer hover:border-orange-500/40 transition-colors">
                    <input type="checkbox" {...register(field as any)} className="w-5 h-5 accent-orange-600 cursor-pointer" />
                    <span className="text-sm text-slate-700 dark:text-dark-300">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">Refrigerante</label>
                <select {...register('refrigerante_nivel')} className="w-full bg-white dark:bg-dark-800 border border-slate-300 dark:border-dark-600 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors disabled:opacity-60">
                  <option value="ok">OK</option>
                  <option value="bajo">Bajo</option>
                  <option value="critico">Crítico</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">Batería</label>
                <select {...register('bateria_estado')} className="w-full bg-white dark:bg-dark-800 border border-slate-300 dark:border-dark-600 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors disabled:opacity-60">
                  <option value="ok">OK</option>
                  <option value="desgastada">Desgastada</option>
                  <option value="reemplazada">Reemplazada</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">Próximo Service</label>
              <input {...register('proxima_fecha')} type="date" className="w-full bg-white dark:bg-dark-800 border border-slate-300 dark:border-dark-600 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors disabled:opacity-60" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">Observaciones</label>
              <textarea
                {...register('notas')}
                rows={4}
                placeholder="Anotá novedades, piezas reemplazadas, recomendaciones..."
                className="w-full bg-white dark:bg-dark-800 border border-slate-300 dark:border-dark-600 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-dark-500 focus:outline-none focus:border-orange-500 transition-colors resize-none disabled:opacity-60"
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Fotos del service</p>
              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <AnimatePresence>
                    {photos.map((photo, i) => (
                      <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-dark-700">
                        <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                        {!locked && (
                          <button type="button" onClick={() => removePhoto(i)} className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-red-500 transition-colors">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
              {!locked && (
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => { if (fileInputRef.current) { fileInputRef.current.setAttribute('capture', 'environment'); fileInputRef.current.click(); } }} className="flex flex-col items-center justify-center gap-2 p-5 bg-white dark:bg-dark-800 border border-dashed border-slate-300 dark:border-dark-600 rounded-xl hover:border-orange-500 transition-colors text-slate-400 dark:text-dark-400 hover:text-orange-500">
                    <Camera className="w-6 h-6" /><span className="text-sm font-medium">Tomar foto</span>
                  </button>
                  <button type="button" onClick={() => { if (fileInputRef.current) { fileInputRef.current.removeAttribute('capture'); fileInputRef.current.click(); } }} className="flex flex-col items-center justify-center gap-2 p-5 bg-white dark:bg-dark-800 border border-dashed border-slate-300 dark:border-dark-600 rounded-xl hover:border-orange-500 transition-colors text-slate-400 dark:text-dark-400 hover:text-orange-500">
                    <Upload className="w-6 h-6" /><span className="text-sm font-medium">Subir archivo</span>
                  </button>
                </div>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
            </div>
          </fieldset>

          <AnimatePresence mode="wait">
            {!locked ? (
              <motion.div key="warn-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="flex gap-3 p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700 dark:text-dark-300 leading-relaxed">
                    Al guardar, este formulario queda <strong>bloqueado</strong> y no vas a poder modificarlo. Si te equivocaste en algo, avisá a Administración — ellos sí pueden corregirlo.
                  </p>
                </div>
                <Button type="submit" variant="primary" size="xl" fullWidth loading={submitting} icon={<CheckCircle className="w-5 h-5" />} className="text-base font-bold">
                  Guardar y cerrar service
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="locked-banner"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', damping: 18, stiffness: 220 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 rounded-xl">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring' }}>
                    <Lock className="w-5 h-5 text-green-500 shrink-0" />
                  </motion.div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Service completado{service.fecha_completado ? ` el ${format(parseISO(service.fecha_completado), "dd MMM yyyy, HH:mm", { locale: es })}` : ''}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-dark-400 mt-0.5">Bloqueado para edición. Solo Administración puede modificarlo.</p>
                  </div>
                </div>
                <Button type="button" variant="secondary" size="lg" fullWidth onClick={() => navigate('/service/agenda')}>
                  Volver a mi agenda
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </DashboardLayout>
  );
}
