/**
 * HelpWidget.js — Asistente de Ayuda (sin IA, sin costo de tokens)
 * Botón flotante y arrastrable (como el de WhatsApp) con preguntas frecuentes
 * sobre dónde encontrar cada cosa en GestorPMB, más contacto de soporte.
 * Se monta una sola vez en el shell de la app (Router.js).
 */
import gsap from 'gsap';

const SUPPORT_EMAIL = 'pmbdesarrolloweb@gmail.com';

const FAQ = [
  // ── Dashboard ──────────────────────────────────────────────────────────────
  { cat: 'Dashboard', q: '¿Dónde veo el resumen general de mis finanzas?', a: 'En el Dashboard (ícono de inicio), la primera pantalla al entrar. Ahí ves tu saldo consolidado y gastos del mes.' },
  { cat: 'Dashboard', q: '¿Cómo agrego o saco widgets del Dashboard?', a: 'Tocá el ícono de tuerca (⚙️) arriba a la derecha. Ahí podés tildar o destildar cada widget, y hay botones "Marcar todos" / "Ninguno" para ir más rápido. No te olvides de tocar "Guardar Cambios".' },
  { cat: 'Dashboard', q: '¿Por qué un widget dice "Error"?', a: 'Ese widget puntual tuvo un problema al cargar tus datos, pero no afecta al resto de la app. Probá sacarlo y agregarlo de nuevo desde Configuración; si sigue, escribinos.' },
  { cat: 'Dashboard', q: '¿Cómo registro un ingreso o un gasto rápido?', a: 'Con los botones verdes/rojos "Ingreso" y "Gasto" arriba del Dashboard, o desde el menú en Transacciones si necesitás más detalle (categoría, cuotas, etc).' },
  { cat: 'Dashboard', q: '¿Qué es el conversor de dólares del Dashboard?', a: 'Un widget donde escribís un monto en USD y te muestra el equivalente en pesos al dólar oficial, sin salir del Dashboard.' },

  // ── Perfil ─────────────────────────────────────────────────────────────────
  { cat: 'Perfil', q: '¿Dónde cambio mi nombre o foto de perfil?', a: 'Menú → Inicio y Perfil → Mi Perfil. Ahí también podés subir una foto tocando el ícono de lápiz sobre tu avatar.' },
  { cat: 'Perfil', q: '¿Para qué sirve poner mi provincia y barrio en el perfil?', a: 'Se usa solo para el Comparador de Precios comunitario: cuando compartís un precio, otros usuarios ven la zona (no tu dirección exacta) para saber si conviene ir hasta ahí.' },
  { cat: 'Perfil', q: '¿Puedo usar la app sin poner mi zona?', a: 'Sí, es opcional. Sin zona, tus precios compartidos igual se ven, solo que sin esa referencia geográfica.' },

  // ── Transacciones ──────────────────────────────────────────────────────────
  { cat: 'Transacciones', q: '¿Dónde cargo un ingreso de dinero?', a: 'Menú → Transacciones → Ingreso de Dinero. O el botón rápido "Ingreso" en el Dashboard.' },
  { cat: 'Transacciones', q: '¿Dónde cargo un gasto?', a: 'Menú → Transacciones → Carga de Gastos. Ahí elegís categoría, método de pago y si es en cuotas.' },
  { cat: 'Transacciones', q: '¿Dónde veo todos mis movimientos juntos?', a: 'Menú → Transacciones → Historial de Movimientos. Podés filtrar por mes, tipo (ingreso/gasto/cuota) y ordenar por monto o fecha.' },
  { cat: 'Transacciones', q: '¿Puedo descargar mis movimientos?', a: 'Sí. En Historial hay un botón "Exportar lo filtrado" que baja un Excel (CSV) con lo que tengas filtrado en pantalla.' },

  // ── Finanzas del Hogar ─────────────────────────────────────────────────────
  { cat: 'Hogar', q: '¿Dónde cargo el precio de un producto del supermercado?', a: 'Menú → Finanzas del Hogar → Gastos de la Casa. Tiene dos modos: "Detallado" (producto por producto) y "Rápido" (solo el total gastado, sin detalle).' },
  { cat: 'Hogar', q: '¿Cómo comparo precios entre comercios?', a: 'Menú → Finanzas del Hogar → Comparador de Precios. Buscás el producto y te muestra dónde salió más barato, combinando tus precios con los que compartió la comunidad.' },
  { cat: 'Hogar', q: '¿Qué significa "Compartir con la comunidad"?', a: 'Al cargar un precio en el Libro de Precios, podés tildar esa opción para que otros usuarios también vean ese precio (con tu zona, nunca tu dirección) en el Comparador.' },
  { cat: 'Hogar', q: '¿Cómo sé si un precio fue por una promoción puntual?', a: 'Al compartir un precio, tildá "Fue por una promoción" — así el Comparador le pone una etiqueta especial para que quede claro que no es el precio habitual.' },
  { cat: 'Hogar', q: '¿Dónde veo si algo que compro habitualmente aumentó?', a: 'En el Comparador de Precios, al buscar un producto que ya cargaste más de una vez aparece un gráfico de "Cómo evolucionó lo que vos pagaste" con fechas reales.' },
  { cat: 'Hogar', q: '¿Dónde anoto cosas que quiero comprar a futuro?', a: 'Menú → Finanzas del Hogar → Lista de Deseos. Podés poner precio, link, garantía, y convertirlo en una Meta de Ahorro con un click.' },
  { cat: 'Hogar', q: '¿Cómo sé cuánto ahorrar para comprar algo de mi lista de deseos?', a: 'Al crear la Meta de Ahorro desde ese ítem, elegís una fecha objetivo y la app te sugiere cuánto ahorrar por día, semana o mes para llegar a tiempo.' },
  { cat: 'Hogar', q: '¿Qué son los "Gastos Hormiga"?', a: 'Menú → Finanzas del Hogar → Gastos Hormiga. Gastos chicos y frecuentes que suman sin que te des cuenta. Podés definir un monto tope y también palabras clave (Uber, delivery, etc.) que siempre cuenten como hormiga.' },

  // ── Deudas y Bancos ────────────────────────────────────────────────────────
  { cat: 'Deudas', q: '¿Dónde cargo un préstamo que pedí?', a: 'Menú → Deudas y Bancos → Gestor de Préstamos. Cargás cuánto pediste y a qué banco; después vas registrando los pagos reales que hacés, del monto que sea.' },
  { cat: 'Deudas', q: '¿Tengo que pagar siempre la misma cuota en Préstamos?', a: 'No. A diferencia de otras apps, acá cada pago que registrás es libre — podés pagar de más un mes y de menos otro, el saldo pendiente se ajusta solo.' },
  { cat: 'Deudas', q: '¿Dónde cargo mis tarjetas de crédito?', a: 'Menú → Deudas y Bancos → Tarjetas de Crédito. Por privacidad solo se guarda el alias, banco, marca y los últimos 4 dígitos — nunca el número completo.' },
  { cat: 'Deudas', q: '¿La app me dice cuánto interés pago si no pago la tarjeta completa?', a: 'Sí. En cada tarjeta hay un botón "Simular pago mínimo" que proyecta mes a mes cuánto interés se acumula si solo pagás el mínimo.' },
  { cat: 'Deudas', q: '¿Dónde veo el saldo de mi efectivo, Mercado Pago y banco por separado?', a: 'Menú → Deudas y Bancos → Billeteras y Cuentas. Ahí también podés corregir un saldo manualmente si no coincide con la realidad (queda registrado como ajuste, no se pisa en silencio).' },
  { cat: 'Deudas', q: '¿Dónde cargo mis suscripciones (Netflix, Spotify, etc.)?', a: 'Menú → Deudas y Bancos → Suscripciones y Fijos. Podés elegir el servicio de una lista con logos reales, o cargar uno personalizado, y vincularlo a una tarjeta.' },
  { cat: 'Deudas', q: '¿Cómo sé qué tarjeta paga cada suscripción?', a: 'Al cargar la suscripción, elegís la tarjeta en el campo "Tarjeta" (tenés que haber cargado esa tarjeta antes). Después se ve en la ficha de la suscripción.' },

  // ── Análisis y Proyección ──────────────────────────────────────────────────
  { cat: 'Análisis', q: '¿Dónde pongo un límite de gasto mensual por categoría?', a: 'Menú → Análisis y Proyección → Presupuestos Mensuales. Elegís categoría y monto límite; la barra se pone roja si te pasás.' },
  { cat: 'Análisis', q: '¿Dónde creo una meta de ahorro?', a: 'Menú → Análisis y Proyección → Metas de Ahorro. También se crean automáticamente desde la Lista de Deseos.' },
  { cat: 'Análisis', q: '¿Cómo aporto dinero a una meta de ahorro?', a: 'En la tarjeta de la meta, poné el monto y la billetera de origen, y tocá "Aportar" — se descuenta de tu saldo real y suma a la meta.' },
  { cat: 'Análisis', q: '¿Dónde descargo un resumen del año en PDF o Excel?', a: 'Menú → Análisis y Proyección → Informes Anuales. Elegís el año y tenés botones para descargar PDF o Excel (CSV) con todos tus movimientos.' },

  // ── Herramientas ───────────────────────────────────────────────────────────
  { cat: 'Herramientas', q: '¿Dónde veo la cotización del dólar y criptomonedas?', a: 'Menú → Herramientas y Datos → Cotizaciones y Mercado. Dólar oficial, blue, MEP, CCL, tarjeta, y Bitcoin/Ethereum en tiempo real.' },
  { cat: 'Herramientas', q: '¿Dónde veo cuándo vencen mis suscripciones o el cierre de mi tarjeta?', a: 'Menú → Herramientas y Datos → Calendario Financiero. Te junta en un calendario las fechas de tus suscripciones, cierres de tarjeta y próximos pagos de préstamos que hayas cargado.' },

  // ── General / Soporte ──────────────────────────────────────────────────────
  { cat: 'General', q: 'Algo no me funciona, ¿qué hago?', a: `Escribinos a ${SUPPORT_EMAIL} contando qué pasó y en qué pantalla — lo revisamos.` },
  { cat: 'General', q: '¿Puedo sugerir una función nueva?', a: `¡Sí, por favor! Mandanos la idea a ${SUPPORT_EMAIL}, la app está en beta y se sigue construyendo con lo que pide la gente.` },
  { cat: 'General', q: '¿Mis datos los puede ver otra persona?', a: 'No. Todo lo que cargás es privado y solo vos podés verlo, excepto los precios que decidís compartir a propósito con la comunidad en el Comparador de Precios.' },
  { cat: 'General', q: '¿La app funciona sin internet?', a: 'Todavía no — necesita conexión para guardar y sincronizar tus datos. El modo offline completo está planeado para una próxima actualización.' },
];

