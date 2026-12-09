/**
 * PrivacyPolicy.js — Página pública de Política de Privacidad
 */
const SUPPORT_EMAIL = 'pmbdesarrolloweb@gmail.com';
const LAST_UPDATE = '14 de septiembre de 2026';

export const PrivacyPolicy = {
  name: 'privacy-policy',
  protected: false,
  render: () => `
    <div class="min-h-screen bg-premium-dark text-slate-300 px-6 py-16">
      <div class="max-w-3xl mx-auto">
        <a href="/" data-link class="inline-flex items-center gap-2 text-premium-accent text-sm font-bold mb-10 hover:opacity-80 transition-opacity">← Volver al inicio</a>
        <h1 class="text-4xl font-black text-white mb-2">Política de Privacidad</h1>
        <p class="text-xs text-slate-500 mb-12">Última actualización: ${LAST_UPDATE}</p>

        <div class="space-y-8 text-sm leading-relaxed">
          <section>
            <h2 class="text-lg font-black text-white mb-2">1. Quiénes somos</h2>
            <p>GestorPMB es una aplicación desarrollada por PMB Desarrollos Web (Argentina). Esta política explica qué datos recolectamos, para qué los usamos y qué control tenés sobre ellos. Ante cualquier duda, escribinos a <a href="mailto:${SUPPORT_EMAIL}" class="text-premium-accent">${SUPPORT_EMAIL}</a>.</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">2. Qué datos recolectamos</h2>
            <ul class="list-disc pl-5 space-y-1.5">
              <li><strong>De tu cuenta de Google:</strong> nombre, email y foto de perfil, al iniciar sesión con "Acceso con Google". No accedemos a tu contraseña ni a otros datos de tu cuenta de Google.</li>
              <li><strong>Datos financieros que vos cargás:</strong> ingresos, gastos, préstamos, tarjetas (solo alias, banco, marca y últimos 4 dígitos — nunca el número completo ni el CVV), suscripciones, metas de ahorro y presupuestos.</li>
              <li><strong>Zona geográfica (opcional):</strong> si completás provincia y barrio en tu Perfil, se usa únicamente para mostrar contexto de ubicación en el Comparador de Precios comunitario. Nunca pedimos ni guardamos tu dirección exacta.</li>
              <li><strong>Precios que decidís compartir:</strong> si activás "Compartir con la comunidad" al cargar un precio, ese dato (producto, precio, comercio y tu zona) queda visible para otros usuarios de la app.</li>
              <li><strong>Datos técnicos automáticos:</strong> si la app falla, guardamos el mensaje de error, la pantalla donde ocurrió y tu navegador, para poder corregirlo. No incluye tus datos financieros.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">3. Qué NO hacemos</h2>
            <ul class="list-disc pl-5 space-y-1.5">
              <li>No vendemos ni alquilamos tus datos a nadie, bajo ninguna circunstancia.</li>
              <li>No compartimos tus datos financieros privados con otros usuarios — solo lo que vos elegís compartir explícitamente en el Comparador de Precios.</li>
              <li>No usamos tus datos para entrenar modelos de inteligencia artificial.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">4. Dónde se guardan tus datos</h2>
            <p>Usamos Firebase (Google Cloud) para autenticación y almacenamiento. Esto significa que tus datos se procesan en la infraestructura de Google, con las medidas de seguridad estándar de esa plataforma (acceso restringido por usuario mediante reglas de seguridad server-side).</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">5. Tus derechos</h2>
            <p>Podés pedirnos en cualquier momento, escribiendo a <a href="mailto:${SUPPORT_EMAIL}" class="text-premium-accent">${SUPPORT_EMAIL}</a>:</p>
            <ul class="list-disc pl-5 space-y-1.5 mt-2">
              <li>Una copia de todos los datos que tenemos asociados a tu cuenta.</li>
              <li>La eliminación completa de tu cuenta y todos tus datos.</li>
              <li>La corrección de algún dato de tu perfil.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">6. Publicidad</h2>
            <p>Hoy GestorPMB no muestra publicidad. Si en el futuro sumamos anuncios (por ejemplo, en una versión para Android/iOS), esta política se va a actualizar antes de que eso ocurra, y te lo vamos a avisar dentro de la app.</p>
          </section>

          <section>
            <h2 class="text-lg font-black text-white mb-2">7. Cambios a esta política</h2>
            <p>Si hacemos cambios importantes, vamos a actualizarla acá y notificarlo dentro de la app. Uso continuado de GestorPMB después de un cambio implica que lo aceptás.</p>
          </section>
        </div>
      </div>
    </div>
  `,
  afterRender: () => {}
};
