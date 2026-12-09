import React, { useState } from 'react';
import {
  Search, Plus, X, Box, Edit3, Trash2, Hash, Zap, CheckCircle2,
  AlertCircle, Archive, PackageOpen, Globe, Layers, ChevronDown, ChevronUp,
} from 'lucide-react';
import { ref, push, update, remove } from 'firebase/database';
import { db } from '../../lib/firebase';
import { useStock } from '../../hooks/useStock';
import { useBatteries } from '../../hooks/useBatteries';
import type { StockUnit, StockStatus, StockExtension } from '../../types';

const STATUS_CONFIG: Record<StockStatus, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
  disponible: { label: 'Disponible',        bg: 'bg-emerald-50 border-emerald-300', text: 'text-emerald-700', icon: <CheckCircle2 className="w-3 h-3" /> },
  exterior:   { label: 'Exterior',          bg: 'bg-violet-50 border-violet-300', text: 'text-violet-700',  icon: <Globe className="w-3 h-3" /> },
  reservado:  { label: 'Reservado',         bg: 'bg-amber-50 border-amber-300',   text: 'text-amber-700',   icon: <AlertCircle className="w-3 h-3" /> },
  vendido:    { label: 'Vendido',           bg: 'bg-blue-50 border-blue-300',     text: 'text-blue-700',    icon: <Box className="w-3 h-3" /> },
  garantia:   { label: 'Garantía / Fallo', bg: 'bg-red-50 border-red-300',       text: 'text-red-700',     icon: <Archive className="w-3 h-3" /> },
};

const FIELD_STYLE = {
  background: 'var(--adm-surface2)',
  borderColor: 'var(--adm-border)',
  color: 'var(--adm-text)',
};

// Modelos de expansión válidos (fácil de actualizar cuando salgan nuevos modelos)
const EXTENSION_MODELS = [
  'B300', 'B300S', 'B300K',
  'B500', 'B500K',
  'B700', 'B700 Pro',
  'B1200',
  'B4810',
  'BF4800 Solar',
];

const FieldLabel: React.FC<{ children: React.ReactNode; required?: boolean }> = ({ children, required }) => (
  <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold tracking-wide uppercase">
    {children}{required && <span className="text-red-400 ml-0.5">*</span>}
  </label>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input
    {...props}
    className="w-full px-4 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
    style={FIELD_STYLE}
  />
);