const CATEGORIES = [...new Set(FAQ.map(f => f.cat))];

function renderList(query) {
  const q = (query || '').trim().toLowerCase();
  const filtered = q
    ? FAQ.filter(f => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q))
    : FAQ;

  if (!filtered.length) return `<p class="text-sm text-slate-500 text-center py-10">Sin resultados para "${query}". Probá con otras palabras, o escribinos directamente.</p>`;

  const groups = CATEGORIES.map(cat => ({ cat, items: filtered.filter(f => f.cat === cat) })).filter(g => g.items.length);

  return groups.map(g => `
    <div class="mb-5">
      <p class="text-[10px] font-black text-premium-accent uppercase tracking-widest mb-2 px-1">${g.cat}</p>
      <div class="space-y-2">
        ${g.items.map((f, i) => `
          <details class="faq-item glass-card rounded-xl border border-white/5 bg-white/5 overflow-hidden">
            <summary class="cursor-pointer list-none px-4 py-3 text-sm font-bold text-slate-200 flex items-center justify-between gap-2">
              <span>${f.q}</span>
              <svg class="w-4 h-4 shrink-0 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
            </summary>
            <p class="px-4 pb-3.5 text-xs text-slate-400 leading-relaxed">${f.a}</p>
          </details>
        `).join('')}
      </div>
    </div>
  `).join('');
}

