// src/pages/CalculatorPage.tsx
import React, { useState } from 'react';
import Navbar from '../components/navbar/Navbar';
import Footer from '../components/common/Footer';
import CalculatorSidebar from '../components/calculator/CalculatorSidebar';
import CalculatorInstallation from '../components/calculator/CalculatorInstallation';
import { PRESETS, APPLIANCE_CATALOG } from '../types/calculator';
import type { InstallationItem, ApplianceBase, TimeRange } from '../types/calculator';
import SEO from '../components/common/SEO';

const PROFILES = ['Casa', 'Departamento', 'Camping', 'Motorhome', 'Barco', 'Comercio', 'Obra', 'Granja', 'Industrial'];

const CalculatorPage: React.FC = () => {
  const [activeProfile, setActiveProfile] = useState<string>(''); // Vacío por defecto
  const [items, setItems] = useState<InstallationItem[]>([]);

  const generateId = () => Math.random().toString(36).substring(2, 9);

  const handleProfileChange = (profile: string) => {
    setActiveProfile(profile);
    const preset = PRESETS[profile];
    if (preset) {
      const newItems: InstallationItem[] = preset.map(p => {
        const base = APPLIANCE_CATALOG.find(a => a.id === p.applianceId)!;
        return {
          id: generateId(),
          applianceId: base.id,
          name: base.name,
          nominalWatts: base.nominalWatts,
          surgeWatts: base.surgeWatts,
          quantity: p.qty,
          timeRanges: [{ id: generateId(), start: 8, end: 18, dutyCycle: 100 }]
        };
      });
      setItems(newItems);
    } else {
      setItems([]);
    }
  };

  const handleAddItem = (appliance: ApplianceBase) => {
    setActiveProfile(''); // Borramos perfil activo al agregar algo manual
    const newItem: InstallationItem = {
      id: generateId(),
      applianceId: appliance.id,
      name: appliance.name,
      nominalWatts: appliance.nominalWatts,
      surgeWatts: appliance.surgeWatts,
      quantity: 1,
      timeRanges: [{ id: generateId(), start: 8, end: 18, dutyCycle: 100 }]
    };
    setItems(prev => [newItem, ...prev]); 
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const handleUpdateItemData = (id: string, field: 'nominalWatts' | 'surgeWatts', value: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleRemove = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleDuplicate = (itemToCopy: InstallationItem) => {
    const duplicated: InstallationItem = { ...itemToCopy, id: generateId(), timeRanges: itemToCopy.timeRanges.map(tr => ({ ...tr, id: generateId() })) };
    setItems(prev => [...prev, duplicated]);
  };

  const handleAddTimeRange = (itemId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return { ...item, timeRanges: [...item.timeRanges, { id: generateId(), start: 18, end: 22, dutyCycle: 100 }] };
      }
      return item;
    }));
  };

  const handleRemoveTimeRange = (itemId: string, rangeId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return { ...item, timeRanges: item.timeRanges.filter(tr => tr.id !== rangeId) };
      }
      return item;
    }));
  };

  const handleUpdateTimeRange = (itemId: string, rangeId: string, field: keyof TimeRange, value: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          timeRanges: item.timeRanges.map(tr => tr.id === rangeId ? { ...tr, [field]: value } : tr)
        };
      }
      return item;
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] font-sans">
      <SEO 
        title="Calculadora de Consumo Eléctrico — Bluetti ARG" 
        description="Calcula el consumo de baterías eléctricas para casas, departamentos, industrias, barcos, motorhomes y comercio con la calculadora oficial de Bluetti ARG por Generadores La Red."
        keywords="calculadora consumo electrico, generadores solares, baterias electricas industriales, baterias para casas, baterias para departamentos, baterias para motorhomes, dimensionamiento solar"
      />
      <Navbar />
      <main className="flex-1 mt-16 pb-20">

        <div className="w-full bg-[#0b1c44] text-white py-12 md:py-16 text-center border-b-[6px] border-blue-500 px-4">
          <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight uppercase">Configurador de Sistema</h1>
          <p className="text-blue-200 text-sm md:text-base font-medium max-w-2xl mx-auto">
            LA SILENCIOSA ENERGÍA DEL FUTURO. Calculá el dimensionamiento exacto para tus necesidades desde 1.8 kW hasta +1000 kW.
          </p>
        </div>

        <div className="bg-white border-b border-slate-200 shadow-sm static lg:sticky lg:top-[60px] z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4 overflow-x-auto custom-scrollbar py-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex-shrink-0">Perfil de uso:</span>
              {PROFILES.map(profile => (
                <button
                  key={profile}
                  onClick={() => handleProfileChange(profile)}
                  className={`text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors px-4 py-1.5 rounded-full border ${activeProfile === profile
                      ? 'text-blue-600 bg-blue-50 border-blue-400 shadow-sm'
                      : 'text-slate-700 bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  {profile}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 static lg:sticky lg:top-[140px]">
              <CalculatorSidebar onAddItem={handleAddItem} />
            </div>
            <div className="lg:col-span-8">
              <CalculatorInstallation
                items={items}
                activeProfile={activeProfile}
                onUpdateQty={handleUpdateQty}
                onUpdateItemData={handleUpdateItemData}
                onRemove={handleRemove}
                onDuplicate={handleDuplicate}
                onAddTimeRange={handleAddTimeRange}
                onRemoveTimeRange={handleRemoveTimeRange}
                onUpdateTimeRange={handleUpdateTimeRange}
                onClear={() => { setItems([]); setActiveProfile(''); }}
              />
            </div>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
};

export default CalculatorPage;