export const StockTab: React.FC = () => {
  const { stock, loading } = useStock();
  const { batteries } = useBatteries();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StockStatus | 'all'>('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<StockUnit | null>(null);

  // Form fields
  const [serialNumber, setSerialNumber]       = useState('');
  const [modelId, setModelId]                 = useState('');
  const [status, setStatus]                   = useState<StockStatus>('disponible');
  const [notes, setNotes]                     = useState('');
  const [seniaUSD, setSeniaUSD]               = useState('');
  const [certification, setCertification]     = useState('');
  const [depositDate, setDepositDate]         = useState('');
  const [invoiceDate, setInvoiceDate]         = useState('');
  const [invoiceNumber, setInvoiceNumber]     = useState('');
  const [invoiceLR, setInvoiceLR]             = useState('');
  const [nv, setNv]                           = useState('');
  const [hasExtensions, setHasExtensions]     = useState(false);
  const [extensions, setExtensions]           = useState<StockExtension[]>([]);

  const [saving, setSaving] = useState(false);

  // Filtros
  const filtered = stock.filter(unit => {
    const q = search.toLowerCase();
    const battery = batteries.find(b => b.id === unit.modelId);
    const matchSearch =
      !search ||
      unit.serialNumber.toLowerCase().includes(q) ||
      (battery?.model.toLowerCase().includes(q) ?? false);
    const matchStatus = statusFilter === 'all' || unit.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const resetForm = () => {
    setSerialNumber(''); setModelId(''); setStatus('disponible'); setNotes('');
    setSeniaUSD(''); setCertification(''); setDepositDate(''); setInvoiceDate('');
    setInvoiceNumber(''); setInvoiceLR(''); setNv('');
    setHasExtensions(false); setExtensions([]);
  };

  const handleOpenModal = (unit?: StockUnit) => {
    if (unit) {
      setEditingUnit(unit);
      setSerialNumber(unit.serialNumber);
      setModelId(unit.modelId);
      setStatus(unit.status);
      setNotes(unit.notes || '');
      setSeniaUSD(unit.seniaUSD?.toString() || '');
      setCertification(unit.certification || '');
      setDepositDate(unit.depositDate || '');
      setInvoiceDate(unit.invoiceDate || '');
      setInvoiceNumber(unit.invoiceNumber || '');
      setInvoiceLR(unit.invoiceLR || '');
      setNv(unit.nv || '');
      setHasExtensions(unit.hasExtensions || false);
      setExtensions(unit.extensions || []);
    } else {
      setEditingUnit(null);
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!serialNumber || !modelId) return;
    setSaving(true);

    const payload: Record<string, any> = {
      serialNumber, modelId, status, 
      notes: notes || null,
      certification: certification || null, 
      depositDate: depositDate || null, 
      invoiceDate: invoiceDate || null, 
      invoiceNumber: invoiceNumber || null, 
      invoiceLR: invoiceLR || null, 
      nv: nv || null,
      hasExtensions,
      extensions: hasExtensions ? extensions.map(ext => ({
        model: ext.model || null,
        serialNumber: ext.serialNumber || null
      })) : [],
      updatedAt: new Date().toISOString(),
    };
    // Campo seña solo si es exterior
    if (status === 'exterior' && seniaUSD) {
      payload.seniaUSD = parseFloat(seniaUSD);
    } else {
      payload.seniaUSD = null;
    }
    // Fecha de venta automática
    if (status === 'vendido' && !editingUnit?.soldAt) {
      payload.soldAt = new Date().toISOString();
    }

    try {
      if (editingUnit) {
        await update(ref(db, `stock_units/${editingUnit.id}`), payload);
      } else {
        await push(ref(db, 'stock_units'), { ...payload, createdAt: new Date().toISOString() });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving stock unit:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Eliminar este número de serie? No se puede deshacer.')) {
      await remove(ref(db, `stock_units/${id}`));
    }
  };

  const addExtension = () => setExtensions(prev => [...prev, { model: '', serialNumber: '' }]);
  const removeExtension = (i: number) => setExtensions(prev => prev.filter((_, idx) => idx !== i));
  const updateExtension = (i: number, field: keyof StockExtension, val: string) =>
    setExtensions(prev => prev.map((ext, idx) => idx === i ? { ...ext, [field]: val } : ext));

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="font-black text-2xl sm:text-3xl text-[var(--adm-text)] tracking-tight">Control de Unidades</h1>
          <p className="text-[var(--adm-muted)] text-sm font-medium mt-1">
            Gestión por número de serie • {filtered.length} unidades
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02] shadow-md shadow-brand-500/20"
          style={{ background: '#0ea5e9' }}
        >
          <Plus className="w-4 h-4" /> Ingresar Unidad
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {(Object.keys(STATUS_CONFIG) as StockStatus[]).map(s => {
          const count = stock.filter(u => u.status === s).length;
          const conf = STATUS_CONFIG[s];
          return (
            <div key={s} className="bg-[var(--adm-surface)] p-3 rounded-2xl border border-[var(--adm-border)] flex flex-col">
              <span className="text-[var(--adm-muted)] text-[9px] font-black uppercase tracking-widest flex items-center gap-1 mb-1">
                {conf.icon} {conf.label}
              </span>
              <span className={`text-2xl font-black ${conf.text}`}>{count}</span>
            </div>
          );
        })}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--adm-muted)]" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por serie o modelo..."
            className="w-full pl-11 pr-10 py-3 text-sm rounded-2xl outline-none transition-all"
            style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)' }}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--adm-muted)] p-1">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(['all', ...Object.keys(STATUS_CONFIG)] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s as StockStatus | 'all')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === s ? 'bg-brand-500 text-white shadow-md' : 'text-[var(--adm-muted)] hover:text-[var(--adm-text)]'
              }`}
              style={{ border: statusFilter === s ? '1px solid transparent' : '1px solid var(--adm-border)', background: statusFilter === s ? undefined : 'var(--adm-surface)' }}
            >
              {s === 'all' ? 'Todos' : STATUS_CONFIG[s as StockStatus].label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-3xl overflow-hidden border shadow-sm" style={{ background: 'var(--adm-surface)', borderColor: 'var(--adm-border)' }}>
        <div className="w-full">
          <table className="w-full text-left border-collapse min-w-full md:min-w-[700px] block md:table">
            <thead className="hidden md:table-header-group">
              <tr style={{ borderBottom: '2px solid var(--adm-border)' }}>
                <th className="px-5 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">N° Serie</th>
                <th className="px-5 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">Modelo</th>
                <th className="px-5 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">Estado</th>
                <th className="px-5 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">Extensiones</th>
                <th className="px-5 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">Últ. Modificación</th>
                <th className="px-5 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y block md:table-row-group" style={{ '--tw-divide-color': 'var(--adm-border)' } as React.CSSProperties}>
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-[var(--adm-muted)] text-sm">Cargando inventario...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <PackageOpen className="w-12 h-12 text-[var(--adm-border)] mb-3 mx-auto" />
                    <span className="text-[var(--adm-muted)] text-sm font-medium">No hay unidades registradas con estos filtros</span>
                  </td>
                </tr>
              ) : (
                filtered.map(unit => {
                  const battery = batteries.find(b => b.id === unit.modelId);
                  const conf = STATUS_CONFIG[unit.status] ?? STATUS_CONFIG.disponible;
                  return (
                    <tr key={unit.id} className="block md:table-row hover:bg-[var(--adm-surface2)] transition-colors p-4 mb-4 md:p-0 md:mb-0 border-b md:border-none">
                      <td className="flex items-center justify-between md:table-cell px-2 py-2 md:px-5 md:py-3 border-b md:border-none border-dashed border-slate-200">
                        <span className="md:hidden font-bold text-[10px] text-[var(--adm-muted)] uppercase tracking-widest">N° Serie</span>
                        <div className="text-right md:text-left">
                          <div className="flex items-center gap-2 justify-end md:justify-start">
                            <Hash className="w-4 h-4 text-brand-500" />
                            <span className="font-bold text-[var(--adm-text)]">{unit.serialNumber}</span>
                          </div>
                          {unit.notes && <p className="text-[10px] text-[var(--adm-muted)] mt-1 md:ml-6">{unit.notes}</p>}
                        </div>
                      </td>
                      <td className="flex items-center justify-between md:table-cell px-2 py-2 md:px-5 md:py-3 border-b md:border-none border-dashed border-slate-200">
                        <span className="md:hidden font-bold text-[10px] text-[var(--adm-muted)] uppercase tracking-widest">Modelo</span>
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-[var(--adm-muted)] hidden md:block" />
                          <span className="font-bold text-[var(--adm-text)] text-sm">{battery?.model || 'Modelo Desconocido'}</span>
                        </div>
                      </td>
                      <td className="flex items-center justify-between md:table-cell px-2 py-2 md:px-5 md:py-3 border-b md:border-none border-dashed border-slate-200">
                        <span className="md:hidden font-bold text-[10px] text-[var(--adm-muted)] uppercase tracking-widest">Estado</span>
                        <div className="text-right md:text-left">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[10px] font-bold uppercase tracking-widest ${conf.bg} ${conf.text}`}>
                            {conf.icon} {conf.label}
                          </span>
                          {unit.status === 'exterior' && unit.seniaUSD && (
                            <p className="text-[10px] text-violet-600 font-bold mt-1">Seña: USD {unit.seniaUSD}</p>
                          )}
                        </div>
                      </td>
                      <td className="flex items-center justify-between md:table-cell px-2 py-2 md:px-5 md:py-3 border-b md:border-none border-dashed border-slate-200">
                        <span className="md:hidden font-bold text-[10px] text-[var(--adm-muted)] uppercase tracking-widest">Extensiones</span>
                        <div>
                          {unit.hasExtensions && unit.extensions && unit.extensions.length > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-600 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-md">
                              <Layers className="w-3 h-3" /> {unit.extensions.length} extensión{unit.extensions.length > 1 ? 'es' : ''}
                            </span>
                          ) : (
                            <span className="text-[var(--adm-muted)] text-xs">—</span>
                          )}
                        </div>
                      </td>
                      <td className="flex items-center justify-between md:table-cell px-2 py-2 md:px-5 md:py-3 border-b md:border-none border-dashed border-slate-200">
                        <span className="md:hidden font-bold text-[10px] text-[var(--adm-muted)] uppercase tracking-widest">Modificado</span>
                        <span className="text-xs text-[var(--adm-muted)] font-medium">
                          {new Date(unit.updatedAt).toLocaleDateString('es-AR')}
                        </span>
                      </td>
                      <td className="flex items-center justify-between md:table-cell px-2 py-3 md:px-5 md:py-3 text-right">
                        <span className="md:hidden font-bold text-[10px] text-[var(--adm-muted)] uppercase tracking-widest">Acciones</span>
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleOpenModal(unit)} className="p-2 rounded-lg text-[var(--adm-muted)] hover:text-brand-500 hover:bg-[var(--adm-surface2)] transition-colors">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(unit.id)} className="p-2 rounded-lg text-[var(--adm-muted)] hover:text-red-500 hover:bg-red-50 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div
            className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', animation: 'fadeScaleIn .2s ease' }}
          >
            <div className="px-6 py-5 border-b border-[var(--adm-border)] flex items-center justify-between flex-shrink-0">
              <h2 className="font-black text-xl text-[var(--adm-text)] tracking-tight">
                {editingUnit ? 'Editar Unidad' : 'Ingresar Unidad'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-[var(--adm-muted)] hover:text-[var(--adm-text)] rounded-lg hover:bg-[var(--adm-surface2)] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5 overflow-y-auto max-h-[72vh]">

              {/* ─── Identificación ─── */}
              <section>
                <p className="text-[10px] font-black text-[var(--adm-muted)] uppercase tracking-widest mb-3 border-b border-[var(--adm-border)] pb-2">Identificación</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <FieldLabel required>N° Serie (unidad base)</FieldLabel>
                    <Input value={serialNumber} onChange={e => setSerialNumber(e.target.value)} placeholder="Ej: BLY2349842" />
                  </div>
                  <div>
                    <FieldLabel required>Modelo / KVA</FieldLabel>
                    <select
                      value={modelId} onChange={e => setModelId(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                      style={FIELD_STYLE}
                    >
                      <option value="" disabled>Seleccione un modelo...</option>
                      {batteries.map(b => <option key={b.id} value={b.id}>{b.model}</option>)}
                    </select>
                  </div>
                </div>
              </section>

              {/* ─── Extensiones en Paquete ─── */}
              <section>
                <div className="flex items-center justify-between border-b border-[var(--adm-border)] pb-2 mb-3">
                  <p className="text-[10px] font-black text-[var(--adm-muted)] uppercase tracking-widest">Extensiones en Paquete</p>
                  <button
                    type="button"
                    onClick={() => setHasExtensions(v => !v)}
                    className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-lg transition-colors ${
                      hasExtensions ? 'bg-brand-100 text-brand-700 border border-brand-300' : 'bg-[var(--adm-surface2)] text-[var(--adm-muted)] border border-[var(--adm-border)]'
                    }`}
                  >
                    {hasExtensions ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    {hasExtensions ? 'Tiene extensiones' : '¿Tiene extensiones?'}
                  </button>
                </div>
                {hasExtensions && (
                  <div className="flex flex-col gap-3">
                    {extensions.map((ext, i) => (
                      <div key={i} className="flex gap-3 items-start p-3 bg-[var(--adm-surface2)] rounded-xl border border-[var(--adm-border)]">
                        <div className="flex-1 grid grid-cols-2 gap-3">
                          <div>
                            <FieldLabel>Modelo extensión {i + 1}</FieldLabel>
                            <select
                              value={ext.model}
                              onChange={e => updateExtension(i, 'model', e.target.value)}
                              className="w-full px-4 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                              style={FIELD_STYLE}
                            >
                              <option value="" disabled>Seleccionar modelo...</option>
                              {EXTENSION_MODELS.map(m => (
                                <option key={m} value={m}>{m}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <FieldLabel>N° Serie extensión {i + 1}</FieldLabel>
                            <Input value={ext.serialNumber} onChange={e => updateExtension(i, 'serialNumber', e.target.value)} placeholder="Ej: B300-001" />
                          </div>
                        </div>
                        <button type="button" onClick={() => removeExtension(i)} className="mt-6 p-2 rounded-lg text-red-400 hover:bg-red-50 transition-colors flex-shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button" onClick={addExtension}
                      className="flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 border border-brand-200 hover:border-brand-400 rounded-xl px-4 py-2.5 transition-colors w-full justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar extensión
                    </button>
                  </div>
                )}
              </section>

              {/* ─── Estado ─── */}
              <section>
                <p className="text-[10px] font-black text-[var(--adm-muted)] uppercase tracking-widest mb-3 border-b border-[var(--adm-border)] pb-2">Estado</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>Estado Físico</FieldLabel>
                    <select
                      value={status} onChange={e => setStatus(e.target.value as StockStatus)}
                      className="w-full px-4 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                      style={FIELD_STYLE}
                    >
                      <option value="disponible">Disponible</option>
                      <option value="exterior">Exterior</option>
                      <option value="reservado">Reservado</option>
                      <option value="vendido">Vendido / Entregado</option>
                      <option value="garantia">Garantía / Reparación</option>
                    </select>
                  </div>
                  {status === 'exterior' && (
                    <div>
                      <FieldLabel>¿Se pagó seña? (USD)</FieldLabel>
                      <Input type="number" min="0" step="0.01" value={seniaUSD} onChange={e => setSeniaUSD(e.target.value)} placeholder="Ej: 500" />
                    </div>
                  )}
                </div>
              </section>

              {/* ─── Facturación y Logística ─── */}
              <section>
                <p className="text-[10px] font-black text-[var(--adm-muted)] uppercase tracking-widest mb-3 border-b border-[var(--adm-border)] pb-2">Facturación y Logística</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>Certificación</FieldLabel>
                    <Input value={certification} onChange={e => setCertification(e.target.value)} placeholder="Ej: ISO 9001" />
                  </div>
                  <div>
                    <FieldLabel>Fecha de Depósito</FieldLabel>
                    <Input type="date" value={depositDate} onChange={e => setDepositDate(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Fecha de Factura</FieldLabel>
                    <Input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Número de Factura</FieldLabel>
                    <Input value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} placeholder="Ej: 0001-00012345" />
                  </div>
                  <div>
                    <FieldLabel>Factura LR</FieldLabel>
                    <Input value={invoiceLR} onChange={e => setInvoiceLR(e.target.value)} placeholder="Ej: LR-0001" />
                  </div>
                  <div>
                    <FieldLabel>NV</FieldLabel>
                    <Input value={nv} onChange={e => setNv(e.target.value)} placeholder="Nota de venta" />
                  </div>
                </div>
              </section>

              {/* ─── Notas ─── */}
              <section>
                <FieldLabel>Notas (Opcional)</FieldLabel>
                <textarea
                  value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="Observaciones de esta unidad..."
                  rows={2}
                  className="w-full px-4 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500 resize-none"
                  style={FIELD_STYLE}
                />
              </section>
            </div>

            <div className="px-6 py-4 border-t border-[var(--adm-border)] flex gap-3 flex-shrink-0">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3 rounded-xl text-sm font-medium text-[var(--adm-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface2)] transition-colors border"
                style={{ borderColor: 'var(--adm-border)' }}
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !serialNumber || !modelId}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 disabled:scale-100 shadow-md"
                style={{ background: '#0ea5e9' }}
              >
                {saving ? 'Guardando...' : 'Guardar Unidad'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockTab;
