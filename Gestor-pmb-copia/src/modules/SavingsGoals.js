/**
 * SavingsGoals.js — Metas de Ahorro
 * CRUD completo + "Aportar" (descuenta de una billetera y suma a la meta,
 * de forma atómica, igual que el resto de los módulos).
 * Las metas creadas desde Wishlist.js aparecen acá también (mismo nodo).
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update, remove } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { confirmDialog, showAlert } from '../utils/dialogs.js';

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);
const METHOD_LABELS = { cash: 'Efectivo', mp: 'Mercado Pago', banks: 'Banco' };

/** Misma lógica que Wishlist.js: sugiere por día, semana o mes según cuánto falta */
function suggestion(restante, fechaLimite) {
  if (!fechaLimite || restante <= 0) return null;
  const days = Math.ceil((fechaLimite - Date.now()) / 86400000);
  if (days <= 0) return null;
  const weeks  = days / 7;
  const months = days / 30.44;
  if (days <= 31)  return `$${fmt(restante / days)}/día · o $${fmt(restante / Math.max(weeks, 1))}/semana`;
  if (days <= 90)  return `$${fmt(restante / weeks)}/semana · Faltan ${Math.round(weeks)} semanas`;
  return `$${fmt(restante / months)}/mes · Faltan ${Math.round(months)} meses`;
}

function goalCard(id, g) {
  const objetivo = g.monto_objetivo || 0;
  const actual   = g.monto_actual || 0;
  const pct      = objetivo > 0 ? Math.min((actual / objetivo) * 100, 100) : 0;
  const done     = pct >= 100;
  const tip      = !done ? suggestion(objetivo - actual, g.fecha_limite) : null;

  return `
    <div class="goal-card glass-card rounded-[2rem] p-6 border ${done ? 'border-emerald-500/40' : 'border-white/5'} bg-white/5 flex flex-col gap-4">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-lg font-black text-white truncate">${escapeHtml(g.Nombre_meta)}</p>
          <p class="text-[10px] text-slate-500 font-bold uppercase mt-0.5">${done ? '🎉 Meta cumplida' : `${pct.toFixed(1)}% completado`}${g.wishlistId ? ' · 🛍️ Desde tu lista de deseos' : ''}</p>
        </div>
        <button class="btn-delete-goal text-slate-500 hover:text-rose-400 transition-colors shrink-0" data-id="${id}" data-name="${escapeHtml(g.Nombre_meta)}">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>

      <div>
        <div class="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div class="h-full ${done ? 'bg-emerald-500' : 'bg-gradient-to-r from-premium-accent to-blue-500'} transition-all" style="width:${pct}%"></div>
        </div>
        <div class="flex justify-between mt-2">
          <p class="text-sm font-black text-white">$${fmt(actual)}</p>
          <p class="text-sm font-bold text-slate-500">de $${fmt(objetivo)}</p>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2">
        <label class="text-[9px] font-bold text-slate-500 uppercase shrink-0">🎯 Fecha objetivo</label>
        <input type="date" class="goal-date-input bg-white/5 border border-white/10 px-2 py-1.5 rounded-lg text-[10px] font-bold text-white focus:outline-none focus:border-premium-accent" data-id="${id}" value="${g.fecha_limite ? new Date(g.fecha_limite).toISOString().slice(0, 10) : ''}">
      </div>
      ${tip ? `
        <div class="p-3 rounded-xl bg-premium-accent/5 border border-premium-accent/20">
          <p class="text-[9px] font-black text-premium-accent uppercase tracking-widest mb-1">💡 Para llegar a tiempo</p>
          <p class="text-xs font-bold text-white">${tip}</p>
        </div>` : ''}

      ${!done ? `
      <div class="flex gap-2">
        <input type="number" min="1" step="1" placeholder="Monto a aportar" class="goal-aporte-input flex-1 bg-white/5 border border-white/10 px-3 py-2.5 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-premium-accent">
        <select class="goal-aporte-method bg-white/5 border border-white/10 px-2 py-2.5 rounded-xl text-xs font-bold text-white focus:outline-none">
          <option value="cash" class="bg-slate-900">Efectivo</option>
          <option value="mp" class="bg-slate-900">Mercado Pago</option>
          <option value="banks" class="bg-slate-900">Banco</option>
        </select>
        <button class="btn-aportar px-4 py-2.5 rounded-xl bg-premium-accent text-premium-dark font-black text-xs" data-id="${id}">Aportar</button>
      </div>` : ''}
    </div>`;
}

