/**
 * Calendar.js — Calendario Financiero
 * Agrega, en una sola vista, los vencimientos que ya existen repartidos en
 * otros módulos: suscripciones (día de cobro), cierre de tarjetas, cuotas
 * de préstamos (aproximado) y vencimiento de plazos fijos. No agrega datos
 * nuevos — es 100% derivado de lo que ya está cargado.
 */
import { store } from '../store/AppStore.js';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';

const MONTH_NAMES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const WEEKDAYS = ['Lu','Ma','Mi','Ju','Vi','Sá','Do'];
const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 0 }).format(n || 0);

const TYPE_STYLES = {
  subscription: { label: 'Suscripción', dot: 'bg-indigo-400', text: 'text-indigo-400' },
  card:         { label: 'Cierre de Tarjeta', dot: 'bg-rose-400', text: 'text-rose-400' },
  loan:         { label: 'Próximo pago de préstamo', dot: 'bg-amber-400', text: 'text-amber-400' },
};

let viewDate = new Date();
viewDate.setDate(1);

function buildEvents(year, month) {
  const events = {}; // day -> [ {type, label, amount} ]
  const add = (day, ev) => { if (day < 1 || day > 31) return; (events[day] ||= []).push(ev); };
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Suscripciones (recurrentes todos los meses)
  Object.values(store.state?.subscriptions || {}).forEach(s => {
    const day = Math.min(s.dia_vencimiento || 1, daysInMonth);
    const nombre = s.customName || s.serviceId || 'Suscripción';
    add(day, { type: 'subscription', label: nombre, amount: s.currency === 'ARS' ? null : s.costUSD });
  });

  // Cierre de tarjetas (recurrente todos los meses)
  Object.values(store.state?.creditCards || {}).forEach(c => {
    const day = Math.min(c.fecha_vencimiento || 1, daysInMonth);
    add(day, { type: 'card', label: `Cierre ${c.Nombre}`, amount: c.consumo_actual || null });
  });

  // Próximo pago de préstamos (solo si el usuario cargó una fecha estimada y todavía tiene saldo)
  Object.values(store.state?.loans || {}).forEach(l => {
    if (!l.proximaFechaPago || (l.saldo_pendiente || 0) <= 0) return;
    const fecha = new Date(l.proximaFechaPago);
    if (fecha.getFullYear() === year && fecha.getMonth() === month) {
      add(fecha.getDate(), { type: 'loan', label: l.descripcion || l.banco || 'Préstamo', amount: null });
    }
  });

  return events;
}

