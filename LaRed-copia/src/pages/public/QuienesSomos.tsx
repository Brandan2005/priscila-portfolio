// src/pages/public/QuienesSomos.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Award, Users, MapPin, Clock, Shield, Star, Zap, CheckCircle } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

const MILESTONES = [
  { year: '2008', title: 'Fundación', desc: 'La Red nace como empresa especializada en energía de respaldo en Argentina.' },
  { year: '2012', title: 'Distribuidor Oficial', desc: 'Nos convertimos en distribuidores oficiales de Generac para la región.' },
  { year: '2016', title: 'Expansión Nacional', desc: 'Abrimos cobertura de servicio técnico en las principales provincias.' },
  { year: '2019', title: 'Línea Industrial', desc: 'Incorporamos la línea SG industrial de alta potencia hasta 750 KVA.' },
  { year: '2022', title: 'Portal Digital', desc: 'Lanzamos nuestra plataforma de gestión para seguimiento de equipos y mantenimientos.' },
  { year: '2024', title: 'Hoy', desc: 'Más de 500 equipos instalados, con servicio técnico preventivo programado para cada cliente.' },
];

const VALUES = [
  { icon: <Shield className="w-6 h-6" />, title: 'Confiabilidad', desc: 'Cada equipo instalado lleva el respaldo de nuestra garantía y nuestro servicio posventa permanente.' },
  { icon: <Users className="w-6 h-6" />, title: 'Compromiso', desc: 'Nos involucramos con cada cliente para entender su necesidad y ofrecer la solución más eficiente.' },
  { icon: <Star className="w-6 h-6" />, title: 'Excelencia', desc: 'Técnicos certificados por Generac con capacitación continua y herramientas de diagnóstico de última generación.' },
  { icon: <Zap className="w-6 h-6" />, title: 'Innovación', desc: 'Adoptamos las últimas tecnologías: monitoreo remoto, telemetría y gestión digital del ciclo de vida.' },
];

export default function QuienesSomos() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Header */}
      <div className="pt-32 pb-16 px-4 sm:px-6 relative overflow-hidden bg-white">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-orange-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-orange-500 text-sm font-bold uppercase tracking-wider">Quiénes Somos</span>
            <h1 className="font-display font-bold text-5xl lg:text-7xl text-slate-900 mt-4 mb-6">
              Más de 15 años<br />
              <span className="text-orange-500">potenciando Argentina</span>
            </h1>
            <p className="text-slate-600 text-xl leading-relaxed max-w-2xl mx-auto">
              Somos la empresa de referencia en soluciones de energía de respaldo Generac, con presencia nacional y foco total en la satisfacción de cada cliente.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="border-y border-slate-200 py-12 bg-white shadow-sm relative z-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { value: '500+', label: 'Equipos instalados' },
              { value: '15+', label: 'Años en el mercado' },
              { value: '23', label: 'Provincias con cobertura' },
              { value: '98%', label: 'Clientes satisfechos' },
            ].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <p className="font-display font-bold text-4xl text-slate-900 mb-2">{s.value}</p>
                <p className="text-sm text-slate-500 font-medium uppercase tracking-wide">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Mission */}
      <section className="py-24 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-orange-500 text-sm font-bold uppercase tracking-wider">Nuestra Misión</span>
              <h2 className="font-display font-bold text-3xl lg:text-4xl text-slate-900 mt-4 mb-6">
                Energía confiable, cuando más la necesitás
              </h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-6">
                En La Red entendemos que un corte de energía no es solo un inconveniente: puede significar pérdidas millonarias, problemas de seguridad o interrupción de servicios críticos.
              </p>
              <p className="text-slate-600 text-lg leading-relaxed mb-8">
                Por eso diseñamos cada solución con una visión de largo plazo: no solo instalamos el equipo correcto, sino que lo acompañamos con mantenimiento preventivo programado para garantizar el funcionamiento cuando más lo necesites.
              </p>
              <div className="space-y-4">
                {['Diagnóstico y diseño de solución personalizada', 'Instalación por técnicos certificados Generac', 'Puesta en marcha y capacitación al cliente', 'Plan de mantenimiento preventivo programado'].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-orange-500 shrink-0" />
                    <span className="text-base text-slate-700 font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="relative"
            >
              <div className="aspect-square bg-white rounded-[2rem] border border-slate-100 shadow-2xl shadow-slate-200/50 flex items-center justify-center p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <div className="text-center relative z-10">
                  <div className="w-28 h-28 bg-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-orange-500/30 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                    <Zap className="w-14 h-14 text-white" fill="currentColor" />
                  </div>
                  <p className="font-display font-bold text-4xl text-slate-900 mb-2">La Red</p>
                  <p className="text-orange-500 font-semibold tracking-wide uppercase text-sm">Distribuidor Oficial Generac</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-24 px-4 sm:px-6 bg-white border-y border-slate-200 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-full h-full bg-slate-50/50 transform -skew-y-3 -z-10" />
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <span className="text-orange-500 text-sm font-bold uppercase tracking-wider">Historia</span>
            <h2 className="font-display font-bold text-4xl text-slate-900 mt-4">Nuestra trayectoria</h2>
          </motion.div>

          <div className="relative">
            <div className="absolute left-6 lg:left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 -translate-x-1/4 lg:-translate-x-1/2" />
            <div className="space-y-12">
              {MILESTONES.map((m, i) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={`relative flex items-start gap-6 lg:gap-0 ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}
                >
                  {/* Dot */}
                  <div className="shrink-0 w-14 h-14 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm z-10 lg:absolute lg:left-1/2 lg:-translate-x-1/2 shadow-xl shadow-orange-500/30 border-4 border-white">
                    {m.year === '2024' ? <Star className="w-6 h-6" fill="currentColor" /> : m.year.slice(2)}
                  </div>

                  {/* Content */}
                  <div className={`flex-1 ${i % 2 === 0 ? 'lg:pr-20 lg:text-right' : 'lg:pl-20'} lg:w-1/2 pt-1`}>
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative group">
                      <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-t border-r border-slate-100 transform rotate-45 hidden lg:block ${i % 2 === 0 ? '-right-2' : '-left-2 border-l border-b border-r-0 border-t-0'}`} />
                      <p className="text-orange-500 text-sm font-mono font-bold mb-2 tracking-wider">{m.year}</p>
                      <h3 className="font-display font-bold text-xl text-slate-900 mb-3">{m.title}</h3>
                      <p className="text-slate-600 leading-relaxed">{m.desc}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-orange-500 text-sm font-bold uppercase tracking-wider">Valores</span>
            <h2 className="font-display font-bold text-4xl text-slate-900 mt-4">Lo que nos define</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {VALUES.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 bg-white border border-slate-200 rounded-3xl text-center hover:border-orange-500/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 border border-orange-100 flex items-center justify-center mx-auto mb-6 group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300">
                  {v.icon}
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900 mb-4">{v.title}</h3>
                <p className="text-slate-600 leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
