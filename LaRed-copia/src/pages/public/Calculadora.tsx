// src/pages/public/Calculadora.tsx
import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Home, BatteryCharging, Building2, Factory, Flame, Refrigerator, Lightbulb,
  Snowflake, Laptop, WashingMachine, Droplets, CookingPot, Microwave, Coffee,
  Utensils, Droplet, Fan, Tv, Cog, ShieldCheck, Plus, Minus, ChevronLeft,
  ChevronRight, ArrowRight, AlertTriangle, Fuel as FuelIcon, Zap,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/ui/Button';
import { catalogProducts, getCategoryLabel, getGeneratorImage } from '../../data/catalog';
import type { GeneratorType } from '../../types';

// ─── Tipos y datos ──────────────────────────────────────────────────────────
type UseCase = 'residencial' | 'inverter' | 'comercial' | 'industrial';

interface ApplianceDef {
  id: string;
  icon: React.ElementType;
  label: string;
  watts: number;
  surge?: number;
  hours: number;
  fixed?: boolean;
  range?: [number, number];
  max: number;
}

const USE_CASES: { id: UseCase; icon: React.ElementType; title: string; desc: string; range: string }[] = [
  { id: 'residencial', icon: Home, title: 'Mi casa', desc: 'Instalado, se prende solo ante un corte', range: '5 – 17 KVA' },
  { id: 'inverter', icon: BatteryCharging, title: 'Portátil / changas', desc: 'Para llevar, camping, obra chica, emergencias', range: '2.5 – 3.3 KVA' },
  { id: 'comercial', icon: Building2, title: 'Mi negocio o local', desc: 'Oficina, comercio, restaurante', range: '22 – 80 KVA' },
  { id: 'industrial', icon: Factory, title: 'Planta o industria', desc: 'Uso continuo, no puede parar nunca', range: '35 – 750 KVA' },
];

const USE_MIN_KVA: Record<UseCase, number> = { residencial: 5, inverter: 2.5, comercial: 22, industrial: 35 };

