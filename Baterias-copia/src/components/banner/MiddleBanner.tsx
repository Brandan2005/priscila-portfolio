import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const IMAGES = [
  '/fotos/foto1.jpeg',
  '/fotos/foto2.jpeg',
  '/fotos/foto3.jpeg'
];

const MiddleBanner: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-reproducción cada 5 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === IMAGES.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextImage = () => setCurrentIndex((prev) => (prev === IMAGES.length - 1 ? 0 : prev + 1));
  const prevImage = () => setCurrentIndex((prev) => (prev === 0 ? IMAGES.length - 1 : prev - 1));

  return (
    <section className="w-full bg-[#f8fafc] py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Contenedor responsivo rectangular (aspect-video / 21:9) con esquinas redondeadas */}
        <div className="relative w-full aspect-[21/9] sm:aspect-[16/9] md:aspect-[21/9] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl shadow-blue-900/15 group bg-slate-900 border border-slate-200">
          
          <AnimatePresence mode="wait">
            <motion.img
              key={currentIndex}
              src={IMAGES[currentIndex]}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              // object-contain garantiza que la imagen se adapte completa sin recortar los costados ni el texto
              className="absolute inset-0 w-full h-full object-contain bg-slate-950"
              alt={`Banner publicitario ${currentIndex + 1}`}
            />
          </AnimatePresence>

          {/* Velo sutil para contraste de los botones */}
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          
          {/* Botón Anterior */}
          <button 
            onClick={prevImage} 
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          
          {/* Botón Siguiente */}
          <button 
            onClick={nextImage} 
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Indicadores de puntos inferiores */}
          <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
            {IMAGES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex 
                    ? 'bg-white w-6 sm:w-8 shadow-sm' 
                    : 'bg-white/40 w-1.5 sm:w-2 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default MiddleBanner;