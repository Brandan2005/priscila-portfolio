import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown, CheckCircle2, XCircle, AlertCircle,
  Minus, Zap, Scale, Sparkles,
} from 'lucide-react';
import { useBatteries } from '../../hooks/useBatteries';
import type { BatterySpec, SupportLevel } from '../../types';

// ─── Lógica para interpretar strings de Firebase ──────────────────────────────
function getCapLevel(text?: string | any): SupportLevel {
  if (!text || typeof text !== 'string') return 'no';
  const lower = text.toLowerCase();
  if (lower.startsWith('sí') || lower.startsWith('si')) return 'full';
  if (lower.startsWith('parcial') || lower.startsWith('depende') || lower.startsWith('solo')) return 'partial';
  return 'no';
}

// Lógica para extraer la garantía
function getWarranty(b?: BatterySpec | null) {
  if (!b) return '';
  const raw = b.technicalSpecs?.warranty;
  if (raw && !raw.toLowerCase().includes('no especificad')) return raw;
  return 'Garantía Oficial Bluetti';
}

const SUPPORT_CONFIG: Record<SupportLevel, { icon: React.ReactNode; label: string; cellBg: string; textColor: string }> = {
  full: { icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />, label: 'Sí', cellBg: 'bg-emerald-500/10', textColor: 'text-emerald-300' },
  partial: { icon: <AlertCircle className="w-4 h-4 text-amber-400" />, label: 'Parcial', cellBg: 'bg-amber-500/10', textColor: 'text-amber-300' },
  no: { icon: <XCircle className="w-4 h-4 text-red-400" />, label: 'No', cellBg: 'bg-red-500/10', textColor: 'text-red-400' },
};

