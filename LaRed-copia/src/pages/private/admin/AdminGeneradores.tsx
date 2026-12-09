// src/pages/private/admin/AdminGeneradores.tsx
import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Zap, Plus, Search, Edit2, Trash2,
  Eye, EyeOff, Star, DollarSign, Check, X,
  LayoutGrid, List
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import {
  getCatalogProducts,
  createCatalogProduct,
  updateCatalogProduct,
  deleteCatalogProduct,
  getCatalogPrices,
} from '../../../lib/firestore';
import { getGeneratorImage } from '../../../data/catalog';
import type { CatalogProduct } from '../../../types';
import { useForm } from 'react-hook-form';

const CAT_COLORS: Record<string, any> = {
  inverter: 'blue', residencial: 'green', comercial: 'orange',
  industrial: 'red', diesel: 'yellow',
};

// ── Inline price editor ──────────────────────────────────────────────────────
function PriceCell({ prod, onSave }: { prod: CatalogProduct; onSave: (id: string, price: number | undefined) => void }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(prod.precio_interno?.toString() ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpen = () => { setEditing(true); setTimeout(() => inputRef.current?.focus(), 50); };
  const handleSave = () => {
    const n = val === '' ? undefined : Number(val);
    onSave(prod.id, n);
    setEditing(false);
  };
  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-slate-400">$</span>
        <input
          ref={inputRef}
          type="number"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={handleKey}
          className="w-24 bg-white dark:bg-slate-700 border border-orange-400 rounded-lg px-2 py-1 text-sm text-slate-900 dark:text-white focus:outline-none"
          placeholder="0"
        />
        <button onClick={handleSave} className="p-1 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"><Check className="w-3.5 h-3.5" /></button>
        <button onClick={() => setEditing(false)} className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"><X className="w-3.5 h-3.5" /></button>
      </div>
    );
  }

  return (
    <button
      onClick={handleOpen}
      title="Editar precio interno (solo visible para el admin)"
      className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
    >
      {prod.precio_interno != null ? (
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          ${prod.precio_interno.toLocaleString('es-AR')}
        </span>
      ) : (
        <span className="text-xs text-slate-400 dark:text-slate-600 group-hover:text-slate-500">
          + Precio
        </span>
      )}
      <DollarSign className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}

