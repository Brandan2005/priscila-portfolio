/**
 * Budget.js — Presupuestos Mensuales
 * Un límite de gasto por categoría, comparado contra lo gastado en el mes en curso.
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, update, remove } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);

const CATEGORIES = [
  { value: 'cat_super',       label: '🛒 Supermercado' },
  { value: 'cat_transporte',  label: '🚗 Transporte' },
  { value: 'cat_ocio',        label: '🎬 Ocio / Entretenimiento' },
  { value: 'cat_servicios',   label: '💡 Servicios / Facturas' },
  { value: 'cat_salud',       label: '💊 Salud / Farmacia' },
  { value: 'cat_ropa',        label: '👕 Indumentaria' },
  { value: 'cat_educacion',   label: '📚 Educación' },
  { value: 'cat_restaurante', label: '🍽️ Restaurante / Delivery' },
  { value: 'cat_viajes',      label: '✈️ Viajes / Hotel' },
  { value: 'cat_varios',      label: '✦ Varios' },
];
const labelOf = (id) => CATEGORIES.find(c => c.value === id)?.label || id;

function currentMonthSpentByCategory() {
  const tx = Object.values(store.state?.transactions || {});
  const now = new Date();
  const totals = {};
  tx.filter(t => t.tipo === 'egreso').forEach(t => {
    const d = new Date(t.fecha);
    if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return;
    totals[t.id_categoria] = (totals[t.id_categoria] || 0) + (t.Monto || 0);
  });
  return totals;
}

function budgetRow(catId, limite, gastado) {
  const pct = limite > 0 ? Math.min((gastado / limite) * 100, 100) : 0;
  const over = gastado > limite;
  const color = over ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-premium-accent';
  return `
    <div class="budget-row glass-card rounded-2xl p-5 border ${over ? 'border-rose-500/30' : 'border-white/5'} bg-white/5">
      <div class="flex items-center justify-between mb-3">
        <p class="text-sm font-black text-white">${labelOf(catId)}</p>
        <button class="btn-remove-budget text-slate-500 hover:text-rose-400 text-[10px] font-black uppercase" data-cat="${catId}">Quitar</button>
      </div>
      <div class="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5 mb-2">
        <div class="h-full ${color}" style="width:${pct}%"></div>
      </div>
      <div class="flex justify-between items-center">
        <p class="text-xs font-bold ${over ? 'text-rose-400' : 'text-slate-400'}">$${fmt(gastado)} gastados</p>
        <p class="text-xs font-bold text-slate-500">límite $${fmt(limite)}</p>
      </div>
      ${over ? `<p class="mt-2 text-[10px] font-black text-rose-400 uppercase">⚠️ Superaste el presupuesto en $${fmt(gastado - limite)}</p>` : ''}
    </div>`;
}

export const Budget = {
  name: 'budget',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="bg-root">
      <div class="mb-8">
        <h1 class="text-3xl font-black text-white tracking-tight">Presupuestos Mensuales</h1>
        <p class="text-slate-500 text-sm mt-1">Definí límites por categoría y controlá lo que llevás gastado este mes</p>
      </div>

      <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 mb-8">
        <div class="flex flex-col sm:flex-row gap-3">
          <select id="bg-cat" class="flex-1 bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-white font-semibold focus:outline-none focus:border-premium-accent">
            ${CATEGORIES.map(c => `<option value="${c.value}" class="bg-slate-900">${c.label}</option>`).join('')}
          </select>
          <input id="bg-limite" type="number" min="1" placeholder="Límite mensual" class="flex-1 bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-white font-semibold focus:outline-none focus:border-premium-accent">
          <button id="btn-set-budget" class="px-6 py-3.5 rounded-2xl bg-premium-accent text-premium-dark font-black text-sm hover:opacity-90 transition-opacity">Guardar</button>
        </div>
      </div>

      <div id="bg-list" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"></div>
      <div id="bg-empty" class="hidden py-20 text-center text-slate-600">
        <div class="text-5xl mb-4">📊</div>
        <p class="font-bold text-slate-400">Todavía no configuraste ningún presupuesto</p>
      </div>
    </div>`,

  afterRender: () => {
    const auth = getAuth();

    const render = () => {
      const budgets = store.state?.budgets || {};
      const spent   = currentMonthSpentByCategory();
      const ids     = Object.keys(budgets);
      const list    = document.getElementById('bg-list');
      const empty   = document.getElementById('bg-empty');
      if (!ids.length) { list.innerHTML = ''; empty.classList.remove('hidden'); return; }
      empty.classList.add('hidden');
      list.innerHTML = ids.map(catId => budgetRow(catId, budgets[catId], spent[catId] || 0)).join('');
      gsap.fromTo('.budget-row', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.35, ease: 'power2.out' });
    };

    document.getElementById('btn-set-budget')?.addEventListener('click', async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const cat    = document.getElementById('bg-cat').value;
      const limite = parseFloat(document.getElementById('bg-limite').value);
      if (!limite || limite <= 0) return;
      await update(ref(db), { [`users/${uid}/budgets/${cat}`]: limite });
      document.getElementById('bg-limite').value = '';
    });

    document.getElementById('bg-list')?.addEventListener('click', async (e) => {
      const uid = auth.currentUser?.uid;
      const btn = e.target.closest('.btn-remove-budget');
      if (btn && uid) await remove(ref(db, `users/${uid}/budgets/${btn.dataset.cat}`));
    });

    const onUpdate = (e) => { if (!e.detail?.node || e.detail.node === 'budgets' || e.detail.node === 'transactions') render(); };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onUpdate);
    }).observe(vc.parentElement || document.body, { childList: true });

    render();
  }
};
