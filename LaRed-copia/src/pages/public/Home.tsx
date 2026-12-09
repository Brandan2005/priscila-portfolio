// src/pages/public/Home.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Shield, Wrench, Phone, Star, Clock, Home as HomeIcon, CheckCircle } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { SocialProof } from '../../components/public/SocialProof';
import { Hero } from '../../components/public/Hero';
import { Button } from '../../components/ui/Button';
import { catalogProducts } from '../../data/catalog';

const STATS = [
  { value: '500+', label: 'Hogares Protegidos' },
  { value: '15+', label: 'Años de Experiencia' },
  { value: '98%', label: 'Satisfacción' },
  { value: '24/7', label: 'Soporte Técnico' },
];

const CATEGORIES = [
  { 
    id: 'residencial', 
    label: 'Residencial', 
    badge: 'Más Vendido',
    tag: 'Hogar & Quintas',
    desc: 'Arranque automático ante cortes de luz. Tu casa iluminada y protegida 24/7 sin que tengas que hacer nada.', 
    range: '5.6 – 17 KVA', 
    image: '/Residenciale/residenciales-1.jpg',
    featured: true,
  },
  { 
    id: 'inverter', 
    label: 'Inverter', 
    badge: '',
    tag: 'Portátil & Camping',
    desc: 'Ultra-silenciosos y livianos. Tecnología de onda pura para computadoras, home office y electrónica sensible.', 
    range: '2.5 – 3.3 KVA', 
    image: '/inverter/prod-inverter-1.jpg',
    featured: false,
  },
  { 
    id: 'comercial', 
    label: 'Comercial', 
    badge: '',
    tag: 'Comercios & Oficinas',
    desc: 'Potencia trifásica a gas o nafta para mantener negocios, servidores y consultorios siempre operativos.', 
    range: '22 – 80 KVA', 
    image: '/comercial/comerciales-1.jpg',
    featured: false,
  },
  { 
    id: 'industrial', 
    label: 'Industrial', 
    badge: '',
    tag: 'Grandes Demandas',
    desc: 'Generación continua y para emergencias críticas en fábricas, centros de datos y obras civiles.', 
    range: '35 – 750 KVA', 
    image: '/industriales/industriales-1.jpg',
    featured: false,
  },
  { 
    id: 'diesel', 
    label: 'Diesel', 
    badge: '',
    tag: 'Autonomía Total',
    desc: 'Máxima resistencia y rendimiento en zonas rurales o donde no hay tendido de gas de red.', 
    range: '40 – 550 KVA', 
    image: '/disel/diesel-3.jpg',
    featured: false,
  },
];

const BANNERS = [
  '/banner/puebabanner.png',
  '/banner/banner2.jpeg'
];

const FEATURES = [
  { icon: <Zap className="w-6 h-6" />, title: 'Arranque Automático', desc: 'Ante cualquier corte de energía, el equipo entra en funcionamiento en menos de 10 segundos para que tu casa no lo note.', color: 'text-orange-500', bg: 'bg-orange-100' },
  { icon: <Shield className="w-6 h-6" />, title: 'Garantía Oficial', desc: 'Somos distribuidores oficiales Generac. Garantía de fábrica y repuestos originales en stock asegurados.', color: 'text-orange-500', bg: 'bg-orange-100' },
  { icon: <Wrench className="w-6 h-6" />, title: 'Instalación Llave en Mano', desc: 'Técnicos certificados se encargan de todo el proceso en tu hogar para tu total tranquilidad.', color: 'text-orange-500', bg: 'bg-orange-100' },
  { icon: <Clock className="w-6 h-6" />, title: 'Soporte Preventivo', desc: 'Programa de services preventivos programados para máxima vida útil del equipo residencial.', color: 'text-orange-500', bg: 'bg-orange-100' },
];

const TESTIMONIALS = [
  { name: 'Familia García', role: 'Martínez, Buenos Aires', text: 'Desde que instalamos el equipo en casa, los cortes de luz dejaron de ser un dolor de cabeza. La tranquilidad de que todo siga funcionando es invaluable.', rating: 5 },
  { name: 'Dr. Roberto Fernández', role: 'Pilar, Buenos Aires', text: 'Excelente servicio desde el asesoramiento hasta la instalación. El equipo es súper silencioso y arrancó perfecto en la última tormenta.', rating: 5 },
  { name: 'Mariana López', role: 'Nordelta', text: 'El Guardian 13 KVA mantiene la heladera, el wifi y las luces prendidas sin problemas. El trato de los técnicos fue súper profesional y limpio.', rating: 5 },
];