// ── Component ────────────────────────────────────────────────────────────────
export default function AdminGeneradores() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'grid'>('list');

  const [modal, setModal] = useState<'new' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<CatalogProduct | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, setValue } = useForm<Partial<CatalogProduct>>();

  const load = async () => {
    const [p, prices] = await Promise.all([
      getCatalogProducts(false), // get all, including hidden
      getCatalogPrices(), // precio_interno vive en una colección separada, solo-admin
    ]);
    setProducts(p.map((prod) => ({ ...prod, precio_interno: prices[prod.id] })));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { reset({ caracteristicas: [] }); setEditTarget(null); setModal('new'); };
  const openEdit = (prod: CatalogProduct) => {
    setEditTarget(prod);
    Object.entries(prod).forEach(([k, v]) => setValue(k as any, v));
    setModal('edit');
  };

  const onSubmit = async (data: Partial<CatalogProduct>) => {
    setSaving(true);
    try {
      if (modal === 'edit' && editTarget) {
        await updateCatalogProduct(editTarget.id, data);
      } else {
        await createCatalogProduct({
          ...data,
          visible_publico: true,
          destacado: false,
          caracteristicas: data.caracteristicas || [],
        } as Omit<CatalogProduct, 'id'>);
      }
      await load();
      setModal(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este modelo del catálogo público? Esto no afectará a los equipos ya vendidos (inventario).')) return;
    await deleteCatalogProduct(id);
    await load();
  };

  const toggleField = async (prod: CatalogProduct, field: 'visible_publico' | 'destacado') => {
    setTogglingId(`${prod.id}-${field}`);
    const newVal = !(prod[field] ?? (field === 'visible_publico' ? true : false));
    await updateCatalogProduct(prod.id, { [field]: newVal });
    setProducts((prev) => prev.map((p) => p.id === prod.id ? { ...p, [field]: newVal } : p));
    setTogglingId(null);
  };

  const handleSavePrice = async (id: string, price: number | undefined) => {
    await updateCatalogProduct(id, { precio_interno: price });
    setProducts((prev) => prev.map((p) => p.id === id ? { ...p, precio_interno: price } : p));
  };

  const filtered = products.filter((p) =>
    !search ||
    p.modelo?.toLowerCase().includes(search.toLowerCase()) ||
    p.nombre?.toLowerCase().includes(search.toLowerCase()) ||
    p.categoria?.toLowerCase().includes(search.toLowerCase())
  );

  const inputCls = 'w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors';

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white transition-colors">Catálogo Público</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">{filtered.length} modelos en vitrina</p>
          </div>
          <Button variant="primary" size="md" icon={<Plus className="w-4 h-4" />} onClick={openNew}>Nuevo Modelo</Button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mb-5 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5 text-green-500" /> Visible en web</span>
          <span className="flex items-center gap-1.5"><EyeOff className="w-3.5 h-3.5 text-slate-400" /> Oculto</span>
          <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" /> Destacado en Home</span>
          <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-orange-500" /> Precio interno (solo admin)</span>
        </div>

        {/* View Toggle & Search */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por modelo, nombre, categoría..."
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 transition-colors shadow-sm"
            />
          </div>
          <div className="hidden md:flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 rounded-xl shadow-sm">
            <button 
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-colors ${view === 'list' ? 'bg-orange-50 text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-colors ${view === 'grid' ? 'bg-orange-50 text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Table/Grid view rendering */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
            <Zap className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
            <p className="text-slate-500 dark:text-slate-400 transition-colors">No hay modelos en el catálogo</p>
            <Button variant="primary" size="md" className="mt-4" onClick={openNew} icon={<Plus className="w-4 h-4" />}>Registrar modelo</Button>
          </div>
        ) : (
          <>
            {/* List View */}
            <div className={`bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm transition-colors ${view === 'grid' ? 'hidden' : 'block'}`}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 transition-colors">
                      {['Modelo / Nombre', 'Categoría', 'KVA', 'Precio Interno ⚠️', 'Visible', 'Destacado', ''].map((h) => (
                        <th key={h} className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-4 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((prod, i) => {
                      const isVisible = prod.visible_publico ?? true;
                      const isDestacado = prod.destacado ?? false;
                      const visTogglingKey = `${prod.id}-visible_publico`;
                      const starTogglingKey = `${prod.id}-destacado`;

                      return (
                        <motion.tr
                          key={prod.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.04 }}
                          className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                                {prod.imagen_url || getGeneratorImage(prod.categoria) ? (
                                  <img src={prod.imagen_url || getGeneratorImage(prod.categoria)!} alt={prod.modelo} className="w-full h-full object-contain mix-blend-multiply" />
                                ) : (
                                  <Zap className="w-4 h-4 text-orange-500" />
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white transition-colors">{prod.modelo}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono transition-colors">{prod.nombre}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <Badge variant={CAT_COLORS[prod.categoria] ?? 'gray'} size="sm">{prod.categoria}</Badge>
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">{prod.kva}</span>
                            <span className="text-xs text-slate-400 ml-0.5">KVA</span>
                          </td>
                          <td className="px-4 py-4">
                            <PriceCell prod={prod} onSave={handleSavePrice} />
                          </td>
                          <td className="px-4 py-4">
                            <button
                              onClick={() => toggleField(prod, 'visible_publico')}
                              disabled={togglingId === visTogglingKey}
                              className={`p-2 rounded-lg transition-all ${isVisible ? 'text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/10' : 'text-slate-400 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'} ${togglingId === visTogglingKey ? 'opacity-50 cursor-wait' : ''}`}
                            >
                              {isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>
                          </td>
                          <td className="px-4 py-4">
                            <button
                              onClick={() => toggleField(prod, 'destacado')}
                              disabled={togglingId === starTogglingKey}
                              className={`p-2 rounded-lg transition-all ${isDestacado ? 'text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/10' : 'text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'} ${togglingId === starTogglingKey ? 'opacity-50 cursor-wait' : ''}`}
                            >
                              <Star className={`w-4 h-4 ${isDestacado ? 'fill-yellow-500' : ''}`} />
                            </button>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="sm" onClick={() => openEdit(prod)} title="Editar"><Edit2 className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDelete(prod.id)} title="Eliminar"><Trash2 className="w-4 h-4 text-red-500" /></Button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Grid View */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${view === 'grid' ? 'block' : 'hidden'}`}>
              {filtered.map((prod, i) => {
                const isVisible = prod.visible_publico ?? true;
                const isDestacado = prod.destacado ?? false;
                const visTogglingKey = `${prod.id}-visible_publico`;
                const starTogglingKey = `${prod.id}-destacado`;
                return (
                  <motion.div key={prod.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col">
                    <div className="aspect-video bg-slate-50 dark:bg-slate-700/50 p-4 flex items-center justify-center relative group">
                      {prod.imagen_url || getGeneratorImage(prod.categoria) ? (
                        <img src={prod.imagen_url || getGeneratorImage(prod.categoria)!} alt={prod.modelo} className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105" />
                      ) : (
                        <Zap className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                      )}
                      <div className="absolute top-2 right-2 flex gap-1">
                        <button onClick={() => toggleField(prod, 'visible_publico')} disabled={togglingId === visTogglingKey} className="p-1.5 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                          {isVisible ? <Eye className="w-4 h-4 text-green-500" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
                        </button>
                        <button onClick={() => toggleField(prod, 'destacado')} disabled={togglingId === starTogglingKey} className="p-1.5 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                          <Star className={`w-4 h-4 ${isDestacado ? 'text-yellow-500 fill-yellow-500' : 'text-slate-300'}`} />
                        </button>
                      </div>
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-slate-900 dark:text-white leading-tight">{prod.modelo}</h3>
                          <p className="text-xs text-slate-500 line-clamp-1">{prod.nombre}</p>
                        </div>
                        <Badge variant={CAT_COLORS[prod.categoria] ?? 'gray'} size="sm">{prod.categoria}</Badge>
                      </div>
                      <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-700">
                        <div>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">{prod.kva}</span>
                          <span className="text-xs text-slate-400 ml-1">KVA</span>
                        </div>
                        <div className="text-right">
                          <PriceCell prod={prod} onSave={handleSavePrice} />
                        </div>
                      </div>
                    </div>

                  <div className="grid grid-cols-2 border-t border-slate-100 dark:border-slate-700">
                    <button onClick={() => setEditTarget(prod)} className="p-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-center gap-2 transition-colors">
                      <Edit2 className="w-4 h-4" /> Editar
                    </button>
                    <button onClick={() => handleDelete(prod.id)} className="p-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-2 transition-colors border-l border-slate-100 dark:border-slate-700">
                      <Trash2 className="w-4 h-4" /> Borrar
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
          </>
        )}

        {/* New/Edit Modal */}
        <Modal isOpen={modal === 'new' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'edit' ? 'Editar Modelo' : 'Nuevo Modelo'} size="md">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Modelo * (ej. GP2500i)</label>
                <input {...register('modelo', { required: true })} className={inputCls} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Nombre Corto</label>
                <input {...register('nombre')} className={inputCls} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Categoría *</label>
                <select {...register('categoria', { required: true })} className={inputCls}>
                  {['inverter', 'residencial', 'comercial', 'industrial', 'diesel'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Combustible</label>
                <select {...register('combustible')} className={inputCls}>
                  {['gas_natural', 'nafta', 'diesel', 'gas_licuado'].map((f) => (
                    <option key={f} value={f}>{f.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">KVA *</label>
                <input {...register('kva', { required: true, valueAsNumber: true })} type="number" step="0.1" className={inputCls} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-orange-500" /> Precio Interno
                </label>
                <input {...register('precio_interno', { valueAsNumber: true })} type="number" placeholder="Ej: 850000" className={inputCls} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Descripción</label>
              <textarea {...register('descripcion')} rows={3} className={inputCls} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" size="md" onClick={() => setModal(null)}>Cancelar</Button>
              <Button type="submit" variant="primary" size="md" loading={saving}>{modal === 'edit' ? 'Guardar' : 'Crear Modelo'}</Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
