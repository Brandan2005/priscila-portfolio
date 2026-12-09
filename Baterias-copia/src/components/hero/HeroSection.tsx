import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Zap, Loader2 } from 'lucide-react';
import { useBatteries } from '../../hooks/useBatteries';
import type { BatterySpec } from '../../types';

// ─── Position Roles ──────────────────────────────────────────────────────────
type CarouselRole = 'center' | 'left' | 'right' | 'back';

interface BatteryPosition {
  role: CarouselRole;
  left: string;
  top: string;
  scale: string;
  opacity: number;
  filter: string;
  zIndex: number;
  mLeft: string;
  mScale: string;
  mRight?: string;
}

const ROLE_STYLES: Record<CarouselRole, BatteryPosition> = {
  center: {
    role: 'center',
    left: '50%',    top: '50%',
    scale: 'translate(-50%, -50%) scale(1.68)',
    opacity: 1,     filter: 'blur(0px)',
    zIndex: 30,
    mLeft: '50%',   mScale: 'translate(-50%, -50%) scale(1.3)',
  },
  left: {
    role: 'left',
    left: '16%',    top: '50%',
    scale: 'translate(-50%, -50%) scale(0.78)',
    opacity: 0.55,  filter: 'blur(2px)',
    zIndex: 20,
    mLeft: '18%',   mScale: 'translate(-50%, -50%) scale(0.55)',
  },
  right: {
    role: 'right',
    left: '84%',    top: '50%',
    scale: 'translate(-50%, -50%) scale(0.78)',
    opacity: 0.55,  filter: 'blur(2px)',
    zIndex: 20,
    mRight: '18%',  mScale: 'translate(-50%, -50%) scale(0.55)',
    mLeft: '82%',
  },
  back: {
    role: 'back',
    left: '50%',    top: '50%',
    scale: 'translate(-50%, -50%) scale(0.45)',
    opacity: 0,     filter: 'blur(4px)',
    zIndex: 10,
    mLeft: '50%',   mScale: 'translate(-50%, -50%) scale(0.3)',
  },
};

function getRoles(active: number, total: number): CarouselRole[] {
  const roles: CarouselRole[] = new Array(total).fill('back');
  roles[active] = 'center';
  roles[(active - 1 + total) % total] = 'left';
  roles[(active + 1) % total] = 'right';
  return roles;
}

// Light mode gradients
const HERO_GRADIENTS = [
  'radial-gradient(ellipse 80% 60% at 50% 40%, #e0f2fe 0%, #f0f9ff 60%, #ffffff 100%)',
  'radial-gradient(ellipse 80% 60% at 50% 40%, #dbeafe 0%, #eff6ff 60%, #ffffff 100%)',
  'radial-gradient(ellipse 80% 60% at 50% 40%, #cffafe 0%, #ecfeff 60%, #ffffff 100%)',
  'radial-gradient(ellipse 80% 60% at 50% 40%, #f1f5f9 0%, #f8fafc 60%, #ffffff 100%)',
];

const HERO_ACCENT_COLORS = [
  'rgba(14, 90, 200, 0.06)',
  'rgba(30, 60, 180, 0.06)',
  'rgba(0, 120, 180, 0.06)',
  'rgba(10, 20, 80, 0.06)',
];

const GrainOverlay: React.FC = () => (
  <div className="hero-grain pointer-events-none" aria-hidden="true" />
);

interface BatteryCardProps {
  battery: BatterySpec;
  role: CarouselRole;
  isMobile: boolean;
  onClick: () => void;
}

