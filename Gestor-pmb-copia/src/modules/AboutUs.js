/**
 * AboutUs.js — Quiénes Somos
 */
const SUPPORT_EMAIL = 'pmbdesarrolloweb@gmail.com';
const WEBSITE = 'https://pmbdesarrolloweb.com.ar';

export const AboutUs = {
  name: 'about-us',
  protected: false,
  render: () => `
    <div class="min-h-screen bg-premium-dark text-slate-300 px-6 py-16">
      <div class="max-w-3xl mx-auto">
        <a href="/" data-link class="inline-flex items-center gap-2 text-premium-accent text-sm font-bold mb-10 hover:opacity-80 transition-opacity">← Volver al inicio</a>

        <div class="flex items-center gap-4 mb-8">
          <img src="/favicon.svg" alt="GestorPMB" class="w-16 h-16 rounded-full shadow-lg shadow-premium-accent/20">
          <div>
            <h1 class="text-4xl font-black text-white">Quiénes Somos</h1>
            <p class="text-slate-500 text-sm">PMB Desarrollos Web</p>
          </div>
        </div>

        <div class="space-y-6 text-base leading-relaxed">
          <p>GestorPMB nació de una idea simple: en Argentina, con una economía que cambia todo el tiempo, la mayoría de las apps de finanzas personales están pensadas para otra realidad — no manejan dólar blue, no entienden lo que es pagar solo el mínimo de la tarjeta, no comparan precios entre el súper y el chino de la esquina.</p>

          <p>GestorPMB es un proyecto independiente de <strong class="text-white">PMB Desarrollos Web</strong>, pensado y construido específicamente para cómo se manejan la plata las personas en Argentina hoy: con inflación, con varias cotizaciones del dólar, con gastos hormiga que no se sienten hasta fin de mes, y con la necesidad real de comparar precios antes de comprar.</p>

          <p>Es un proyecto en construcción activa, actualmente en versión Beta — se sigue mejorando con el uso real y con lo que la gente que lo prueba nos va contando.</p>

          <div class="glass-card rounded-[2rem] p-8 border border-white/5 bg-white/5 my-10">
            <h2 class="text-lg font-black text-white mb-3">Nuestro compromiso</h2>
            <ul class="space-y-2.5 text-sm">
              <li class="flex items-start gap-3"><span class="text-premium-accent">✓</span> GestorPMB es y va a seguir siendo gratuito para gestionar tus finanzas.</li>
              <li class="flex items-start gap-3"><span class="text-premium-accent">✓</span> Tus datos financieros son privados — nunca se comparten sin que vos lo decidas.</li>
              <li class="flex items-start gap-3"><span class="text-premium-accent">✓</span> Escuchamos a quienes usan la app — la mayoría de las funciones nacieron de pedidos reales.</li>
            </ul>
          </div>

          <p>Más sobre PMB Desarrollos Web en <a href="${WEBSITE}" target="_blank" rel="noopener" class="text-premium-accent font-bold">${WEBSITE.replace('https://','')}</a>.</p>

          <div class="text-center pt-8">
            <p class="text-slate-500 mb-4">¿Tenés una idea, encontraste un error, o querés contarnos algo?</p>
            <a href="mailto:${SUPPORT_EMAIL}" class="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent font-black text-sm border border-premium-accent/30 transition-all">
              ✉️ ${SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  afterRender: () => {}
};
