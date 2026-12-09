// src/pages/private/client/ClientProfile.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Lock, Shield, MapPin, Phone, AlertCircle, Eye, EyeOff, Save, CheckCircle } from 'lucide-react';
import { updateEmail, updatePassword } from 'firebase/auth';
import { auth } from '../../../lib/firebase';
import { updateUser } from '../../../lib/firestore';
import { Button } from '../../../components/ui/Button';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Modal } from '../../../components/ui/Modal';
import { useGeoref } from '../../../hooks/useGeoref';
import { CustomSelect } from '../../../components/ui/CustomSelect';

const generalSchema = z.object({
  nombre: z.string().min(2, 'El nombre es requerido'),
  apellido: z.string().min(2, 'El apellido es requerido'),
  telefono: z.string().min(8, 'Teléfono inválido'),
  direccion_provincia: z.string().min(2, 'Provincia requerida'),
  direccion_barrio: z.string().min(2, 'Barrio requerido'),
  direccion_calle: z.string().min(4, 'Dirección requerida'),
});

const emailSchema = z.object({
  newEmail: z.string().email('Email inválido')
});

const passwordSchema = z.object({
  newPassword: z.string().min(6, 'Debe tener al menos 6 caracteres'),
  confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
});

type GeneralData = z.infer<typeof generalSchema>;
type EmailData = z.infer<typeof emailSchema>;
type PasswordData = z.infer<typeof passwordSchema>;

