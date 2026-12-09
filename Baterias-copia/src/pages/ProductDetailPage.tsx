import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import {
  ArrowLeft, Zap, Battery, CheckCircle2, XCircle, AlertCircle, 
  MessageCircle, Package, Cpu, Loader2, ChevronRight, ShieldCheck, FileDown
} from 'lucide-react';
import { useBatteries } from '../hooks/useBatteries';
import type { SupportLevel } from '../types';

const WA_NUMBER = '5491100000000'; // TODO: reemplazar con tu número real

function buildWA(model: string) {
  const text = encodeURIComponent(`Hola! Tengo una consulta sobre el equipo *Bluetti ${model}*.`);
  return `https://wa.me/${WA_NUMBER}?text=${text}`;
}

function parseSupportLevel(text?: string | any): SupportLevel {
  if (!text || typeof text !== 'string') return 'no';
  const lower = text.toLowerCase();
  if (lower.startsWith('sí') || lower.startsWith('si')) return 'full';
  if (lower.startsWith('no')) return 'no';
  return 'partial';
}

// Variantes para animaciones en cascada
const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
};

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { batteries, loading } = useBatteries();
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  const battery = batteries.find((b) => b.id === id);
  if (!battery) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <Package className="w-16 h-16 text-blue-200 mb-4" />
        <h1 className="text-2xl font-black text-[#0b1c44] mb-2">Equipo no encontrado</h1>
        <p className="text-slate-500 text-sm mb-6">El modelo que buscas no existe en el catálogo actual.</p>
        <button onClick={() => navigate('/')} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-colors">Volver al catálogo</button>
      </div>
    );
  }

  const images = battery.images?.length ? battery.images : [battery.image || `/${battery.model.replace(/\s+/g, '')}.webp`];
  const ts = battery.technicalSpecs || {};
  const caps = battery.capabilities || {};

  // Formateo dinámico de especificaciones técnicas
  const techSpecsList = [
    { label: 'Capacidad Base', value: battery.capacityWh > 1000 ? `${(battery.capacityWh/1000).toFixed(2)} kWh` : (battery.capacityWh > 0 ? `${battery.capacityWh} Wh` : 'N/A') },
    { label: 'Potencia AC Continua', value: battery.outputW > 1000 ? `${(battery.outputW/1000).toFixed(2)} kW` : (battery.outputW > 0 ? `${battery.outputW} W` : 'N/A') },
    { label: 'Pico de Arranque', value: battery.surgeW > 1000 ? `${(battery.surgeW/1000).toFixed(2)} kW` : (battery.surgeW > 0 ? `${battery.surgeW} W` : 'N/A') },
    { label: 'Ciclos de Vida', value: battery.lifeCycles ? `${battery.lifeCycles.toLocaleString()}+ Ciclos` : 'N/A' },
    { label: 'Química de Batería', value: ts.batteryType || (battery.lifeCycles >= 2000 ? 'LiFePO4' : 'N/A') },
    { label: 'Garantía Oficial', value: ts.warranty || 'No especificada' },
    { label: 'Entrada Solar Máx.', value: ts.solarInputMax || 'N/A' },
    { label: 'Capacidad de Expansión', value: ts.expandable || 'No' },
    { label: 'Capacidad Máx. Sistema', value: ts.maxCapacity || 'N/A' },
    { label: 'Voltaje', value: battery.voltage || 'N/A' },
    { label: 'Peso', value: battery.weightKg ? `${battery.weightKg} kg` : 'N/A' },
    { label: 'Dimensiones', value: ts.dimensions || 'N/A' },
    { label: 'Conmutación UPS', value: ts.switchoverUPS || 'N/A' },
    { label: 'Refrigeración', value: ts.cooling || 'N/A' },
    { label: 'Protección', value: ts.protection || 'IP20' },
    { label: 'Conectividad', value: ts.connectivity || 'N/A' },
  ].filter(s => s.value !== 'N/A');

  const hasQuickSpecs = battery.capacityWh > 0 || battery.outputW > 0 || battery.lifeCycles > 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20 font-sans selection:bg-blue-200">
      {/* Navbar Premium */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-blue-100/50 shadow-sm px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-[#0b1c44] hover:text-blue-600 font-bold text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver al Catálogo
        </button>
        <a href={buildWA(battery.model)} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all shadow-md shadow-blue-600/20 active:scale-95">
          <MessageCircle className="w-4 h-4" /> Consultar Precio
        </a>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-col lg:flex-row gap-10 xl:gap-14 items-start">
          
          {/* ─── COLUMNA IZQUIERDA: Galería y Ficha Técnica ─── */}
          <div className="w-full lg:w-5/12 flex flex-col gap-8">
            
            {/* Galería Interactiva */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="flex flex-col gap-4">
              <div className="aspect-[4/3] bg-white rounded-3xl p-8 flex items-center justify-center relative border border-blue-50/50 shadow-2xl shadow-blue-900/5 group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <img 
                  src={images[activeImage]} 
                  alt={`${battery.model}`} 
                  className="max-w-full max-h-full object-contain mix-blend-multiply drop-shadow-xl relative z-10 transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
                <span className="absolute top-5 left-5 px-3 py-1.5 bg-blue-50 text-blue-800 text-[10px] font-black uppercase tracking-widest rounded-md z-20 shadow-sm border border-blue-100/50 backdrop-blur-md">
                  {battery.category}
                </span>
              </div>
              
              {/* Miniaturas */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2 px-1 snap-x">
                  {images.map((img, idx) => (
                    <button key={idx} onClick={() => setActiveImage(idx)} className={`w-20 h-20 rounded-2xl p-2 border-2 transition-all duration-300 flex-shrink-0 bg-white snap-center ${activeImage === idx ? 'border-blue-500 shadow-md shadow-blue-500/20 scale-105' : 'border-blue-50 hover:border-blue-300 opacity-70 hover:opacity-100'}`}>
                      <img src={img} alt="" className="w-full h-full object-contain mix-blend-multiply" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Ficha Técnica Detallada */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="rounded-3xl shadow-xl shadow-blue-900/5 overflow-hidden border border-blue-100/50 bg-white">
              <div className="bg-gradient-to-r from-[#0b1c44] to-blue-900 p-6 sm:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-6 -mr-6 opacity-10">
                  <Cpu className="w-32 h-32 text-white" />
                </div>
                <h3 className="relative z-10 text-lg font-black text-white uppercase tracking-widest flex items-center gap-3">
                  <Cpu className="w-5 h-5 text-blue-400" /> Ficha Técnica
                </h3>
              </div>
              <div className="p-6 sm:p-8">
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-slate-100/80">
                    {techSpecsList.map((spec, idx) => (
                      <tr key={idx} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="py-3.5 pr-4 text-slate-500 font-medium w-1/2 align-top group-hover:text-blue-700 transition-colors">{spec.label}</td>
                        <td className="py-3.5 text-[#0b1c44] font-bold align-top text-right">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>

            {/* ─── Documentos PDF ─── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="rounded-3xl border border-blue-100/50 bg-white overflow-hidden shadow-lg shadow-blue-900/5"
            >
              <div className="bg-gradient-to-r from-[#0b1c44] to-blue-900 px-6 py-4 flex items-center gap-3">
                <FileDown className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Documentación</h3>
              </div>
              <div className="p-5 flex flex-col sm:flex-row gap-3">
                {/* Manual de Usuario */}
                <a
                  href={`/pdfs/${battery.id}-manual.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="flex-1 flex items-center gap-3 p-4 rounded-2xl border border-blue-100 hover:border-blue-300 bg-blue-50/50 hover:bg-blue-50 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-600/20 group-hover:scale-110 transition-transform">
                    <FileDown className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0b1c44]">Manual de Usuario</p>
                    <p className="text-[10px] text-slate-400 font-medium">PDF · {battery.model}</p>
                  </div>
                </a>
                {/* Folleto Técnico */}
                <a
                  href={`/pdfs/${battery.id}-folleto.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="flex-1 flex items-center gap-3 p-4 rounded-2xl border border-slate-100 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center flex-shrink-0 shadow-md shadow-slate-700/20 group-hover:scale-110 transition-transform">
                    <FileDown className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0b1c44]">Folleto Técnico</p>
                    <p className="text-[10px] text-slate-400 font-medium">PDF · {battery.model}</p>
                  </div>
                </a>
              </div>
              <p className="px-5 pb-4 text-[10px] text-slate-400 font-medium">
                * Los archivos estarán disponibles próximamente. Se actualizan automáticamente al agregar el PDF a <code className="bg-slate-100 px-1 rounded text-[9px]">/public/pdfs/{battery.id}-manual.pdf</code>
              </p>
            </motion.div>

          </div>{/* end left column */}

          {/* ─── COLUMNA DERECHA: Información, Rendimiento y CTA ─── */}
          <div className="w-full lg:w-7/12 flex flex-col">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-8">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-[#0b1c44] to-blue-700 mb-4 tracking-tight leading-tight">
                {battery.model}
              </h1>
              {caps.ideal_para && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-800 rounded-xl text-sm font-semibold border border-blue-100/50 shadow-sm">
                  <Zap className="w-4 h-4 text-blue-600" />
                  {caps.ideal_para}
                </div>
              )}
            </motion.div>

            {/* Quick Specs Premium (Solo muestra si los valores son > 0) */}
            {hasQuickSpecs && (
              <motion.div variants={staggerContainer} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-12">
                {battery.capacityWh > 0 && (
                  <motion.div variants={fadeUp} className="bg-white rounded-2xl p-5 border border-blue-50 shadow-lg shadow-blue-900/5 hover:border-blue-200 transition-all hover:-translate-y-1">
                    <Battery className="w-6 h-6 text-blue-600 mb-3" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Capacidad Base</p>
                    <p className="text-2xl font-black text-[#0b1c44]">{battery.capacityWh > 1000 ? `${(battery.capacityWh/1000).toFixed(2)} kWh` : `${battery.capacityWh} Wh`}</p>
                  </motion.div>
                )}
                {battery.outputW > 0 && (
                  <motion.div variants={fadeUp} className="bg-white rounded-2xl p-5 border border-blue-50 shadow-lg shadow-blue-900/5 hover:border-blue-200 transition-all hover:-translate-y-1">
                    <Zap className="w-6 h-6 text-blue-600 mb-3" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Potencia AC</p>
                    <p className="text-2xl font-black text-[#0b1c44]">{battery.outputW > 1000 ? `${(battery.outputW/1000).toFixed(1)} kW` : `${battery.outputW} W`}</p>
                  </motion.div>
                )}
                {battery.lifeCycles > 0 && (
                  <motion.div variants={fadeUp} className="bg-white rounded-2xl p-5 border border-blue-50 shadow-lg shadow-blue-900/5 hover:border-blue-200 transition-all hover:-translate-y-1 col-span-2 sm:col-span-1">
                    <ShieldCheck className="w-6 h-6 text-blue-600 mb-3" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Ciclos / Vida Útil</p>
                    <p className="text-2xl font-black text-[#0b1c44]">{battery.lifeCycles}+</p>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Rendimiento Operativo Estructurado */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="mb-12 bg-white rounded-3xl p-6 sm:p-8 border border-blue-50 shadow-xl shadow-blue-900/5">
              <h3 className="text-sm font-black text-[#0b1c44] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-blue-100/50 pb-3">
                <Zap className="w-5 h-5 text-blue-600" /> Rendimiento Operativo
              </h3>
              <div className="flex flex-col gap-4">
                {[
                  { label: 'Refrigeración / Cadenas de Frío', text: caps.heladera },
                  { label: 'Climatización (Aires / Bombas)', text: caps.aire_acondicionado },
                  { label: 'Aplicación Combinada / Industrial', text: caps.combo_pesado },
                ].map((item, idx) => {
                  if (!item.text) return null;
                  const level = parseSupportLevel(item.text);
                  const Icon = level === 'full' ? CheckCircle2 : level === 'partial' ? AlertCircle : XCircle;
                  const colorClass = level === 'full' ? 'text-emerald-500' : level === 'partial' ? 'text-amber-500' : 'text-slate-400';
                  const bgClass = level === 'full' ? 'bg-emerald-50/50 border-emerald-100/50' : level === 'partial' ? 'bg-amber-50/50 border-amber-100/50' : 'bg-slate-50 border-slate-100/50';
                  
                  return (
                    <motion.div whileHover={{ scale: 1.01 }} key={idx} className={`flex gap-4 p-5 rounded-2xl border items-start transition-all ${bgClass}`}>
                      <Icon className={`w-6 h-6 flex-shrink-0 mt-0.5 drop-shadow-sm ${colorClass}`} />
                      <div>
                        <h4 className="font-bold text-[#0b1c44] text-sm mb-1">{item.label}</h4>
                        <p className="text-slate-600 text-sm leading-relaxed">{item.text}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Bloque CTA Secundario - Rediseñado */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="bg-gradient-to-br from-blue-700 to-[#0b1c44] rounded-3xl p-8 sm:p-12 text-center shadow-2xl shadow-blue-900/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-10 transition-transform duration-700 group-hover:rotate-12 group-hover:scale-110">
                <MessageCircle className="w-64 h-64 text-white" />
              </div>
              <div className="relative z-10 flex flex-col items-center">
                <h3 className="text-3xl font-black text-white mb-3 tracking-tight">¿Tenés alguna duda?</h3>
                <p className="text-blue-100/90 mb-8 text-base max-w-md font-medium">
                  Si tenés alguna duda o necesitás asesoramiento, no dudes en consultarnos. Estamos a disposición para ayudarte.
                </p>
                <a href={buildWA(battery.model)} target="_blank" rel="noreferrer" className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-blue-50 text-[#0b1c44] rounded-xl font-black transition-all hover:scale-105 shadow-xl shadow-black/10 flex items-center justify-center gap-3">
                  <MessageCircle className="w-6 h-6 text-blue-600" /> Iniciar Consulta Técnica <ChevronRight className="w-5 h-5 text-blue-400" />
                </a>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;