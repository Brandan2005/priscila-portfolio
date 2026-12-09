// src/pages/private/admin/AdminClientes.tsx
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Mail, Phone, Send, Search, Edit2, AlertCircle, PhoneForwarded, Zap, MapPin, ChevronRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { useAuth } from '../../../context/AuthContext';
import { getUsers, getGenerators, createUser, updateUser } from '../../../lib/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import type { AppUser, Generator } from '../../../types';
import { PROVINCIAS, getBafriosByProvincia } from '../../../data/argentina-locations';

// ─── Schemas ──────────────────────────────────────────────────────────────────
const clienteSchema = z.object({
  nombre: z.string().min(1, 'Obligatorio'),
  apellido: z.string().min(1, 'Obligatorio'),
  email: z.string().email('Email inválido'),
  telefono: z.string().min(1, 'Obligatorio'),
  direccion_provincia: z.string().min(1, 'Seleccioná una provincia'),
  direccion_barrio: z.string().min(1, 'Seleccioná una zona/barrio'),
  direccion_calle: z.string().min(1, 'Ingresá la calle'),
  rol: z.literal('cliente'),
});

const tecnicoSchema = z.object({
  nombre: z.string().min(1, 'Obligatorio'),
  apellido: z.string().optional(),
  email: z.string().email('Email inválido'),
  telefono: z.string().optional(),
  rol: z.literal('service'),
});

const userSchema = z.discriminatedUnion('rol', [clienteSchema, tecnicoSchema]);
type UserFormData = z.infer<typeof userSchema>;

