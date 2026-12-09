import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Home, Battery, Factory, Car, Cable, CheckCircle2, XCircle, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { useBatteries } from '../../hooks/useBatteries';
import type { BatteryCategory, BatterySpec, SupportLevel } from '../../types';

// ─── Helper para interpretar los textos de la base de datos ───────────────────
function parseSupportLevel(text?: string | any): SupportLevel {
  if (!text || typeof text !== 'string') return 'no';
  const lower = text.toLowerCase();
  if (lower.startsWith('sí') || lower.startsWith('si')) return 'full';
  if (lower.startsWith('no')) return 'no';
  return 'partial';
}

// ─── Categorías Oficiales ─────────────────────────────────────────────────────
const CATEGORIES: { id: BatteryCategory; label: string; icon: React.ReactNode; desc: string; }[] = [
  { id: 'portatiles', label: 'Portátiles', icon: <Zap className="w-4 h-4" />, desc: 'Energía móvil para camping, trabajo remoto y emergencias.' },
  { id: 'casa', label: 'Para Casa', icon: <Home className="w-4 h-4" />, desc: 'Sistemas híbridos y respaldo completo del hogar.' },
  { id: 'industrial', label: 'Industrial', icon: <Factory className="w-4 h-4" />, desc: 'Soluciones de gran escala para comercios, granjas e industrias.' },
  { id: 'movilidad', label: 'Movilidad', icon: <Car className="w-4 h-4" />, desc: 'Sistemas de 48V para casas rodantes (RV) y embarcaciones.' },
  { id: 'expansion', label: 'Expansión', icon: <Battery className="w-4 h-4" />, desc: 'Módulos adicionales para multiplicar la capacidad de tu sistema.' },
  { id: 'accesorios', label: 'Accesorios', icon: <Cable className="w-4 h-4" />, desc: 'Cargadores de alternador, paneles EMS y controladores.' },
];

const SupportIcon: React.FC<{ level: SupportLevel; size?: number }> = ({ level, size = 16 }) => {
  if (level === 'full') return <CheckCircle2 size={size} className="text-emerald-500" />;
  if (level === 'partial') return <AlertCircle size={size} className="text-amber-500" />;
  return <XCircle size={size} className="text-slate-300" />;
};

// ─── Tarjeta de Producto ──────────────────────────────────────────────────────
const ProductCard: React.FC<{ battery: BatterySpec }> = ({ battery }) => {
  const navigate = useNavigate();

  // Interpretación dinámica de capacidades
  const heladeraLvl = parseSupportLevel(battery.capabilities?.heladera);
  const aireLvl = parseSupportLevel(battery.capabilities?.aire_acondicionado);

  // Formateo de Garantía
  const rawWarranty = battery.technicalSpecs?.warranty;
  const hasSpecificWarranty = rawWarranty && !rawWarranty.toLowerCase().includes('no especificad');
  const displayWarranty = hasSpecificWarranty ? `Garantía: ${rawWarranty}` : 'Garantía Oficial Bluetti';

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="group bg-white rounded-3xl p-5 border border-slate-200 hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-900/10 transition-all duration-300 flex flex-col h-full"
    >
      {/* Contenedor de Imagen Premium */}
      <div className="relative h-56 mb-5 flex items-center justify-center p-6 bg-gradient-to-b from-slate-50 to-slate-100/50 rounded-2xl group-hover:from-blue-50/50 group-hover:to-blue-100/20 transition-colors border border-slate-100/50">
        <img
          src={battery.images?.[0] || battery.image || `/${battery.model.replace(/\s+/g, '')}.webp`}
          alt={battery.model}
          className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-110 drop-shadow-xl mix-blend-multiply relative z-10"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-white border border-slate-200 shadow-sm z-20">
          <span className="text-slate-600 text-[9px] font-bold uppercase tracking-widest">
            {CATEGORIES.find((c) => c.id === battery.category)?.label || 'Equipo'}
          </span>
        </div>
        {/* Badge 'Pocas unidades' activado desde el admin */}
        {battery.lowStock && (
          <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500 shadow-md shadow-amber-500/30 z-20">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <span className="text-white text-[9px] font-black uppercase tracking-wider">Pocas unidades</span>
          </div>
        )}
      </div>

      {/* Información del Equipo */}
      <div className="mb-4 flex-1">
        <h3 className="text-2xl font-black text-[#0b1c44] mb-2 leading-tight">{battery.model}</h3>
        
        {/* Etiqueta de Garantía */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{displayWarranty}</span>
        </div>

        {battery.capabilities?.ideal_para && (
          <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed font-medium mt-1">
            {battery.capabilities.ideal_para}
          </p>
        )}
      </div>

      {/* Especificaciones Rápidas */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Capacidad</p>
          <p className="text-sm font-black text-blue-900">
            {battery.capacityWh > 1000 ? `${(battery.capacityWh/1000).toFixed(1)} kWh` : `${battery.capacityWh || 0} Wh`}
          </p>
        </div>
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Salida AC</p>
          <p className="text-sm font-black text-blue-900">
            {battery.outputW > 1000 ? `${(battery.outputW/1000).toFixed(1)} kW` : `${battery.outputW || 0} W`}
          </p>
        </div>
      </div>

      {/* Operatividad (Oculto para módulos que no tienen AC directo) */}
      {battery.category !== 'expansion' && battery.category !== 'accesorios' && (
        <div className="flex items-center gap-4 mb-5 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <SupportIcon level={heladeraLvl} size={15} />
            <span className="text-xs font-semibold text-slate-600">Refrigeración</span>
          </div>
          <div className="flex items-center gap-1.5">
            <SupportIcon level={aireLvl} size={15} />
            <span className="text-xs font-semibold text-slate-600">Climatización</span>
          </div>
        </div>
      )}

      {/* Botón CTA */}
      <div className="mt-auto pt-2">
        <button
          onClick={() => navigate(`/producto/${battery.id}`)}
          className="w-full py-3.5 rounded-xl bg-[#0b1c44] text-white font-bold text-sm transition-all hover:bg-blue-600 shadow-lg shadow-slate-900/10 active:scale-[0.98]"
        >
          Ver Ficha Técnica
        </button>
      </div>
    </motion.article>
  );
};

// ─── Componente Principal ─────────────────────────────────────────────────────
const CatalogSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<BatteryCategory | 'all'>('all');
  const { batteries, loading } = useBatteries();

  const filtered = batteries.filter(
    (b) => activeCategory === 'all' || b.category === activeCategory
  );

  return (
    <section id="catalogo" className="py-20 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-blue-600 font-bold text-xs uppercase tracking-widest mb-3 block">
            Nuestros Productos
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-[#0b1c44] mb-5 tracking-tight">
            Catálogo Bluetti
          </h2>
          <p className="text-base text-slate-500 leading-relaxed font-medium">
            Soluciones de energía para cada necesidad. Seleccioná una categoría para explorar.
          </p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-6 py-3 rounded-full text-xs font-bold transition-all flex items-center gap-2 border ${
              activeCategory === 'all'
                ? 'bg-[#0b1c44] text-white border-[#0b1c44] shadow-md shadow-blue-900/20'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            Todos
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-6 py-3 rounded-full text-xs font-bold transition-all flex items-center gap-2 border ${
                activeCategory === cat.id
                  ? 'bg-[#0b1c44] text-white border-[#0b1c44] shadow-md shadow-blue-900/20'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grilla de Productos */}
        {loading ? (
          <div className="w-full flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-slate-400 text-sm font-semibold">Cargando catálogo oficial...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((battery) => (
                <ProductCard key={battery.id} battery={battery} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
};

export default CatalogSection;