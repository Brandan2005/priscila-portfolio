import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { Lock, Mail, Loader2, Zap, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!isFirebaseConfigured) {
      // If Firebase is not configured with valid keys, authenticate via Demo mode
      localStorage.setItem('bluetti_demo_admin', 'true');
      setTimeout(() => {
        setLoading(false);
        navigate('/gestion-interna');
      }, 400);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem('bluetti_demo_admin', 'true');
      navigate('/gestion-interna');
    } catch (err: any) {
      if (err.code === 'auth/api-key-not-valid' || err.message?.includes('api-key-not-valid')) {
        setError('La API Key de Firebase no es válida. Revisa las variables en tu archivo .env');
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Credenciales incorrectas. Verifica tu email y contraseña.');
      } else {
        setError(err.message || 'Error al iniciar sesión');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = () => {
    localStorage.setItem('bluetti_demo_admin', 'true');
    navigate('/gestion-interna');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
      {/* Background decoration */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,112,224,0.06) 0%, transparent 70%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8 relative z-10"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center mb-3 shadow-sm">
            <Zap className="w-6 h-6 text-brand-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">AdminPanel</h2>
          <p className="text-slate-500 text-sm mt-0.5">Ingresá tus credenciales para continuar</p>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-800">Modo Demo / Sin Firebase Configurado</p>
                <p className="text-amber-700/90 mt-0.5 leading-relaxed">
                  Para conectar con tu base de datos real, creá el archivo <code className="bg-amber-100/80 px-1 py-0.5 rounded font-mono text-[11px]">.env</code> con las claves de Firebase (ver <code className="bg-amber-100/80 px-1 py-0.5 rounded font-mono text-[11px]">.env.example</code>).
                </p>
                <button
                  type="button"
                  onClick={handleDemoAccess}
                  className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs transition-colors shadow-sm"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Acceder directamente en Modo Demo
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 text-sm
                           focus:border-brand-400 focus:ring-1 focus:ring-brand-400 outline-none transition-all shadow-sm text-slate-900 bg-white"
                placeholder="admin@bluettiar.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 text-sm
                           focus:border-brand-400 focus:ring-1 focus:ring-brand-400 outline-none transition-all shadow-sm text-slate-900 bg-white"
                placeholder="••••••••"
              />
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs text-center"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 py-3.5 rounded-xl bg-brand-500 text-white font-semibold text-sm
                       hover:bg-brand-600 active:bg-brand-700 transition-all shadow-md
                       flex items-center justify-center gap-2 disabled:opacity-70 disabled:shadow-none"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Ingresando...
              </>
            ) : (
              'Iniciar sesión'
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage;