const BatteryCard: React.FC<BatteryCardProps> = ({ battery, role, isMobile, onClick }) => {
  const pos = ROLE_STYLES[role];

  const style: React.CSSProperties = {
    position: 'absolute',
    left: isMobile ? pos.mLeft : pos.left,
    top: pos.top,
    transform: isMobile ? pos.mScale : pos.scale,
    opacity: pos.opacity,
    filter: pos.filter,
    zIndex: pos.zIndex,
    transition: [
      'left 0.7s cubic-bezier(0.4,0,0.2,1)',
      'top 0.7s cubic-bezier(0.4,0,0.2,1)',
      'transform 0.7s cubic-bezier(0.4,0,0.2,1)',
      'opacity 0.7s cubic-bezier(0.4,0,0.2,1)',
      'filter 0.7s cubic-bezier(0.4,0,0.2,1)',
    ].join(', '),
    cursor: role !== 'center' && role !== 'back' ? 'pointer' : 'default',
    willChange: 'transform, opacity, filter',
  };

  return (
    <div style={style} onClick={role !== 'center' ? onClick : undefined}>
      <div
        className="relative flex items-center justify-center"
        style={{ width: isMobile ? 180 : 260, height: isMobile ? 220 : 320 }}
      >
        <div
          className="absolute inset-0 rounded-3xl"
          style={{
            background: role === 'center'
              ? 'radial-gradient(ellipse 70% 60% at 50% 60%, rgba(0,112,224,0.15) 0%, transparent 70%)'
              : 'none',
            transition: 'background 0.7s ease',
          }}
        />
        <img
          src={battery.image}
          alt={battery.model}
          draggable={false}
          className="relative z-10 object-contain drop-shadow-2xl select-none"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: role === 'center'
              ? 'drop-shadow(0 20px 40px rgba(0,80,200,0.2))'
              : 'drop-shadow(0 10px 20px rgba(0,0,0,0.15))',
          }}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const fallback = e.currentTarget.nextElementSibling as HTMLElement;
            if (fallback) fallback.style.display = 'flex';
          }}
        />
        <div
          className="absolute inset-0 hidden items-center justify-center rounded-2xl border border-brand-200 bg-brand-50"
          style={{ display: 'none' }}
        >
          <span className="text-brand-600 font-bold text-lg">{battery.model}</span>
        </div>
      </div>
    </div>
  );
};

