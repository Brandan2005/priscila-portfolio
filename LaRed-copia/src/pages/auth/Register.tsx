// src/pages/auth/Register.tsx
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Zap, Eye, EyeOff, ArrowLeft, AlertCircle, Mail, Lock, Phone, MapPin } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { getPendingUserByEmail, updateUser } from '../../lib/firestore';
import { ensureRolePointer } from '../../lib/roleSync';
import { Button } from '../../components/ui/Button';
import { useGeoref } from '../../hooks/useGeoref';
import { CustomSelect } from '../../components/ui/CustomSelect';

const schema = z.object({
  nombre: z.string().min(2, 'El nombre es requerido'),
  apellido: z.string().min(2, 'El apellido es requerido'),
  email: z.string().email('Email inválido'),
  telefono: z.string().min(8, 'Teléfono inválido'),
  direccion_provincia: z.string().min(2, 'Provincia requerida'),
  direccion_barrio: z.string().min(2, 'Barrio requerido'),
  direccion_calle: z.string().min(4, 'Dirección requerida'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [emailInUse, setEmailInUse] = useState(false);

  const from = (location.state as any)?.from?.pathname ?? '/cliente';

  const { register, handleSubmit, formState: { errors, isSubmitting }, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { provincias, municipios, loadMunicipios, checkCobertura, fueraDeCobertura, loadingProvincias, loadingMunicipios } = useGeoref();

  const provinciaValue = watch('direccion_provincia');
  const barrioValue = watch('direccion_barrio');

  React.useEffect(() => {
    loadMunicipios(provinciaValue);
  }, [provinciaValue]);

  React.useEffect(() => {
    checkCobertura(provinciaValue, barrioValue);
  }, [provinciaValue, barrioValue]);

  const onSubmit = async (data: FormData) => {
    setError('');
    setEmailInUse(false);
    try {
      // 1. Creamos la cuenta en Firebase Auth. Va primero porque las reglas de Firestore
      // solo dejan buscar la invitación pendiente a alguien con sesión (y solo la de su email).
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      try {
        // 2. Buscamos el perfil pendiente que armó el admin con ese email
        const pendingUser = await getPendingUserByEmail(data.email);

        if (!pendingUser) {
          await user.delete();
          setError('No se encontró una cuenta pre-registrada con este email. Por favor, contactá a la administración para que te den de alta.');
          return;
        }

        // 3. Vinculamos el authUid, activamos la cuenta y guardamos los nuevos datos
        await updateUser(pendingUser.uid, {
          auth_uid: user.uid,
          estado: 'activo',
          nombre: data.nombre,
          apellido: data.apellido,
          telefono: data.telefono,
          direccion_provincia: data.direccion_provincia,
          direccion_barrio: data.direccion_barrio,
          direccion_calle: data.direccion_calle,
        });

        // 4. Registramos el puntero de rol y recargamos: así la sesión arranca ya con el
        // perfil activo (si no, queda el estado anterior a la activación hasta el próximo ingreso).
        await ensureRolePointer(user.uid, pendingUser.uid);
      } catch (inner) {
        // No dejamos una cuenta de Auth a medias: así puede volver a intentarlo.
        await user.delete().catch(() => {});
        throw inner;
      }
      window.location.replace(from);
    } catch (err: any) {
      if (err?.code === 'auth/email-already-in-use') {
        setEmailInUse(true);
      } else {
        setError('Ocurrió un error al crear la cuenta. Intentá de nuevo.');
      }
    }
  };

  const inputCls = "w-full bg-dark-700 border border-dark-600 rounded-xl px-4 py-3 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-orange-600 transition-colors";

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[400px] bg-orange-600/6 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-xl"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-dark-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver al sitio
        </Link>

        <div className="bg-dark-800 border border-dark-700 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6 sm:mb-8">
            <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-600/25">
              <Zap className="w-6 h-6 text-white" fill="currentColor" />
            </div>
            <div>
              <p className="font-display font-bold text-xl text-white">La <span className="text-orange-500">Red</span></p>
              <p className="text-xs text-dark-500">Registro de Cliente</p>
            </div>
          </div>

          <h1 className="font-display font-bold text-2xl text-white mb-2">Completá tus datos</h1>
          <p className="text-sm text-dark-400 mb-6">Ingresá la información para activar tu cuenta.</p>

          {emailInUse ? (
             <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6">
               <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
               <div>
                 <p className="text-sm font-semibold text-red-400 mb-1">Cuenta ya registrada</p>
                 <p className="text-xs text-red-300 mb-3">Ya existe una cuenta registrada con este correo electrónico. Por favor, iniciá sesión.</p>
                 <Link to="/login">
                   <Button variant="danger" size="sm">Ir a Iniciar Sesión</Button>
                 </Link>
               </div>
             </div>
          ) : (
            <>
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl mb-6">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <p className="text-xs text-red-400">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Datos Personales */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Nombre</label>
                    <input {...register('nombre')} placeholder="Juan" className={inputCls} />
                    {errors.nombre && <p className="text-xs text-red-400 mt-1">{errors.nombre.message}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Apellido</label>
                    <input {...register('apellido')} placeholder="Pérez" className={inputCls} />
                    {errors.apellido && <p className="text-xs text-red-400 mt-1">{errors.apellido.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                      <input type="email" {...register('email')} placeholder="tu@email.com" className={`${inputCls} pl-10`} />
                    </div>
                    {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Teléfono</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                      <input {...register('telefono')} placeholder="11 2345-6789" className={`${inputCls} pl-10`} />
                    </div>
                    {errors.telefono && <p className="text-xs text-red-400 mt-1">{errors.telefono.message}</p>}
                  </div>
                </div>

                <hr className="border-dark-700 my-2" />

                {/* Dirección */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Provincia / Zona</label>
                    <CustomSelect 
                      value={provinciaValue || ''}
                      onChange={(val) => {
                        setValue('direccion_provincia', val, { shouldValidate: true });
                        setValue('direccion_barrio', ''); // Reset barrio when provincia changes
                      }}
                      options={provincias.map(p => ({ value: p.nombre, label: p.nombre }))}
                      disabled={loadingProvincias}
                    />
                    {errors.direccion_provincia && <p className="text-xs text-red-400 mt-1">{errors.direccion_provincia.message}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Barrio / Ciudad</label>
                    <CustomSelect 
                      value={barrioValue || ''}
                      onChange={(val) => setValue('direccion_barrio', val, { shouldValidate: true })}
                      options={municipios.map(m => ({ value: m.nombre, label: m.nombre }))}
                      disabled={loadingMunicipios || municipios.length === 0}
                      placeholder={loadingMunicipios ? "Cargando..." : "Seleccionar..."}
                    />
                    {errors.direccion_barrio && <p className="text-xs text-red-400 mt-1">{errors.direccion_barrio.message}</p>}
                  </div>
                </div>

                {fueraDeCobertura && (
                  <div className="flex items-start gap-2 p-3 bg-orange-500/10 border border-orange-500/30 rounded-xl mt-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-orange-300">
                      Atención: Actualmente no ofrecemos servicios técnicos presenciales en esta zona, pero podés registrarte para gestionar y visualizar tus equipos.
                    </p>
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Calle y Altura</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                    <input {...register('direccion_calle')} placeholder="Av. Corrientes 1234" className={`${inputCls} pl-10`} />
                  </div>
                  {errors.direccion_calle && <p className="text-xs text-red-400 mt-1">{errors.direccion_calle.message}</p>}
                </div>

                <hr className="border-dark-700 my-2" />

                {/* Contraseña */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Contraseña</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        {...register('password')}
                        placeholder="••••••••"
                        className={`${inputCls} pl-10 pr-10`}
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-medium text-dark-300 mb-1.5 block">Confirmar Contraseña</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        {...register('confirmPassword')}
                        placeholder="••••••••"
                        className={`${inputCls} pl-10 pr-10`}
                      />
                    </div>
                    {errors.confirmPassword && <p className="text-xs text-red-400 mt-1">{errors.confirmPassword.message}</p>}
                  </div>
                </div>

                <div className="pt-2">
                  <Button type="submit" variant="primary" size="lg" fullWidth loading={isSubmitting}>
                    Crear cuenta
                  </Button>
                </div>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-dark-400">
                  ¿Ya tenés cuenta?{' '}
                  <Link to="/login" className="text-orange-500 hover:text-orange-400 font-medium transition-colors">
                    Iniciá sesión
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
