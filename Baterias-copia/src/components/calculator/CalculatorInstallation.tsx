// src/components/calculator/CalculatorInstallation.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Zap, Copy, Minus } from 'lucide-react';
import type { InstallationItem, TimeRange } from '../../types/calculator';
import { PROFILE_BATTERIES } from '../../types/calculator';
import { useBatteries } from '../../hooks/useBatteries';
import { calculateTotalDailyWh, calculatePeakDemand, calculatePeakSurge, calculateHourlyLoad } from '../../utils/calculatorLogic';
import CalculatorCharts from './CalculatorCharts';

interface Props {
  items: InstallationItem[];
  activeProfile: string;
  onUpdateQty: (id: string, delta: number) => void;
  onUpdateItemData: (id: string, field: 'nominalWatts' | 'surgeWatts', value: number) => void;
  onRemove: (id: string) => void;
  onDuplicate: (item: InstallationItem) => void;
  onAddTimeRange: (id: string) => void;
  onRemoveTimeRange: (itemId: string, rangeId: string) => void;
  onUpdateTimeRange: (itemId: string, rangeId: string, field: keyof TimeRange, value: number) => void;
  onClear: () => void;
}

const HOURS = Array.from({ length: 25 }, (_, i) => i);

// Factor de corrección: 92% (Inversor DC->AC) x 90% (DOD utilizable de la batería) = 82.8%
const EFFICIENCY_FACTOR = 0.828;

// isModular = true significa que el inversor NO tiene batería interna (0Wh) y toda su capacidad depende de los módulos
const getExtensionInfo = (model: string) => {
  if (model.includes('EP2000')) return { extModel: 'B700', extWh: 7372, defaultCount: 2, isModular: true };
  if (model.includes('EP760')) return { extModel: 'B500', extWh: 4960, defaultCount: 4, isModular: true };
  if (model.includes('RV5')) return { extModel: 'B4810', extWh: 5120, defaultCount: 1, isModular: true };
  
  // El APEX 300 TIENE batería base interna (2765 Wh), NO es modular 100%
  if (model.includes('APEX 300')) return { extModel: 'B300K', extWh: 2765, defaultCount: 2, isModular: false };
  if (model.includes('AC200P L') || model.includes('AC200PL')) return { extModel: 'B300K', extWh: 2765, defaultCount: 1, isModular: false };
  return null;
};

// Formato de texto: "1 día y 5 horas" o "1.0 días"
const formatAutonomy = (totalHours: number) => {
  if (totalHours >= 24) {
    const days = Math.floor(totalHours / 24);
    const hours = Math.round(totalHours % 24);
    if (hours === 0) return `${days}.0 días`;
    return `${days} día${days > 1 ? 's' : ''} y ${hours} hora${hours !== 1 ? 's' : ''}`;
  }
  return `${totalHours.toFixed(1)} horas`;
};

