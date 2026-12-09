// src/components/calculator/CalculatorSidebar.tsx
import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { APPLIANCE_CATALOG } from '../../types/calculator';
import type { ApplianceBase } from '../../types/calculator';

interface Props {
  onAddItem: (appliance: ApplianceBase) => void;
}

const CalculatorSidebar: React.FC<Props> = ({ onAddItem }) => {
  const [search, setSearch] = useState('');
  // Inicializado con el primer elemento de categories para que no haya un 'Todos'
  const initialCategories = Array.from(new Set(APPLIANCE_CATALOG.map(a => a.category)));
  const [activeCategory, setActiveCategory] = useState<string>(initialCategories[0] || '');

  const filtered = APPLIANCE_CATALOG.filter(a => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = a.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="bg-white rounded-2xl shadow-lg shadow-blue-900/5 overflow-hidden border border-slate-100 flex flex-col h-[500px] sm:h-[600px] lg:h-[700px]">
      <div className="p-5 border-b border-slate-100 bg-slate-50/50">
        <h3 className="text-[#0b1c44] font-black text-sm uppercase tracking-widest mb-4">
          Equipos Disponibles
        </h3>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar equipo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm border border-slate-200 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all bg-white"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
          {initialCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
                activeCategory === cat 
                  ? 'bg-[#0b1c44] text-white shadow-sm shadow-[#0b1c44]/20' 
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex flex-col gap-2">
          {filtered.map(appliance => (
            <div 
              key={appliance.id} 
              className="group flex items-center justify-between p-3 rounded-xl hover:bg-blue-50/50 border border-transparent hover:border-blue-100 transition-all"
            >
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[#0b1c44]">{appliance.name}</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                    {appliance.nominalWatts} W
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    Pico: {appliance.surgeWatts} W
                  </span>
                </div>
              </div>
              <button 
                onClick={() => onAddItem(appliance)}
                className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-slate-400 text-sm py-10">No se encontraron equipos.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalculatorSidebar;