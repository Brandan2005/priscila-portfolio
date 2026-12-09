import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Shield, Globe, Users } from 'lucide-react';
import Navbar from '../components/navbar/Navbar';
import Footer from '../components/common/Footer';

const MILESTONES = [
  { year: '2009', text: 'Fundación de BLUETTI con la misión de democratizar la energía limpia.' },
  { year: '2015', text: 'Lanzamiento de las primeras estaciones de energía portátiles LiFePO4.' },
  { year: '2019', text: 'Expansión global: presencia en más de 70 países.' },
  { year: '2023', text: 'Llegada oficial a Argentina como distribuidores autorizados.' },
  { year: '2025', text: 'Más de 15 años de innovación y más de 1.000.000 clientes satisfechos.' },
];

const VALUES = [
  { icon: <Zap className="w-6 h-6" />, title: 'Innovación', text: 'Tecnología de punta en almacenamiento de energía con LiFePO4 de larga vida útil.' },
  { icon: <Shield className="w-6 h-6" />, title: 'Confiabilidad', text: 'Garantía oficial y soporte técnico local en Argentina, sin intermediarios.' },
  { icon: <Globe className="w-6 h-6" />, title: 'Sostenibilidad', text: 'Comprometidos con la transición energética y la reducción de huella de carbono.' },
  { icon: <Users className="w-6 h-6" />, title: 'Comunidad', text: 'Acompañamos a hogares, empresas y aventureros en su camino hacia la independencia energética.' },
];

const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />
      <main className="pt-20">
        {/* Hero */}
        <section className="relative py-24 overflow-hidden bg-gradient-to-br from-[#07142e] to-blue-900 text-white">
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(14,165,233,0.8) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(59,130,246,0.6) 0%, transparent 50%)' }}
          />
          <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center relative z-10">
            <motion.p
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
              className="text-cyan-400 text-xs font-black uppercase tracking-widest mb-4"
            >
              Nuestra historia
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-6 leading-tight"
            >
              Quiénes Somos
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
              className="text-blue-100 text-lg max-w-3xl mx-auto leading-relaxed"
            >
              Fundada en 2009, BLUETTI ha sido pionera en soluciones de energía limpia. Con más de 15 años de
              innovación y compromiso con la sostenibilidad, BLUETTI ha creado una amplia gama de productos
              fiables para hogares, empresas y aventureros de todo el mundo.
            </motion.p>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-white border-b border-slate-100">
          <div className="max-w-5xl mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              {[
                { value: '15+', label: 'Años de experiencia' },
                { value: '70+', label: 'Países con presencia' },
                { value: '1M+', label: 'Clientes satisfechos' },
                { value: '100%', label: 'Energía limpia' },
              ].map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-1">
                  <span className="text-4xl font-black text-[#0b1c44]">{s.value}</span>
                  <span className="text-sm text-slate-500 font-medium">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-8">
            <h2 className="text-3xl font-black text-[#0b1c44] text-center mb-12 tracking-tight">Nuestros Valores</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {VALUES.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }} viewport={{ once: true }}
                  className="bg-white rounded-3xl p-7 border border-blue-50 shadow-lg shadow-blue-900/5 flex gap-5"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
                    {v.icon}
                  </div>
                  <div>
                    <h3 className="font-black text-[#0b1c44] text-lg mb-1">{v.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{v.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="py-20 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-8">
            <h2 className="text-3xl font-black text-[#0b1c44] text-center mb-14 tracking-tight">Nuestra Trayectoria</h2>
            <div className="relative">
              <div className="absolute left-[18px] top-2 bottom-2 w-px bg-blue-100" />
              <div className="flex flex-col gap-10">
                {MILESTONES.map((m, i) => (
                  <motion.div
                    key={m.year}
                    initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.08 }} viewport={{ once: true }}
                    className="flex gap-6 items-start"
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 text-xs font-black shadow-md shadow-blue-600/20 relative z-10">
                      <span className="sr-only">{m.year}</span>
                      <div className="w-3 h-3 rounded-full bg-white" />
                    </div>
                    <div className="pt-1">
                      <span className="text-blue-600 font-black text-lg">{m.year}</span>
                      <p className="text-slate-600 text-sm leading-relaxed mt-0.5">{m.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gradient-to-br from-blue-700 to-[#0b1c44] text-white text-center">
          <div className="max-w-2xl mx-auto px-4">
            <h2 className="text-3xl font-black mb-4 tracking-tight">¿Listo para sumarte a la revolución energética?</h2>
            <p className="text-blue-100 mb-8 text-base">Explorá nuestro catálogo de productos y encontrá la solución perfecta para tu hogar o empresa.</p>
            <a href="/" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0b1c44] font-black rounded-xl hover:bg-blue-50 transition-all hover:scale-105 shadow-xl">
              <Zap className="w-5 h-5 text-blue-600" /> Ver Catálogo
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;
