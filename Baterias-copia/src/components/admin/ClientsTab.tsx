import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
import {
  Search, Archive, ChevronRight, User, Phone, Mail, MapPin,
  Package, Calendar, Plus, X, AlertCircle,
  Loader2, Hash, Edit3, Save, ShoppingCart, Layers, Download,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { push, ref, get, update } from 'firebase/database';
import { db } from '../../lib/firebase';
import type { Lead, LeadStatus, Order } from '../../types';
import { BATTERIES } from '../../lib/data';
import { useLeads } from '../../hooks/useLeads';
import { useStock } from '../../hooks/useStock';
import { useBatteries } from '../../hooks/useBatteries';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<LeadStatus, { label: string; text: string; bg: string }> = {
  pending:    { label: 'Pendiente',  text: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-300' },
  inprogress: { label: 'En curso',   text: 'text-blue-700',   bg: 'bg-blue-50 border-blue-300' },
  delivered:  { label: 'Entregado',  text: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-300' },
  cancelled:  { label: 'Cancelado',  text: 'text-red-700',    bg: 'bg-red-50 border-red-300' },
};

const inputStyle = {
  background: 'var(--adm-surface2)',
  border: '1px solid var(--adm-border)',
  color: 'var(--adm-text)',
};

// ─── Georef hooks ─────────────────────────────────────────────────────────────
interface GeoProvince { id: string; nombre: string; }
interface GeoMuni     { id: string; nombre: string; }

function useProvinces() {
  const [data, setData] = useState<GeoProvince[]>([]);
  useEffect(() => {
    fetch('https://apis.datos.gob.ar/georef/api/provincias?max=100&orden=nombre')
      .then(r => r.json())
      .then(j => setData(j.provincias ?? []))
      .catch(() => {});
  }, []);
  return data;
}

function useMunicipalities(provinceId: string) {
  const [data, setData] = useState<GeoMuni[]>([]);
  useEffect(() => {
    if (!provinceId) { setData([]); return; }
    fetch(`https://apis.datos.gob.ar/georef/api/municipios?provincia=${provinceId}&max=500&orden=nombre`)
      .then(r => r.json())
      .then(j => setData(j.municipios ?? []))
      .catch(() => {});
  }, [provinceId]);
  return data;
}

// ─── Georef location selector ─────────────────────────────────────────────────
// (Removed LocationSelector because it was unused)

// ─── Active/Archived banner ───────────────────────────────────────────────────
const StatusBanner: React.FC<{ showArchived: boolean }> = ({ showArchived }) => (
  <div
    className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl mb-6 border-2 text-sm font-bold tracking-wide ${
      showArchived
        ? 'bg-orange-50 border-orange-400 text-orange-700'
        : 'bg-emerald-50 border-emerald-400 text-emerald-700'
    }`}
    style={{ letterSpacing: '0.05em' }}
  >
    <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${showArchived ? 'bg-orange-500' : 'bg-emerald-500'}`} />
    {showArchived ? '⚠️ VIENDO CLIENTES ARCHIVADOS — No son registros activos' : '✅ VIENDO CLIENTES ACTIVOS'}
  </div>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const syncStockWithLead = async (serialNumber: string, leadStatus: LeadStatus) => {
  try {
    const snap = await get(ref(db, 'stock_units'));
    if (!snap.exists()) return;
    const units = snap.val();
    for (const [id, unit] of Object.entries(units) as any) {
      if (unit.serialNumber === serialNumber) {
        let newStatus = null;
        if (leadStatus === 'delivered') newStatus = 'vendido';
        else if (leadStatus === 'inprogress') newStatus = 'reservado';
        else if (leadStatus === 'cancelled') newStatus = 'disponible';
        
        if (newStatus && unit.status !== newStatus) {
          await update(ref(db, `stock_units/${id}`), { status: newStatus, updatedAt: new Date().toISOString() });
        }
        break;
      }
    }
  } catch (e) {
    console.error('Error syncing stock', e);
  }
};

// ─── Add/Edit client modal ────────────────────────────────────────────────────
export interface ClientFormData {
  firstName: string; lastName: string; phone: string; email: string;
  interestedModel: string; query: string; status: LeadStatus;
  purchasedModel: string; serialNumber: string; orderNumber: string;
  deliveryDate: string; warrantyStart: string;
  province: string; municipality: string; address: string;
}
const EMPTY_FORM: ClientFormData = {
  firstName: '', lastName: '', phone: '', email: '',
  interestedModel: '', query: '', status: 'pending',
  purchasedModel: '', serialNumber: '', orderNumber: '',
  deliveryDate: '', warrantyStart: '',
  province: '', municipality: '', address: '',
};

const ClientFormModal: React.FC<{
  initial?: Partial<ClientFormData>;
  title: string;
  onSave: (data: ClientFormData) => Promise<void>;
  onClose: () => void;
}> = ({ initial = {}, title, onSave, onClose }) => {
  const [form, setForm] = useState<ClientFormData>({ ...EMPTY_FORM, ...initial });
  const [saving, setSaving] = useState(false);
  const set = (k: keyof ClientFormData, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.firstName || !form.lastName || !form.phone) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
    onClose();
  };

  const provinces = useProvinces();
  const selectedProv = provinces.find(p => p.nombre === form.province);
  const municipalities = useMunicipalities(selectedProv?.id ?? '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-2xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col"
        style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0" style={{ borderColor: 'var(--adm-border)' }}>
          <h2 className="font-bold text-[var(--adm-text)] text-lg">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-[var(--adm-surface2)] text-[var(--adm-muted)] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {/* Personal data */}
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--adm-muted)] mb-3">Datos personales</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Nombre *', key: 'firstName', placeholder: 'Juan' },
                { label: 'Apellido *', key: 'lastName', placeholder: 'García' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">{label}</label>
                  <input value={form[key as keyof ClientFormData]} onChange={e => set(key as keyof ClientFormData, e.target.value)}
                    placeholder={placeholder} className="w-full px-3 py-2.5 text-sm rounded-xl outline-none" style={inputStyle} />
                </div>
              ))}
              <div>
                <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Teléfono *</label>
                <input value={form.phone} onChange={e => set('phone', e.target.value)} type="tel"
                  placeholder="+54 11..." className="w-full px-3 py-2.5 text-sm rounded-xl outline-none" style={inputStyle} />
              </div>
              <div>
                <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Email</label>
                <input value={form.email} onChange={e => set('email', e.target.value)} type="email"
                  placeholder="juan@email.com" className="w-full px-3 py-2.5 text-sm rounded-xl outline-none" style={inputStyle} />
              </div>
            </div>
          </section>

          {/* Location — Georef cascade */}
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--adm-muted)] mb-3">Ubicación</p>
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Provincia *</label>
                <select value={form.province} onChange={e => setForm(p => ({ ...p, province: e.target.value, municipality: '' }))}
                  className="w-full px-3 py-2.5 text-sm rounded-xl outline-none max-h-48 overflow-y-auto" style={inputStyle}>
                  <option value="">Seleccioná una provincia...</option>
                  {provinces.map(p => <option key={p.id} value={p.nombre}>{p.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Municipio / Partido *</label>
                <select value={form.municipality} onChange={e => set('municipality', e.target.value)}
                  disabled={!form.province || municipalities.length === 0}
                  className="w-full px-3 py-2.5 text-sm rounded-xl outline-none disabled:opacity-50 max-h-48 overflow-y-auto" style={inputStyle}>
                  <option value="">{form.province ? 'Seleccioná un municipio...' : 'Primero elegí una provincia'}</option>
                  {municipalities.map(m => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Dirección / Barrio (opcional)</label>
                <input value={form.address} onChange={e => set('address', e.target.value)}
                  placeholder="Ej: Av. Corrientes 1234, Palermo"
                  className="w-full px-3 py-2.5 text-sm rounded-xl outline-none" style={inputStyle} />
              </div>
            </div>
          </section>

          {/* Consulta */}
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--adm-muted)] mb-3">Consulta</p>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Modelo de interés</label>
                <select value={form.interestedModel} onChange={e => set('interestedModel', e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl outline-none" style={inputStyle}>
                  <option value="">Seleccionar...</option>
                  {BATTERIES.map(b => <option key={b.id} value={b.model}>{b.model}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Estado</label>
                <select value={form.status} onChange={e => set('status', e.target.value as LeadStatus)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl outline-none" style={inputStyle}>
                  <option value="pending">Pendiente</option>
                  <option value="inprogress">En curso</option>
                  <option value="delivered">Entregado</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[var(--adm-muted)] text-xs mb-1 block font-semibold">Consulta original</label>
              <textarea value={form.query} onChange={e => set('query', e.target.value)} rows={3}
                placeholder="Escribí la consulta del cliente..."
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none resize-none" style={inputStyle} />
            </div>
          </section>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex gap-3 flex-shrink-0" style={{ borderColor: 'var(--adm-border)' }}>
          <button onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-medium text-[var(--adm-muted)] transition-colors hover:bg-[var(--adm-surface2)]"
            style={{ border: '1px solid var(--adm-border)' }}>Cancelar</button>
          <button onClick={handleSave} disabled={saving || !form.firstName || !form.phone}
            className="flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
            style={{ background: '#0ea5e9' }}>
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Guardando...</> : <><Save className="w-4 h-4" />Guardar cliente</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Add Order Modal ──────────────────────────────────────────────────────────
const AddOrderModal: React.FC<{
  lead: Lead;
  initialOrder?: Order;
  onSave: (order: Omit<Order, 'id' | 'createdAt'>) => Promise<void>;
  onClose: () => void;
}> = ({ lead, initialOrder, onSave, onClose }) => {
  const { stock } = useStock();
  const { batteries } = useBatteries();
  const [selectedUnitId, setSelectedUnitId] = useState(initialOrder?.stockUnitId || '');
  const [orderNumber, setOrderNumber] = useState(initialOrder?.orderNumber || '');
  const [deliveryDate, setDeliveryDate] = useState(initialOrder?.deliveryDate || '');
  const [warrantyStart, setWarrantyStart] = useState(initialOrder?.warrantyStart || '');
  const [warrantyYears, setWarrantyYears] = useState(initialOrder?.warrantyYears?.toString() || '');
  const [totalAmount, setTotalAmount] = useState(initialOrder?.totalAmount?.toString() || '');
  const [status, setStatus] = useState<Order['status']>(initialOrder?.status || 'inprogress');
  const [saving, setSaving] = useState(false);

  // Solo stock disponible, exterior, o el ya asignado a esta orden
  const assignableStock = stock.filter(u => 
    u.status === 'disponible' || u.status === 'exterior' || u.id === initialOrder?.stockUnitId
  );
  const selectedUnit = stock.find(u => u.id === selectedUnitId) || (initialOrder ? stock.find(u => u.id === initialOrder.stockUnitId) : null);
  const selectedBattery = selectedUnit ? batteries.find(b => b.id === selectedUnit.modelId) : null;

  useEffect(() => {
    if (selectedBattery && !totalAmount && !initialOrder) {
      setTotalAmount(selectedBattery.price.toString());
    }
  }, [selectedBattery, initialOrder, totalAmount]);

  const handleSave = async () => {
    if (!selectedUnit || !selectedBattery) return;
    setSaving(true);
    
    let warrantyEnd: string | undefined = undefined;
    if (warrantyStart && warrantyYears) {
      const d = new Date(warrantyStart + 'T00:00:00'); // Force local interpretation
      d.setFullYear(d.getFullYear() + parseInt(warrantyYears, 10));
      warrantyEnd = d.toISOString().split('T')[0];
    }

    await onSave({
      stockUnitId: selectedUnit.id,
      serialNumber: selectedUnit.serialNumber,
      model: selectedBattery.model,
      extensions: selectedUnit.extensions || [],
      orderNumber: orderNumber || '',
      deliveryDate: deliveryDate || '',
      warrantyStart: warrantyStart || '',
      warrantyYears: warrantyYears ? parseInt(warrantyYears, 10) : (null as unknown as number),
      warrantyEnd: warrantyEnd || (null as unknown as string),
      soldPrice: totalAmount ? parseFloat(totalAmount) : (null as unknown as number),
      totalAmount: totalAmount ? parseFloat(totalAmount) : (null as unknown as number), // Mantener por retrocompatibilidad
      status: status || 'inprogress',
    });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl flex flex-col"
        style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}
      >
        <div className="px-6 py-5 border-b border-[var(--adm-border)] flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="font-black text-lg text-[var(--adm-text)]">{initialOrder ? 'Editar Compra' : 'Agregar Compra'}</h2>
            <p className="text-[var(--adm-muted)] text-xs mt-0.5">{lead.firstName} {lead.lastName}</p>
          </div>
          <button onClick={onClose} className="p-1 text-[var(--adm-muted)] hover:text-[var(--adm-text)] rounded-lg hover:bg-[var(--adm-surface2)] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4 overflow-y-auto">
          {/* Asignación de Stock */}
          <div>
            <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold uppercase tracking-wide">
              Asignar equipo de stock <span className="text-red-400">*</span>
            </label>
            <select
              value={selectedUnitId}
              onChange={e => setSelectedUnitId(e.target.value)}
              disabled={!!initialOrder}
              className="w-full px-3 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500 disabled:opacity-50"
              style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }}
            >
              <option value="">Seleccionar equipo disponible...</option>
              {assignableStock.map(u => {
                const bat = batteries.find(b => b.id === u.modelId);
                const isExterior = u.status === 'exterior';
                return (
                  <option key={u.id} value={u.id}>
                    {isExterior ? '🌐 ' : ''}{u.serialNumber} — {bat?.model || 'Modelo ?'}{isExterior ? ' (EXTERIOR)' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Preview del equipo seleccionado */}
          {selectedUnit && selectedBattery && (
            <div className="rounded-xl p-4 border" style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)' }}>
              <p className="text-[10px] font-black text-[var(--adm-muted)] uppercase tracking-widest mb-2">Detalles del equipo</p>
              <p className="font-bold text-sm text-[var(--adm-text)]">{selectedBattery.model}</p>
              <div className="flex items-center gap-1.5 mt-1 text-[var(--adm-muted)] text-xs">
                <Hash className="w-3 h-3" />{selectedUnit.serialNumber}
                {selectedUnit.status === 'exterior' && (
                  <span className="ml-2 text-[9px] font-black bg-violet-100 text-violet-700 border border-violet-300 px-1.5 py-0.5 rounded-full">EXTERIOR</span>
                )}
              </div>
              {selectedUnit.hasExtensions && selectedUnit.extensions && selectedUnit.extensions.length > 0 && (
                <div className="mt-2">
                  <p className="text-[10px] font-bold text-[var(--adm-muted)] mb-1 flex items-center gap-1"><Layers className="w-3 h-3" /> Extensiones incluidas:</p>
                  {selectedUnit.extensions.map((ext, i) => (
                    <p key={i} className="text-xs text-[var(--adm-muted)] ml-4">• {ext.model} — #{ext.serialNumber}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold uppercase tracking-wide">Estado de Pedido</label>
              <select value={status} onChange={e => setStatus(e.target.value as any)}
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }}>
                <option value="pending">Pendiente</option>
                <option value="inprogress">En curso</option>
                <option value="delivered">Entregado</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
            <div>
              <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold uppercase tracking-wide">N° de Pedido</label>
              <input value={orderNumber} onChange={e => setOrderNumber(e.target.value)}
                placeholder="ORD-XXX"
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }} />
            </div>
            <div>
              <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold uppercase tracking-wide">Fecha de Entrega</label>
              <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }} />
            </div>
            <div>
              <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold uppercase tracking-wide">Total (USD)</label>
              <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }} />
            </div>
            <div>
              <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold uppercase tracking-wide">Inicio Garantía</label>
              <input type="date" value={warrantyStart} onChange={e => setWarrantyStart(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }} />
            </div>
            <div>
              <label className="text-[var(--adm-muted)] text-xs mb-1.5 block font-bold uppercase tracking-wide">Años Garantía</label>
              <input type="number" value={warrantyYears} onChange={e => setWarrantyYears(e.target.value)}
                placeholder="Ej: 2" min="0" max="15"
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none border transition-colors focus:border-brand-500"
                style={{ background: 'var(--adm-surface2)', borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }} />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[var(--adm-border)] flex gap-3 flex-shrink-0">
          <button onClick={onClose}
            className="flex-1 py-3 rounded-xl text-sm font-medium text-[var(--adm-muted)] hover:bg-[var(--adm-surface2)] transition-colors border"
            style={{ borderColor: 'var(--adm-border)' }}>Cancelar</button>
          <button onClick={handleSave} disabled={saving || !selectedUnitId}
            className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50 shadow-md"
            style={{ background: '#0ea5e9' }}>
            {saving ? 'Guardando...' : 'Registrar compra'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Client list ──────────────────────────────────────────────────────────────
const ClientsList: React.FC<{
  showArchived: boolean;
  leads: Lead[];
  loading: boolean;
  onArchive: (id: string, archived: boolean) => void;
  onAdd: () => void;
}> = ({ showArchived, leads, loading, onArchive, onAdd }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all'); // '1'-'12' or 'all'
  const [yearFilter, setYearFilter] = useState<string>('all');
  const navigate = useNavigate();

  // Build year list from available leads
  const availableYears = Array.from(
    new Set(leads.map(l => String(new Date(l.createdAt).getFullYear())))
  ).sort((a, b) => Number(b) - Number(a));

  const MONTHS = [
    { value: '1', label: 'Enero' }, { value: '2', label: 'Febrero' },
    { value: '3', label: 'Marzo' }, { value: '4', label: 'Abril' },
    { value: '5', label: 'Mayo' }, { value: '6', label: 'Junio' },
    { value: '7', label: 'Julio' }, { value: '8', label: 'Agosto' },
    { value: '9', label: 'Septiembre' }, { value: '10', label: 'Octubre' },
    { value: '11', label: 'Noviembre' }, { value: '12', label: 'Diciembre' },
  ];

  const filtered = leads.filter(l => {
    if (l.archived !== showArchived) return false;
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      l.firstName.toLowerCase().includes(q) ||
      l.lastName.toLowerCase().includes(q) ||
      l.phone.includes(search) ||
      (l.serialNumber?.toLowerCase().includes(q) ?? false) ||
      (l.orderNumber?.toLowerCase().includes(q) ?? false) ||
      (l.province?.toLowerCase().includes(q) ?? false) ||
      (l.municipality?.toLowerCase().includes(q) ?? false) ||
      (l.purchasedModel?.toLowerCase().includes(q) ?? false);
    const matchStatus = statusFilter === 'all' || l.status === statusFilter;
    const leadDate = new Date(l.createdAt);
    const matchMonth = monthFilter === 'all' || String(leadDate.getMonth() + 1) === monthFilter;
    const matchYear  = yearFilter  === 'all' || String(leadDate.getFullYear()) === yearFilter;
    return matchSearch && matchStatus && matchMonth && matchYear;
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <div>
          <h1 className="font-bold text-2xl text-[var(--adm-text)]">Gestión de Clientes</h1>
          <p className="text-[var(--adm-muted)] text-sm mt-0.5">{filtered.length} resultado(s)</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02]"
            style={{ background: '#0ea5e9' }}>
            <Plus className="w-4 h-4" /> Agregar cliente
          </button>
          <button onClick={() => navigate(showArchived ? '/gestion-interna/clientes' : '/gestion-interna/clientes/archivados')}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all"
            style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', color: 'var(--adm-muted)' }}>
            <Archive className="w-3.5 h-3.5" />
            {showArchived ? 'Ver activos' : 'Ver archivados'}
          </button>
        </div>
      </div>

      {/* Status banner */}
      <StatusBanner showArchived={showArchived} />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--adm-muted)]" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, teléfono, N° serie, modelo..."
            className="w-full pl-9 pr-8 py-2.5 text-sm rounded-xl outline-none"
            style={{ background: 'var(--adm-surface2)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)' }} />
          {search && (
            <button onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--adm-muted)] hover:text-[var(--adm-text)]">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {/* Month/Year filters */}
        <select value={monthFilter} onChange={e => setMonthFilter(e.target.value)}
          className="px-3 py-2 rounded-xl text-xs font-semibold outline-none cursor-pointer"
          style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)' }}>
          <option value="all">Todos los meses</option>
          {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <select value={yearFilter} onChange={e => setYearFilter(e.target.value)}
          className="px-3 py-2 rounded-xl text-xs font-semibold outline-none cursor-pointer"
          style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)' }}>
          <option value="all">Todos los años</option>
          {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        {/* Status pills */}
        <div className="flex gap-1.5 flex-wrap">
          {(['all', 'pending', 'inprogress', 'delivered', 'cancelled'] as const).map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === s ? 'bg-brand-500 text-white' : 'text-[var(--adm-muted)] hover:text-[var(--adm-text)]'
              }`}
              style={{ border: statusFilter === s ? '1px solid transparent' : '1px solid var(--adm-border)', background: statusFilter === s ? undefined : 'var(--adm-surface)' }}>
              {s === 'all' ? 'Todos' : STATUS_CONFIG[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex flex-col gap-2">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-[var(--adm-muted)] text-sm">Sin resultados.</div>
        ) : (
          filtered.map(lead => {
            const sc = STATUS_CONFIG[lead.status];
            const location = lead.municipality
              ? `${lead.municipality}, ${lead.province}`
              : lead.city;
            return (
              <div key={lead.id}
                className="rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer transition-all duration-200 group"
                style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}
                onClick={() => navigate(`/gestion-interna/clientes/detalle/${lead.id}`)}>
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-brand-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-[var(--adm-text)]">
                        {lead.firstName} {lead.lastName}
                      </span>
                      {lead.serialNumber && (
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-brand-600">
                          <Hash className="w-2.5 h-2.5" />{lead.serialNumber}
                        </span>
                      )}
                      {lead.orderNumber && (
                        <span className="text-[var(--adm-muted)] text-xs">#{lead.orderNumber}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-[var(--adm-muted)] text-xs flex-wrap">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{lead.phone}</span>
                      {location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{location}</span>}
                      {lead.purchasedModel
                        ? <span className="flex items-center gap-1"><Package className="w-3 h-3" />{lead.purchasedModel}</span>
                        : lead.interestedModel && <span className="flex items-center gap-1 opacity-70"><Package className="w-3 h-3" />Int: {lead.interestedModel}</span>
                      }
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(lead.createdAt).toLocaleDateString('es-AR')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                  <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${sc.bg} ${sc.text}`}>
                    {sc.label}
                  </span>
                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={e => { e.stopPropagation(); onArchive(lead.id, !lead.archived); }}
                      className="p-1.5 rounded-lg text-[var(--adm-muted)] hover:text-amber-600 transition-all hover:bg-amber-50"
                      title={lead.archived ? 'Desarchivar' : 'Archivar'}>
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-[var(--adm-muted)]" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// ─── Client detail ────────────────────────────────────────────────────────────
const ClientDetail: React.FC<{
  leads: Lead[];
  onUpdate: (id: string, data: Partial<Lead>) => Promise<void>;
  onArchive: (id: string, archived: boolean) => void;
}> = ({ leads, onUpdate, onArchive }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const lead = leads.find(l => l.id === id);
  const [editing, setEditing] = useState(false);
  const [addingOrder, setAddingOrder] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (formData: ClientFormData) => {
    setSaving(true);
    await onUpdate(lead!.id, {
      firstName: formData.firstName, lastName: formData.lastName,
      phone: formData.phone, email: formData.email,
      interestedModel: formData.interestedModel, query: formData.query,
      status: formData.status,
      province: formData.province || undefined, municipality: formData.municipality || undefined,
      address: formData.address || undefined,
      city: formData.municipality || formData.province || lead!.city,
    });
    if (formData.serialNumber) {
      syncStockWithLead(formData.serialNumber, formData.status);
    }
    setSaving(false);
  };

  const toFormData = (l: Lead): ClientFormData => ({
    firstName: l.firstName, lastName: l.lastName, phone: l.phone, email: l.email ?? '',
    interestedModel: l.interestedModel, query: l.query, status: l.status,
    purchasedModel: l.purchasedModel ?? '', serialNumber: l.serialNumber ?? '',
    orderNumber: l.orderNumber ?? '', deliveryDate: l.deliveryDate?.split('T')[0] ?? '',
    warrantyStart: l.warrantyStart?.split('T')[0] ?? '',
    province: l.province ?? '', municipality: l.municipality ?? '', address: l.address ?? '',
  });

  if (!lead) return (
    <div className="text-center py-20">
      <AlertCircle className="w-8 h-8 text-[var(--adm-muted)] mx-auto mb-3" />
      <p className="text-[var(--adm-muted)] text-sm">Cliente no encontrado.</p>
      <button onClick={() => navigate('/gestion-interna/clientes')} className="adm-btn-primary mt-4">← Volver</button>
    </div>
  );

  const sc = STATUS_CONFIG[lead.status];
  const location = lead.municipality ? `${lead.municipality}, ${lead.province}` : lead.city;

  const handleSaveOrder = async (orderData: Omit<Order, 'id' | 'createdAt'>) => {
    let updatedOrders: Order[];
    
    if (editingOrder) {
      updatedOrders = (lead.orders || []).map(o => o.id === editingOrder.id ? { ...o, ...orderData } : o);
      // Sincronizar stock físico con el nuevo estado editado
      if (orderData.status) {
        await syncStockWithLead(orderData.serialNumber, orderData.status as LeadStatus);
      }
    } else {
      const newOrder: Order = {
        ...orderData,
        id: Math.random().toString(36).substring(2, 9),
        createdAt: new Date().toISOString(),
      };
      updatedOrders = [...(lead.orders || []), newOrder];
      await syncStockWithLead(newOrder.serialNumber, (newOrder.status as LeadStatus) || 'inprogress');
    }

    // Sincronización de Estados del Cliente
    let newLeadStatus = lead.status;
    if (updatedOrders.length > 0) {
      const allCancelled = updatedOrders.every(o => o.status === 'cancelled');
      const anyInProgress = updatedOrders.some(o => o.status === 'inprogress');
      
      if (allCancelled) {
        newLeadStatus = 'cancelled';
      } else if (anyInProgress) {
        newLeadStatus = 'inprogress';
      } else if (updatedOrders.some(o => o.status === 'delivered')) {
        newLeadStatus = 'delivered';
      }
    }

    await onUpdate(lead.id, { orders: updatedOrders, status: newLeadStatus });
    setEditingOrder(null);
    setAddingOrder(false);
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const emitDate = new Date().toLocaleDateString('es-AR');

    // ─── Header ───
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('FICHA DE CLIENTE Y GARANTÍA - BLUETTI AR', 14, 20);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de emisión: ${emitDate}`, 14, 28);
    
    // ─── Personal Data ───
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Datos Personales', 14, 40);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const startY = 48;
    const lineH = 6;
    doc.text(`Nombre: ${lead.firstName} ${lead.lastName}`, 14, startY);
    doc.text(`Email: ${lead.email || '—'}`, 14, startY + lineH);
    doc.text(`Teléfono: ${lead.phone}`, 14, startY + lineH * 2);
    doc.text(`Provincia: ${lead.province || '—'}`, 14, startY + lineH * 3);
    doc.text(`Dirección: ${lead.address || '—'}`, 14, startY + lineH * 4);

    // ─── Purchase History Table ───
    const tableData = (lead.orders || []).map(order => {
      // Build serial number string with extensions
      let serialStr = order.serialNumber;
      if (order.extensions && order.extensions.length > 0) {
        const extStrs = order.extensions.map(ext => `+ ${ext.model}: ${ext.serialNumber}`);
        serialStr += '\n' + extStrs.join('\n');
      }

      return [
        order.model,
        serialStr,
        order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString('es-AR') : '—',
        order.warrantyStart ? new Date(order.warrantyStart).toLocaleDateString('es-AR') : '—'
      ];
    });

    autoTable(doc, {
      startY: startY + lineH * 6,
      head: [['Modelo', 'N° de Serie / Extensiones', 'Fecha de Entrega', 'Inicio de Garantía']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [14, 165, 233] }, // brand-500
      styles: { fontSize: 9, cellPadding: 4 },
      columnStyles: {
        1: { cellWidth: 70 } // Dar más espacio a los números de serie
      }
    });

    // ─── Save ───
    doc.save(`Ficha_${lead.firstName}_${lead.lastName}.pdf`);
  };

  return (
    <>
      {editing && (
        <ClientFormModal
          title={`Editar: ${lead.firstName} ${lead.lastName}`}
          initial={toFormData(lead)}
          onSave={handleUpdate}
          onClose={() => setEditing(false)}
        />
      )}
      {(addingOrder || editingOrder) && (
        <AddOrderModal
          lead={lead}
          initialOrder={editingOrder || undefined}
          onSave={handleSaveOrder}
          onClose={() => {
            setAddingOrder(false);
            setEditingOrder(null);
          }}
        />
      )}

      <div className="w-full max-w-7xl mx-auto">
        <button onClick={() => navigate('/gestion-interna/clientes')}
          className="flex items-center gap-1.5 text-[var(--adm-muted)] hover:text-[var(--adm-text)] text-sm mb-6 transition-colors">
          ← Volver a clientes
        </button>

        {/* Header card */}
        <div className="rounded-2xl p-5 mb-4 flex flex-col sm:flex-row sm:items-start gap-4" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
          <div className="w-12 h-12 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center flex-shrink-0">
            <User className="w-6 h-6 text-brand-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-black text-2xl text-[var(--adm-text)]">{lead.firstName} {lead.lastName}</h1>
              <span className={`px-3 py-1 rounded-full border text-xs font-bold ${sc.bg} ${sc.text}`}>{sc.label}</span>
            </div>
            <p className="text-[var(--adm-muted)] text-xs mt-1">
              Registrado el {new Date(lead.createdAt).toLocaleString('es-AR')}
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0 flex-wrap justify-end">
            <button onClick={generatePDF}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.25)' }}>
              <Download className="w-4 h-4" /> Exportar Ficha PDF
            </button>
            <button onClick={() => setAddingOrder(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.25)' }}>
              <ShoppingCart className="w-4 h-4" /> Agregar compra
            </button>
            <button onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'rgba(14,165,233,0.1)', color: '#0ea5e9', border: '1px solid rgba(14,165,233,0.25)' }}>
              <Edit3 className="w-4 h-4" /> Editar
            </button>
            <button onClick={() => { onArchive(lead.id, !lead.archived); navigate('/gestion-interna/clientes'); }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'var(--adm-surface2)', border: '1px solid var(--adm-border)', color: 'var(--adm-muted)' }}>
              <Archive className="w-4 h-4" />
              {lead.archived ? 'Desarchivar' : 'Archivar'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
          {/* Info grid */}
          <div className="rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
            {[
              { icon: <Phone className="w-3.5 h-3.5" />, label: 'Teléfono', value: lead.phone },
              { icon: <Mail className="w-3.5 h-3.5" />, label: 'Email', value: lead.email || '—' },
              { icon: <MapPin className="w-3.5 h-3.5" />, label: 'Ubicación', value: location || '—' },
              { icon: <Package className="w-3.5 h-3.5" />, label: 'Interesado en', value: lead.interestedModel || '—' },
              ...(lead.address ? [{ icon: <MapPin className="w-3.5 h-3.5" />, label: 'Dirección', value: lead.address }] : []),
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="text-brand-500">{item.icon}</span>
                <div>
                  <p className="text-[var(--adm-muted)] text-[10px] uppercase tracking-wider font-semibold">{item.label}</p>
                  <p className="text-[var(--adm-text)] text-sm font-medium">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Query */}
          {lead.query && (
            <div className="rounded-xl p-5 h-fit" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
              <p className="text-[var(--adm-muted)] text-[10px] uppercase tracking-wider font-semibold mb-2">Consulta original</p>
              <p className="text-[var(--adm-text)] text-sm leading-relaxed">{lead.query}</p>
            </div>
          )}
        </div>

        {/* Historial de compras */}
        <div className="rounded-2xl overflow-hidden mb-4" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
          <div className="px-5 py-4 border-b border-[var(--adm-border)] flex items-center justify-between">
            <p className="font-black text-sm text-[var(--adm-text)] uppercase tracking-widest">Historial de Compras</p>
            <span className="text-xs text-[var(--adm-muted)] font-medium">{(lead.orders ?? []).length} compra{(lead.orders ?? []).length !== 1 ? 's' : ''}</span>
          </div>
          {(!lead.orders || lead.orders.length === 0) ? (
            <div className="p-8 text-center text-[var(--adm-muted)] text-sm">
              Sin compras registradas. Usá el botón "Agregar compra" para registrar una.
            </div>
          ) : (
            <div className="divide-y" style={{ '--tw-divide-color': 'var(--adm-border)' } as React.CSSProperties}>
              {lead.orders.map((order) => {
                const orderStatusLabel = {
                  pending: 'Pendiente', inprogress: 'En curso', 
                  delivered: 'Entregado', cancelled: 'Cancelado'
                }[order.status || 'inprogress'];
                const orderStatusColor = {
                  pending: 'text-amber-500', inprogress: 'text-blue-500', 
                  delivered: 'text-emerald-500', cancelled: 'text-red-500'
                }[order.status || 'inprogress'];

                return (
                  <div key={order.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Package className="w-4 h-4 text-brand-500" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-[var(--adm-text)]">{order.model}</p>
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${orderStatusColor}`}>
                            • {orderStatusLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[var(--adm-muted)] text-xs">
                          <Hash className="w-3 h-3" />{order.serialNumber}
                          {order.orderNumber && <span className="ml-2">#{order.orderNumber}</span>}
                          {(order.soldPrice || order.totalAmount) && <span className="ml-2 font-bold text-emerald-600">USD {order.soldPrice || order.totalAmount}</span>}
                        </div>
                        
                        {/* Detalle de Extensiones Claro */}
                        {order.extensions && order.extensions.length > 0 && (
                          <div className="mt-2 text-xs text-[var(--adm-muted)]">
                            <p className="font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1">
                              <Layers className="w-3 h-3" /> Extensiones ({order.extensions.length})
                            </p>
                            <ul className="pl-4 list-disc marker:text-brand-300">
                              {order.extensions.map((ext, idx) => (
                                <li key={idx}>Expansión {idx + 1}: {ext.model} (Serie: {ext.serialNumber})</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <div className="text-right text-xs text-[var(--adm-muted)]">
                        {order.deliveryDate && <p>Entrega: <span className="font-bold">{new Date(order.deliveryDate).toLocaleDateString('es-AR')}</span></p>}
                        {order.warrantyEnd && (
                          <p className="text-brand-600">Garantía hasta: <span className="font-bold">{new Date(order.warrantyEnd).toLocaleDateString('es-AR')}</span></p>
                        )}
                        <p className="mt-1 text-[10px] opacity-75">Registrada: {new Date(order.createdAt).toLocaleDateString('es-AR')}</p>
                      </div>
                      <button onClick={() => setEditingOrder(order)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-600 hover:bg-brand-50 transition-colors border border-transparent hover:border-brand-200">
                        <Edit3 className="w-3.5 h-3.5" /> Editar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {saving && (
          <div className="flex items-center gap-2 text-[var(--adm-muted)] text-sm py-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Guardando...
          </div>
        )}
      </div>
    </>
  );
};

// ─── ClientsTab (root) ────────────────────────────────────────────────────────
const ClientsTab: React.FC = () => {
  const { leads, loading, toggleArchive, updateLead } = useLeads();
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAdd = async (formData: ClientFormData) => {
    const now = new Date().toISOString();
    const city = formData.municipality || formData.province || formData.address || '';
    
    await push(ref(db, 'leads'), {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      city,
      province: formData.province || null,
      municipality: formData.municipality || null,
      address: formData.address || null,
      interestedModel: formData.interestedModel || null,
      query: formData.query.trim() || null,
      status: formData.status,
      archived: false,
      createdAt: now,
    });
  };

  return (
    <>
      {showAddModal && (
        <ClientFormModal
          title="Agregar nuevo cliente"
          onSave={handleAdd}
          onClose={() => setShowAddModal(false)}
        />
      )}
      <Routes>
        <Route index element={
          <ClientsList leads={leads} loading={loading} showArchived={false}
            onArchive={toggleArchive} onAdd={() => setShowAddModal(true)} />
        } />
        <Route path="archivados" element={
          <ClientsList leads={leads} loading={loading} showArchived={true}
            onArchive={toggleArchive} onAdd={() => setShowAddModal(true)} />
        } />
        <Route path="detalle/:id" element={
          <ClientDetail leads={leads} onUpdate={updateLead} onArchive={toggleArchive} />
        } />
      </Routes>
    </>
  );
};


export default ClientsTab;
