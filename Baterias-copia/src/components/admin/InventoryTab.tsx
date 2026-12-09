import React, { useState, useCallback } from 'react';
import {
  Search, Edit2, X, Check, DollarSign, LayoutGrid, List,
  ChevronRight, ChevronLeft, Battery, Zap, Weight, Repeat2, Package,
  CheckCircle2, AlertCircle, XCircle, Cpu, Loader2, Sun,
  Layers, Shield, Thermometer, Clock, Eye, EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, update } from 'firebase/database';
import { db } from '../../lib/firebase';
import { useBatteries } from '../../hooks/useBatteries';
import type { BatterySpec, SupportLevel } from '../../types';

// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORY_LABELS: Record<string, string> = {
  portatiles: 'Portátil',
  casa: 'Para Casa',
  expansion: 'Expansión',
  industrial: 'Industrial',
  movilidad: 'Movilidad',
  accesorios: 'Accesorios'
};

const CATEGORY_COLORS: Record<string, string> = {
  portatiles: 'text-sky-600 bg-sky-50 border-sky-200',
  casa: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  expansion: 'text-violet-600 bg-violet-50 border-violet-200',
  industrial: 'text-amber-700 bg-amber-50 border-amber-200',
  movilidad: 'text-rose-600 bg-rose-50 border-rose-200',
  accesorios: 'text-slate-600 bg-slate-50 border-slate-200',
};

const FILTERS = ['all', 'portatiles', 'casa', 'movilidad', 'industrial', 'expansion', 'accesorios'] as const;

// Smart keyword search
const SMART_KEYWORDS: Record<string, (b: BatterySpec) => boolean> = {
  heladera: b => typeof b.capabilities?.heladera === 'string' && !b.capabilities.heladera.toLowerCase().startsWith('no'),
  aire: b => typeof b.capabilities?.aire_acondicionado === 'string' && !b.capabilities.aire_acondicionado.toLowerCase().startsWith('no'),
  camping: b => b.category === 'portatiles',
  hogar: b => b.category === 'casa',
  industrial: b => b.category === 'industrial',
  expansion: b => b.category === 'expansion',
};

function Target(props: React.SVGProps<SVGSVGElement>) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>;
}

// ─── Lógica para interpretar strings de Firebase ──────────────────────────────
function getCapLevel(text?: string | any): SupportLevel {
  if (!text || typeof text !== 'string') return 'no';
  const lower = text.toLowerCase();
  if (lower.startsWith('sí') || lower.startsWith('si')) return 'full';
  if (lower.startsWith('no')) return 'no';
  return 'partial';
}

