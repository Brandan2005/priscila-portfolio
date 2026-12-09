// src/pages/private/service/NewService.tsx
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Camera, Upload, X, CheckCircle, AlertCircle, Loader2, Zap } from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../../context/AuthContext';
import { getGenerators, createService } from '../../../lib/firestore';
import { fileToDataUrl, compressImage } from '../../../lib/upload';
import type { Generator } from '../../../types';
import { format } from 'date-fns';

interface FormData {
  generator_id: string;
  fecha: string;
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

interface PhotoItem {
  file: File;
  preview: string;
  uploading?: boolean;
  url?: string;
}

export default function NewService() {
  const { appUser } = useAuth();
  const navigate = useNavigate();
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    defaultValues: {
      fecha: format(new Date(), 'yyyy-MM-dd'),
      tipo_servicio: 'Mantenimiento Preventivo',
      refrigerante_nivel: 'ok',
      bateria_estado: 'ok',
    },
  });

  useEffect(() => {
    getGenerators().then(setGenerators);
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      const preview = await fileToDataUrl(file);
      setPhotos((prev) => [...prev, { file, preview }]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePhoto = (i: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== i));
  };

  const onSubmit = async (data: FormData) => {
    if (!appUser?.uid) return;
    setSubmitting(true);
    setError('');

    try {
      // Upload photos (using data URLs for demo; replace with actual upload in prod)
      const urls: string[] = [];
      for (const photo of photos) {
        // In prod: const result = await uploadPhoto(photo.file); urls.push(result.url);
        // For demo/dev: use data URL
        urls.push(photo.preview);
      }

      const selectedGen = generators.find((g) => g.id === data.generator_id);

      await createService({
        generator_id: data.generator_id,
        generator_modelo: selectedGen?.modelo,
        tecnico_id: appUser.uid,
        tecnico_nombre: appUser.nombre,
        tecnico_ids: [appUser.uid],
        tecnico_nombres: [`${appUser.nombre} ${appUser.apellido || ''}`.trim()],
        cliente_id: selectedGen?.owner_id ?? '',
        fecha: data.fecha,
        estado: 'completado',
        tipo_servicio: data.tipo_servicio,
        horas_motor: Number(data.horas_motor),
        aceite_cambiado: data.aceite_cambiado ?? false,
        filtros_cambiados: data.filtros_cambiados ?? false,
        bujias_cambiadas: data.bujias_cambiadas ?? false,
        correa_cambiada: data.correa_cambiada ?? false,
        refrigerante_nivel: data.refrigerante_nivel,
        bateria_estado: data.bateria_estado,
        notas: data.notas,
        fotos_urls: urls,
        proxima_fecha: data.proxima_fecha,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      // Update generator hours
      if (selectedGen) {
        const { updateGenerator } = await import('../../../lib/firestore');
        await updateGenerator(data.generator_id, {
          horas_motor: Number(data.horas_motor),
          proxima_servicio: data.proxima_fecha,
          updated_at: new Date().toISOString(),
        });
      }

      setSuccess(true);
      setTimeout(() => navigate('/service'), 2000);
    } catch (err: any) {
      setError('Error al guardar el service. Intentá de nuevo.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <DashboardLayout>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center min-h-[60vh] text-center"
        >
          <div className="w-24 h-24 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center mb-6">
            <CheckCircle className="w-12 h-12 text-green-400" />
          </div>
          <h2 className="font-display font-bold text-3xl text-white mb-3">¡Service registrado!</h2>
          <p className="text-dark-400">Redirigiendo a tus trabajos...</p>
        </motion.div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="font-display font-bold text-2xl text-white">Nuevo Service</h1>
          <p className="text-dark-400 text-sm mt-1">Completá todos los campos del mantenimiento</p>
        </div>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Generator selector */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Generador *</label>
            <select
              {...register('generator_id', { required: 'Seleccioná un generador' })}
              className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white focus:outline-none focus:border-orange-600 transition-colors"
            >
              <option value="">-- Seleccionar equipo --</option>
              {generators.map((g) => (
                <option key={g.id} value={g.id}>{g.modelo} – {g.direccion}</option>
              ))}
            </select>
            {errors.generator_id && <p className="text-sm text-red-400 mt-1">{errors.generator_id.message}</p>}
          </div>

          {/* Date + tipo */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-white mb-2">Fecha *</label>
              <input
                {...register('fecha', { required: true })}
                type="date"
                className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white focus:outline-none focus:border-orange-600 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-white mb-2">Tipo</label>
              <select
                {...register('tipo_servicio')}
                className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white focus:outline-none focus:border-orange-600 transition-colors"
              >
                <option>Mantenimiento Preventivo</option>
                <option>Mantenimiento Correctivo</option>
                <option>Instalación</option>
                <option>Inspección</option>
                <option>Garantía</option>
              </select>
            </div>
          </div>

          {/* Horas motor */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Horas de Motor actuales</label>
            <input
              {...register('horas_motor', { valueAsNumber: true })}
              type="number"
              placeholder="ej. 1250"
              className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white placeholder-dark-500 focus:outline-none focus:border-orange-600 transition-colors"
            />
          </div>

          {/* Checklist – large checkboxes for field use */}
          <div>
            <p className="text-sm font-semibold text-white mb-3">Trabajos realizados</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { field: 'aceite_cambiado', label: '🔧 Aceite cambiado' },
                { field: 'filtros_cambiados', label: '🔵 Filtros cambiados' },
                { field: 'bujias_cambiadas', label: '⚡ Bujías cambiadas' },
                { field: 'correa_cambiada', label: '🔗 Correa cambiada' },
              ].map(({ field, label }) => (
                <label key={field} className="flex items-center gap-3 p-4 bg-dark-800 border border-dark-700 rounded-xl cursor-pointer hover:border-orange-600/40 transition-colors">
                  <input
                    type="checkbox"
                    {...register(field as any)}
                    className="w-6 h-6 accent-orange-600 cursor-pointer"
                  />
                  <span className="text-sm text-dark-300">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Status fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-white mb-2">Refrigerante</label>
              <select
                {...register('refrigerante_nivel')}
                className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white focus:outline-none focus:border-orange-600 transition-colors"
              >
                <option value="ok">✅ OK</option>
                <option value="bajo">⚠️ Bajo</option>
                <option value="critico">🚨 Crítico</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-white mb-2">Batería</label>
              <select
                {...register('bateria_estado')}
                className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white focus:outline-none focus:border-orange-600 transition-colors"
              >
                <option value="ok">✅ OK</option>
                <option value="desgastada">⚠️ Desgastada</option>
                <option value="reemplazada">🔋 Reemplazada</option>
              </select>
            </div>
          </div>

          {/* Next service date */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Próximo Service</label>
            <input
              {...register('proxima_fecha')}
              type="date"
              className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white focus:outline-none focus:border-orange-600 transition-colors"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Observaciones</label>
            <textarea
              {...register('notas')}
              rows={4}
              placeholder="Anotá novedades, piezas reemplazadas, recomendaciones..."
              className="w-full bg-dark-800 border border-dark-600 rounded-xl px-4 py-4 text-base text-white placeholder-dark-500 focus:outline-none focus:border-orange-600 transition-colors resize-none"
            />
          </div>

          {/* Photo upload */}
          <div>
            <p className="text-sm font-semibold text-white mb-3">Fotos del servicio</p>

            {/* Previews */}
            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                <AnimatePresence>
                  {photos.map((photo, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative aspect-square rounded-xl overflow-hidden bg-dark-700"
                    >
                      <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(i)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-red-500 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Upload buttons – large for mobile */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.setAttribute('capture', 'environment');
                    fileInputRef.current.click();
                  }
                }}
                className="flex flex-col items-center justify-center gap-2 p-5 bg-dark-800 border border-dashed border-dark-600 rounded-xl hover:border-orange-600 transition-colors text-dark-400 hover:text-orange-500"
              >
                <Camera className="w-7 h-7" />
                <span className="text-sm font-medium">Tomar foto</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.removeAttribute('capture');
                    fileInputRef.current.click();
                  }
                }}
                className="flex flex-col items-center justify-center gap-2 p-5 bg-dark-800 border border-dashed border-dark-600 rounded-xl hover:border-orange-600 transition-colors text-dark-400 hover:text-orange-500"
              >
                <Upload className="w-7 h-7" />
                <span className="text-sm font-medium">Subir archivo</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Submit */}
          <div className="pt-4">
            <Button
              type="submit"
              variant="primary"
              size="xl"
              fullWidth
              loading={submitting}
              icon={<CheckCircle className="w-5 h-5" />}
              className="text-base font-bold"
            >
              Guardar Service
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