const inputCls = 'w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors';
const selectCls = `${inputCls} cursor-pointer`;

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminClientes() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'cliente' | 'service'>('all');
  const [loading, setLoading] = useState(true);

  const [resetModal, setResetModal] = useState<AppUser | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [selectedRol, setSelectedRol] = useState<'cliente' | 'service'>('cliente');

  const [duplicateModal, setDuplicateModal] = useState<{ match: AppUser; data: UserFormData } | null>(null);
  const [emailUpdateLoading, setEmailUpdateLoading] = useState(false);
  const [emailUpdateError, setEmailUpdateError] = useState<string | null>(null);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<any>({
    defaultValues: {
      nombre: '', apellido: '', email: '', telefono: '',
      direccion_provincia: '', direccion_barrio: '', direccion_calle: '',
      rol: 'cliente',
    },
  });

  const watchProvincia = watch('direccion_provincia');
  const watchRol = watch('rol');
  const barrios = getBafriosByProvincia(watchProvincia || '');

  const loadData = () => {
    Promise.all([getUsers(), getGenerators()]).then(([u, g]) => {
      setUsers(u);
      setGenerators(g);
      setLoading(false);
    });
  };

  useEffect(() => { loadData(); }, []);

  const openNewUser = () => {
    reset({ nombre: '', apellido: '', email: '', telefono: '', direccion_provincia: '', direccion_barrio: '', direccion_calle: '', rol: 'cliente' });
    setEditingUser(null);
    setIsFormOpen(true);
    setEmailUpdateError(null);
  };

  const openEditUser = (user: AppUser) => {
    reset({
      nombre: user.nombre,
      apellido: user.apellido || '',
      email: user.email,
      telefono: user.telefono || '',
      direccion_provincia: user.direccion_provincia || '',
      direccion_barrio: user.direccion_barrio || '',
      direccion_calle: user.direccion_calle || '',
      rol: user.rol as 'cliente' | 'service',
    });
    setEditingUser(user);
    setIsFormOpen(true);
    setEmailUpdateError(null);
  };

  const onSubmit = async (data: any) => {
    if (editingUser) {
      // Check if email changed
      if (data.email !== editingUser.email) {
        setEmailUpdateLoading(true);
        setEmailUpdateError(null);
        try {
          // Call Cloud Function to update email in Firebase Auth
          const functions = getFunctions();
          const updateUserEmail = httpsCallable(functions, 'updateUserEmail');
          // Only call if user has auth_uid
          if (editingUser.auth_uid) {
            await updateUserEmail({ uid: editingUser.auth_uid, newEmail: data.email });
          }
        } catch (err: any) {
          setEmailUpdateError(err?.message || 'Error al actualizar email en Auth. Verifica que la Cloud Function esté desplegada.');
          setEmailUpdateLoading(false);
          return;
        }
        setEmailUpdateLoading(false);
      }
      await updateUser(editingUser.uid, {
        nombre: data.nombre,
        apellido: data.apellido || '',
        email: data.email,
        telefono: data.telefono || '',
        rol: data.rol,
        direccion_provincia: data.direccion_provincia || '',
        direccion_barrio: data.direccion_barrio || '',
        direccion_calle: data.direccion_calle || '',
      });
      setIsFormOpen(false);
      loadData();
      return;
    }

    // New user — check duplicates
    const exists = users.find(u =>
      u.email.toLowerCase() === data.email.toLowerCase() ||
      (u.telefono && data.telefono && u.telefono === data.telefono)
    );
    if (exists) {
      setDuplicateModal({ match: exists, data });
      return;
    }
    await executeCreate(data);
  };

  const executeCreate = async (data: any) => {
    const newId = `user_${Date.now()}`;
    await createUser(newId, {
      nombre: data.nombre,
      apellido: data.apellido || '',
      email: data.email,
      telefono: data.telefono || '',
      rol: data.rol,
      estado: 'pendiente',
      direccion_provincia: data.direccion_provincia || '',
      direccion_barrio: data.direccion_barrio || '',
      direccion_calle: data.direccion_calle || '',
    });
    setDuplicateModal(null);
    setIsFormOpen(false);
    loadData();
  };

  const handleResetPassword = async () => {
    if (!resetModal) return;
    await resetPassword(resetModal.email);
    setResetSent(true);
  };

  const filtered = users.filter((u) => {
    const roleMatch = roleFilter === 'all' || u.rol === roleFilter;
    const searchLower = search.toLowerCase();
    const searchMatch = !search || u.nombre?.toLowerCase().includes(searchLower) || u.email?.toLowerCase().includes(searchLower) || u.apellido?.toLowerCase().includes(searchLower);
    return roleMatch && searchMatch && u.rol !== 'admin';
  });

  const getGenCount = (uid: string) => generators.filter((g) => g.owner_id === uid).length;

  const rolLabel: Record<string, { label: string; variant: any }> = {
    cliente: { label: 'Cliente', variant: 'blue' },
    service: { label: 'Técnico', variant: 'green' },
    admin: { label: 'Admin', variant: 'orange' },
  };

  const isCliente = watchRol === 'cliente';

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white transition-colors">Usuarios</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">{filtered.length} usuarios registrados</p>
          </div>
          <Button variant="primary" size="md" icon={<Plus className="w-4 h-4" />} onClick={openNewUser}>Nuevo Usuario</Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre o email..." className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 transition-colors shadow-sm" />
          </div>
          <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
            {(['all', 'cliente', 'service'] as const).map((r) => (
              <button key={r} onClick={() => setRoleFilter(r)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${roleFilter === r ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                {r === 'all' ? 'Todos' : r === 'cliente' ? 'Clientes' : 'Técnicos'}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="h-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
            <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
            <p className="text-slate-500 dark:text-slate-400 transition-colors">No se encontraron usuarios</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm transition-colors">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 transition-colors">
                    <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4">Usuario</th>
                    <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4 hidden sm:table-cell">Contacto</th>
                    <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4 hidden md:table-cell">Ubicación</th>
                    <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4">Estado / Rol</th>
                    <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4 hidden md:table-cell">Equipos</th>
                    <th className="px-5 py-4" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user, i) => (
                    <motion.tr
                      key={user.uid}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      onClick={() => user.rol === 'cliente' && navigate(`/admin/clientes/${user.uid}`)}
                      className={`border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${user.rol === 'cliente' ? 'cursor-pointer' : ''}`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm ${user.estado === 'pendiente' ? 'bg-slate-400 dark:bg-slate-600' : user.rol === 'service' ? 'bg-green-600' : 'bg-orange-600'}`}>
                            {user.nombre?.[0]?.toUpperCase() ?? 'U'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white transition-colors">{user.nombre} {user.apellido}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 sm:hidden transition-colors">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 hidden sm:table-cell">
                        <p className="text-sm text-slate-600 dark:text-slate-300 transition-colors">{user.email}</p>
                        {user.telefono && <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">{user.telefono}</p>}
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell">
                        {user.direccion_barrio ? (
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                            <span>{user.direccion_barrio}, {user.direccion_provincia}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-600">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <Badge variant={rolLabel[user.rol]?.variant ?? 'gray'} size="sm">{rolLabel[user.rol]?.label ?? user.rol}</Badge>
                          {user.estado === 'pendiente' && (
                            <span className="text-[10px] font-medium text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-1.5 py-0.5 rounded transition-colors border border-orange-200 dark:border-orange-800/50">Falta Registro</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell">
                        <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 transition-colors">
                          <Zap className="w-4 h-4 text-orange-500" />
                          <span className="font-medium">{getGenCount(user.uid)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 justify-end">
                          {user.rol === 'cliente' && (
                            <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 mr-1" />
                          )}
                          <Button variant="ghost" size="sm" icon={<Edit2 className="w-4 h-4" />} onClick={(e) => { e.stopPropagation(); openEditUser(user); }} title="Editar" />
                          <Button variant="ghost" size="sm" icon={<Send className="w-4 h-4" />} onClick={(e) => { e.stopPropagation(); setResetModal(user); setResetSent(false); }} title="Resetear contraseña" disabled={user.estado === 'pendiente'} />
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Modal Alta / Modificación ───────────────────────────────── */}
        <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'} size="md">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
            {/* Rol selector */}
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Tipo de Usuario *</label>
              <div className="grid grid-cols-2 gap-2">
                {(['cliente', 'service'] as const).map((r) => (
                  <label key={r} className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border cursor-pointer transition-all text-sm font-medium ${watchRol === r ? 'border-orange-500 bg-orange-500 text-white' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-orange-300 dark:hover:border-orange-700'}`}>
                    <input type="radio" {...register('rol')} value={r} className="sr-only" />
                    {r === 'cliente' ? '👤 Cliente' : '🔧 Técnico'}
                  </label>
                ))}
              </div>
            </div>

            {/* Common fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Nombre *</label>
                <input {...register('nombre')} className={inputCls} />
                {errors.nombre && <p className="text-xs text-red-500 mt-1">{(errors.nombre as any).message}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Apellido {isCliente ? '*' : ''}</label>
                <input {...register('apellido')} className={inputCls} />
                {errors.apellido && <p className="text-xs text-red-500 mt-1">{(errors.apellido as any).message}</p>}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Email *</label>
              <input {...register('email')} type="email" className={inputCls} />
              {errors.email && <p className="text-xs text-red-500 mt-1">{(errors.email as any).message}</p>}
              {emailUpdateError && (
                <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-lg text-xs text-red-600 dark:text-red-400">
                  {emailUpdateError}
                </div>
              )}
              {editingUser && editingUser.email !== watch('email') && (
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  ⚠️ Se actualizará también en Firebase Auth para que el usuario pueda recuperar su cuenta con el nuevo email.
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Teléfono {isCliente ? '(WhatsApp) *' : ''}</label>
              <input {...register('telefono')} type="tel" className={inputCls} />
              {errors.telefono && <p className="text-xs text-red-500 mt-1">{(errors.telefono as any).message}</p>}
            </div>

            {/* Address — only for Clientes */}
            {isCliente && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-500" /> Dirección
                </p>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Provincia / Zona *</label>
                  <select {...register('direccion_provincia')} className={selectCls} onChange={(e) => { setValue('direccion_provincia', e.target.value); setValue('direccion_barrio', ''); }}>
                    <option value="">— Seleccionar —</option>
                    {PROVINCIAS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                  {errors.direccion_provincia && <p className="text-xs text-red-500 mt-1">{(errors.direccion_provincia as any).message}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Barrio / Zona {barrios.length > 0 ? '*' : ''}</label>
                  {barrios.length > 0 ? (
                    <select {...register('direccion_barrio')} className={selectCls}>
                      <option value="">— Seleccionar barrio —</option>
                      {barrios.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  ) : (
                    <input {...register('direccion_barrio')} placeholder="Ingresá el barrio o localidad" className={inputCls} />
                  )}
                  {errors.direccion_barrio && <p className="text-xs text-red-500 mt-1">{(errors.direccion_barrio as any).message}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Calle y Número *</label>
                  <input {...register('direccion_calle')} placeholder="Ej: Av. Corrientes 1234" className={inputCls} />
                  {errors.direccion_calle && <p className="text-xs text-red-500 mt-1">{(errors.direccion_calle as any).message}</p>}
                </div>
              </motion.div>
            )}

            <div className="pt-4 flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancelar</Button>
              <Button type="submit" variant="primary" loading={isSubmitting || emailUpdateLoading}>{editingUser ? 'Guardar Cambios' : 'Crear Usuario'}</Button>
            </div>
          </form>
        </Modal>

        {/* ── Duplicados ──────────────────────────────────────────────── */}
        <Modal isOpen={!!duplicateModal} onClose={() => setDuplicateModal(null)} title="Posible Duplicado" size="md">
          <div className="p-6">
            <div className="flex items-start gap-4 mb-6 p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-900/30 rounded-xl">
              <AlertCircle className="w-6 h-6 text-orange-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1">Se detectó una coincidencia</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  Ya existe un usuario ({duplicateModal?.match.nombre} {duplicateModal?.match.apellido}) con este email o teléfono.
                </p>
                <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700 text-sm">
                  <p className="text-slate-700 dark:text-slate-300"><span className="font-medium">Email:</span> {duplicateModal?.match.email}</p>
                  <p className="text-slate-700 dark:text-slate-300"><span className="font-medium">Teléfono:</span> {duplicateModal?.match.telefono || 'Ninguno'}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <a href={`https://wa.me/${duplicateModal?.match.telefono || duplicateModal?.data.telefono}?text=Hola,%20nos%20comunicamos%20desde%20La%20Red%20por%20su%20cuenta.`} target="_blank" rel="noreferrer" className="w-full">
                <Button type="button" variant="outline" size="lg" fullWidth icon={<PhoneForwarded className="w-4 h-4" />}>Verificar por WhatsApp</Button>
              </a>
              <Button type="button" variant="primary" size="lg" fullWidth onClick={() => executeCreate(duplicateModal!.data)}>Forzar Creación</Button>
              <Button type="button" variant="ghost" size="md" fullWidth onClick={() => setDuplicateModal(null)}>Cancelar y Editar</Button>
            </div>
          </div>
        </Modal>

        {/* ── Reset Password ──────────────────────────────────────────── */}
        <Modal isOpen={!!resetModal} onClose={() => setResetModal(null)} title="Resetear Contraseña" size="sm">
          <div className="p-6">
            {resetSent ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-500/40 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-7 h-7 text-green-500 dark:text-green-400" />
                </div>
                <p className="font-bold text-slate-900 dark:text-white mb-2">Email enviado</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">Se envió el link a <strong className="text-slate-900 dark:text-white">{resetModal?.email}</strong></p>
                <Button variant="primary" size="md" fullWidth onClick={() => setResetModal(null)}>Listo</Button>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Se enviará un email a:</p>
                <p className="font-bold text-slate-900 dark:text-white mb-6">{resetModal?.email}</p>
                <div className="flex gap-3">
                  <Button variant="primary" size="md" fullWidth onClick={handleResetPassword} icon={<Send className="w-4 h-4" />}>Enviar link</Button>
                  <Button variant="ghost" size="md" onClick={() => setResetModal(null)}>Cancelar</Button>
                </div>
              </>
            )}
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