const APPLIANCES: Record<'residencial' | 'inverter' | 'comercial', { essential: ApplianceDef[]; extra: ApplianceDef[] }> = {
  residencial: {
    essential: [
      { id: 'heladera', icon: Refrigerator, label: 'Heladera', watts: 200, surge: 600, hours: 24, fixed: true, max: 5 },
      { id: 'luces', icon: Lightbulb, label: 'Iluminación (por ambiente)', watts: 60, hours: 6, range: [1, 16], max: 12 },
      { id: 'aire', icon: Snowflake, label: 'Aire acondicionado', watts: 1500, surge: 3500, hours: 8, range: [1, 24], max: 6 },
      { id: 'laptop', icon: Laptop, label: 'Cargar notebook / celular', watts: 90, hours: 6, range: [1, 24], max: 6 },
    ],
    extra: [
      { id: 'freezer', icon: Refrigerator, label: 'Freezer', watts: 200, surge: 500, hours: 24, fixed: true, max: 3 },
      { id: 'lavarropas', icon: WashingMachine, label: 'Lavarropas', watts: 700, surge: 1400, hours: 1.5, range: [0.5, 4], max: 2 },
      { id: 'lavavajillas', icon: Droplets, label: 'Lavavajillas', watts: 1500, hours: 1, range: [0.5, 3], max: 2 },
      { id: 'horno', icon: CookingPot, label: 'Horno eléctrico', watts: 2200, hours: 1, range: [0.25, 3], max: 2 },
      { id: 'microondas', icon: Microwave, label: 'Microondas', watts: 1200, hours: 0.3, range: [0.1, 2], max: 2 },
      { id: 'pava', icon: Coffee, label: 'Pava eléctrica', watts: 2000, hours: 0.2, range: [0.1, 1], max: 2 },
      { id: 'tostadora', icon: Utensils, label: 'Tostadora', watts: 900, hours: 0.2, range: [0.1, 1], max: 2 },
      { id: 'bomba', icon: Droplet, label: 'Bomba de agua', watts: 750, surge: 2000, hours: 2, range: [0.5, 6], max: 2 },
      { id: 'ventilador', icon: Fan, label: 'Ventilador', watts: 70, hours: 8, range: [1, 24], max: 6 },
      { id: 'tv', icon: Tv, label: 'TV / Home theater', watts: 200, hours: 5, range: [1, 16], max: 4 },
    ],
  },
  inverter: {
    essential: [
      { id: 'heladera_p', icon: Refrigerator, label: 'Heladera chica', watts: 150, surge: 400, hours: 24, fixed: true, max: 2 },
      { id: 'luces_p', icon: Lightbulb, label: 'Iluminación', watts: 40, hours: 5, range: [1, 12], max: 6 },
      { id: 'laptop_p', icon: Laptop, label: 'Cargar notebook / celular', watts: 80, hours: 6, range: [1, 24], max: 4 },
    ],
    extra: [
      { id: 'herramienta_p', icon: Fan, label: 'Herramienta eléctrica chica', watts: 800, surge: 1600, hours: 1, range: [0.25, 4], max: 2 },
      { id: 'tv_p', icon: Tv, label: 'TV chica', watts: 100, hours: 3, range: [1, 10], max: 2 },
      { id: 'freezer_p', icon: Refrigerator, label: 'Freezer de pesca/camping', watts: 150, surge: 350, hours: 24, fixed: true, max: 2 },
    ],
  },
  comercial: {
    essential: [
      { id: 'heladera_c', icon: Refrigerator, label: 'Heladera / exhibidora', watts: 400, surge: 900, hours: 24, fixed: true, max: 6 },
      { id: 'luces_c', icon: Lightbulb, label: 'Iluminación del local', watts: 150, hours: 10, range: [2, 16], max: 10 },
      { id: 'aire_c', icon: Snowflake, label: 'Aire acondicionado', watts: 2000, surge: 4500, hours: 9, range: [1, 24], max: 8 },
      { id: 'pc_c', icon: Laptop, label: 'PC / caja registradora', watts: 150, hours: 9, range: [1, 16], max: 6 },
    ],
    extra: [
      { id: 'camara_c', icon: Refrigerator, label: 'Freezer / cámara fría', watts: 500, surge: 1200, hours: 24, fixed: true, max: 3 },
      { id: 'cocina_c', icon: CookingPot, label: 'Cocina eléctrica', watts: 3500, hours: 3, range: [0.5, 8], max: 2 },
      { id: 'freidora_c', icon: Flame, label: 'Freidora eléctrica', watts: 3000, hours: 3, range: [0.5, 8], max: 2 },
      { id: 'cafetera_c', icon: Coffee, label: 'Cafetera', watts: 1200, hours: 4, range: [0.5, 10], max: 2 },
      { id: 'horno_c', icon: CookingPot, label: 'Horno', watts: 2500, hours: 2, range: [0.5, 6], max: 2 },
    ],
  },
};

const INDUSTRIAL_LOADS: ApplianceDef[] = [
  { id: 'motores', icon: Cog, label: 'Motores y bombas', watts: 5000, hours: 6, range: [1, 24], max: 5 },
  { id: 'lineas', icon: Factory, label: 'Líneas de producción', watts: 15000, hours: 24, fixed: true, max: 3 },
  { id: 'clima_i', icon: Snowflake, label: 'Climatización industrial', watts: 8000, hours: 10, range: [1, 24], max: 3 },
  { id: 'criticos', icon: ShieldCheck, label: 'Equipos críticos', watts: 4000, hours: 24, fixed: true, max: 3 },
];

const DAY_OPTIONS = [
  { id: 1, label: '1 día', desc: 'Un corte puntual' },
  { id: 3, label: 'Hasta 3 días', desc: 'Lo más habitual' },
  { id: 5, label: 'Hasta 5 días', desc: 'Zonas con cortes largos' },
];