export default function ClientProfile() {
  const { appUser, logout } = useAuth();
  
  const [generalSuccess, setGeneralSuccess] = useState('');
  
  // Modals state
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [authErrorModal, setAuthErrorModal] = useState(false);
  
  // Forms
  const { register: regGeneral, handleSubmit: handleGeneralSubmit, formState: { errors: errGeneral, isSubmitting: subGeneral }, reset: resetGeneral, watch, setValue: setGeneralValue } = useForm<GeneralData>({ resolver: zodResolver(generalSchema) });
  const { register: regEmail, handleSubmit: handleEmailSubmit, formState: { errors: errEmail, isSubmitting: subEmail }, getValues: getEmailValues, reset: resetEmail } = useForm<EmailData>({ resolver: zodResolver(emailSchema) });
  const { register: regPass, handleSubmit: handlePassSubmit, formState: { errors: errPass, isSubmitting: subPass }, getValues: getPassValues, reset: resetPass } = useForm<PasswordData>({ resolver: zodResolver(passwordSchema) });

  const [showPass1, setShowPass1] = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  
  const { provincias, municipios, loadMunicipios, checkCobertura, fueraDeCobertura, loadingProvincias, loadingMunicipios } = useGeoref();

  const provinciaValue = watch('direccion_provincia');
  const barrioValue = watch('direccion_barrio');

  useEffect(() => {
    loadMunicipios(provinciaValue);
  }, [provinciaValue]);

  useEffect(() => {
    checkCobertura(provinciaValue, barrioValue);
  }, [provinciaValue, barrioValue]);

  const normalizeProvincia = (prov: string) => {
    if (!prov) return '';
    if (prov.toUpperCase() === 'CABA') return 'Ciudad Autónoma de Buenos Aires';
    if (prov.includes('Buenos Aires (GBA)') || prov.includes('Buenos Aires (Interior)')) return 'Buenos Aires';
    return prov;
  };

  useEffect(() => {
    if (appUser) {
      // Re-run reset when provinces are loaded to ensure match and normalize legacy data
      const normalizedProv = normalizeProvincia(appUser.direccion_provincia || '');
      
      resetGeneral({
        nombre: appUser.nombre || '',
        apellido: appUser.apellido || '',
        telefono: appUser.telefono || '',
        direccion_provincia: normalizedProv,
        direccion_barrio: appUser.direccion_barrio || '',
        direccion_calle: appUser.direccion_calle || '',
      });
      resetEmail({ newEmail: appUser.email || '' });
    }
  }, [appUser, provincias.length, resetGeneral, resetEmail]);

  const onUpdateGeneral = async (data: GeneralData) => {
    setGeneralSuccess('');
    try {
      if (appUser) {
        await updateUser(appUser.uid, {
          nombre: data.nombre,
          apellido: data.apellido,
          telefono: data.telefono,
          direccion_provincia: data.direccion_provincia,
          direccion_barrio: data.direccion_barrio,
          direccion_calle: data.direccion_calle
        });
        setGeneralSuccess('Datos actualizados correctamente.');
        setTimeout(() => setGeneralSuccess(''), 3000);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const confirmEmailChange = async () => {
    try {
      const { newEmail } = getEmailValues();
      if (auth.currentUser && appUser) {
        await updateEmail(auth.currentUser, newEmail);
        await updateUser(appUser.uid, { email: newEmail });
        setShowEmailModal(false);
        resetEmail({ newEmail });
        alert('Email actualizado exitosamente.');
      }
    } catch (error: any) {
      console.error(error);
      setShowEmailModal(false);
      if (error.code === 'auth/requires-recent-login') {
        setAuthErrorModal(true);
      } else {
        alert('Ocurrió un error al actualizar el email.');
      }
    }
  };

  const confirmPasswordChange = async () => {
    try {
      const { newPassword } = getPassValues();
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        setShowPasswordModal(false);
        resetPass();
        alert('Contraseña actualizada exitosamente.');
      }
    } catch (error: any) {
      console.error(error);
      setShowPasswordModal(false);
      if (error.code === 'auth/requires-recent-login') {
        setAuthErrorModal(true);
      } else {
        alert('Ocurrió un error al actualizar la contraseña.');
      }
    }
  };

  const inputCls = "w-full bg-white dark:bg-dark-800 border border-slate-300 dark:border-dark-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors";

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-8 pb-12">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white mb-2">Mi Perfil</h1>
          <p className="text-slate-500 dark:text-dark-400">Gestioná tu información personal y credenciales de acceso de forma segura.</p>
        </div>

        {/* 1. Datos Generales */}
        <div className="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <User className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Datos Generales</h2>
          </div>

          {generalSuccess && (
            <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-xl mb-6">
              <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
              <p className="text-sm text-green-400">{generalSuccess}</p>
            </div>
          )}

          <form onSubmit={handleGeneralSubmit(onUpdateGeneral)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Nombre</label>
                <input {...regGeneral('nombre')} className={inputCls} />
                {errGeneral.nombre && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errGeneral.nombre.message}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Apellido</label>
                <input {...regGeneral('apellido')} className={inputCls} />
                {errGeneral.apellido && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errGeneral.apellido.message}</p>}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Teléfono</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-500" />
                <input {...regGeneral('telefono')} className={`${inputCls} pl-10`} />
              </div>
              {errGeneral.telefono && <p className="text-xs text-red-400 mt-1">{errGeneral.telefono.message}</p>}
            </div>

            <hr className="border-slate-200 dark:border-dark-700 my-4" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Provincia / Zona</label>
                <CustomSelect 
                  value={provinciaValue || ''}
                  onChange={(val) => {
                    setGeneralValue('direccion_provincia', val, { shouldValidate: true });
                    setGeneralValue('direccion_barrio', ''); // Reset barrio when provincia changes
                  }}
                  options={provincias.map(p => ({ value: p.nombre, label: p.nombre }))}
                  disabled={loadingProvincias}
                  variant="adaptive"
                />
                {errGeneral.direccion_provincia && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errGeneral.direccion_provincia.message}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Barrio / Ciudad</label>
                <CustomSelect 
                  value={barrioValue || ''}
                  onChange={(val) => setGeneralValue('direccion_barrio', val, { shouldValidate: true })}
                  options={municipios.map(m => ({ value: m.nombre, label: m.nombre }))}
                  disabled={loadingMunicipios || municipios.length === 0}
                  placeholder={loadingMunicipios ? "Cargando..." : "Seleccionar..."}
                  variant="adaptive"
                />
                {errGeneral.direccion_barrio && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errGeneral.direccion_barrio.message}</p>}
              </div>
            </div>

            {fueraDeCobertura && (
              <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30 rounded-xl">
                <AlertCircle className="w-4 h-4 text-orange-500 dark:text-orange-400 shrink-0 mt-0.5" />
                <p className="text-xs text-orange-800 dark:text-orange-300">
                  Atención: Actualmente no ofrecemos servicios técnicos presenciales en esta zona, pero podés registrarte para gestionar y visualizar tus equipos.
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Calle y Altura</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-500" />
                <input {...regGeneral('direccion_calle')} className={`${inputCls} pl-10`} />
              </div>
              {errGeneral.direccion_calle && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errGeneral.direccion_calle.message}</p>}
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="primary" loading={subGeneral} icon={<Save className="w-4 h-4" />}>
                Guardar Cambios
              </Button>
            </div>
          </form>
        </div>

        {/* 2. Configuración de Acceso */}
        <div className="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-700 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Seguridad y Acceso</h2>
          </div>

          <div className="space-y-8">
            {/* Email Form */}
            <form onSubmit={handleEmailSubmit(() => setShowEmailModal(true))} className="space-y-4 border-b border-slate-200 dark:border-dark-700 pb-8">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Correo Electrónico Actual</label>
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-500" />
                    <input value={appUser?.email} disabled className={`${inputCls} pl-10 opacity-70`} />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Nuevo Correo Electrónico</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-500" />
                  <input {...regEmail('newEmail')} placeholder="nuevo@email.com" className={`${inputCls} pl-10`} />
                </div>
                {errEmail.newEmail && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errEmail.newEmail.message}</p>}
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="outline" loading={subEmail}>Actualizar Email</Button>
              </div>
            </form>

            {/* Password Form */}
            <form onSubmit={handlePassSubmit(() => setShowPasswordModal(true))} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Nueva Contraseña</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-500" />
                    <input
                      type={showPass1 ? 'text' : 'password'}
                      {...regPass('newPassword')}
                      placeholder="••••••••"
                      className={`${inputCls} pl-10 pr-10`}
                    />
                    <button type="button" onClick={() => setShowPass1(!showPass1)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-400 hover:text-slate-600 dark:hover:text-white">
                      {showPass1 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errPass.newPassword && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errPass.newPassword.message}</p>}
                </div>
                
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-dark-300 mb-1.5 block">Confirmar Contraseña</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-500" />
                    <input
                      type={showPass2 ? 'text' : 'password'}
                      {...regPass('confirmPassword')}
                      placeholder="••••••••"
                      className={`${inputCls} pl-10 pr-10`}
                    />
                    <button type="button" onClick={() => setShowPass2(!showPass2)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-400 hover:text-slate-600 dark:hover:text-white">
                      {showPass2 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errPass.confirmPassword && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errPass.confirmPassword.message}</p>}
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" variant="outline" loading={subPass}>Cambiar Contraseña</Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Modales de Confirmación y Errores */}
      
      {/* Modal: Email */}
      <Modal isOpen={showEmailModal} onClose={() => setShowEmailModal(false)} title="Actualizar Email">
        <p className="text-dark-300 text-sm mb-6">
          ¿Estás seguro que querés cambiar tu correo electrónico de acceso? Se te requerirá usar este nuevo correo en tu próximo inicio de sesión.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => setShowEmailModal(false)}>Cancelar</Button>
          <Button variant="primary" onClick={confirmEmailChange}>Sí, cambiar email</Button>
        </div>
      </Modal>

      {/* Modal: Password */}
      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Cambiar Contraseña">
        <p className="text-dark-300 text-sm mb-6">
          ¿Estás seguro que querés cambiar tu contraseña?
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => setShowPasswordModal(false)}>Cancelar</Button>
          <Button variant="primary" onClick={confirmPasswordChange}>Sí, cambiar contraseña</Button>
        </div>
      </Modal>

      {/* Modal: Auth Error (Recent Login Required) */}
      <Modal isOpen={authErrorModal} onClose={() => setAuthErrorModal(false)} title="Seguridad de la Cuenta">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <p className="text-white font-medium mb-1">Sesión caducada para acciones críticas</p>
            <p className="text-dark-300 text-sm">
              Por seguridad, tu sesión ha caducado para realizar cambios sensibles (email o contraseña). 
              Cerrá sesión y volvé a ingresar con tu contraseña actual para confirmar tu identidad.
            </p>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => setAuthErrorModal(false)}>Entendido</Button>
          <Button variant="danger" onClick={logout}>Cerrar Sesión Ahora</Button>
        </div>
      </Modal>

    </DashboardLayout>
  );
}
