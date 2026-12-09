// src/pages/auth/Login.tsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Zap, Eye, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});
type FormData = z.infer<typeof schema>;

const TEST_USERS: Record<string, { rol: 'admin' | 'cliente' | 'service'; nombre: string; apellido: string; uid: string }> = {
  'admin@lared.com': { uid: 'admin_test', rol: 'admin', nombre: 'Admin', apellido: 'Prueba' },
  'tecnico@lared.com': { uid: 'tecnico_test', rol: 'service', nombre: 'Técnico', apellido: 'Prueba' },
  'cliente@prueba.com': { uid: 'cliente_test', rol: 'cliente', nombre: 'Cliente', apellido: 'Prueba' },
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const from = (location.state as any)?.from?.pathname ?? '/';

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError('');
    const emailClean = data.email.toLowerCase().trim();
    try {
      try {
        await login(emailClean, data.password);
      } catch (loginErr: any) {
        // Auto-provision test accounts if they don't exist yet in Firebase Auth
        const testUser = TEST_USERS[emailClean];
        if (testUser && (loginErr?.code === 'auth/invalid-credential' || loginErr?.code === 'auth/user-not-found' || loginErr?.code === 'auth/wrong-password')) {
          try {
            const cred = await createUserWithEmailAndPassword(auth, emailClean, data.password);
            const { createUser } = await import('../../lib/firestore');
            await createUser(testUser.uid, {
              email: emailClean,
              nombre: testUser.nombre,
              apellido: testUser.apellido,
              rol: testUser.rol,
              estado: 'activo',
              auth_uid: cred.user.uid,
            });
          } catch (createErr) {
            throw loginErr;
          }
        } else {
          throw loginErr;
        }
      }
      
      if (from && from !== '/') {
        navigate(from, { replace: true });
        return;
      }

      // Role based redirection
      const { getUserByAuthUid } = await import('../../lib/firestore');
      const currentUser = auth.currentUser;
      const dbUser = currentUser ? await getUserByAuthUid(currentUser.uid) : null;
      
      if (dbUser?.rol === 'admin') navigate('/admin', { replace: true });
      else if (dbUser?.rol === 'service') navigate('/service', { replace: true });
      else if (dbUser?.rol === 'cliente') navigate('/cliente', { replace: true });
      else navigate('/', { replace: true });
    } catch (err: any) {
      const msg = err?.code === 'auth/invalid-credential' || err?.code === 'auth/wrong-password' || err?.code === 'auth/user-not-found'
        ? 'Email o contraseña incorrectos'
        : 'Error al iniciar sesión. Intentá de nuevo.';
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[400px] bg-orange-600/6 blur-[100px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.02]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        {/* Back link */}
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-dark-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver al sitio
        </Link>

        {/* Card */}
        <div className="bg-dark-800 border border-dark-700 rounded-2xl p-8">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-600/25">
              <Zap className="w-6 h-6 text-white" fill="currentColor" />
            </div>
            <div>
              <p className="font-display font-bold text-xl text-white">La <span className="text-orange-500">Red</span></p>
              <p className="text-xs text-dark-500">Portal de acceso</p>
            </div>
          </div>

          <h1 className="font-display font-bold text-2xl text-white mb-2">Bienvenido</h1>
          <p className="text-sm text-dark-400 mb-8">Ingresá con tu cuenta para acceder al panel.</p>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Email</label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                className="w-full bg-dark-700 border border-dark-600 rounded-xl px-4 py-3 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-orange-600 transition-colors"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-dark-300">Contraseña</label>
                <Link to="/forgot-password" className="text-xs text-orange-500 hover:text-orange-400 transition-colors">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full bg-dark-700 border border-dark-600 rounded-xl px-4 py-3 pr-12 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-orange-600 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={isSubmitting}>
              Ingresar
            </Button>
          </form>

          <p className="text-xs text-dark-500 text-center mt-6">
            ¿No tenés cuenta? <Link to="/register" className="text-orange-500 hover:text-orange-400">Registrate acá</Link>
          </p>

          {/* Cuentas de prueba para acceso en 1-click */}
          <div className="mt-6 pt-6 border-t border-dark-700">
            <p className="text-xs text-dark-400 font-medium mb-3 text-center">Acceso rápido para pruebas:</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setValue('email', 'admin@lared.com');
                  setValue('password', '123456');
                }}
                className="p-2.5 rounded-xl bg-dark-700/60 hover:bg-dark-700 border border-dark-600/60 hover:border-orange-500/40 text-xs transition-all text-center group"
              >
                <span className="block font-bold text-orange-400 group-hover:text-orange-300">Admin</span>
                <span className="text-[10px] text-dark-400 block mt-0.5">123456</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setValue('email', 'tecnico@lared.com');
                  setValue('password', '123456');
                }}
                className="p-2.5 rounded-xl bg-dark-700/60 hover:bg-dark-700 border border-dark-600/60 hover:border-green-500/40 text-xs transition-all text-center group"
              >
                <span className="block font-bold text-green-400 group-hover:text-green-300">Técnico</span>
                <span className="text-[10px] text-dark-400 block mt-0.5">123456</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setValue('email', 'cliente@prueba.com');
                  setValue('password', '123456');
                }}
                className="p-2.5 rounded-xl bg-dark-700/60 hover:bg-dark-700 border border-dark-600/60 hover:border-blue-500/40 text-xs transition-all text-center group"
              >
                <span className="block font-bold text-blue-400 group-hover:text-blue-300">Cliente</span>
                <span className="text-[10px] text-dark-400 block mt-0.5">123456</span>
              </button>
            </div>
          </div>

          {/* Botón para poblar la base de datos y crear cuentas en Auth */}
        </div>
      </motion.div>
    </div>
  );
}