const CalculatorInstallation: React.FC<Props> = ({
  items, activeProfile, onUpdateQty, onUpdateItemData, onRemove, onDuplicate, onAddTimeRange, onRemoveTimeRange, onUpdateTimeRange, onClear
}) => {
  const { batteries } = useBatteries();
  const [batteryConfig, setBatteryConfig] = useState<Record<string, { units: number, ext: number }>>({});

  const totalDailyWh = calculateTotalDailyWh(items);
  const hourlyLoad = calculateHourlyLoad(items);
  const peakDemandkW = calculatePeakDemand(items);
  const peakSurgekW = calculatePeakSurge(items);

  const allowedModels = activeProfile ? PROFILE_BATTERIES[activeProfile] || [] : [];
  const recommendedModels = activeProfile 
    ? batteries.filter(b => allowedModels.some(model => b.model.toUpperCase().includes(model.toUpperCase())))
    : batteries.filter(b => ['portatiles', 'casa', 'industrial', 'movilidad'].includes(b.category));

  const updateConfig = (batteryId: string, field: 'units' | 'ext', delta: number, defaultVal: number) => {
    setBatteryConfig(prev => {
      const current = prev[batteryId] || { units: 1, ext: defaultVal };
      const newValue = Math.max(field === 'units' ? 1 : 0, current[field] + delta);
      return { ...prev, [batteryId]: { ...current, [field]: newValue } };
    });
  };

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      
      {/* Panel de Instalación */}
      <div className="bg-white rounded-2xl shadow-lg shadow-blue-900/5 overflow-hidden border border-slate-100">
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div>
            <h3 className="text-[#0b1c44] font-black text-sm uppercase tracking-widest">Mi Instalación</h3>
            <p className="text-slate-500 text-xs mt-1">{items.length} equipos cargados</p>
          </div>
          {items.length > 0 && (
            <button onClick={onClear} className="text-red-500 hover:text-red-700 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
              Limpiar todo
            </button>
          )}
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-4 max-h-[600px] overflow-y-auto custom-scrollbar">
          <AnimatePresence>
            {items.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-blue-300" />
                </div>
                <p className="text-slate-500 font-medium">Agrega equipos desde el catálogo para calcular tu consumo.</p>
              </motion.div>
            ) : (
              items.map(item => (
                <motion.div key={item.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="border border-slate-200 rounded-xl p-3 sm:p-4 bg-white relative group">
                  
                  {/* Cabecera del Item */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-3 border-b border-slate-100">
                    <h4 className="font-bold text-[#0b1c44] text-sm md:text-base">{item.name}</h4>
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                      <button onClick={() => onDuplicate(item)} className="text-[11px] font-bold text-slate-400 hover:text-blue-500 flex items-center gap-1 transition-colors"><Copy className="w-3 h-3" /> Duplicar</button>
                      <button onClick={() => onRemove(item.id)} className="text-[11px] font-bold text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  </div>

                  {/* Franjas Horarias */}
                  <div className="flex flex-col gap-4 sm:gap-3">
                    {item.timeRanges.map((range) => (
                      <div key={range.id} className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-3 p-4 sm:p-3 rounded-lg bg-slate-50/80 border border-slate-100">
                        <div className="flex flex-1 items-center justify-between sm:justify-start gap-2 bg-blue-100/50 p-2.5 sm:p-2 rounded-md border border-blue-200/50">
                          <span className="text-[10px] text-blue-400 font-bold uppercase w-6">De</span>
                          <select value={range.start} onChange={(e) => onUpdateTimeRange(item.id, range.id, 'start', Number(e.target.value))} className="text-sm sm:text-xs font-bold text-blue-700 bg-transparent outline-none cursor-pointer">
                            {HOURS.map(h => <option key={h} value={h}>{h.toString().padStart(2, '0')}:00</option>)}
                          </select>
                          <span className="text-[10px] text-blue-400 font-bold uppercase mx-2 sm:mx-1">A</span>
                          <select value={range.end} onChange={(e) => onUpdateTimeRange(item.id, range.id, 'end', Number(e.target.value))} className="text-sm sm:text-xs font-bold text-blue-700 bg-transparent outline-none cursor-pointer">
                            {HOURS.map(h => <option key={h} value={h}>{h.toString().padStart(2, '0')}:00</option>)}
                          </select>
                        </div>
                        
                        <div className="flex-1 flex items-center gap-3">
                          <span className="text-[10px] font-semibold text-slate-400">USO</span>
                          <input type="range" min="1" max="100" value={range.dutyCycle} onChange={(e) => onUpdateTimeRange(item.id, range.id, 'dutyCycle', Number(e.target.value))} className="flex-1 h-3 sm:h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                          <span className="text-sm sm:text-xs font-black text-blue-600 w-12 sm:w-10 text-right">{range.dutyCycle}%</span>
                        </div>

                        {item.timeRanges.length > 1 && (
                          <button onClick={() => onRemoveTimeRange(item.id, range.id)} className="text-slate-300 hover:text-red-500 transition-colors p-2 sm:p-1 self-end sm:self-auto"><Trash2 className="w-5 h-5 sm:w-4 sm:h-4" /></button>
                        )}
                      </div>
                    ))}
                    <button onClick={() => onAddTimeRange(item.id)} className="text-[11px] sm:text-[10px] font-bold text-slate-400 hover:text-blue-500 text-center w-full py-2 sm:py-1 transition-colors border border-dashed border-slate-200 rounded-lg hover:border-blue-300">+ Agregar franja horaria</button>
                  </div>

                  {/* Edición de Watts y Cantidad */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-5 pt-5 border-t border-slate-100 gap-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-3 w-full sm:w-auto">
                      <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
                        <span className="text-xs text-slate-500 font-medium">W nominales</span>
                        <input type="number" value={item.nominalWatts} onChange={(e) => onUpdateItemData(item.id, 'nominalWatts', Number(e.target.value))} className="w-20 sm:w-16 text-xs sm:text-sm font-bold text-blue-600 text-center bg-white border border-slate-200 rounded-md py-2 sm:py-1.5 outline-none focus:border-blue-400" />
                      </div>
                      <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto sm:ml-2">
                        <span className="text-xs text-slate-500 font-medium">Pico arranque:</span>
                        <div className="flex items-center gap-2 sm:gap-1">
                          <input type="number" value={item.surgeWatts} onChange={(e) => onUpdateItemData(item.id, 'surgeWatts', Number(e.target.value))} className="w-20 sm:w-16 text-xs sm:text-sm font-bold text-rose-500 text-center bg-white border border-slate-200 rounded-md py-2 sm:py-1.5 outline-none focus:border-rose-400" />
                          <span className="text-xs text-slate-400">W</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1.5 border border-slate-200 w-full sm:w-auto justify-center mt-2 sm:mt-0">
                      <span className="text-[10px] font-bold text-slate-400 px-2 tracking-widest">CANTIDAD:</span>
                      <button onClick={() => onUpdateQty(item.id, -1)} className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">-</button>
                      <span className="text-sm font-black w-8 text-center">{item.quantity}</span>
                      <button onClick={() => onUpdateQty(item.id, 1)} className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">+</button>
                    </div>
                  </div>

                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Resultados Matemáticos */}
      <div className="bg-[#0b1c44] rounded-2xl p-5 sm:p-8 text-white shadow-xl shadow-blue-900/20">
        <h3 className="font-black text-sm uppercase tracking-widest text-blue-300 mb-6 flex items-center gap-2"><Zap className="w-4 h-4" /> Resumen de Carga</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-blue-800">
          <div className="flex flex-col gap-1 pt-4 sm:pt-0">
            <span className="text-xs font-semibold text-blue-200/70">Consumo Total Diario</span>
            <span className="text-3xl font-black">{totalDailyWh >= 1000 ? (totalDailyWh/1000).toFixed(2) : Math.round(totalDailyWh)} <span className="text-sm text-blue-400">{totalDailyWh >= 1000 ? 'kWh/día' : 'Wh/día'}</span></span>
          </div>
          <div className="flex flex-col gap-1 pt-4 sm:pt-0 sm:pl-6">
            <span className="text-xs font-semibold text-blue-200/70">Pico de Demanda</span>
            <span className="text-3xl font-black text-amber-400">{peakDemandkW.toFixed(2)} <span className="text-sm">kW</span></span>
          </div>
          <div className="flex flex-col gap-1 pt-4 sm:pt-0 sm:pl-6">
            <span className="text-xs font-semibold text-blue-200/70">Pico de Arranque</span>
            <span className="text-3xl font-black text-rose-400">{peakSurgekW.toFixed(2)} <span className="text-sm">kW</span></span>
          </div>
        </div>
      </div>

      {/* Gráficos de Consumo y Reloj */}
      {items.length > 0 && (
        <CalculatorCharts 
          items={items} 
          hourlyLoad={hourlyLoad} 
          batteries={recommendedModels} 
        />
      )}

      {/* Motor de Recomendaciones Avanzado */}
      {totalDailyWh > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-[#0b1c44] font-black text-sm uppercase tracking-widest ml-2">
            {activeProfile ? `Recomendaciones para: ${activeProfile}` : 'Equipos Recomendados'}
          </h3>
          
          <div className="grid grid-cols-1 gap-4">
            {recommendedModels.map(battery => {
              const extInfo = getExtensionInfo(battery.model);
              const defExtCount = extInfo ? extInfo.defaultCount : 0;
              
              const currentUnits = batteryConfig[battery.id]?.units ?? 1;
              const currentExt = batteryConfig[battery.id]?.ext ?? defExtCount;

              const totalInvW = battery.outputW * currentUnits;
              const totalSurgeW = battery.surgeW * currentUnits;
              
              const isModular = extInfo?.isModular ?? false;
              // Suma la capacidad interna real + extensiones
              const baseCap = isModular ? 0 : (battery.capacityWh * currentUnits);
              const extCap = currentExt * (extInfo ? extInfo.extWh : 0);
              const totalCapWh = baseCap + extCap;

              // Aplicamos el factor conservador (92% Inversor * 90% DOD)
              const usableCapWh = totalCapWh * EFFICIENCY_FACTOR;

              const canHandlePeak = totalInvW >= (peakDemandkW * 1000) && totalSurgeW >= (peakSurgekW * 1000);
              const status = canHandlePeak ? (usableCapWh >= totalDailyWh ? 'suficiente' : 'expandible') : 'insuficiente';

              // Calculamos las horas finales con la capacidad utilizable
              const autonomyHours = (usableCapWh / totalDailyWh) * 24;

              return (
                <div key={battery.id} className={`p-4 sm:p-6 rounded-2xl border-2 bg-white transition-all ${status === 'suficiente' ? 'border-emerald-500/30' : status === 'expandible' ? 'border-amber-500/30' : 'border-red-200/50 opacity-70'}`}>
                  
                  {/* Título de Tarjeta */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
                    <h4 className="font-black text-xl text-[#0b1c44] uppercase tracking-tight">{battery.model}</h4>
                    {status === 'suficiente' && <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-200">Base Suficiente</span>}
                    {status === 'expandible' && <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-widest border border-amber-200">Expandible</span>}
                    {status === 'insuficiente' && <span className="px-3 py-1 rounded-full bg-red-50 text-red-500 text-[10px] font-black uppercase tracking-widest border border-red-200">Insuficiente</span>}
                  </div>

                  {/* Controles Interactivos de Cantidad */}
                  <div className="flex flex-col gap-3 mb-6">
                    {/* Control Unidades Principales */}
                    <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-xl">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Unidades</span>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateConfig(battery.id, 'units', -1, defExtCount)} className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors"><Minus className="w-4 h-4" /></button>
                        <span className="font-black text-[#0b1c44] w-6 text-center">{currentUnits}</span>
                        <button onClick={() => updateConfig(battery.id, 'units', 1, defExtCount)} className="w-8 h-8 rounded-lg bg-slate-200 text-[#0b1c44] hover:bg-slate-300 flex items-center justify-center transition-colors"><Plus className="w-4 h-4" /></button>
                      </div>
                    </div>

                    {/* Control Baterías Extras (Si tiene) */}
                    {extInfo && (
                      <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-xl">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Baterías {extInfo.extModel}</span>
                        <div className="flex items-center gap-3">
                          <button onClick={() => updateConfig(battery.id, 'ext', -1, defExtCount)} className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors"><Minus className="w-4 h-4" /></button>
                          <span className="font-black text-[#0b1c44] w-6 text-center">{currentExt}</span>
                          <button onClick={() => updateConfig(battery.id, 'ext', 1, defExtCount)} className="w-8 h-8 rounded-lg bg-slate-200 text-[#0b1c44] hover:bg-slate-300 flex items-center justify-center transition-colors"><Plus className="w-4 h-4" /></button>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Resultado Final con la Capacidad Exacta Sumada */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pt-4 border-t border-slate-100">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-400 uppercase">Capacidad Bruta</span>
                        <span className="text-sm font-black text-slate-700">{totalCapWh >= 1000 ? `${(totalCapWh/1000).toFixed(2)} kWh` : `${totalCapWh} Wh`}</span>
                      </div>
                      
                      {status === 'insuficiente' ? (
                        <span className="text-sm font-bold text-red-500">No soporta el pico de potencia.</span>
                      ) : (
                        <div className="flex items-baseline gap-2 text-emerald-600 mt-2">
                          <span className="text-3xl sm:text-4xl font-black leading-none">{formatAutonomy(autonomyHours).split(' ')[0]}</span>
                          <span className="text-base sm:text-lg font-bold">
                            {formatAutonomy(autonomyHours).substring(formatAutonomy(autonomyHours).indexOf(' '))} de autonomía
                          </span>
                        </div>
                      )}
                    </div>
                    <a href={`/producto/${battery.id}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-blue-500 hover:text-blue-700 underline underline-offset-4">Ver producto</a>
                  </div>

                </div>
              );
            })}
            
            {recommendedModels.length === 0 && (
              <p className="text-sm text-slate-500 p-4 text-center">No hay equipos asignados a este perfil en el catálogo.</p>
            )}

            {/* Aclaración de Valores Estimativos */}
            <div className="mt-4 text-center">
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium px-4">
                * Nota: Los consumos y tiempos de autonomía calculados son valores estimativos y de carácter orientativo. El cálculo conservador incluye 92% de eficiencia del inversor (DC-AC) y 10% de reserva de batería (DOD usable).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalculatorInstallation;