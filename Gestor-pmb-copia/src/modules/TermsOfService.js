/**
 * TermsOfService.js — Página pública de Términos de Servicio
 */
const SUPPORT_EMAIL = 'pmbdesarrolloweb@gmail.com';
const LAST_UPDATE = '14 de septiembre de 2026';

export const TermsOfService = {
  name: 'terms-of-service',
  protected: false,
  render: () => `
    <div class="min-h-screen bg-premium-dark text-slate-300 px-6 py-16">
      <div class="max-w-3xl mx-auto">
        <a href="/" data-link class="inline-flex items-center gap-2 text-premium-accent text-sm font-bold mb-10 hover:opacity-80 transition-opacity">← Volver al inicio</a>
        <h1 class="text-4xl font-black text-white mb-2">Términos de Servicio</h1>
        <p class="text-xs text-slate-500 mb-12">Última actualización: ${LAST_UPDATE}</p>

        <div class="space-y-8 text-sm leading-relaxed">
          <section class="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20">
            <p class="text-amber-400 font-bold text-xs uppercase tracking-widest mb-2">⚠️ GestorPMB está en versión Beta</p>
            <p>Todavía estamos puliendo la aplicación. Puede haber errores, y algunas funciones pueden cambiar sin aviso previo. Te recomendamos no depender exclusivamente de GestorPMB como único registro de tus finanzas.</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">1. Qué es GestorPMB</h2>
            <p>GestorPMB es una herramienta gratuita para organizar tus finanzas personales: registrar ingresos y gastos, hacer seguimiento de deudas, comparar precios y definir metas de ahorro. No es una entidad financiera, no otorga préstamos, no gestiona tu dinero real y no está regulada por el BCRA ni ningún organismo financiero.</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">2. No es asesoramiento financiero</h2>
            <p>Las simulaciones, cálculos de interés, sugerencias de ahorro y cotizaciones que muestra la app son estimaciones con fines informativos. No reemplazan el asesoramiento de un profesional ni la información oficial de tu banco o entidad financiera. Las decisiones que tomes con esa información son tu responsabilidad.</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">3. Tu cuenta y tus datos</h2>
            <p>Sos responsable de mantener la seguridad de tu cuenta de Google usada para acceder. Los datos que cargás son tuyos — podés pedir una copia o la eliminación completa en cualquier momento (ver nuestra <a href="/privacidad" data-link class="text-premium-accent">Política de Privacidad</a>).</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">4. Comparador de Precios comunitario</h2>
            <p>Al compartir un precio con la comunidad, aceptás que otros usuarios puedan verlo junto con tu zona geográfica (nunca tu dirección). Nos reservamos el derecho de eliminar contenido que sea spam, ofensivo o evidentemente falso. Los precios compartidos por otros usuarios son responsabilidad de quien los carga — GestorPMB no verifica cada dato individualmente.</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">5. Uso aceptable</h2>
            <p>No está permitido usar GestorPMB para cargar información falsa a propósito para engañar a otros usuarios, intentar acceder a cuentas ajenas, ni sobrecargar el servicio de forma automatizada (bots, scraping masivo).</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">6. Disponibilidad del servicio</h2>
            <p>Hacemos nuestro mejor esfuerzo para mantener la app disponible, pero al ser un proyecto independiente en versión Beta, puede haber interrupciones. No garantizamos disponibilidad 24/7.</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">7. Contacto</h2>
            <p>Para dudas, reportar un error o sugerir algo: <a href="mailto:${SUPPORT_EMAIL}" class="text-premium-accent">${SUPPORT_EMAIL}</a>.</p>
          </section>
        </div>
      </div>
    </div>
  `,
  afterRender: () => {}
};