export default function Home() {
  // Highlight residential products for the main page
  const featured = catalogProducts.filter((p) => p.categoria === 'residencial').slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 overflow-x-clip">
      <Navbar />

      {/* ─── HERO (Scroll Animation) ─────────────────────── */}
      <Hero />


      {/* ─── STATS LUMINOSOS ──────────────────────────────────────── */}
      <section className="py-16 bg-white border-y border-slate-100 relative z-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center"
              >
                <p className="font-display font-bold text-4xl lg:text-5xl text-orange-600 mb-2">{stat.value}</p>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CATEGORÍAS (Soluciones) ──────────────────────── */}
      <section className="py-24 px-4 sm:px-6 bg-slate-50 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[500px] bg-orange-100/40 rounded-full blur-[140px] pointer-events-none -z-0" />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 border border-orange-200/60 mb-4 shadow-sm">
              <Zap className="w-3.5 h-3.5" /> Soluciones a Medida
            </span>
            <h2 className="font-display font-extrabold text-4xl lg:text-5xl text-slate-900 tracking-tight">
              Energía para cada necesidad
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-light">
              Desde respaldo automático para el hogar hasta plantas industriales de alta potencia.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="h-full flex"
              >
                <Link
                  to={`/catalogo?categoria=${cat.id}`}
                  className={`group relative w-full flex flex-col bg-white rounded-3xl border transition-all duration-500 overflow-hidden ${
                    cat.featured 
                      ? 'border-orange-300 shadow-[0_10px_30px_-10px_rgba(204,102,0,0.2)] hover:shadow-[0_20px_40px_-10px_rgba(204,102,0,0.3)] hover:-translate-y-2 hover:border-orange-500 ring-1 ring-orange-400/30' 
                      : 'border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_35px_-10px_rgba(0,0,0,0.12)] hover:-translate-y-2 hover:border-orange-500/40'
                  }`}
                >
                  {/* Top image showcase container with pure white background and seamless blending */}
                  <div className="h-48 w-full bg-white flex items-center justify-center p-4 relative overflow-hidden">
                    {/* Badges on top of image */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none z-10">
                      <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200 text-slate-700 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                        <Zap className="w-3 h-3 text-orange-500" />
                        {cat.range}
                      </span>
                      {cat.featured && (
                        <span className="bg-orange-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm shadow-orange-600/30">
                          {cat.badge}
                        </span>
                      )}
                    </div>

                    {/* Generator image with seamless blend and no rectangular borders */}
                    <img
                      src={cat.image}
                      alt={cat.label}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-500 ease-out" 
                    />
                  </div>

                  {/* Card content */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[11px] font-bold text-orange-600 uppercase tracking-wider">{cat.tag}</span>
                      </div>
                      <h3 className="font-display font-extrabold text-xl text-slate-900 group-hover:text-orange-600 transition-colors duration-300 mb-2.5">
                        {cat.label}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-3 mb-6">
                        {cat.desc}
                      </p>
                    </div>

                    {/* Interactive CTA footer */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                      <span className="text-xs font-bold text-slate-700 group-hover:text-orange-600 transition-colors">
                        Explorar modelos
                      </span>
                      <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-orange-600 text-slate-600 group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm">
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRODUCTOS DESTACADOS (Limpios y Blancos) ──────────────── */}
      <section className="py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
          >
            <div>
              <span className="text-orange-500 text-sm font-bold uppercase tracking-widest">Equipos Residenciales</span>
              <h2 className="font-display font-bold text-4xl lg:text-5xl text-slate-900 mt-3">
                Los más elegidos para el hogar
              </h2>
            </div>
            <Link to="/catalogo?categoria=residencial" className="hidden md:flex items-center gap-2 text-orange-600 font-semibold hover:text-orange-700 transition-colors">
              Ver todos <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featured.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
              >
                {/* Image Area - Clean & Light with real product photo */}
                <div className="h-60 bg-white flex items-center justify-center relative p-6 overflow-hidden">
                  <img 
                    src="/Residenciale/residenciales-1.jpg"
                    alt={product.nombre}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-500" 
                  />
                  <div className="absolute top-4 right-4">
                    <span className="bg-orange-600 text-white text-xs font-extrabold px-3 py-1.5 rounded-full shadow-sm shadow-orange-600/30">
                      {product.kva} KVA
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 flex-1 flex flex-col">
                  <div className="mb-4">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{product.categoria}</p>
                    <h3 className="font-display font-bold text-2xl text-slate-900 leading-tight">{product.nombre}</h3>
                  </div>
                  <p className="text-slate-600 mb-6 line-clamp-2 leading-relaxed">{product.descripcion}</p>
                  
                  <div className="space-y-2 mb-8">
                    {product.caracteristicas.slice(0, 2).map((f) => (
                      <div key={f} className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                        <span className="text-sm text-slate-600 font-medium">{f}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-100">
                    <Link to={`/catalogo?modelo=${product.id}`}>
                      <button className="w-full py-3.5 rounded-xl font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors flex items-center justify-center gap-2">
                        Ver Detalles <ArrowRight className="w-4 h-4" />
                      </button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          <Link to="/catalogo?categoria=residencial" className="mt-8 flex md:hidden items-center justify-center gap-2 text-orange-600 font-semibold">
            Ver todos los equipos <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ─── FEATURES / CONFIANZA ─────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-slate-900 mb-4">
              ¿Por qué elegir La Red?
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Nuestro compromiso es brindarte un servicio integral sin preocupaciones.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${feat.bg} mb-6`}>
                  {feat.icon}
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900 mb-3">{feat.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRUEBA SOCIAL E INSTAGRAM ─────────────────────────────────── */}
      <SocialProof />

      {/* ─── CTA BANNER CORPORATIVO ──────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-[2.5rem] overflow-hidden bg-orange-600 p-12 lg:p-20 text-center shadow-2xl shadow-orange-600/20"
          >
            {/* Abstract Graphic Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 rounded-full mix-blend-screen opacity-50 blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-700 rounded-full mix-blend-multiply opacity-50 blur-3xl -translate-x-1/2 translate-y-1/2" />
            
            <div className="relative z-10">
              <HomeIcon className="w-16 h-16 text-white/90 mx-auto mb-6" />
              <h2 className="font-display font-extrabold text-4xl lg:text-6xl text-white mb-6 leading-tight">
                El momento de proteger <br className="hidden lg:block"/> tu hogar es ahora
              </h2>
              <p className="text-orange-100 text-xl mb-10 max-w-2xl mx-auto font-medium">
                Asesoramiento sin cargo y diseño de solución a medida para que nunca más te quedes a oscuras.
              </p>
              <Link to="/contacto">
                <button className="bg-white text-orange-600 hover:bg-slate-50 hover:scale-105 transition-all font-bold text-lg px-10 py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 mx-auto">
                  Solicitar Cotización <ArrowRight className="w-6 h-6" />
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
