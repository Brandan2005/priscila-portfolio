// src/components/calculator/CalculatorCharts.tsx
import React, { useState } from 'react';
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import type { InstallationItem } from '../../types/calculator';
import { Zap, Sun, Moon } from 'lucide-react';

interface Props {
  items: InstallationItem[];
  hourlyLoad: number[];
  batteries: any[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

const CalculatorCharts: React.FC<Props> = ({ items, hourlyLoad, batteries }) => {
  const [outageStart, setOutageStart] = useState<number>(18); // 18:00 por defecto
  const [selectedBatteryId, setSelectedBatteryId] = useState<string>(batteries[0]?.id || '');

  const selectedBattery = batteries.find(b => b.id === selectedBatteryId) || batteries[0];
  const capWh = selectedBattery?.capacityWh || 1000; // Evitar división por cero

  // ─── Preparar Datos para Gráfico de Área (Consumo vs SOC) ───
  const chartData = [];
  let currentSoc = 100;

  for (let h = 0; h <= 24; h++) {
    // Para la hora 24, repetimos el valor de la 23 para cerrar el gráfico
    const loadW = hourlyLoad[h === 24 ? 23 : h] || 0; 
    const loadKw = loadW / 1000;

    // Lógica de descarga (SOC) durante el corte de luz
    if (h > outageStart) {
      currentSoc -= (loadW / capWh) * 100;
      if (currentSoc < 0) currentSoc = 0;
    } else if (h === outageStart) {
      currentSoc = 100;
    } else {
      currentSoc = 100; // Asumimos red disponible
    }

    chartData.push({
      time: h.toString().padStart(2, '0') + ':00',
      consumo: Number(loadKw.toFixed(2)),
      soc: Number(currentSoc.toFixed(1))
    });
  }

  // ─── Lógica Matemática para el Reloj SVG 24H ───
  // Un día (24h) son 360 grados. 
  // Radio base y grosor de los anillos
  const baseRadius = 40;
  const strokeWidth = 8;
  const center = 150;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
      
      {/* ─── GRÁFICO 1: TU DÍA - CONSUMO ─── */}
      <div className="bg-white rounded-2xl shadow-lg shadow-blue-900/5 p-5 border border-slate-100 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[#0b1c44] font-black text-sm uppercase tracking-widest flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-500" /> Tu Día - Consumo
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400">SOC para:</span>
            <select 
              value={selectedBatteryId} 
              onChange={e => setSelectedBatteryId(e.target.value)}
              className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-md py-1 px-2 outline-none focus:border-blue-400 text-[#0b1c44]"
            >
              {batteries.map(b => (
                <option key={b.id} value={b.id}>{b.model}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Control del Corte de Luz */}
        <div className="flex items-center gap-4 bg-red-50/50 p-3 rounded-xl border border-red-100 mb-6">
          <div className="flex flex-col flex-1">
            <span className="text-xs font-bold text-red-600">Simular Corte de Luz</span>
            <span className="text-[10px] text-slate-500">Desliza para elegir a qué hora se corta la luz</span>
          </div>
          <div className="flex items-center gap-2 flex-1">
            <input 
              type="range" min="0" max="23" step="1" 
              value={outageStart} onChange={e => setOutageStart(Number(e.target.value))}
              className="w-full h-1.5 bg-red-200 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
            <span className="text-xs font-black text-red-600 bg-red-100 px-2 py-1 rounded-md">
              {outageStart.toString().padStart(2, '0')}:00
            </span>
          </div>
        </div>

        <div className="flex-1 w-full min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorConsumo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} minTickGap={30} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#ef4444' }} domain={[0, 100]} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ fontWeight: 'bold', color: '#0b1c44', marginBottom: '4px' }}
              />
              <Area yAxisId="left" type="monotone" dataKey="consumo" name="Consumo (kW)" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorConsumo)" />
              <Line yAxisId="right" type="stepAfter" dataKey="soc" name="Batería (SOC %)" stroke="#ef4444" strokeWidth={3} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── GRÁFICO 2: RELOJ 24 HORAS ─── */}
      <div className="bg-white rounded-2xl shadow-lg shadow-blue-900/5 p-5 border border-slate-100 flex flex-col items-center">
        <h3 className="text-[#0b1c44] font-black text-sm uppercase tracking-widest w-full mb-2">Reloj de Uso 24H</h3>
        <p className="text-xs text-slate-400 w-full mb-6">Mapeo visual de las franjas horarias activas por equipo.</p>
        
        <div className="relative w-[300px] h-[300px]">
          {/* Fondo del reloj (Ejes) */}
          <div className="absolute inset-0 rounded-full border border-slate-100" />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[1px] h-full bg-slate-100" />
            <div className="w-full h-[1px] bg-slate-100 absolute" />
          </div>
          
          {/* Etiquetas de Horas */}
          <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 text-[10px] font-bold text-slate-400 flex flex-col items-center"><Moon className="w-3 h-3 mb-0.5"/> 0h</span>
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-4 text-[10px] font-bold text-slate-400 flex flex-col items-center"><Sun className="w-3 h-3 mb-0.5 text-amber-500"/> 12h</span>
          <span className="absolute right-0 top-1/2 translate-x-5 -translate-y-1/2 text-[10px] font-bold text-slate-400">6h</span>
          <span className="absolute left-0 top-1/2 -translate-x-6 -translate-y-1/2 text-[10px] font-bold text-slate-400">18h</span>

          {/* SVG Concéntrico Generado Matemáticamente */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 300 300">
            {items.map((item, index) => {
              const radius = baseRadius + (index * (strokeWidth + 4));
              const circumference = 2 * Math.PI * radius;
              const color = COLORS[index % COLORS.length];

              // Si hay muchos items, evitamos que se salgan del SVG (máx ~10 anillos visibles bien)
              if (radius > 140) return null; 

              return item.timeRanges.map(range => {
                let startHour = range.start;
                let endHour = range.end;
                
                // Manejo de cruce de medianoche
                const renders = [];
                if (endHour < startHour) {
                  renders.push({ s: startHour, e: 24 });
                  renders.push({ s: 0, e: endHour });
                } else {
                  renders.push({ s: startHour, e: endHour });
                }

                return renders.map((r, i) => {
                  const lengthInHours = r.e - r.s;
                  const dashArray = (lengthInHours / 24) * circumference;
                  const dashOffset = -(r.s / 24) * circumference;

                  return (
                    <circle
                      key={`${item.id}-${range.id}-${i}`}
                      cx={center}
                      cy={center}
                      r={radius}
                      fill="none"
                      stroke={color}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeDasharray={`${dashArray} ${circumference}`}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-500 ease-in-out"
                      opacity={range.dutyCycle / 100} // Transparencia según el uso (Ciclo de trabajo)
                    />
                  );
                });
              });
            })}
          </svg>

          {/* Centro del reloj (Hoyo) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full shadow-inner border border-slate-100 flex items-center justify-center flex-col">
            <span className="text-xl font-black text-[#0b1c44] leading-none">{items.length}</span>
            <span className="text-[8px] font-bold text-slate-400 uppercase">Equipos</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorCharts;