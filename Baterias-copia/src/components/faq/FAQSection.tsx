import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, ShieldCheck, Headphones, Star } from 'lucide-react';
import { FAQ_DATA } from '../../lib/data';

// ─── Accordion Item ───────────────────────────────────────────────────────────
interface AccordionItemProps {
  item: (typeof FAQ_DATA)[0];
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ item, isOpen, onToggle, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.4, delay: index * 0.06, ease: [0.4, 0, 0.2, 1] }}
  >
    <div
      className={`rounded-2xl border overflow-hidden transition-all duration-300 bg-white ${
        isOpen
          ? 'border-brand-300 shadow-sm'
          : 'border-slate-200 hover:border-brand-200 hover:shadow-sm'
      }`}
    >
      {/* Question button */}
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center gap-4 p-5 text-left group"
      >
        {/* Emoji badge */}
        <span
          className={`text-xl flex-shrink-0 w-9 h-9 flex items-center justify-center
                     rounded-xl transition-all duration-300 ${
                       isOpen ? 'bg-brand-50' : 'bg-slate-50'
                     }`}
        >
          {item.emoji}
        </span>

        {/* Question text */}
        <span
          className={`flex-1 font-semibold text-sm md:text-[15px] leading-snug
                     transition-colors duration-200 ${
                       isOpen ? 'text-slate-900' : 'text-slate-700 group-hover:text-brand-600'
                     }`}
        >
          {item.question}
        </span>

        {/* Toggle icon */}
        <div
          className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center
                     transition-all duration-300 ${
                       isOpen
                         ? 'bg-brand-100 rotate-0'
                         : 'bg-slate-50 group-hover:bg-brand-50'
                     }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isOpen ? (
              <motion.span
                key="minus"
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.18 }}
              >
                <Minus className="w-3.5 h-3.5 text-brand-600" />
              </motion.span>
            ) : (
              <motion.span
                key="plus"
                initial={{ opacity: 0, rotate: 90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: -90 }}
                transition={{ duration: 0.18 }}
              >
                <Plus className="w-3.5 h-3.5 text-slate-400" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </button>

      {/* Answer panel (animated height) */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-5 pb-5">
              {/* Divider */}
              <div
                className="w-full h-px mb-4"
                style={{
                  background:
                    'linear-gradient(90deg, #e2e8f0, transparent)',
                }}
              />
              <p className="text-slate-600 text-sm leading-relaxed">{item.answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </motion.div>
);

// ─── Warranty Callout ─────────────────────────────────────────────────────────
const WarrantyCallout: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, x: 30 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
    className="sticky top-24 flex flex-col gap-4"
  >
    {/* Main warranty card */}
    <div
      className="rounded-2xl p-6 border border-brand-100 overflow-hidden relative bg-white shadow-sm"
    >
      <div className="relative z-10">
        {/* Icon */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-brand-50 border border-brand-100"
        >
          <ShieldCheck className="w-6 h-6 text-brand-500" />
        </div>

        <h3 className="text-slate-900 font-bold text-base mb-2 leading-tight">
          Garantía Oficial
        </h3>

        <p className="text-slate-600 text-sm leading-relaxed mb-4">
          Todos los productos que comercializamos cuentan con{' '}
          <strong className="text-slate-800">Garantía Oficial Bluetti</strong>. Ante cualquier
          inconveniente, nuestro equipo de soporte técnico local gestiona la solución de forma
          rápida y efectiva. La empresa solo brinda y gestiona las garantías oficiales de Bluetti.
        </p>

        {/* Features list */}
        <ul className="flex flex-col gap-2.5">
          {[
            { icon: '✓', text: 'Garantía oficial del fabricante' },
            { icon: '✓', text: 'Soporte técnico en español' },
            { icon: '✓', text: 'Asistencia post-venta dedicada' },
            { icon: '✓', text: 'Reemplazo y gestión de reclamos' },
          ].map((item) => (
            <li key={item.text} className="flex items-center gap-2.5">
              <span className="w-5 h-5 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 text-[10px] font-bold flex-shrink-0">
                {item.icon}
              </span>
              <span className="text-slate-600 text-xs">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>

    {/* Support card */}
    <div
      className="rounded-2xl p-5 border border-slate-200 bg-slate-50"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
          <Headphones className="w-4 h-4 text-slate-400" />
        </div>
        <div>
          <p className="text-slate-900 font-semibold text-sm">¿Tenés otra pregunta?</p>
          <p className="text-slate-500 text-xs">Escribinos directamente</p>
        </div>
      </div>
      <a
        href="#contacto"
        className="btn-ghost-light w-full justify-center text-sm py-2.5"
      >
        Consultar ahora
      </a>
    </div>

    {/* Rating badge */}
    <div
      className="rounded-xl p-4 border border-slate-200 flex items-center gap-3 bg-white"
    >
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star key={s} className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" />
        ))}
      </div>
      <div>
        <p className="text-slate-700 text-xs font-semibold">Clientes satisfechos</p>
        <p className="text-slate-500 text-[10px]">Instalaciones en todo el país</p>
      </div>
    </div>
  </motion.div>
);

// ─── FAQSection ───────────────────────────────────────────────────────────────
const FAQSection: React.FC = () => {
  const [openId, setOpenId] = useState<number | null>(1); // First item open by default

  const toggle = (id: number) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <section id="faq" className="relative py-20 md:py-28 overflow-hidden bg-white">
      {/* Background decorations */}
      <div
        className="absolute top-1/4 right-0 w-[500px] h-[500px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at right, rgba(0,112,224,0.03) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-[400px] h-[300px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at left bottom, rgba(0,180,216,0.03) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        {/* Section header */}
        <div className="text-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="section-label mb-4">
              Preguntas Frecuentes
            </span>
            <h2 className="section-heading-light mb-4">
              Todo lo que necesitás{' '}
              <span className="text-gradient">saber</span>
            </h2>
            <p className="section-sub-light mx-auto">
              Resolvemos las dudas más comunes sobre estaciones de energía y baterías Bluetti.
            </p>
          </motion.div>
        </div>

        {/* Two-column layout: accordion + callout */}
        <div className="grid lg:grid-cols-[1fr_340px] gap-8 lg:gap-12 items-start">
          {/* Accordion */}
          <div className="flex flex-col gap-3">
            {FAQ_DATA.map((item, i) => (
              <AccordionItem
                key={item.id}
                item={item}
                isOpen={openId === item.id}
                onToggle={() => toggle(item.id)}
                index={i}
              />
            ))}
          </div>

          {/* Sticky callout (desktop) */}
          <div className="hidden lg:block">
            <WarrantyCallout />
          </div>
        </div>

        {/* Mobile callout (below accordion) */}
        <div className="lg:hidden mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl p-6 border border-brand-100 bg-white shadow-sm"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5 text-brand-500" />
              </div>
              <div>
                <h3 className="text-slate-900 font-bold text-sm mb-1">
                  Garantía Oficial
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Garantía oficial Bluetti y soporte técnico local. Nuestro equipo gestiona
                  cualquier inconveniente de forma rápida y efectiva.
                </p>
                <a href="#contacto" className="btn-primary text-sm mt-3 inline-flex">
                  Consultar
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
