/**
 * PettyExpenses.js — Gastos Hormiga
 * Detecta gastos pequeños y repetidos (por debajo de un umbral configurable)
 * que suelen pasar desapercibidos, con un gráfico de evolución diaria.
 */
import { Chart, registerables } from 'chart.js';
import { store } from '../store/AppStore.js';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';

Chart.register(...registerables);

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);
const CAT_LABELS = {
  cat_super: 'Supermercado', cat_transporte: 'Transporte', cat_ocio: 'Ocio',
  cat_servicios: 'Servicios', cat_salud: 'Salud', cat_ropa: 'Ropa',
  cat_educacion: 'Educación', cat_restaurante: 'Restaurant', cat_viajes: 'Viajes',
  cat_varios: 'Varios', general: 'General',
};

let chartInstance = null;

function getThreshold() {
  const saved = parseFloat(localStorage.getItem('pmb_petty_threshold'));
  return isFinite(saved) && saved > 0 ? saved : 5000;
}

const DEFAULT_KEYWORDS = ['uber', 'didi', 'cabify', 'rappi', 'pedidosya', 'envío', 'envio', 'delivery', 'kiosco', 'quiosco'];

function getKeywords() {
  try {
    const saved = JSON.parse(localStorage.getItem('pmb_petty_keywords'));
    if (Array.isArray(saved)) return saved;
  } catch {}
  return DEFAULT_KEYWORDS;
}
function saveKeywords(list) {
  localStorage.setItem('pmb_petty_keywords', JSON.stringify(list));
}

function pettyThisMonth(threshold, keywords) {
  const tx = Object.entries(store.state?.transactions || {});
  const now = new Date();
  return tx
    .map(([id, t]) => ({ id, ...t }))
    .filter(t => {
      if (t.tipo !== 'egreso') return false;
      const d = new Date(t.fecha);
      if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return false;
      const byThreshold = (t.Monto || 0) < threshold;
      const byKeyword = keywords.some(k => (t.descripcion || '').toLowerCase().includes(k.toLowerCase()));
      return byThreshold || byKeyword;
    })
    .sort((a, b) => b.fecha - a.fecha);
}

function dailyTotals(items) {
  const days = {};
  items.forEach(t => {
    const d = new Date(t.fecha).getDate();
    days[d] = (days[d] || 0) + t.Monto;
  });
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const labels = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  return { labels, values: labels.map(d => days[d] || 0) };
}

function topCategories(items) {
  const totals = {};
  items.forEach(t => { totals[t.id_categoria] = (totals[t.id_categoria] || 0) + t.Monto; });
  return Object.entries(totals).sort(([, a], [, b]) => b - a).slice(0, 5);
}