function renderGrid(year, month, events) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  let cells = '';
  for (let i = 0; i < startOffset; i++) cells += `<div></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const dayEvents = events[d] || [];
    const dots = [...new Set(dayEvents.map(e => e.type))]
      .map(t => `<span class="w-1.5 h-1.5 rounded-full ${TYPE_STYLES[t].dot}"></span>`).join('');
    cells += `
      <button class="cal-day aspect-square rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-bold transition-all
        ${isToday(d) ? 'bg-premium-accent text-premium-dark' : dayEvents.length ? 'bg-white/5 text-white hover:bg-white/10' : 'text-slate-600 hover:bg-white/5'}"
        data-day="${d}">
        <span>${d}</span>
        <div class="flex gap-0.5">${dots}</div>
      </button>`;
  }
  return cells;
}

export const Calendar = {
  name: 'calendar',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="cal-root">
      <div class="mb-8">
        <h1 class="text-3xl font-black text-white tracking-tight">Calendario Financiero</h1>
        <p class="text-slate-500 text-sm mt-1">Todos tus vencimientos del mes, en un solo lugar</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5">
          <div class="flex items-center justify-between mb-6">
            <button id="cal-prev" class="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">‹</button>
            <p id="cal-title" class="text-lg font-black text-white"></p>
            <button id="cal-next" class="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">›</button>
          </div>
          <div class="grid grid-cols-7 gap-1.5 mb-2">
            ${WEEKDAYS.map(w => `<div class="text-center text-[9px] font-black text-slate-600 uppercase">${w}</div>`).join('')}
          </div>
          <div id="cal-grid" class="grid grid-cols-7 gap-1.5"></div>

          <div class="flex flex-wrap gap-4 mt-6 pt-6 border-t border-white/5">
            ${Object.entries(TYPE_STYLES).map(([, s]) => `
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full ${s.dot}"></span>
                <span class="text-[9px] font-bold text-slate-500 uppercase">${s.label}</span>
              </div>`).join('')}
          </div>
        </div>

        <div>
          <h2 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">Próximos vencimientos</h2>
          <div id="cal-upcoming" class="space-y-2.5"></div>
        </div>
      </div>
    </div>`,

  afterRender: () => {
    const gridEl  = document.getElementById('cal-grid');
    const titleEl = document.getElementById('cal-title');
    const upcomingEl = document.getElementById('cal-upcoming');

    const renderUpcoming = () => {
      const now = new Date();
      const items = [];
      for (let offset = 0; offset < 2; offset++) {
        const y = now.getMonth() + offset > 11 ? now.getFullYear() + 1 : now.getFullYear();
        const m = (now.getMonth() + offset) % 12;
        const ev = buildEvents(y, m);
        Object.entries(ev).forEach(([day, list]) => {
          const date = new Date(y, m, parseInt(day, 10));
          if (date < new Date(now.getFullYear(), now.getMonth(), now.getDate())) return;
          list.forEach(e => items.push({ ...e, date }));
        });
      }
      items.sort((a, b) => a.date - b.date);
      upcomingEl.innerHTML = items.slice(0, 10).map(e => `
        <div class="glass-card rounded-xl p-3.5 border border-white/5 bg-white/5 flex items-center gap-3">
          <span class="w-2 h-2 rounded-full shrink-0 ${TYPE_STYLES[e.type].dot}"></span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold text-white truncate">${escapeHtml(e.label)}</p>
            <p class="text-[9px] text-slate-500 font-bold uppercase">${e.date.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}</p>
          </div>
          ${e.amount ? `<p class="text-xs font-black ${TYPE_STYLES[e.type].text}">$${fmt(e.amount)}</p>` : ''}
        </div>`).join('') || '<p class="text-xs text-slate-600 text-center py-6">Sin vencimientos próximos</p>';
    };

    const renderCalendar = () => {
      const year = viewDate.getFullYear(), month = viewDate.getMonth();
      titleEl.textContent = `${MONTH_NAMES[month]} ${year}`;
      const events = buildEvents(year, month);
      gridEl.innerHTML = renderGrid(year, month, events);
      gsap.fromTo('.cal-day', { opacity: 0 }, { opacity: 1, stagger: 0.008, duration: 0.25 });

      gridEl.querySelectorAll('.cal-day').forEach(btn => {
        btn.addEventListener('click', () => {
          const day = parseInt(btn.dataset.day, 10);
          const list = events[day] || [];
          if (!list.length) return;
          upcomingEl.innerHTML = `<p class="text-[10px] font-black text-slate-500 uppercase mb-2">Día ${day} de ${MONTH_NAMES[month]}</p>` +
            list.map(e => `
              <div class="glass-card rounded-xl p-3.5 border border-white/5 bg-white/5 flex items-center gap-3">
                <span class="w-2 h-2 rounded-full shrink-0 ${TYPE_STYLES[e.type].dot}"></span>
                <div class="min-w-0 flex-1">
                  <p class="text-xs font-bold text-white truncate">${escapeHtml(e.label)}</p>
                  <p class="text-[9px] text-slate-500 font-bold uppercase">${TYPE_STYLES[e.type].label}</p>
                </div>
                ${e.amount ? `<p class="text-xs font-black ${TYPE_STYLES[e.type].text}">$${fmt(e.amount)}</p>` : ''}
              </div>`).join('');
        });
      });
    };

    document.getElementById('cal-prev')?.addEventListener('click', () => {
      viewDate.setMonth(viewDate.getMonth() - 1);
      renderCalendar();
    });
    document.getElementById('cal-next')?.addEventListener('click', () => {
      viewDate.setMonth(viewDate.getMonth() + 1);
      renderCalendar();
    });

    const onUpdate = () => renderCalendar();
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onUpdate);
    }).observe(vc.parentElement || document.body, { childList: true });

    renderCalendar();
    renderUpcoming();
  }
};