// ─── Price Edit Modal ─────────────────────────────────────────────────────────
const PriceModal: React.FC<{ battery: BatterySpec; onClose: () => void }> = ({ battery, onClose }) => {
  const [price, setPrice] = useState(String(battery.price ?? ''));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    const num = parseFloat(price);
    if (isNaN(num)) return;
    setSaving(true);
    try {
      await update(ref(db), { [`batteries/${battery.id}/price`]: num });
      setSaved(true);
      setTimeout(onClose, 800);
    } catch (err) {
      console.error('Error updating price:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl p-6 shadow-2xl z-10"
        style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-[var(--adm-text)] text-lg">Editar Precio Interno</h3>
            <p className="text-[var(--adm-muted)] text-xs mt-0.5">{battery.model}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-[var(--adm-surface2)] text-[var(--adm-muted)] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="relative mb-4">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--adm-muted)]" />
          <input
            value={price} onChange={e => setPrice(e.target.value)}
            type="number" step="1" min="0" autoFocus placeholder="Ej: 1500"
            onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') onClose(); }}
            className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
            style={{ background: 'var(--adm-surface2)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)' }}
          />
        </div>
        <p className="text-xs mb-5 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 text-amber-700 dark:text-amber-300">
          ⚠️ Precio <strong>interno</strong>. No visible para el público.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium text-[var(--adm-muted)] hover:bg-[var(--adm-surface2)] transition-colors"
            style={{ border: '1px solid var(--adm-border)' }}>Cancelar</button>
          <button onClick={handleSave} disabled={saving || saved}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 text-white"
            style={{ background: saved ? '#10b981' : '#0ea5e9', opacity: saving ? 0.7 : 1 }}>
            {saved ? <><Check className="w-4 h-4" />Guardado</> : saving ? 'Guardando...' : <><Check className="w-4 h-4" />Guardar</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Premium Wide Detail Modal ────────────────────────────────────────────────
const DetailModal: React.FC<{ battery: BatterySpec; onClose: () => void; onEditPrice: () => void; }> = ({ battery, onClose, onEditPrice }) => {
  const [activeImage, setActiveImage] = useState(0);
  
  // Resolvemos la lista de imágenes (priorizamos el array "images", si no hay, la propiedad "image", sino un fallback básico)
  const images = battery.images?.length 
    ? battery.images 
    : [battery.image || `/${battery.model.replace(/\s+/g, '')}.webp`];

  const specs = [
    { label: 'Capacidad Base', value: battery.capacityWh > 0 ? (battery.capacityWh >= 1000 ? `${(battery.capacityWh / 1000).toFixed(2)} kWh` : `${battery.capacityWh} Wh`) : '—', icon: <Battery className="w-4 h-4" /> },
    { label: 'Salida Continua', value: battery.outputW > 0 ? (battery.outputW >= 1000 ? `${(battery.outputW / 1000).toFixed(1)} kW` : `${battery.outputW} W`) : '—', icon: <Zap className="w-4 h-4" /> },
    { label: 'Pico (Surge)', value: battery.surgeW > 0 ? (battery.surgeW >= 1000 ? `${(battery.surgeW / 1000).toFixed(1)} kW` : `${battery.surgeW} W`) : '—', icon: <Cpu className="w-4 h-4" /> },
    { label: 'Voltaje Salida', value: battery.voltage || '—', icon: <Zap className="w-4 h-4" /> },
    { label: 'Ciclos de vida', value: battery.lifeCycles ? `${battery.lifeCycles.toLocaleString()}+` : '—', icon: <Repeat2 className="w-4 h-4" /> },
    { label: 'Peso', value: battery.weightKg ? `${battery.weightKg} kg` : '—', icon: <Weight className="w-4 h-4" /> },
  ];

  const ts = battery.technicalSpecs || {};
  const advSpecs = [
    { label: 'Entrada Solar Máx.', value: ts.solarInputMax || ts.maxSolarInput || 'N/A', icon: <Sun className="w-4 h-4" /> },
    { label: 'Tipo de Batería', value: ts.batteryType || (battery.lifeCycles >= 2000 ? 'LiFePO4' : 'N/A'), icon: <Layers className="w-4 h-4" /> },
    { label: 'Cap. con Expansión', value: ts.maxCapacity || ts.expandable || 'No expandible', icon: <Battery className="w-4 h-4" /> },
    { label: 'Switchover UPS', value: ts.switchoverUPS || ts.upsSwitchover || '<20ms (Estándar)', icon: <Clock className="w-4 h-4" /> },
    { label: 'Refrigeración', value: ts.cooling || ts.coolingSystem || 'Activa/Pasiva', icon: <Thermometer className="w-4 h-4" /> },
    { label: 'Protección IP', value: ts.protection || ts.ipRating || 'IP20', icon: <Shield className="w-4 h-4" /> },
    { label: 'Dimensiones', value: ts.dimensions || 'No especificadas', icon: <Package className="w-4 h-4" /> },
  ];

  const caps: Record<string, any> = battery.capabilities || {};

  // Helper to render string capabilities with dynamic icons
  const renderCapability = (title: string, text: string) => {
    if (!text) return null;
    const level = getCapLevel(text);
    
    let Icon = AlertCircle;
    let iconColor = 'text-amber-500';

    if (level === 'full') { Icon = CheckCircle2; iconColor = 'text-emerald-500'; }
    else if (level === 'no') { Icon = XCircle; iconColor = 'text-red-400'; }

    return (
      <div className="rounded-2xl p-4 transition-all hover:bg-[var(--adm-surface2)]" style={{ border: '1px solid var(--adm-border)' }}>
        <div className="flex items-center gap-3 mb-2">
          <Icon className={`w-5 h-5 ${iconColor} flex-shrink-0`} />
          <span className="font-bold text-[var(--adm-text)] text-sm">{title}</span>
        </div>
        <p className="text-[var(--adm-muted)] text-sm leading-relaxed pl-8">{text}</p>
      </div>
    );
  };

  const nextImage = () => setActiveImage((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  const prevImage = () => setActiveImage((prev) => (prev === 0 ? images.length - 1 : prev - 1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 lg:p-8">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-7xl max-h-[95vh] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col"
        style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', animation: 'fadeScaleIn .2s ease' }}>

        {/* Header con Carrusel */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 p-4 sm:p-6 border-b flex-shrink-0" style={{ borderColor: 'var(--adm-border)' }}>
          
          {/* Contenedor de Galería Interactivo */}
          <div className="relative w-full sm:w-32 h-32 sm:h-24 rounded-2xl bg-white shadow-inner border border-slate-200 overflow-hidden flex-shrink-0 flex items-center justify-center group">
            <AnimatePresence mode='wait'>
              <motion.img 
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                src={images[activeImage]} 
                alt={battery.model} 
                className="max-w-full max-h-full object-contain p-2" 
                onError={e => { e.currentTarget.style.display = 'none'; }} 
              />
            </AnimatePresence>

            {images.length > 1 && (
              <>
                <button onClick={prevImage} className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900/40 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={nextImage} className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900/40 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="w-4 h-4" />
                </button>
                {/* Indicadores */}
                <div className="absolute bottom-1.5 left-0 right-0 flex justify-center gap-1">
                  {images.map((_, i) => (
                    <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === activeImage ? 'bg-slate-900' : 'bg-slate-400/50'}`} />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-1.5 flex-wrap">
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${CATEGORY_COLORS[battery.category] || CATEGORY_COLORS['portatiles']}`}>
                {CATEGORY_LABELS[battery.category] || 'Batería'}
              </span>
              <h2 className="font-black text-[var(--adm-text)] text-2xl sm:text-3xl leading-none">{battery.model}</h2>
            </div>
            {caps?.ideal_para && <p className="text-[var(--adm-muted)] text-sm sm:text-sm font-medium line-clamp-1 mt-1">{caps.ideal_para}</p>}
          </div>

          <div className="flex flex-col items-end gap-3 flex-shrink-0 sm:w-auto w-full">
            <button onClick={onClose} className="hidden sm:flex w-10 h-10 items-center justify-center rounded-xl hover:bg-[var(--adm-surface2)] text-[var(--adm-muted)] transition-colors absolute top-4 right-4">
              <X className="w-6 h-6" />
            </button>
            <div className="text-right bg-[var(--adm-surface2)] px-4 py-2 rounded-xl border border-[var(--adm-border)] w-full sm:w-auto mt-4 sm:mt-0">
              <p className="text-[10px] text-[var(--adm-muted)] uppercase tracking-widest font-bold">Precio interno</p>
              <p className="font-black text-brand-500 text-xl sm:text-2xl">{battery.price ? `$${battery.price.toLocaleString('es-AR')}` : '—'}</p>
            </div>
          </div>
        </div>

        {/* Body — 3 Columns */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 min-h-full divide-y md:divide-y-0 md:divide-x" style={{ '--tw-divide-color': 'var(--adm-border)' } as React.CSSProperties}>

            {/* Col 1: Main Specs */}
            <div className="p-4 sm:p-6 flex flex-col gap-5 bg-[var(--adm-surface)]">
              <h3 className="font-black text-[var(--adm-text)] text-sm uppercase tracking-widest flex items-center gap-2">
                <Battery className="w-5 h-5 text-brand-500" /> Especificaciones Base
              </h3>
              <div className="flex flex-col gap-2">
                {specs.map((s) => (
                  <div key={s.label} className="flex flex-col p-3 rounded-xl bg-[var(--adm-surface2)] border border-[var(--adm-border)]">
                    <span className="flex items-center gap-2 text-[var(--adm-muted)] text-[11px] font-bold uppercase tracking-wider mb-1">
                      <span className="text-brand-400">{s.icon}</span>{s.label}
                    </span>
                    <span className="text-[var(--adm-text)] text-sm font-semibold">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 2: Advanced Specs */}
            <div className="p-4 sm:p-6 flex flex-col gap-5 bg-[var(--adm-surface2)] shadow-inner">
              <h3 className="font-black text-[var(--adm-text)] text-sm uppercase tracking-widest flex items-center gap-2">
                <Layers className="w-5 h-5 text-violet-500" /> Datos Avanzados
              </h3>
              <div className="flex flex-col gap-3">
                {advSpecs.map((s) => (
                  <div key={s.label} className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[var(--adm-border)] last:border-0 gap-1 sm:gap-4">
                    <div className="flex items-center gap-2 text-[var(--adm-muted)] text-sm font-medium">
                      <span className="text-violet-400">{s.icon}</span>{s.label}
                    </div>
                    <div className="text-[var(--adm-text)] text-sm font-bold sm:text-right">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 3: Capabilities */}
            <div className="p-4 sm:p-6 flex flex-col bg-[var(--adm-surface)] md:col-span-2 lg:col-span-1 border-t lg:border-t-0 border-[var(--adm-border)]">
              <h3 className="font-black text-[var(--adm-text)] text-sm uppercase tracking-widest flex items-center gap-2 mb-5">
                <Zap className="w-5 h-5 text-amber-500" /> Casos de Uso
              </h3>

              {caps?.ideal_para && (
                <div className="rounded-2xl px-4 py-3 sm:px-5 sm:py-4 mb-5 flex items-start gap-3"
                  style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                  <Target className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-amber-600 dark:text-amber-500 text-xs uppercase tracking-widest block mb-1">Ideal para</strong>
                    <p className="text-[var(--adm-text)] text-sm font-medium leading-relaxed">{caps.ideal_para}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4 flex-1">
                {renderCapability('Heladera / Congelador', caps?.heladera)}
                {renderCapability('Aire Acondicionado', caps?.aire_acondicionado)}
                {renderCapability('Combo Pesado', caps?.combo_pesado)}
              </div>

              {/* Edit Price CTA */}
              <div className="mt-8 pt-6 border-t border-[var(--adm-border)]">
                <button onClick={onEditPrice}
                  className="w-full py-4 rounded-2xl text-base font-black flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] shadow-lg shadow-sky-500/20"
                  style={{ background: 'var(--brand-500, #0ea5e9)', color: 'white' }}>
                  <Edit2 className="w-5 h-5" /> Modificar Precio Interno
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeScaleIn {
          from { opacity: 0; transform: scale(0.97) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
};

// ─── Main Component: InventoryTab ─────────────────────────────────────────────
const InventoryTab: React.FC = () => {
  const { batteries, loading } = useBatteries({ includeHidden: true });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [detailBattery, setDetailBattery] = useState<BatterySpec | null>(null);
  const [editPriceBattery, setEditPriceBattery] = useState<BatterySpec | null>(null);

  const smartFilter = useCallback((b: BatterySpec, q: string): boolean => {
    const ql = q.toLowerCase();
    if (b.model.toLowerCase().includes(ql)) return true;
    if (b.capacityWh?.toString().includes(ql)) return true;
    if (typeof b.capabilities?.ideal_para === 'string' && b.capabilities.ideal_para.toLowerCase().includes(ql)) return true;
    for (const [kw, fn] of Object.entries(SMART_KEYWORDS)) {
      if (kw.includes(ql) && fn(b)) return true;
    }
    return false;
  }, []);

  const filtered = batteries.filter(b => {
    const matchSearch = !search || smartFilter(b, search);
    const matchCat = categoryFilter === 'all' || b.category === categoryFilter;
    return matchSearch && matchCat;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-[var(--adm-muted)]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-500 mb-4" />
        <p className="font-semibold text-lg">Cargando catálogo central...</p>
        <p className="text-sm opacity-70">Conectando con Firebase en tiempo real</p>
      </div>
    );
  }

  return (
    <>
      {detailBattery && (
        <DetailModal battery={detailBattery} onClose={() => setDetailBattery(null)} onEditPrice={() => { setDetailBattery(null); setEditPriceBattery(detailBattery); }} />
      )}
      {editPriceBattery && (
        <PriceModal battery={editPriceBattery} onClose={() => setEditPriceBattery(null)} />
      )}

      {/* Header & View Toggle */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-black text-2xl sm:text-3xl mb-1 text-[var(--adm-text)] tracking-tight">Inventario de Equipos</h1>
          <p className="text-[var(--adm-muted)] text-sm font-medium">Mostrando {filtered.length} de {batteries.length} equipos registrados</p>
        </div>
        <div className="hidden md:flex bg-[var(--adm-surface2)] p-1 rounded-xl border border-[var(--adm-border)] self-start sm:self-auto">
          <button onClick={() => setViewMode('list')} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${viewMode === 'list' ? 'bg-[var(--adm-surface)] text-[var(--adm-text)] shadow-sm' : 'text-[var(--adm-muted)] hover:text-[var(--adm-text)]'}`}>
            <List className="w-4 h-4" /> Lista
          </button>
          <button onClick={() => setViewMode('grid')} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${viewMode === 'grid' ? 'bg-[var(--adm-surface)] text-[var(--adm-text)] shadow-sm' : 'text-[var(--adm-muted)] hover:text-[var(--adm-text)]'}`}>
            <LayoutGrid className="w-4 h-4" /> Cuadrícula
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--adm-muted)]" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar modelo, capacidad, heladera, camping..."
            className="w-full pl-11 pr-10 py-3 text-sm rounded-2xl outline-none transition-all focus:ring-2 ring-brand-500/20"
            style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)' }} />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--adm-muted)] hover:text-[var(--adm-text)] p-1">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map(cat => (
            <button key={cat} onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold tracking-wide uppercase transition-all ${categoryFilter === cat ? 'bg-brand-500 text-white shadow-md' : 'text-[var(--adm-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface2)]'
                }`}
              style={{ border: categoryFilter === cat ? '1px solid transparent' : '1px solid var(--adm-border)', background: categoryFilter === cat ? undefined : 'var(--adm-surface)' }}>
              {cat === 'all' ? 'Todos' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT: List or Grid */}
      <div className={`${viewMode === 'list' ? 'hidden md:block' : 'hidden'}`}>
        <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm w-full" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[400px]">
              <thead>
                <tr style={{ borderBottom: '2px solid var(--adm-border)' }}>
                  <th className="px-4 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">Modelo</th>
                  <th className="px-4 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest hidden sm:table-cell">Categoría</th>
                  <th className="px-4 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest hidden sm:table-cell">Capacidad</th>
                  <th className="px-4 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest hidden md:table-cell">Salida AC</th>
                  <th className="px-4 py-4 text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">Precio (USD)</th>
                  <th className="px-4 py-4 text-right text-[var(--adm-muted)] text-[10px] font-black uppercase tracking-widest">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ '--tw-divide-color': 'var(--adm-border)' } as React.CSSProperties}>
                {filtered.map(b => (
                  <tr key={b.id} className={`transition-colors hover:bg-[var(--adm-surface2)] cursor-pointer ${b.hidden ? 'opacity-60' : ''}`} onClick={() => setDetailBattery(b)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-white p-1 border border-slate-100 flex-shrink-0 hidden sm:block">
                          <img src={b.images?.[0] || b.image} alt={b.model} className="w-full h-full object-contain" onError={e => { e.currentTarget.style.display = 'none'; }} />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm sm:text-base text-[var(--adm-text)]">{b.model}</span>
                            {b.hidden && <span className="px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[9px] font-bold uppercase tracking-wider">Oculto</span>}
                          </div>
                          {/* Mobile only elements under the name to save horizontal space */}
                          <div className="flex items-center gap-2 mt-1 sm:hidden">
                            <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-widest ${CATEGORY_COLORS[b.category] || CATEGORY_COLORS['portatiles']}`}>
                              {CATEGORY_LABELS[b.category] || 'Batería'}
                            </span>
                            <span className="text-[var(--adm-muted)] text-xs font-semibold">
                              {b.capacityWh > 0 ? (b.capacityWh >= 1000 ? `${(b.capacityWh / 1000).toFixed(1)} kWh` : `${b.capacityWh} Wh`) : '-'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-widest ${CATEGORY_COLORS[b.category] || CATEGORY_COLORS['portatiles']}`}>
                        {CATEGORY_LABELS[b.category] || 'Batería'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--adm-text)] text-sm font-bold whitespace-nowrap hidden sm:table-cell">
                      {b.capacityWh > 0 ? (b.capacityWh >= 1000 ? `${(b.capacityWh / 1000).toFixed(1)} kWh` : `${b.capacityWh} Wh`) : '-'}
                    </td>
                    <td className="px-4 py-3 text-[var(--adm-text)] text-sm font-bold whitespace-nowrap hidden md:table-cell">
                      {b.outputW > 0 ? (b.outputW >= 1000 ? `${(b.outputW / 1000).toFixed(1)} kW` : `${b.outputW} W`) : '-'}
                    </td>
                    <td className="px-4 py-3 font-black text-sm text-[var(--adm-text)]">
                      {b.price ? `$${b.price.toLocaleString('es-AR')}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Toggle Visibilidad */}
                        <button
                          onClick={(e) => { e.stopPropagation(); update(ref(db), { [`batteries/${b.id}/hidden`]: !b.hidden }); }}
                          className={`p-2 rounded-lg transition-colors border ${
                            b.hidden
                              ? 'bg-rose-50 text-rose-500 border-rose-200 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200'
                              : 'bg-[var(--adm-surface2)] text-[var(--adm-text)] border-[var(--adm-border)] hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200'
                          }`}
                          title={b.hidden ? 'Publicar en catálogo' : 'Ocultar del catálogo'}
                        >
                          {b.hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        {/* Pocas unidades */}
                        <button
                          onClick={(e) => { e.stopPropagation(); update(ref(db), { [`batteries/${b.id}/lowStock`]: !b.lowStock }); }}
                          className={`p-2 rounded-lg transition-colors border ${
                            b.lowStock
                              ? 'bg-amber-100 text-amber-700 border-amber-300 hover:bg-amber-200'
                              : 'bg-[var(--adm-surface2)] text-[var(--adm-text)] border-[var(--adm-border)] hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200'
                          }`}
                          title={b.lowStock ? 'Quitar aviso de pocas unidades' : 'Marcar como pocas unidades'}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setEditPriceBattery(b); }} className="p-2 rounded-lg transition-colors bg-[var(--adm-surface2)] hover:bg-brand-500 hover:text-white text-[var(--adm-text)] border border-[var(--adm-border)]" title="Editar Precio">
                          <DollarSign className="w-4 h-4" />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setDetailBattery(b); }} className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold bg-[var(--adm-text)] text-[var(--adm-surface)] transition-transform hover:scale-105">
                          <span className="hidden sm:inline">Detalles</span> <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div className={`${viewMode === 'grid' ? 'block' : 'block md:hidden'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(b => (
            <div key={b.id} className="rounded-2xl p-4 flex flex-col transition-all hover:-translate-y-1 hover:shadow-lg" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
              <div className="flex justify-between items-start mb-3">
                <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-widest ${CATEGORY_COLORS[b.category] || CATEGORY_COLORS['portatiles']}`}>
                  {CATEGORY_LABELS[b.category] || 'Batería'}
                </span>
                <span className="font-black text-sm text-brand-500">{b.price ? `$${b.price.toLocaleString('es-AR')}` : 'Sin Precio'}</span>
              </div>
              <div className="h-28 w-full bg-white rounded-xl border border-slate-100 p-2 mb-4 flex items-center justify-center">
                <img src={b.images?.[0] || b.image} alt={b.model} className="max-h-full max-w-full object-contain" onError={e => { e.currentTarget.style.display = 'none'; }} />
              </div>
              <h3 className="font-black text-lg text-[var(--adm-text)] mb-1 truncate" title={b.model}>{b.model}</h3>
              <div className="flex flex-col gap-1 text-[var(--adm-muted)] text-xs font-medium mb-4 flex-1">
                <span>Capacidad: <strong className="text-[var(--adm-text)]">{b.capacityWh > 0 ? (b.capacityWh >= 1000 ? `${(b.capacityWh / 1000).toFixed(1)} kWh` : `${b.capacityWh} Wh`) : '-'}</strong></span>
                <span>Salida AC: <strong className="text-[var(--adm-text)]">{b.outputW > 0 ? (b.outputW >= 1000 ? `${(b.outputW / 1000).toFixed(1)} kW` : `${b.outputW} W`) : '-'}</strong></span>
              </div>
              <div className="flex gap-2 mt-auto flex-wrap">
                {/* Toggle Visibilidad */}
                <button
                  onClick={() => update(ref(db), { [`batteries/${b.id}/hidden`]: !b.hidden })}
                  className={`p-2.5 rounded-xl transition-colors border flex-shrink-0 ${
                    b.hidden
                      ? 'bg-slate-200 text-slate-500 border-slate-300 hover:bg-emerald-100 hover:text-emerald-700'
                      : 'bg-[var(--adm-surface2)] text-[var(--adm-text)] border-[var(--adm-border)] hover:bg-slate-200'
                  }`}
                  title={b.hidden ? 'Publicar' : 'Ocultar del catálogo'}
                >
                  {b.hidden
                    ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  }
                </button>
                {/* Pocas unidades */}
                <button
                  onClick={() => update(ref(db), { [`batteries/${b.id}/lowStock`]: !b.lowStock })}
                  className={`p-2.5 rounded-xl transition-colors border flex-shrink-0 ${
                    b.lowStock
                      ? 'bg-amber-100 text-amber-700 border-amber-300'
                      : 'bg-[var(--adm-surface2)] text-[var(--adm-text)] border-[var(--adm-border)] hover:bg-amber-50 hover:text-amber-600'
                  }`}
                  title={b.lowStock ? 'Quitar aviso' : 'Pocas unidades'}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </button>
                <button onClick={() => setEditPriceBattery(b)} className="p-2.5 rounded-xl transition-colors bg-[var(--adm-surface2)] hover:bg-brand-500 hover:text-white text-[var(--adm-text)] border border-[var(--adm-border)] flex-shrink-0">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => setDetailBattery(b)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-[var(--adm-text)] text-[var(--adm-surface)] transition-transform hover:scale-[1.02]">
                  Ver Detalles <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default InventoryTab;