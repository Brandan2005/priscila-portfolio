// src/pages/private/admin/AdminStock.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Package, Plus, Search, Edit2, Link2 } from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getGeneratorImage } from '../../../data/catalog';
import {
  getGenerators,
  createGenerator,
  updateGenerator,
  transferirEquipo,
  getUsers,
  getCatalogProducts,
} from '../../../lib/firestore';
import type { Generator, AppUser, CatalogProduct } from '../../../types';

type GeneratorEstado = Generator['estado'];

const ESTADOS: { id: GeneratorEstado; label: string; variant: any }[] = [
  { id: 'disponible', label: 'Disponible', variant: 'green' },
  { id: 'exterior', label: 'En Exterior', variant: 'blue' },
  { id: 'entregado', label: 'Entregado', variant: 'orange' },
  { id: 'cancelado', label: 'Cancelado', variant: 'gray' },
  { id: 'falla', label: 'Falla', variant: 'red' },
];

const REQUIERE_VINCULACION = (e: GeneratorEstado) => e === 'entregado' || e === 'exterior';

export default function AdminStock() {
  const [units, setUnits] = useState<Generator[]>([]);
  const [clients, setClients] = useState<AppUser[]>([]);
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [search, setSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState<GeneratorEstado | 'todos'>('todos');
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState<'new' | 'edit' | 'link' | null>(null);
  const [editTarget, setEditTarget] = useState<Generator | null>(null);
  const [saving, setSaving] = useState(false);

  // Form for New/Edit physical unit
  const { register, handleSubmit, reset, setValue } = useForm<{
    catalog_id: string; // Only used for creation to pick abstract model
    serie: string;
    notas?: string;
  }>();

  // Form for linking
  const { register: regLink, handleSubmit: handleLink, reset: resetLink } = useForm<{ owner_id: string }>();

  const load = async () => {
    const [u, c, cat] = await Promise.all([getGenerators(), getUsers('cliente'), getCatalogProducts()]);
    setUnits(u);
    setClients(c);
    setCatalog(cat);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { reset({}); setEditTarget(null); setModal('new'); };
  const openEdit = (unit: Generator) => {
    setEditTarget(unit);
    setValue('serie', unit.serie);
    setValue('notas', unit.descripcion);
    setModal('edit');
  };
  const openLink = (unit: Generator, targetState: GeneratorEstado = 'entregado') => {
    // Modify edit target to hold the target state if we're forcing a state change
    setEditTarget({ ...unit, estado: targetState });
    resetLink({ owner_id: unit.owner_id || '' });
    setModal('link');
  };

  const onSubmit = async (data: { catalog_id: string; serie: string; notas?: string }) => {
    setSaving(true);
    try {
      if (modal === 'edit' && editTarget) {
        await updateGenerator(editTarget.id, {
          serie: data.serie,
          descripcion: data.notas,
        });
      } else {
        const prod = catalog.find((c) => c.id === data.catalog_id);
        if (!prod) return;
        await createGenerator({
          modelo: prod.modelo,
          serie: data.serie,
          kva: prod.kva,
          tipo: prod.categoria,
          combustible: prod.combustible,
          descripcion: data.notas,
          horas_motor: 0,
        } as Omit<Generator, 'id' | 'estado'>);
      }
      await load();
      setModal(null);
    } finally {
      setSaving(false);
    }
  };

  const onLink = async (data: { owner_id: string }) => {
    if (!editTarget) return;
    setSaving(true);
    try {
      const client = clients.find((c) => c.uid === data.owner_id);
      if (client) {
        // Transfer to client (estado changes internally if newOwnerId is provided)
        await transferirEquipo(
          editTarget.id,
          editTarget.owner_id || 'EMPRESA',
          editTarget.owner_nombre || 'La Red',
          client.uid,
          `${client.nombre} ${client.apellido || ''}`.trim()
        );
        // Force the specific requested state (e.g. 'exterior' or 'entregado')
        await updateGenerator(editTarget.id, { estado: editTarget.estado });
      } else {
        // "Unlink" - return to company
        await transferirEquipo(
          editTarget.id,
          editTarget.owner_id || 'CLIENTE',
          editTarget.owner_nombre || 'Desconocido',
          '',
          ''
        );
      }
      await load();
      setModal(null);
    } finally {
      setSaving(false);
    }
  };

  const handleChangeEstado = async (unit: Generator, newEstado: GeneratorEstado) => {
    if (REQUIERE_VINCULACION(newEstado) && !unit.owner_id) {
      // Must link to client first
      openLink(unit, newEstado);
      return;
    }
    if (!REQUIERE_VINCULACION(newEstado) && unit.owner_id) {
      // If moving to 'disponible'/'falla'/'cancelado', unlink it
      if (confirm('Al cambiar a este estado, se desvinculará al cliente actual. ¿Continuar?')) {
        await transferirEquipo(unit.id, unit.owner_id, unit.owner_nombre || '', '', '');
        await updateGenerator(unit.id, { estado: newEstado });
        await load();
      }
      return;
    }
    
    // Normal state update
    await updateGenerator(unit.id, { estado: newEstado });
    setUnits((prev) => prev.map((u) => u.id === unit.id ? { ...u, estado: newEstado } : u));
  };

  const filtered = units.filter((u) => {
    const estadoMatch = estadoFilter === 'todos' || u.estado === estadoFilter;
    const q = search.toLowerCase();
    const searchMatch = !search || u.serie?.toLowerCase().includes(q) || u.modelo?.toLowerCase().includes(q) || (u.owner_nombre || '').toLowerCase().includes(q);
    return estadoMatch && searchMatch;
  });

  const inputCls = 'w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors';

  const stats = [
    { label: 'Disponibles', value: units.filter(u => u.estado === 'disponible').length, color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20' },
    { label: 'En Exterior', value: units.filter(u => u.estado === 'exterior').length, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20' },
    { label: 'Entregados', value: units.filter(u => u.estado === 'entregado').length, color: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20' },
    { label: 'Falla', value: units.filter(u => u.estado === 'falla').length, color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20' },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white transition-colors">Inventario Físico</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">Unidades físicas con número de serie</p>
          </div>
          <Button variant="primary" size="md" icon={<Plus className="w-4 h-4" />} onClick={openNew}>Nueva Unidad</Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {stats.map((s) => (
            <div key={s.label} className={`border rounded-xl p-4 text-center ${s.color} transition-colors shadow-sm`}>
              <p className="text-2xl font-bold mb-0.5">{s.value}</p>
              <p className="text-xs font-medium opacity-80">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por serie, modelo, cliente..." className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 transition-colors shadow-sm" />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
            <button onClick={() => setEstadoFilter('todos')} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${estadoFilter === 'todos' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Todos</button>
            {ESTADOS.map((e) => (
              <button key={e.id} onClick={() => setEstadoFilter(e.id)} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${estadoFilter === e.id ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
                {e.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
            <Package className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
            <p className="text-slate-500 dark:text-slate-400 transition-colors">No hay unidades registradas</p>
            <Button variant="primary" size="md" className="mt-4" onClick={openNew} icon={<Plus className="w-4 h-4" />}>Registrar unidad</Button>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm transition-colors">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    {['Nº Serie / Modelo', 'Tipo', 'Estado', 'Cliente Vinculado', 'Acciones'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((unit, i) => {
                    return (
                      <motion.tr key={unit.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                              {unit.imagen_url || getGeneratorImage(unit.tipo) ? (
                                <img src={unit.imagen_url || getGeneratorImage(unit.tipo)!} alt={unit.modelo} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                              ) : (
                                <Package className="w-4 h-4 text-slate-500" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{unit.modelo}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{unit.serie}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs text-slate-600 dark:text-slate-400 capitalize">{unit.tipo || '—'}</span>
                          {unit.kva && <span className="text-xs text-slate-400 ml-1">· {unit.kva} KVA</span>}
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={unit.estado}
                            onChange={(e) => handleChangeEstado(unit, e.target.value as GeneratorEstado)}
                            className="text-xs bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 focus:outline-none focus:border-orange-500 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                          >
                            {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
                          </select>
                        </td>
                        <td className="px-5 py-4">
                          {unit.owner_nombre ? (
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{unit.owner_nombre}</p>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-600">Sin vincular</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openEdit(unit)} title="Editar"><Edit2 className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" onClick={() => openLink(unit)} title="Vincular a cliente"><Link2 className="w-4 h-4" /></Button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* New/Edit Modal */}
        <Modal isOpen={modal === 'new' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'edit' ? 'Editar Unidad' : 'Nueva Unidad de Stock'} size="md">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
            {modal === 'new' && (
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Modelo del Catálogo *</label>
                <select {...register('catalog_id', { required: true })} className={inputCls}>
                  <option value="">— Seleccionar modelo —</option>
                  {catalog.map((c) => <option key={c.id} value={c.id}>{c.modelo} ({c.kva} KVA)</option>)}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">El tipo, combustible y KVA se autocompletarán desde el catálogo.</p>
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Nº de Serie Físico *</label>
              <input {...register('serie', { required: true })} className={inputCls} placeholder="Ej: GEN-2024-001" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Notas (opcional)</label>
              <textarea {...register('notas')} rows={2} className={`${inputCls} resize-none`} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" size="md" onClick={() => setModal(null)}>Cancelar</Button>
              <Button type="submit" variant="primary" size="md" loading={saving}>{modal === 'edit' ? 'Guardar' : 'Crear Unidad'}</Button>
            </div>
          </form>
        </Modal>

        {/* Link to Client Modal */}
        <Modal isOpen={modal === 'link'} onClose={() => setModal(null)} title="Vincular Unidad a Cliente" size="sm">
          <form onSubmit={handleLink(onLink)} className="p-6 space-y-4">
            {editTarget && REQUIERE_VINCULACION(editTarget.estado) && (
              <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 rounded-xl">
                <Link2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  Al cambiar a <strong>{editTarget.estado}</strong>, la unidad debe quedar vinculada al cliente y aparecerá en su panel.
                </p>
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Cliente *</label>
              <select {...regLink('owner_id')} className={inputCls}>
                <option value="">— Desvincular / Empresa —</option>
                {clients.map((c) => <option key={c.uid} value={c.uid}>{c.nombre} {c.apellido}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" size="md" onClick={() => setModal(null)}>Cancelar</Button>
              <Button type="submit" variant="primary" size="md" loading={saving} icon={<Link2 className="w-4 h-4" />}>Aplicar</Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