const HeroSection: React.FC = () => {
  const { batteries: allBatteries, loading } = useBatteries();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [infoVisible, setInfoVisible] = useState(true);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Use the first 4 batteries for the hero carousel
  const batteries = allBatteries.slice(0, 4);

  const total = batteries.length;
  const roles = total > 0 ? getRoles(activeIndex, total) : [];
  const activeBattery = total > 0 ? batteries[activeIndex] : null;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const navigate = useCallback(
    (direction: 1 | -1) => {
      if (isLocked || total === 0) return;
      setIsLocked(true);
      setInfoVisible(false);

      setTimeout(() => {
        setActiveIndex((prev) => (prev + direction + total) % total);
        setInfoVisible(true);
        setTimeout(() => setIsLocked(false), 650);
      }, 120);
    },
    [isLocked, total]
  );

  const goTo = useCallback(
    (index: number) => {
      if (isLocked || index === activeIndex) return;
      const dir: 1 | -1 = index > activeIndex ? 1 : -1;
      navigate(dir);
    },
    [isLocked, activeIndex, navigate]
  );

  const resetAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    if (total > 0) {
      autoPlayRef.current = setInterval(() => navigate(1), 4500);
    }
  }, [navigate, total]);

  useEffect(() => {
    resetAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [resetAutoPlay]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [navigate]);

  const touchStartX = useRef(0);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
  };

  if (loading || total === 0) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <section
      id="hero"
      aria-label="Carrusel de estaciones de energía Bluetti"
      className="relative w-full overflow-hidden hero-bg-transition"
      style={{
        height: '100svh',
        minHeight: 560,
        background: HERO_GRADIENTS[activeIndex % HERO_GRADIENTS.length],
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${HERO_ACCENT_COLORS[activeIndex % HERO_ACCENT_COLORS.length]} 0%, transparent 70%)`,
          transition: 'background 1.2s cubic-bezier(0.4,0,0.2,1)',
        }}
      />
      <GrainOverlay />
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
        style={{ zIndex: 3 }}
      >
        <span
          className="font-anton text-slate-900 select-none leading-none"
          style={{
            fontSize: isMobile ? '22vw' : '18vw',
            opacity: 0.03,
            letterSpacing: '-0.02em',
            transition: 'opacity 0.5s ease',
            whiteSpace: 'nowrap',
          }}
        >
          {activeBattery?.model.replace(/\s/g, '\u00a0') ?? 'BLUETTI'}
        </span>
      </div>

      <div
        className="absolute inset-0"
        style={{ zIndex: 10 }}
        aria-live="polite"
        aria-atomic="true"
      >
        {batteries.map((battery, i) => (
          <BatteryCard
            key={battery.id}
            battery={battery}
            role={roles[i]}
            isMobile={isMobile}
            onClick={() => {
              goTo(i);
              resetAutoPlay();
            }}
          />
        ))}
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(255,255,255,0.95) 0%, transparent 100%)',
          zIndex: 15,
        }}
      />
      <div
        className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.6) 0%, transparent 100%)',
          zIndex: 15,
        }}
      />

      {activeBattery && (
        <div
          className="absolute bottom-0 left-0 p-6 md:p-10"
          style={{ zIndex: 20 }}
        >
          <div
            style={{
              opacity: infoVisible ? 1 : 0,
              transform: infoVisible ? 'translateY(0)' : 'translateY(10px)',
              transition: 'opacity 0.4s ease, transform 0.4s ease',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-100">
                <Zap className="w-3 h-3 text-brand-500" />
                <span className="text-brand-600 text-xs font-semibold tracking-widest uppercase">
                  Bluetti
                </span>
              </div>
            </div>
            <h2
              className="font-anton text-slate-900 leading-none mb-2"
              style={{ fontSize: isMobile ? '2.8rem' : '4rem' }}
            >
              {activeBattery.model}
            </h2>
            <p className="text-brand-600 font-semibold text-sm md:text-base mb-1">
              {activeBattery.heroTagline}
            </p>
            <p className="text-slate-600 text-xs md:text-sm max-w-xs md:max-w-sm leading-relaxed">
              {activeBattery.heroDetail}
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              {activeBattery.capacityWh > 0 && (
                <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium">
                  {activeBattery.capacityWh}Wh
                </span>
              )}
              {activeBattery.outputW > 0 && (
                <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium">
                  {activeBattery.outputW}W salida
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium">
                LiFePO₄
              </span>
            </div>
          </div>
        </div>
      )}

      <div
        className="absolute bottom-0 right-0 p-6 md:p-10 flex flex-col items-end gap-5"
        style={{ zIndex: 20 }}
      >
        <div className="flex gap-2">
          {batteries.map((_, i) => (
            <button
              key={i}
              onClick={() => { goTo(i); resetAutoPlay(); }}
              aria-label={`Ir a ${batteries[i].model}`}
              className="transition-all duration-500 rounded-full"
              style={{
                width: i === activeIndex ? 24 : 8,
                height: 8,
                backgroundColor: i === activeIndex ? '#0ea5e9' : 'rgba(0,0,0,0.15)',
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => { navigate(-1); resetAutoPlay(); }}
            aria-label="Anterior"
            className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center
                       bg-white/50 border border-slate-200 text-slate-700
                       hover:bg-white hover:border-brand-300 hover:text-brand-600
                       active:scale-95 transition-all duration-200 shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => { navigate(1); resetAutoPlay(); }}
            aria-label="Siguiente"
            className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center
                       bg-white/50 border border-slate-200 text-slate-700
                       hover:bg-white hover:border-brand-300 hover:text-brand-600
                       active:scale-95 transition-all duration-200 shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <a
          href="#catalogo"
          className="group flex items-center gap-2 text-slate-600 hover:text-brand-600 text-sm font-semibold
                     tracking-widest uppercase transition-all duration-200"
        >
          Ver catálogo
          <span
            className="inline-flex items-center justify-center w-7 h-7 rounded-full
                       bg-brand-50 border border-brand-200 group-hover:bg-brand-100
                       group-hover:border-brand-300 transition-all duration-300
                       group-hover:translate-x-1"
          >
            <ArrowRight className="w-3.5 h-3.5 text-brand-600" />
          </span>
        </a>
      </div>


    </section>
  );
};

export default HeroSection;