function tankLiters(kva: number): number {
  return kva < 10 ? 25 : kva < 50 ? 100 : kva < 150 ? 200 : 400;
}

function estimateForModel(kva: number, rawKva: number, dailyRunHours: number) {
  const loadFactor = Math.min(1, rawKva / kva);
  const consumptionLph = kva * 0.22 * Math.max(0.4, loadFactor);
  const tank = tankLiters(kva);
  const daysPerTank = tank / (dailyRunHours * consumptionLph);
  return { tank, daysPerTank };
}

function refuelsNeeded(daysPerTank: number, days: number): number {
  if (daysPerTank <= 0) return days;
  return Math.max(0, Math.ceil(days / daysPerTank) - 1);
}

// ─── Tarjeta de electrodoméstico ────────────────────────────────────────────
function ApplianceCard({
  appliance, qty, hours, onStep, onHours,
}: {
  appliance: ApplianceDef;
  qty: number;
  hours: number;
  onStep: (delta: number) => void;
  onHours: (val: number) => void;
}) {
  const active = qty > 0;
  const Icon = appliance.icon;
  return (
    <div className={`bg-white border rounded-2xl p-4 transition-colors ${active ? 'border-orange-400' : 'border-slate-200'}`}>
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-900 leading-tight">{appliance.label}</p>
          <p className="text-xs text-slate-400">{appliance.watts}W{appliance.surge ? ` · pico ${appliance.surge}W` : ''}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onStep(-1)}
            disabled={qty === 0}
            className="w-6 h-6 rounded-md border border-slate-300 flex items-center justify-center text-slate-600 disabled:opacity-30"
          >
            <Minus className="w-3 h-3" />
          </button>
          <b className="text-sm font-bold text-slate-900 w-3 text-center">{qty}</b>
          <button
            type="button"
            onClick={() => onStep(1)}
            disabled={qty >= appliance.max}
            className="w-6 h-6 rounded-md border border-slate-300 flex items-center justify-center text-slate-600 disabled:opacity-30"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
      {active && (
        appliance.fixed ? (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-dashed border-slate-200">
            <span className="text-[11px] text-slate-400">Uso diario</span>
            <span className="text-[10.5px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">24 hs — siempre prendido</span>
          </div>
        ) : appliance.range && (
          <div className="mt-3 pt-3 border-t border-dashed border-slate-200">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
              <span>Uso por día</span>
              <span className="font-bold text-slate-700">{hours.toFixed(hours < 2 ? 1 : 0)} hs</span>
            </div>
            <input
              type="range"
              min={appliance.range[0]}
              max={appliance.range[1]}
              step={appliance.range[1] <= 2 ? 0.1 : 0.5}
              value={hours}
              onChange={(e) => onHours(Number(e.target.value))}
              className="w-full accent-orange-500 h-1.5"
            />
          </div>
        )
      )}
    </div>
  );
}