const BatterySelector: React.FC<{ options: BatterySpec[]; selected: BatterySpec | null; onSelect: (b: BatterySpec | null) => void; excludeId?: string; placeholder: string; accent: 'A' | 'B'; }> = ({ options: allOptions, selected, onSelect, excludeId, placeholder, accent }) => {
  const [open, setOpen] = useState(false);
  const options = allOptions.filter((b) => b.id !== excludeId);
  const accentBadge = accent === 'A' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40' : 'bg-blue-500/20 text-blue-300 border-blue-400/40';

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border transition-all shadow-md backdrop-blur-md ${selected ? 'bg-[#0f234f] border-cyan-400/60' : 'bg-[#0c1d42] border-blue-400/25 hover:border-cyan-400/50'}`}>
        <div className="flex items-center gap-3 min-w-0">
          {selected ? (
            <>
              <div className={`w-7 h-7 rounded-lg border ${accentBadge} flex items-center justify-center flex-shrink-0 text-xs font-bold`}>{accent}</div>
              {/* Imagen en estado seleccionado */}
              <div className="w-8 h-8 bg-white rounded p-1 flex items-center justify-center flex-shrink-0">
                <img 
                  src={selected.images?.[0] || selected.image || `/${selected.model.replace(/\s+/g, '')}.webp`} 
                  alt={selected.model} 
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-white font-bold text-sm truncate">{selected.model}</div>
              </div>
            </>
          ) : (
            <>
              <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 text-xs font-bold text-slate-300">{accent}</div>
              <span className="text-slate-300 text-sm font-medium">{placeholder}</span>
            </>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-cyan-300 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute top-full mt-2 left-0 right-0 z-20 rounded-xl border border-blue-400/30 bg-[#0c1d42] shadow-2xl overflow-hidden">
              {selected && (
                <button onClick={() => { onSelect(null); setOpen(false); }} className="w-full flex items-center gap-2 px-4 py-3 text-slate-300 hover:bg-white/5 border-b border-blue-900/60 text-sm font-medium">
                  <Minus className="w-3.5 h-3.5 text-cyan-400" /> Quitar selección
                </button>
              )}
              <div className="max-h-60 overflow-y-auto">
                {options.map(b => (
                  <button key={b.id} onClick={() => { onSelect(b); setOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-600/25 border-b border-blue-900/40 text-left">
                    {/* Imagen en las opciones de la lista */}
                    <div className="w-8 h-8 rounded bg-white p-1 flex items-center justify-center flex-shrink-0">
                      <img 
                        src={b.images?.[0] || b.image || `/${b.model.replace(/\s+/g, '')}.webp`} 
                        alt={b.model} 
                        className="max-w-full max-h-full object-contain"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <div className="text-white text-sm font-semibold">{b.model}</div>
                      <div className="text-cyan-300/70 text-[10px] uppercase tracking-wider">{b.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const SectionDivider: React.FC<{ label: string; icon?: React.ReactNode }> = ({ label, icon }) => (
  <div className="col-span-3 flex items-center gap-2.5 px-5 py-2.5 bg-[#08142c] border-y border-blue-500/20">
    {icon && <span className="text-cyan-400">{icon}</span>}
    <span className="text-cyan-300 text-[10px] font-bold uppercase tracking-wider">{label}</span>
  </div>
);

const SpecRow: React.FC<{ label: string; valueA: string; valueB: string }> = ({ label, valueA, valueB }) => (
  <div className="grid grid-cols-3 border-b border-blue-900/40 hover:bg-white/5 transition-colors">
    <div className="px-4 py-3 text-slate-300 text-xs font-medium flex items-center">{label}</div>
    <div className="px-4 py-3 border-l border-blue-900/40 flex items-center justify-center text-xs font-semibold text-slate-100 text-center">{valueA || '—'}</div>
    <div className="px-4 py-3 border-l border-blue-900/40 flex items-center justify-center text-xs font-semibold text-slate-100 text-center">{valueB || '—'}</div>
  </div>
);

const CapRow: React.FC<{ label: string; textA?: string | any; textB?: string | any }> = ({ label, textA, textB }) => {
  const lvlA = getCapLevel(textA);
  const lvlB = getCapLevel(textB);
  const cfgA = SUPPORT_CONFIG[lvlA];
  const cfgB = SUPPORT_CONFIG[lvlB];

  return (
    <div className="border-b border-blue-900/40">
      <div className="grid grid-cols-3">
        <div className="px-4 py-3 text-slate-200 text-xs font-semibold flex items-center">{label}</div>
        <div className={`px-4 py-3 border-l border-blue-900/40 flex items-center justify-center gap-1.5 ${cfgA.cellBg}`}>
          {textA ? <>{cfgA.icon} <span className={`text-[10px] font-bold uppercase ${cfgA.textColor}`}>{cfgA.label}</span></> : <span className="text-slate-500">—</span>}
        </div>
        <div className={`px-4 py-3 border-l border-blue-900/40 flex items-center justify-center gap-1.5 ${cfgB.cellBg}`}>
          {textB ? <>{cfgB.icon} <span className={`text-[10px] font-bold uppercase ${cfgB.textColor}`}>{cfgB.label}</span></> : <span className="text-slate-500">—</span>}
        </div>
      </div>
      {(textA || textB) && (
        <div className="grid grid-cols-3 bg-[#071329] border-t border-blue-900/50">
          <div />
          <div className="px-4 py-2 border-l border-blue-900/50 text-[10px] text-slate-400 text-center">{typeof textA === 'string' ? textA : ''}</div>
          <div className="px-4 py-2 border-l border-blue-900/50 text-[10px] text-slate-400 text-center">{typeof textB === 'string' ? textB : ''}</div>
        </div>
      )}
    </div>
  );
};

const ComparatorSection: React.FC = () => {
  const { batteries } = useBatteries();
  const [battA, setBattA] = useState<BatterySpec | null>(null);
  const [battB, setBattB] = useState<BatterySpec | null>(null);
  const hasAny = battA || battB;

  return (
    <section id="comparar" className="py-20" style={{ background: 'linear-gradient(180deg, #091738 0%, #0b1f4d 50%, #07122b 100%)' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 text-[10px] font-bold tracking-widest uppercase mb-3"><Sparkles className="w-3 h-3" /> Comparador</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Enfrentá los modelos</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">Seleccioná dos equipos para comparar especificaciones técnicas y rendimiento operativo.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <BatterySelector options={batteries} selected={battA} onSelect={setBattA} excludeId={battB?.id} placeholder="Equipo A..." accent="A" />
          <BatterySelector options={batteries} selected={battB} onSelect={setBattB} excludeId={battA?.id} placeholder="Equipo B..." accent="B" />
        </div>

        <AnimatePresence>
          {hasAny && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-blue-400/30 bg-[#0b1c44] shadow-2xl overflow-x-auto">
              <div className="min-w-[600px]">
                <div className="grid grid-cols-3 border-b border-blue-900/60 bg-[#0e224f]">
                  <div className="p-4 flex items-center"><span className="text-cyan-200/80 text-[10px] font-bold uppercase tracking-widest">Especificación</span></div>
                  
                  {/* Encabezado A con Imagen */}
                  <div className="p-4 flex flex-col items-center justify-end text-center border-l border-blue-900/60">
                    {battA ? (
                      <>
                        <div className="h-28 w-full mb-3 flex items-center justify-center p-3 bg-white/5 rounded-xl border border-white/10">
                          <img 
                            src={battA.images?.[0] || battA.image || `/${battA.model.replace(/\s+/g, '')}.webp`} 
                            alt={battA.model} 
                            className="max-h-full max-w-full object-contain drop-shadow-md" 
                            onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                          />
                        </div>
                        <span className="font-black text-white text-lg">{battA.model}</span>
                      </>
                    ) : <span className="font-black text-white/30 text-lg">—</span>}
                  </div>

                  {/* Encabezado B con Imagen */}
                  <div className="p-4 flex flex-col items-center justify-end text-center border-l border-blue-900/60">
                    {battB ? (
                      <>
                        <div className="h-28 w-full mb-3 flex items-center justify-center p-3 bg-white/5 rounded-xl border border-white/10">
                          <img 
                            src={battB.images?.[0] || battB.image || `/${battB.model.replace(/\s+/g, '')}.webp`} 
                            alt={battB.model} 
                            className="max-h-full max-w-full object-contain drop-shadow-md" 
                            onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                          />
                        </div>
                        <span className="font-black text-white text-lg">{battB.model}</span>
                      </>
                    ) : <span className="font-black text-white/30 text-lg">—</span>}
                  </div>
                </div>

                <SectionDivider label="Ficha Técnica" icon={<Zap className="w-3 h-3" />} />
                {/* Fila de Garantía Agregada */}
                <SpecRow label="Garantía Oficial" valueA={getWarranty(battA)} valueB={getWarranty(battB)} />
                <SpecRow label="Capacidad Base" valueA={battA?.capacityWh ? `${battA.capacityWh} Wh` : ''} valueB={battB?.capacityWh ? `${battB.capacityWh} Wh` : ''} />
                <SpecRow label="Potencia AC" valueA={battA?.outputW ? `${battA.outputW} W` : ''} valueB={battB?.outputW ? `${battB.outputW} W` : ''} />
                <SpecRow label="Pico Máximo" valueA={battA?.surgeW ? `${battA.surgeW} W` : ''} valueB={battB?.surgeW ? `${battB.surgeW} W` : ''} />
                <SpecRow label="Entrada Solar Máx." valueA={battA?.technicalSpecs?.solarInputMax || ''} valueB={battB?.technicalSpecs?.solarInputMax || ''} />
                <SpecRow label="Capacidad de Expansión" valueA={battA?.technicalSpecs?.expandable || ''} valueB={battB?.technicalSpecs?.expandable || ''} />
                <SpecRow label="Switchover UPS" valueA={battA?.technicalSpecs?.switchoverUPS || ''} valueB={battB?.technicalSpecs?.switchoverUPS || ''} />
                <SpecRow label="Voltaje / Sistema" valueA={battA?.voltage || ''} valueB={battB?.voltage || ''} />
                <SpecRow label="Peso" valueA={battA?.weightKg ? `${battA.weightKg} kg` : ''} valueB={battB?.weightKg ? `${battB.weightKg} kg` : ''} />

                <SectionDivider label="Rendimiento Operativo" icon={<Scale className="w-3 h-3" />} />
                <CapRow label="Heladera / Cadenas de frío" textA={battA?.capabilities?.heladera} textB={battB?.capabilities?.heladera} />
                <CapRow label="Aire Acondicionado" textA={battA?.capabilities?.aire_acondicionado} textB={battB?.capabilities?.aire_acondicionado} />
                <CapRow label="Carga Combinada / Industrial" textA={battA?.capabilities?.combo_pesado} textB={battB?.capabilities?.combo_pesado} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ComparatorSection;