import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { HERO_PLACEHOLDERS } from './heroPlaceholders';

type HeroShot = 'hero-desktop-on' | 'hero-desktop-off' | 'hero-mobile-on' | 'hero-mobile-off';

// Una foto del hero: muestra al instante una versión diminuta y borrosa de sí misma
// (en vez de fondo negro) y, cuando la real termina de llegar, se funde encima.
// Con <picture> el navegador baja solo la versión de su pantalla (no las dos).
const HeroPhoto = ({ light, priority }: { light: 'on' | 'off'; priority: boolean }) => {
  const [loaded, setLoaded] = useState(false);
  const desktop = `hero-desktop-${light}` as HeroShot;
  const mobile = `hero-mobile-${light}` as HeroShot;

  // Si la imagen ya estaba en caché, onLoad puede dispararse antes de enganchar el evento.
  const attach = (img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  };

  return (
    <div className="absolute inset-0 w-full h-full">
      <div
        className="md:hidden absolute inset-0 scale-110 blur-md bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_PLACEHOLDERS[mobile]})` }}
      />
      <div
        className="hidden md:block absolute inset-0 scale-110 blur-md bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_PLACEHOLDERS[desktop]})` }}
      />
      <picture>
        <source media="(min-width: 768px)" srcSet={`/banner/${desktop}.webp`} type="image/webp" />
        <img
          ref={attach}
          src={`/banner/${mobile}.webp`}
          alt=""
          width={941}
          height={1672}
          decoding="async"
          fetchPriority={priority ? 'high' : 'low'}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </picture>
    </div>
  );
};

export const Hero = () => {
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // ── Luces: OFF en el medio, ON al principio y al final ──────────────────
  const lightsOpacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.35, 0.65, 0.75, 1],
    [1,    1,    0,    0,    1,   1]
  );

  // ── Textos: keyframes extendidos al rango COMPLETO [0→1] ────────────────
  // Si el rango no llega a 1, framer-motion extrapola y el valor puede rebotar.
  // Solución: terminar SIEMPRE con el mismo valor hasta scrollYProgress = 1.

  // Texto 1: visible al inicio, 0 desde 0.25 hasta el final
  const text1Opacity = useTransform(
    scrollYProgress,
    [0,    0.15, 0.25, 1],
    [1,    1,    0,    0]
  );

  // Texto 2: 0 al inicio, pico entre 0.35–0.55, luego 0 hasta el final
  const text2Opacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.45, 0.55, 0.65, 1],
    [0,    0,    1,    1,    0,  0]
  );

  // Texto 3: 0 hasta 0.75, luego visible hasta el final
  const text3Opacity = useTransform(
    scrollYProgress,
    [0, 0.65, 0.75, 1],
    [0,    0,    1,  1]
  );

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-black">

      {/* ── Sticky viewport ── */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">

        {/* Capa Base (Sin luz) — siempre visible */}
        {/* La "apagada" recién se ve al hacer scroll: baja con prioridad baja para no
            competir con la "prendida", que es la primera que se ve. */}
        <div className="absolute inset-0 z-0">
          <HeroPhoto light="off" priority={false} />
        </div>

        {/* Capa Superior (Con luz) — animada */}
        <motion.div
          className="absolute inset-0 z-10"
          style={{ opacity: lightsOpacity, willChange: 'opacity' }}
        >
          <HeroPhoto light="on" priority />
        </motion.div>

        {/* Overlay para legibilidad */}
        <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/50 via-black/10 to-black/70 pointer-events-none" />

        {/* ── FASE 1: hija directa del sticky, sin wrapper ── */}
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center px-6 text-center pointer-events-none"
          style={{ opacity: text1Opacity, willChange: 'opacity' }}
        >
          <h2 className="font-display font-bold text-4xl md:text-6xl lg:text-7xl text-white tracking-tight drop-shadow-lg">
            Un día normal en casa.
          </h2>
        </motion.div>

        {/* ── FASE 2: hija directa del sticky, sin wrapper ── */}
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center px-6 text-center pointer-events-none"
          style={{ opacity: text2Opacity, willChange: 'opacity' }}
        >
          <h2 className="font-display font-bold text-3xl md:text-5xl lg:text-6xl text-slate-200 tracking-tight drop-shadow-lg">
            De repente, se corta la luz.
          </h2>
        </motion.div>

        {/* ── FASE 3: hija directa del sticky, sin wrapper ── */}
        <motion.div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 md:gap-6 px-6 text-center pointer-events-none"
          style={{ opacity: text3Opacity, willChange: 'opacity' }}
        >
          <h2 className="font-display font-bold text-5xl md:text-7xl text-[#f97316] tracking-tight drop-shadow-2xl leading-tight">
            Tu generador se enciende.
          </h2>
          <p className="font-display font-bold text-2xl md:text-4xl text-white drop-shadow-lg">
            La Red nunca te abandona.
          </p>
        </motion.div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2 text-white/50 animate-bounce pointer-events-none">
          <span className="text-xs uppercase tracking-[0.2em] font-semibold">Scroll</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>

      </div>
    </section>
  );
};
