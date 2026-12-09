// src/pages/public/Contacto.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle, Clock } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/ui/Button';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const WHATSAPP_NUMBER = "5491162065380";

const schema = z.object({
  nombre: z.string().min(2, 'Nombre muy corto'),
  email: z.string().email('Email inválido'),
  telefono: z.string().min(8, 'Teléfono inválido'),
  tipo_consulta: z.enum(['compra', 'mantenimiento', 'garantia', 'otro']),
  mensaje: z.string().min(10, 'El mensaje debe tener al menos 10 caracteres'),
});

type FormData = z.infer<typeof schema>;

const CONTACT_INFO = [
  { icon: <Phone className="w-5 h-5" />, label: 'Teléfono', value: '+54 11 6206-5380', href: 'tel:+541162065380' },
  { icon: <Mail className="w-5 h-5" />, label: 'Email', value: 'info@lared.com', href: 'mailto:info@lared.com' },
  { icon: <MessageCircle className="w-5 h-5" />, label: 'WhatsApp', value: '+54 11 6206-5380', href: 'https://web.whatsapp.com/send?phone=5491162065380' },
  { icon: <MapPin className="w-5 h-5" />, label: 'Ubicación', value: 'Buenos Aires, Argentina', href: '#' },
];

export default function Contacto() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: '',
      email: '',
      telefono: '',
      tipo_consulta: 'compra',
      mensaje: '',
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setSubmitting(true);
    try {
      // Paso 1: Guardar en Firebase (mensajes_web)
      await addDoc(collection(db, 'mensajes_web'), {
        nombre: data.nombre,
        email: data.email,
        telefono: data.telefono,
        tipoConsulta: data.tipo_consulta,
        mensaje: data.mensaje,
        createdAt: serverTimestamp()
      });

      // Paso 2: Formateo de Texto (Sin Emojis)
      const texto = `Nueva consulta desde la web:
Nombre: ${data.nombre}
Email: ${data.email}
Teléfono: ${data.telefono}
Tipo: ${data.tipo_consulta}
Mensaje: ${data.mensaje}`;

      // Paso 3: Redirección a WhatsApp
      const textoCodificado = encodeURIComponent(texto);
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${textoCodificado}`, '_blank');

      setSubmitted(true);
      reset();
    } catch (err) {
      console.error("Error al enviar el formulario:", err);
      alert('Error al enviar. Por favor reintentá.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Header */}
      <div className="pt-32 pb-16 px-4 sm:px-6 text-center relative overflow-hidden bg-white border-b border-slate-200">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-orange-500/10 blur-[100px] rounded-full pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <span className="text-orange-500 text-sm font-bold uppercase tracking-wider">Contacto</span>
          <h1 className="font-display font-bold text-4xl lg:text-6xl text-slate-900 mt-4 mb-4">
            Hablemos de tu<br />
            <span className="text-orange-500">proyecto</span>
          </h1>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Respondemos consultas en menos de 2 horas en horario laboral.
          </p>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-16 items-start">
          {/* Left: Contact info */}
          <div className="lg:col-span-2 space-y-4">
            {CONTACT_INFO.map((item, i) => (
              <motion.a
                key={item.label}
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4 p-5 bg-white border border-slate-200 rounded-2xl hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 text-orange-500 flex items-center justify-center shrink-0 group-hover:bg-orange-500 group-hover:text-white transition-all">
                  {item.icon}
                </div>
                <div className="pt-1">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">{item.label}</p>
                  <p className="text-base font-bold text-slate-900">{item.value}</p>
                </div>
              </motion.a>
            ))}

            {/* Horario */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-start gap-4 p-6 bg-orange-50 border border-orange-100 rounded-2xl mt-8 shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-white text-orange-500 shadow-sm flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="pt-1">
                <p className="text-xs text-orange-800/60 mb-1 uppercase tracking-wider font-semibold">Horario de atención</p>
                <p className="text-base font-bold text-orange-950">Lun – Vie: 9:00 a 18:00</p>
                <p className="text-xs font-semibold text-orange-600 mt-2 bg-white px-3 py-1 rounded-full inline-block shadow-sm">Urgencias técnicas 24/7</p>
              </div>
            </motion.div>
          </div>

          {/* Right: Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 bg-white border border-slate-200 shadow-xl shadow-slate-200/50 rounded-[2rem] p-8 lg:p-10 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-16 text-center relative z-10"
                >
                  <div className="w-24 h-24 rounded-full bg-green-50 flex items-center justify-center mb-6 border-8 border-white shadow-xl">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <h3 className="font-display font-bold text-3xl text-slate-900 mb-3">¡Consulta enviada!</h3>
                  <p className="text-slate-600 max-w-sm mb-8">Te respondemos en menos de 2 horas en horario laboral. Revisá tu bandeja de entrada.</p>
                  <Button variant="secondary" size="lg" onClick={() => setSubmitted(false)} className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50">
                    Enviar otra consulta
                  </Button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-6 relative z-10"
                >
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">Nombre completo *</label>
                      <input
                        {...register('nombre')}
                        placeholder="Juan García"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                      />
                      {errors.nombre && <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.nombre.message}</p>}
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">Email *</label>
                      <input
                        {...register('email')}
                        type="email"
                        placeholder="juan@empresa.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                      />
                      {errors.email && <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">Teléfono *</label>
                      <input
                        {...register('telefono')}
                        placeholder="+54 11 ..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                      />
                      {errors.telefono && <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.telefono.message}</p>}
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">Tipo de consulta *</label>
                      <select
                        {...register('tipo_consulta')}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all cursor-pointer appearance-none"
                      >
                        <option value="compra">Compra de equipo</option>
                        <option value="mantenimiento">Mantenimiento</option>
                        <option value="garantia">Garantía</option>
                        <option value="otro">Otro</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">Mensaje *</label>
                    <textarea
                      {...register('mensaje')}
                      rows={5}
                      placeholder="Contanos sobre tu proyecto, qué potencia necesitás, dónde está ubicado..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all resize-none"
                    />
                    {errors.mensaje && <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.mensaje.message}</p>}
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={submitting}
                    icon={<Send className="w-4 h-4" />}
                    className="h-14 text-base"
                  >
                    Enviar consulta
                  </Button>

                  <p className="text-xs text-slate-500 text-center font-medium">
                    Tu información es confidencial y nunca será compartida con terceros.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