export const SavingsGoals = {
  name: 'savings-goals',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="sg-root">
      <div class="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-3xl font-black text-white tracking-tight">Metas de Ahorro</h1>
          <p class="text-slate-500 text-sm mt-1">Definí objetivos y hacé un seguimiento de tu progreso</p>
        </div>
        <button id="btn-add-goal" class="px-6 py-3 rounded-2xl bg-premium-accent text-premium-dark font-black text-sm hover:opacity-90 transition-opacity">+ Nueva Meta</button>
      </div>

      <div id="sg-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"></div>
      <div id="sg-empty" class="hidden py-20 text-center text-slate-600">
        <div class="text-5xl mb-4">🎯</div>
        <p class="font-bold text-slate-400">Todavía no tenés metas de ahorro</p>
        <p class="text-sm mt-1">También podés crear una desde tu Lista de Deseos</p>
      </div>

      <div id="sg-modal" class="fixed inset-0 z-[200] hidden items-center justify-center p-4">
        <div id="sg-modal-backdrop" class="absolute inset-0" style="background:rgba(5,5,15,0.92);backdrop-filter:blur(16px)"></div>
        <div class="glass-card w-full max-w-md rounded-[2.5rem] relative z-10 p-8 space-y-4">
          <h3 class="text-xl font-black text-white mb-2">Nueva Meta de Ahorro</h3>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Nombre</label>
            <input id="sg-nombre" type="text" maxlength="60" placeholder="Ej: Viaje a Bariloche" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
          </div>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Monto objetivo</label>
            <input id="sg-objetivo" type="number" min="1" placeholder="500000" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
          </div>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Fecha objetivo (opcional)</label>
            <input id="sg-fecha" type="date" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
            <p class="text-[10px] text-slate-600 mt-1.5">Te vamos a sugerir cuánto ahorrar por día, semana o mes</p>
          </div>
          <p id="sg-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5"></p>
          <div class="flex flex-col gap-2 pt-2">
            <button id="btn-save-goal" class="w-full py-4 rounded-2xl bg-premium-accent text-premium-dark font-black">Crear Meta</button>
            <button id="btn-close-sg-modal" class="w-full py-3 text-slate-500 font-bold text-sm hover:text-white transition-colors">Cancelar</button>
          </div>
        </div>
      </div>
    </div>`,

  afterRender: () => {
    const auth    = getAuth();
    const modal   = document.getElementById('sg-modal');
    const errorEl = document.getElementById('sg-error');

    const render = () => {
      const items = Object.entries(store.state?.savingsGoals || {});
      const grid  = document.getElementById('sg-grid');
      const empty = document.getElementById('sg-empty');
      if (!items.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
      empty.classList.add('hidden');
      grid.innerHTML = items.map(([id, g]) => goalCard(id, g)).join('');
      gsap.fromTo('.goal-card', { opacity: 0, y: 15 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out' });
    };

    const openModal = () => {
      document.getElementById('sg-nombre').value   = '';
      document.getElementById('sg-objetivo').value = '';
      document.getElementById('sg-fecha').value    = '';
      errorEl.classList.add('hidden');
      modal.style.display = 'flex';
      gsap.fromTo('#sg-modal .glass-card', { opacity: 0, scale: 0.95, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    };
    const closeModal = () => {
      gsap.to('#sg-modal .glass-card', { opacity: 0, scale: 0.95, y: 10, duration: 0.2, onComplete: () => modal.style.display = 'none' });
    };

    document.getElementById('btn-add-goal')?.addEventListener('click', openModal);
    document.getElementById('btn-close-sg-modal')?.addEventListener('click', closeModal);
    document.getElementById('sg-modal-backdrop')?.addEventListener('click', closeModal);

    document.getElementById('btn-save-goal')?.addEventListener('click', async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const nombre   = document.getElementById('sg-nombre').value.trim();
      const objetivo = parseFloat(document.getElementById('sg-objetivo').value);
      const fechaVal = document.getElementById('sg-fecha').value;

      const showErr = (msg) => { errorEl.textContent = msg; errorEl.classList.remove('hidden'); };
      if (!nombre) return showErr('Ponele un nombre a tu meta.');
      if (!objetivo || objetivo <= 0) return showErr('Ingresá un monto objetivo válido.');

      const key = push(ref(db, `users/${uid}/savingsGoals`)).key;
      await update(ref(db), {
        [`users/${uid}/savingsGoals/${key}`]: {
          Nombre_meta: nombre,
          monto_objetivo: objetivo,
          monto_actual: 0,
          fecha_limite: fechaVal ? new Date(fechaVal + 'T00:00:00').getTime() : null,
          creadoEn: Date.now(),
        }
      });
      closeModal();
    });

    document.getElementById('sg-grid')?.addEventListener('click', async (e) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const delBtn = e.target.closest('.btn-delete-goal');
      if (delBtn) {
        const ok = await confirmDialog({ title: 'Eliminar meta', message: `¿Eliminar la meta "${delBtn.dataset.name}"?` });
        if (ok) await remove(ref(db, `users/${uid}/savingsGoals/${delBtn.dataset.id}`));
        return;
      }

      const aportarBtn = e.target.closest('.btn-aportar');
      if (aportarBtn) {
        const id   = aportarBtn.dataset.id;
        const card = aportarBtn.closest('.goal-card');
        const amountInput = card.querySelector('.goal-aporte-input');
        const methodSelect = card.querySelector('.goal-aporte-method');
        const monto  = parseFloat(amountInput.value);
        const method = methodSelect.value;

        if (!monto || monto <= 0) { amountInput.focus(); return; }
        const walletBalance = store.state?.balances?.[method] || 0;
        if (monto > walletBalance) {
          showAlert(`Saldo insuficiente en ${METHOD_LABELS[method]} ($${fmt(walletBalance)}).`, 'error');
          return;
        }

        const goal = store.state?.savingsGoals?.[id];
        if (!goal) return;

        const cur = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
        const txKey = push(ref(db, `users/${uid}/transactions`)).key;
        await update(ref(db), {
          [`users/${uid}/savingsGoals/${id}/monto_actual`]: (goal.monto_actual || 0) + monto,
          [`users/${uid}/balances/${method}`]: (cur[method] || 0) - monto,
          [`users/${uid}/balances/total`]: (cur.total || 0) - monto,
          [`users/${uid}/transactions/${txKey}`]: {
            tipo: 'egreso',
            Monto: monto,
            descripcion: `Aporte a meta: ${goal.Nombre_meta}`,
            metodo_pago: method,
            id_categoria: 'cat_ahorro',
            isInstallment: false,
            fecha: Date.now(),
            creadoEn: Date.now(),
          }
        });
      }
    });

    document.getElementById('sg-grid')?.addEventListener('change', async (e) => {
      const input = e.target.closest('.goal-date-input');
      if (!input) return;
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      await update(ref(db), {
        [`users/${uid}/savingsGoals/${input.dataset.id}/fecha_limite`]: input.value ? new Date(input.value + 'T00:00:00').getTime() : null,
      });
    });

    const onUpdate = (e) => { if (!e.detail?.node || e.detail.node === 'savingsGoals') render(); };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onUpdate);
    }).observe(vc.parentElement || document.body, { childList: true });

    render();
  }
};