export const HelpWidget = {
  render: () => `
    <button id="help-fab" class="fixed z-[150] w-14 h-14 rounded-full bg-premium-accent text-premium-dark shadow-2xl flex items-center justify-center text-2xl font-black select-none touch-none"
      style="box-shadow:0 8px 30px rgba(56,189,248,0.4); cursor:grab;" title="Ayuda">
      ?
    </button>

    <div id="help-panel" class="fixed inset-0 z-[400] hidden items-end sm:items-center justify-center sm:justify-end p-0 sm:p-6">
      <div id="help-backdrop" class="absolute inset-0" style="background:rgba(5,5,15,0.85);backdrop-filter:blur(8px)"></div>
      <div class="glass-card relative z-10 w-full sm:w-[420px] sm:max-h-[80vh] max-h-[85vh] rounded-t-[2rem] sm:rounded-[2rem] border border-white/10 flex flex-col overflow-hidden">
        <div class="px-6 pt-6 pb-4 border-b border-white/5 bg-premium-accent/5 flex items-center justify-between">
          <div>
            <h3 class="text-lg font-black text-white">¿Cómo te ayudamos?</h3>
            <p class="text-[10px] text-slate-500 mt-0.5">Preguntas frecuentes de GestorPMB</p>
          </div>
          <button id="btn-close-help" class="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="px-6 pt-4 pb-2">
          <input id="help-search" type="text" placeholder="Buscá: dólar, préstamo, suscripción..."
            class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-600">
        </div>
        <div id="help-list" class="flex-1 overflow-y-auto no-scrollbar px-6 py-3"></div>
        <div class="px-6 py-4 border-t border-white/5 bg-white/5">
          <a href="mailto:${SUPPORT_EMAIL}" class="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent font-black text-xs border border-premium-accent/20 transition-all">
            ✉️ ¿No encontraste tu respuesta? Escribinos
          </a>
        </div>
      </div>
    </div>
  `,

  afterRender: () => {
    const fab   = document.getElementById('help-fab');
    const panel = document.getElementById('help-panel');
    const list  = document.getElementById('help-list');
    if (!fab || fab.dataset.bound) return; // evita doble-bind si el shell se reconstruye
    fab.dataset.bound = '1';

    list.innerHTML = renderList('');

    const MARGIN = 16;
    const size = () => fab.offsetWidth || 56;

    // Posición guardada, o esquina inferior derecha por defecto
    let pos;
    try { pos = JSON.parse(localStorage.getItem('pmb_help_btn_pos_v2')); } catch {}
    if (!pos || pos.left === undefined || pos.top === undefined) {
      pos = { left: window.innerWidth - size() - MARGIN, top: window.innerHeight - size() - 24 };
    }
    fab.style.left = `${pos.left}px`;
    fab.style.top  = `${pos.top}px`;

    const openPanel = () => {
      panel.style.display = 'flex';
      panel.classList.remove('hidden');
      gsap.fromTo(panel.querySelector('.glass-card'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    };
    const closePanel = () => {
      gsap.to(panel.querySelector('.glass-card'), { opacity: 0, y: 20, duration: 0.2, onComplete: () => { panel.style.display = 'none'; panel.classList.add('hidden'); } });
    };

    document.getElementById('btn-close-help')?.addEventListener('click', closePanel);
    document.getElementById('help-backdrop')?.addEventListener('click', closePanel);
    document.getElementById('help-search')?.addEventListener('input', (e) => { list.innerHTML = renderList(e.target.value); });

    // ── Drag (mantener apretado y mover), con snap al borde más cercano ───────
    let dragging = false, moved = false, startX = 0, startY = 0, startLeft = 0, startTop = 0;

    const onPointerDown = (e) => {
      dragging = true; moved = false;
      const p = e.touches ? e.touches[0] : e;
      startX = p.clientX; startY = p.clientY;
      startLeft = parseFloat(fab.style.left) || 0;
      startTop  = parseFloat(fab.style.top)  || 0;
      fab.style.cursor = 'grabbing';
      // Feedback táctil: se achica un poco al tocar
      gsap.to(fab, { scale: 0.88, duration: 0.15, ease: 'power2.out' });
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      const p = e.touches ? e.touches[0] : e;
      const dx = p.clientX - startX, dy = p.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      if (!moved) return;
      e.preventDefault();
      const newLeft = Math.min(Math.max(startLeft + dx, MARGIN), window.innerWidth - size() - MARGIN);
      const newTop  = Math.min(Math.max(startTop + dy, MARGIN), window.innerHeight - size() - MARGIN);
      fab.style.left = `${newLeft}px`;
      fab.style.top  = `${newTop}px`;
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      fab.style.cursor = 'grab';

      if (moved) {
        // Se "pega" al borde más cercano (izquierda o derecha), tipo burbuja de chat
        const centerX  = parseFloat(fab.style.left) + size() / 2;
        const snapLeft = centerX < window.innerWidth / 2
          ? MARGIN
          : window.innerWidth - size() - MARGIN;
        const clampedTop = Math.min(Math.max(parseFloat(fab.style.top), MARGIN), window.innerHeight - size() - MARGIN);

        gsap.to(fab, {
          left: snapLeft, top: clampedTop, scale: 1,
          duration: 0.65, ease: 'elastic.out(1, 0.55)',
          onUpdate: () => {
            localStorage.setItem('pmb_help_btn_pos_v2', JSON.stringify({
              left: parseFloat(fab.style.left), top: clampedTop
            }));
          }
        });
      } else {
        // Toque simple: rebote y abre el panel
        gsap.to(fab, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
        openPanel();
      }
    };

    fab.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    fab.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    // Reacomoda si la ventana cambia de tamaño (rotar el celular, etc.)
    window.addEventListener('resize', () => {
      const snapLeft = (parseFloat(fab.style.left) + size() / 2) < window.innerWidth / 2 ? MARGIN : window.innerWidth - size() - MARGIN;
      const clampedTop = Math.min(Math.max(parseFloat(fab.style.top), MARGIN), window.innerHeight - size() - MARGIN);
      fab.style.left = `${snapLeft}px`;
      fab.style.top  = `${clampedTop}px`;
    });
  }
};