// ─── Página ─────────────────────────────────────────────────────────────────
export default function Calculadora() {
  const [currentUse, setCurrentUse] = useState<UseCase>('residencial');
  const [hasGas, setHasGas] = useState(true);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [applianceHours, setApplianceHours] = useState<Record<string, number>>({});
  const [showMore, setShowMore] = useState(false);
  const [indMode, setIndMode] = useState<'manual' | 'ayuda'>('manual');
  const [indManualKva, setIndManualKva] = useState(100);
  const [desiredDays, setDesiredDays] = useState(3);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const applianceList: ApplianceDef[] = currentUse === 'industrial'
    ? INDUSTRIAL_LOADS
    : [...APPLIANCES[currentUse].essential, ...APPLIANCES[currentUse].extra];

  const getHours = (a: ApplianceDef) => applianceHours[a.id] ?? a.hours;

  const handleUseChange = (use: UseCase) => {
    setCurrentUse(use);
    setSelections({});
    setApplianceHours({});
    setShowMore(false);
  };

  const stepQty = (id: string, max: number, delta: number) => {
    setSelections((prev) => ({ ...prev, [id]: Math.max(0, Math.min(max, (prev[id] || 0) + delta)) }));
  };

  const scrollUseCases = (dir: 1 | -1) => scrollerRef.current?.scrollBy({ left: dir * 260, behavior: 'smooth' });

  const rawKva = useMemo(() => {
    if (currentUse === 'industrial' && indMode === 'manual') return indManualKva;
    let sumW = 0;
    let biggestSurgeExtra = 0;
    applianceList.forEach((a) => {
      const qty = selections[a.id] || 0;
      if (qty === 0) return;
      sumW += qty * a.watts;
      if (a.surge) biggestSurgeExtra = Math.max(biggestSurgeExtra, a.surge - a.watts);
    });
    const kw = (sumW + biggestSurgeExtra) / 1000;
    const kva = kw / 0.85;
    const floor = currentUse === 'industrial' ? 35 : USE_MIN_KVA[currentUse] * 0.4;
    return Math.max(floor, kva * 1.2);
  }, [applianceList, selections, currentUse, indMode, indManualKva]);

  const dailyKwh = useMemo(() => {
    let kwh = 0;
    applianceList.forEach((a) => {
      const qty = selections[a.id] || 0;
      if (qty === 0) return;
      kwh += (a.watts * qty * getHours(a)) / 1000;
    });
    return kwh;
  }, [applianceList, selections, applianceHours]);

  const dailyRunHours = useMemo(() => {
    let maxH = 0;
    let any = false;
    applianceList.forEach((a) => {
      if ((selections[a.id] || 0) > 0) { any = true; maxH = Math.max(maxH, getHours(a)); }
    });
    return any ? maxH : 4;
  }, [applianceList, selections, applianceHours]);

  const pool = useMemo(() => {
    const cat: GeneratorType = currentUse === 'industrial' ? 'industrial' : currentUse;
    let list = catalogProducts.filter((p) => p.categoria === cat);
    if (currentUse !== 'inverter' && !hasGas) {
      list = catalogProducts.filter((p) => p.categoria === 'diesel');
    }
    return list.slice().sort((a, b) => a.kva - b.kva);
  }, [currentUse, hasGas]);

  const { economical, withAutonomy } = useMemo(() => {
    if (pool.length === 0) return { economical: null, withAutonomy: null };
    const econ = pool.find((p) => p.kva >= rawKva) || pool[pool.length - 1];
    let auto = pool.find((p) => p.kva >= rawKva && estimateForModel(p.kva, rawKva, dailyRunHours).daysPerTank >= desiredDays);
    if (!auto) auto = pool[pool.length - 1];
    return { economical: econ, withAutonomy: auto };
  }, [pool, rawKva, dailyRunHours, desiredDays]);

  const applianceQuestion = currentUse === 'comercial'
    ? '¿Qué querés que siga funcionando en tu local?'
    : currentUse === 'inverter'
    ? '¿Qué querés poder usar?'
    : '¿Qué querés que siga funcionando en tu casa?';

  const renderRecCard = (product: typeof catalogProducts[number], tag: 'econ' | 'auto') => {
    const { tank, daysPerTank } = estimateForModel(product.kva, rawKva, dailyRunHours);
    const refuels = refuelsNeeded(daysPerTank, desiredDays);
    const isAuto = tag === 'auto';
    return (
      <div key={tag} className={`bg-white border rounded-2xl p-6 relative ${isAuto ? 'border-orange-500 border-2 shadow-md' : 'border-slate-200'}`}>
        <span className={`inline-block text-[10.5px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full mb-4 ${isAuto ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-slate-100 text-slate-500'}`}>
          {isAuto ? 'Mayor autonomía' : 'Opción más accesible'}
        </span>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
            {product.imagen_url || getGeneratorImage(product.categoria) ? (
              <img src={product.imagen_url || getGeneratorImage(product.categoria)!} alt={product.nombre} className="w-full h-full object-contain mix-blend-multiply" />
            ) : (
              <Zap className="w-6 h-6 text-orange-500" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold text-slate-900 leading-tight truncate">{product.nombre}</p>
            <p className="text-xs text-slate-500 mt-0.5">{getCategoryLabel(product.categoria)} · {product.combustible === 'gas_natural' ? 'Gas Natural' : product.combustible === 'diesel' ? 'Diésel' : 'Nafta'}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-slate-50 rounded-lg p-2 text-center"><b className="block text-sm font-bold text-slate-900">{product.kva}</b><span className="text-[9.5px] text-slate-500">KVA</span></div>
          <div className="bg-slate-50 rounded-lg p-2 text-center"><b className="block text-sm font-bold text-slate-900">{tank}L</b><span className="text-[9.5px] text-slate-500">Tanque</span></div>
          <div className="bg-slate-50 rounded-lg p-2 text-center"><b className="block text-sm font-bold text-slate-900">{daysPerTank.toFixed(1)}</b><span className="text-[9.5px] text-slate-500">días/carga</span></div>
        </div>
        <div className={`flex items-center gap-2 text-xs rounded-lg px-3 py-2.5 mb-4 ${refuels === 0 ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-600'}`}>
          <FuelIcon className="w-3.5 h-3.5 shrink-0" />
          {refuels === 0
            ? `No necesitás recargar en tus ${desiredDays} día${desiredDays > 1 ? 's' : ''}`
            : `Vas a recargar combustible ${refuels} ${refuels === 1 ? 'vez' : 'veces'} en ${desiredDays} días`}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          {isAuto
            ? 'Tanque más grande para los días que elegiste — menos vueltas pendientes del combustible.'
            : 'El modelo más ajustado a tu consumo: cumple, pero vas a recargar más seguido.'}
        </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Header */}
      <div className="pt-28 pb-12 px-4 sm:px-6 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-orange-500 text-sm font-semibold uppercase tracking-wider">Calculadora de Potencia</span>
            <h1 className="font-display font-bold text-4xl lg:text-6xl text-slate-900 mt-2 mb-4">Calculadora</h1>
            <p className="text-slate-600 text-lg max-w-xl">
              Contanos qué querés mantener funcionando durante un corte y cuántos días querés poder aguantar. Calculamos la potencia justa y te mostramos qué modelo conviene.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">

        {/* Paso 1: contexto */}
        <section>
          <p className="text-sm font-bold text-slate-900 mb-1">¿Dónde lo vas a usar?</p>
          <p className="text-xs text-slate-500 mb-4">Elegí el que más se parezca a tu caso.</p>
          <div className="relative">
            <div
              ref={scrollerRef}
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-4 sm:overflow-visible"
            >
              {USE_CASES.map((u) => (
                <button
                  key={u.id}
                  onClick={() => handleUseChange(u.id)}
                  className={`snap-center shrink-0 w-[72%] sm:w-auto text-left bg-white border-2 rounded-2xl p-5 flex flex-col gap-2 transition-colors ${
                    currentUse === u.id ? 'border-orange-500' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${currentUse === u.id ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <u.icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-slate-900">{u.title}</span>
                  <span className="text-xs text-slate-500 leading-relaxed">{u.desc}</span>
                  <span className="text-[10px] font-bold text-orange-600 mt-0.5">{u.range}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => scrollUseCases(-1)}
              aria-label="Ver anterior"
              className="sm:hidden absolute -left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-500"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollUseCases(1)}
              aria-label="Ver siguiente"
              className="sm:hidden absolute -right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-500"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Paso 2: combustible */}
        <section>
          <p className="text-sm font-bold text-slate-900 mb-3">¿Tenés gas natural en la zona?</p>
          <div className="inline-flex border-2 border-slate-200 rounded-xl overflow-hidden">
            <button
              onClick={() => setHasGas(true)}
              className={`px-5 py-2.5 text-sm font-bold flex items-center gap-2 ${hasGas ? 'bg-orange-500 text-white' : 'bg-white text-slate-500'}`}
            >
              <Flame className="w-4 h-4" />Sí, tengo gas
            </button>
            <button
              onClick={() => setHasGas(false)}
              className={`px-5 py-2.5 text-sm font-bold ${!hasGas ? 'bg-orange-500 text-white' : 'bg-white text-slate-500'}`}
            >
              No / zona rural
            </button>
          </div>
          {!hasGas && <p className="text-xs text-slate-500 mt-2">Te vamos a recomendar la línea Diesel equivalente.</p>}
        </section>

        {/* Paso 3: electrodomésticos o industrial */}
        {currentUse !== 'industrial' ? (
          <section>
            <p className="text-sm font-bold text-slate-900 mb-1">{applianceQuestion}</p>
            <p className="text-xs text-slate-500 mb-4">Sumá cantidades reales, y contanos cuántas horas por día usás cada cosa.</p>

            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Lo más común</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {APPLIANCES[currentUse].essential.map((a) => (
                <ApplianceCard
                  key={a.id}
                  appliance={a}
                  qty={selections[a.id] || 0}
                  hours={getHours(a)}
                  onStep={(d) => stepQty(a.id, a.max, d)}
                  onHours={(v) => setApplianceHours((prev) => ({ ...prev, [a.id]: v }))}
                />
              ))}
            </div>

            <button
              onClick={() => setShowMore((v) => !v)}
              className="w-full mt-4 flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl py-3 text-sm font-bold text-slate-500 hover:border-orange-400 hover:text-orange-600 transition-colors"
            >
              {showMore ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showMore ? 'Ocultar electrodomésticos extra' : 'Agregar más electrodomésticos'}
            </button>

            {showMore && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3 mt-5">Más electrodomésticos</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {APPLIANCES[currentUse].extra.map((a) => (
                    <ApplianceCard
                      key={a.id}
                      appliance={a}
                      qty={selections[a.id] || 0}
                      hours={getHours(a)}
                      onStep={(d) => stepQty(a.id, a.max, d)}
                      onHours={(v) => setApplianceHours((prev) => ({ ...prev, [a.id]: v }))}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </section>
        ) : (
          <section>
            <p className="text-sm font-bold text-slate-900 mb-4">Cada planta es distinta — elegí cómo querés estimarlo</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <button
                onClick={() => setIndMode('manual')}
                className={`text-left bg-white border-2 rounded-2xl p-4 ${indMode === 'manual' ? 'border-orange-500' : 'border-slate-200'}`}
              >
                <p className="text-sm font-bold text-slate-900 mb-1">Ya tengo un número en mente</p>
                <p className="text-xs text-slate-500">Ingresá directamente la potencia estimada que necesitás.</p>
              </button>
              <button
                onClick={() => setIndMode('ayuda')}
                className={`text-left bg-white border-2 rounded-2xl p-4 ${indMode === 'ayuda' ? 'border-orange-500' : 'border-slate-200'}`}
              >
                <p className="text-sm font-bold text-slate-900 mb-1">Ayudame a estimarlo</p>
                <p className="text-xs text-slate-500">Contanos a grandes rasgos qué equipamiento tenés.</p>
              </button>
            </div>

            {indMode === 'manual' ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-5">
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span>Potencia estimada</span>
                  <span className="text-orange-600 font-bold">{indManualKva} KVA</span>
                </div>
                <input
                  type="range" min={35} max={750} step={5} value={indManualKva}
                  onChange={(e) => setIndManualKva(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
                {INDUSTRIAL_LOADS.map((a) => (
                  <ApplianceCard
                    key={a.id}
                    appliance={a}
                    qty={selections[a.id] || 0}
                    hours={getHours(a)}
                    onStep={(d) => stepQty(a.id, a.max, d)}
                    onHours={(v) => setApplianceHours((prev) => ({ ...prev, [a.id]: v }))}
                  />
                ))}
              </div>
            )}

            <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 leading-relaxed">
                En instalaciones industriales, el arranque de motores grandes y el factor de potencia cambian mucho el cálculo real. Este número es orientativo — para una planta, nuestro equipo técnico revisa el proyecto sin cargo antes de confirmar el equipo.
              </p>
            </div>
          </section>
        )}

        {/* Paso 4: días de autonomía */}
        <section>
          <p className="text-sm font-bold text-slate-900 mb-1">¿Cuántos días sin luz querés poder aguantar?</p>
          <p className="text-xs text-slate-500 mb-4">En zonas con cortes largos conviene planear para varios días, no solo para uno.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            {DAY_OPTIONS.map((d) => (
              <button
                key={d.id}
                onClick={() => setDesiredDays(d.id)}
                className={`flex-1 text-left bg-white border-2 rounded-2xl px-5 py-4 ${desiredDays === d.id ? 'border-orange-500' : 'border-slate-200'}`}
              >
                <p className="text-sm font-bold text-slate-900">{d.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{d.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Resultado */}
        <section className="pt-4 border-t border-slate-200">
          <span className="text-orange-500 text-xs font-semibold uppercase tracking-wider">Tu resultado</span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 mt-1 mb-6">Esto es lo que necesitás</h2>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center gap-6 mb-6">
            <div>
              <div className="font-display font-bold text-4xl text-orange-600">{rawKva.toFixed(1)} KVA</div>
              <div className="text-xs text-slate-500 mt-1">potencia recomendada, con margen de seguridad</div>
            </div>
            <div className="hidden sm:block w-px self-stretch bg-slate-200" />
            <div className="text-sm">
              <b className="block text-base font-bold text-slate-900">{dailyKwh.toFixed(1)} kWh</b>
              <span className="text-slate-500">consumo estimado por día</span>
            </div>
            <div className="hidden sm:block w-px self-stretch bg-slate-200" />
            <div className="text-sm">
              <b className="block text-base font-bold text-slate-900">{dailyRunHours.toFixed(0)} hs</b>
              <span className="text-slate-500">por día con el generador prendido</span>
            </div>
          </div>

          {economical && withAutonomy && (
            economical.id === withAutonomy.id ? (
              <div className="max-w-lg mx-auto">{renderRecCard(economical, 'auto')}</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {renderRecCard(economical, 'econ')}
                {renderRecCard(withAutonomy, 'auto')}
              </div>
            )
          )}
        </section>

        {/* Cómo funciona */}
        <section className="pt-4 border-t border-slate-200" id="como-funciona">
          <span className="text-orange-500 text-xs font-semibold uppercase tracking-wider">Transparencia</span>
          <h2 className="font-display font-bold text-2xl text-slate-900 mt-1 mb-6">¿Cómo calculamos esto?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { n: '1', t: 'Sumamos tu consumo real', d: 'Cada electrodoméstico suma su potencia mientras funciona. A los que tienen motor (aires, bombas, heladeras) les damos margen extra para el pico de arranque.' },
              { n: '2', t: 'Multiplicamos por tus horas de uso', d: 'No es lo mismo la heladera (24 hs) que la luz a la noche o cargar una notebook un rato. Con eso calculamos cuánta energía y combustible gastás por día.' },
              { n: '3', t: 'Comparamos dos equipos', d: 'Uno más chico que cubre tu consumo, y uno con más tanque para los días que elegiste sin tener que estar recargando combustible seguido.' },
            ].map((item) => (
              <div key={item.n}>
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-display font-bold text-sm flex items-center justify-center mb-3">{item.n}</div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">{item.t}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900">¿Ya sabés qué necesitás?</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">Un asesor puede confirmar tu resultado y ayudarte a coordinar la instalación.</p>
          </div>
          <a href="/contacto">
            <Button variant="primary" size="lg" iconRight={<ArrowRight className="w-4 h-4" />}>Hablar con un asesor</Button>
          </a>
        </section>
      </div>

      <Footer />
    </div>
  );
}