export const PettyExpenses = {
  name: 'petty-expenses',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="pe-root">
      <div class="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-3xl font-black text-white tracking-tight">Gastos Hormiga</h1>
          <p class="text-slate-500 text-sm mt-1">Detectá las pequeñas fugas de capital y optimizá tu ahorro</p>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-[10px] font-black text-slate-500 uppercase">Umbral</label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
            <input id="pe-threshold" type="number" min="1" class="w-28 bg-white/5 border border-white/10 pl-7 pr-3 py-2.5 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-premium-accent">
          </div>
        </div>
      </div>

      <div class="glass-card rounded-[2rem] p-5 border border-white/5 bg-white/5 mb-8">
        <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Siempre contar como hormiga si la descripción dice...</p>
        <p class="text-[10px] text-slate-600 mb-3">Sin importar el monto — útil para Uber, envíos, delivery, etc.</p>
        <div id="pe-keywords" class="flex flex-wrap gap-2 mb-3"></div>
        <div class="flex gap-2">
          <input id="pe-keyword-input" type="text" maxlength="30" placeholder="Ej: uber, farmacity, cine..." class="flex-1 bg-white/5 border border-white/10 px-3 py-2 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-premium-accent">
          <button id="btn-add-keyword" class="px-4 py-2 rounded-xl bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent text-xs font-black border border-premium-accent/20 transition-all">+ Agregar</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div class="glass-card rounded-[2rem] p-6 border border-rose-500/20 bg-rose-500/5">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Total del mes</p>
          <p id="pe-total" class="text-3xl font-black text-rose-400">$0</p>
        </div>
        <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Cantidad de gastos</p>
          <p id="pe-count" class="text-3xl font-black text-white">0</p>
        </div>
        <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Promedio por gasto</p>
          <p id="pe-avg" class="text-3xl font-black text-white">$0</p>
        </div>
      </div>

      <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 mb-8">
        <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Evolución diaria</p>
        <div class="h-[220px]"><canvas id="pe-chart"></canvas></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">Top categorías</h2>
          <div id="pe-top-cats" class="space-y-2.5"></div>
        </div>
        <div>
          <h2 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">Últimos gastos hormiga</h2>
          <div id="pe-list" class="space-y-2.5 max-h-[320px] overflow-y-auto no-scrollbar"></div>
        </div>
      </div>
      <div id="pe-empty" class="hidden py-20 text-center text-slate-600">
        <div class="text-5xl mb-4">🐜</div>
        <p class="font-bold text-slate-400">No detectamos gastos hormiga este mes. ¡Buen control!</p>
      </div>
    </div>`,

  afterRender: () => {
    const thresholdInput = document.getElementById('pe-threshold');
    thresholdInput.value = getThreshold();
    let keywords = getKeywords();

    const renderKeywords = () => {
      const wrap = document.getElementById('pe-keywords');
      wrap.innerHTML = keywords.map(k => `
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-black uppercase">
          ${escapeHtml(k)}
          <button class="btn-remove-keyword hover:text-white transition-colors" data-k="${escapeHtml(k)}">✕</button>
        </span>`).join('') || '<p class="text-[10px] text-slate-600">Sin palabras clave configuradas</p>';
    };
    renderKeywords();

    const render = () => {
      const threshold = getThreshold();
      const items = pettyThisMonth(threshold, keywords);

      document.getElementById('pe-total').textContent = `$${fmt(items.reduce((s, t) => s + t.Monto, 0))}`;
      document.getElementById('pe-count').textContent = items.length;
      document.getElementById('pe-avg').textContent   = `$${fmt(items.length ? items.reduce((s, t) => s + t.Monto, 0) / items.length : 0)}`;

      document.getElementById('pe-empty').classList.toggle('hidden', items.length > 0);

      const list = document.getElementById('pe-list');
      list.innerHTML = items.slice(0, 25).map(t => `
        <div class="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
          <div class="min-w-0">
            <p class="text-xs font-bold text-white truncate">${escapeHtml(t.descripcion) || CAT_LABELS[t.id_categoria] || 'Gasto'}</p>
            <p class="text-[9px] text-slate-500 font-bold uppercase">${new Date(t.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}</p>
          </div>
          <p class="text-sm font-black text-rose-400">-$${fmt(t.Monto)}</p>
        </div>`).join('') || '<p class="text-xs text-slate-600 text-center py-6">Sin registros</p>';

      const cats = topCategories(items);
      document.getElementById('pe-top-cats').innerHTML = cats.map(([cat, amount]) => `
        <div class="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
          <span class="text-xs font-bold text-slate-300">${CAT_LABELS[cat] || cat}</span>
          <span class="text-sm font-black text-white">$${fmt(amount)}</span>
        </div>`).join('') || '<p class="text-xs text-slate-600 text-center py-6">Sin registros</p>';

      const { labels, values } = dailyTotals(items);
      const canvas = document.getElementById('pe-chart');
      if (chartInstance) chartInstance.destroy();
      chartInstance = new Chart(canvas, {
        type: 'bar',
        data: { labels, datasets: [{ data: values, backgroundColor: '#f87171', borderRadius: 4 }] },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 9 } } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 9 } } },
          }
        }
      });

      gsap.fromTo('#pe-list > div, #pe-top-cats > div', { opacity: 0, x: -8 }, { opacity: 1, x: 0, stagger: 0.03, duration: 0.3, ease: 'power2.out' });
    };

    thresholdInput.addEventListener('change', () => {
      const val = parseFloat(thresholdInput.value) || 5000;
      localStorage.setItem('pmb_petty_threshold', val);
      render();
    });

    const addKeyword = () => {
      const input = document.getElementById('pe-keyword-input');
      const val = input.value.trim().toLowerCase();
      if (!val || keywords.includes(val)) return;
      keywords = [...keywords, val];
      saveKeywords(keywords);
      input.value = '';
      renderKeywords();
      render();
    };
    document.getElementById('btn-add-keyword')?.addEventListener('click', addKeyword);
    document.getElementById('pe-keyword-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') addKeyword(); });

    document.getElementById('pe-keywords')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-remove-keyword');
      if (!btn) return;
      keywords = keywords.filter(k => k !== btn.dataset.k);
      saveKeywords(keywords);
      renderKeywords();
      render();
    });

    const onUpdate = (e) => { if (!e.detail?.node || e.detail.node === 'transactions') render(); };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) {
        if (m.removedNodes.length) {
          window.removeEventListener('storeUpdated', onUpdate);
          if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        }
      }
    }).observe(vc.parentElement || document.body, { childList: true });

    render();
  }
};
