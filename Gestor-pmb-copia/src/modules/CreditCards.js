/**
 * CreditCards.js — Tarjetas de Crédito
 * Por privacidad NO se guarda el número completo ni el CVV: solo alias,
 * banco, marca y los últimos 4 dígitos (lo mínimo para reconocer la tarjeta).
 * Incluye simulador de financiación: qué pasa si solo pagás el mínimo.
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update, remove } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { confirmDialog } from '../utils/dialogs.js';

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);

const BRANDS = [
  { id: 'visa',       name: 'Visa',       color: 'from-blue-600 to-blue-900' },
  { id: 'mastercard', name: 'Mastercard', color: 'from-orange-500 to-rose-600' },
  { id: 'amex',       name: 'American Express', color: 'from-slate-500 to-slate-800' },
  { id: 'cabal',      name: 'Cabal',      color: 'from-red-600 to-red-900' },
  { id: 'naranja',    name: 'Naranja X',  color: 'from-orange-400 to-orange-700' },
];
const brandOf = (id) => BRANDS.find(b => b.id === id) || BRANDS[0];

function cardTile(id, c) {
  const brand = brandOf(c.marca);
  const pct   = c.limite_total > 0 ? Math.min((c.consumo_actual || 0) / c.limite_total * 100, 100) : 0;
  return `
    <div class="card-tile glass-card rounded-[2rem] overflow-hidden border border-white/5 flex flex-col">
      <div class="p-6 bg-gradient-to-br ${brand.color} relative">
        <button class="btn-delete-card absolute top-4 right-4 w-8 h-8 rounded-xl bg-black/20 hover:bg-black/40 text-white/80 hover:text-white flex items-center justify-center transition-colors" data-id="${id}" data-name="${escapeHtml(c.Nombre)}">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
        <p class="text-white/70 text-[10px] font-black uppercase tracking-widest mb-6">${escapeHtml(c.banco)}</p>
        <p class="text-white text-xl font-mono font-black tracking-widest mb-4">•••• •••• •••• ${escapeHtml(c.ultimos4)}</p>
        <div class="flex items-end justify-between">
          <p class="text-white font-black">${escapeHtml(c.Nombre)}</p>
          <p class="text-white/90 text-sm font-black uppercase italic">${brand.name}</p>
        </div>
      </div>
      <div class="p-5 flex-1 flex flex-col gap-4">
        <div>
          <div class="flex justify-between items-center mb-1.5">
            <p class="text-[10px] font-bold text-slate-500 uppercase">Consumo actual</p>
            <p class="text-[10px] font-bold text-slate-500 uppercase">Límite $${fmt(c.limite_total)}</p>
          </div>
          <div class="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div class="h-full ${pct > 80 ? 'bg-rose-500' : 'bg-premium-accent'}" style="width:${pct}%"></div>
          </div>
          <p class="text-lg font-black text-white mt-2">$${fmt(c.consumo_actual || 0)}</p>
        </div>
        <div class="grid grid-cols-2 gap-3 text-center">
          <div class="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <p class="text-[9px] text-slate-500 font-bold uppercase">Cierre</p>
            <p class="text-sm font-black text-white">Día ${c.fecha_vencimiento}</p>
          </div>
          <div class="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <p class="text-[9px] text-slate-500 font-bold uppercase">TNA Financ.</p>
            <p class="text-sm font-black text-white">${((c.tna_financiacion || 1.4) * 100).toFixed(0)}%</p>
          </div>
        </div>
        <button class="btn-toggle-sim w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-black uppercase border border-white/10 transition-all" data-id="${id}">
          📉 Simular pago mínimo
        </button>
        <div class="sim-box hidden" data-sim-for="${id}"></div>
      </div>
    </div>`;
}

function simulate(consumo, tna, minPct, months = 6) {
  let saldo = consumo;
  const rows = [];
  let totalInteres = 0;
  for (let m = 1; m <= months; m++) {
    const interes = saldo * (tna / 12);
    const pagoMinimo = Math.max(saldo * minPct, saldo > 0 ? Math.min(saldo, 5000) : 0);
    totalInteres += interes;
    saldo = Math.max(saldo + interes - pagoMinimo, 0);
    rows.push({ m, interes, pagoMinimo, saldo });
    if (saldo <= 0) break;
  }
  return { rows, totalInteres };
}

function simHtml(cardId, c) {
  const consumo = c.consumo_actual || 0;
  const tna     = c.tna_financiacion || 1.4;
  const { rows, totalInteres } = simulate(consumo, tna, 0.2);
  return `
    <div class="mt-2 p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 space-y-3">
      <p class="text-[10px] font-black text-rose-400 uppercase tracking-widest">Si solo pagás el mínimo (20%) cada mes</p>
      ${consumo <= 0 ? `<p class="text-xs text-slate-500">Esta tarjeta no tiene consumo cargado — actualizá el "Consumo actual" para simular.</p>` : `
      <div class="space-y-1.5 max-h-40 overflow-y-auto no-scrollbar">
        ${rows.map(r => `
          <div class="flex justify-between text-[11px] font-bold">
            <span class="text-slate-500">Mes ${r.m}</span>
            <span class="text-rose-400">+$${fmt(r.interes)} interés</span>
            <span class="text-slate-400">Saldo: $${fmt(r.saldo)}</span>
          </div>`).join('')}
      </div>
      <div class="pt-2 border-t border-rose-500/20 flex justify-between items-center">
        <span class="text-[10px] font-bold text-slate-400 uppercase">Interés total pagado</span>
        <span class="text-base font-black text-rose-400">$${fmt(totalInteres)}</span>
      </div>
      <p class="text-[10px] text-slate-500 leading-relaxed">Es una estimación con TNA fija — tu banco puede aplicar intereses punitorios adicionales si te atrasás en el pago mínimo.</p>
      `}
    </div>`;
}

export const CreditCards = {
  name: 'credit-cards',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="cc-root">
      <div class="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-3xl font-black text-white tracking-tight">Tarjetas de Crédito</h1>
          <p class="text-slate-500 text-sm mt-1">Guardamos solo el alias, banco, marca y los últimos 4 dígitos — nunca el número completo</p>
        </div>
        <button id="btn-add-card" class="px-6 py-3 rounded-2xl bg-premium-accent text-premium-dark font-black text-sm hover:opacity-90 transition-opacity">+ Agregar Tarjeta</button>
      </div>

      <div id="cc-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"></div>
      <div id="cc-empty" class="hidden py-20 text-center text-slate-600">
        <div class="text-5xl mb-4">💳</div>
        <p class="font-bold text-slate-400">Todavía no cargaste ninguna tarjeta</p>
      </div>

      <!-- Modal -->
      <div id="cc-modal" class="fixed inset-0 z-[200] hidden items-center justify-center p-4">
        <div id="cc-modal-backdrop" class="absolute inset-0" style="background:rgba(5,5,15,0.92);backdrop-filter:blur(16px)"></div>
        <div class="glass-card w-full max-w-md rounded-[2.5rem] relative z-10 p-8 space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar">
          <h3 class="text-xl font-black text-white mb-2">Nueva Tarjeta</h3>

          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Alias</label>
            <input id="cc-nombre" type="text" maxlength="40" placeholder="Ej: Visa Sueldo" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
          </div>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Banco</label>
            <input id="cc-banco" type="text" maxlength="40" placeholder="Ej: Banco Galicia" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Marca</label>
              <select id="cc-marca" class="w-full bg-white/5 border border-white/10 px-3 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
                ${BRANDS.map(b => `<option value="${b.id}" class="bg-slate-900">${b.name}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Últimos 4 dígitos</label>
              <input id="cc-ultimos4" type="text" inputmode="numeric" maxlength="4" placeholder="1234" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Límite total</label>
              <input id="cc-limite" type="number" min="0" placeholder="500000" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
            </div>
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Día de cierre</label>
              <input id="cc-cierre" type="number" min="1" max="31" placeholder="15" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Consumo actual</label>
              <input id="cc-consumo" type="number" min="0" placeholder="0" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
            </div>
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">TNA financiación</label>
              <input id="cc-tna" type="number" min="0" max="500" placeholder="140" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-premium-accent">
            </div>
          </div>
          <p id="cc-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5"></p>

          <div class="flex flex-col gap-2 pt-2">
            <button id="btn-save-card" class="w-full py-4 rounded-2xl bg-premium-accent text-premium-dark font-black">Guardar Tarjeta</button>
            <button id="btn-close-cc-modal" class="w-full py-3 text-slate-500 font-bold text-sm hover:text-white transition-colors">Cancelar</button>
          </div>
        </div>
      </div>
    </div>`,

  afterRender: () => {
    const auth  = getAuth();
    const modal = document.getElementById('cc-modal');
    const errorEl = document.getElementById('cc-error');

    const render = () => {
      const items = Object.entries(store.state?.creditCards || {});
      const grid  = document.getElementById('cc-grid');
      const empty = document.getElementById('cc-empty');
      if (!items.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
      empty.classList.add('hidden');
      grid.innerHTML = items.map(([id, c]) => cardTile(id, c)).join('');
      gsap.fromTo('.card-tile', { opacity: 0, y: 15 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out' });
    };

    const openModal = () => {
      ['cc-nombre','cc-banco','cc-ultimos4','cc-limite','cc-cierre','cc-consumo','cc-tna'].forEach(id => {
        const el = document.getElementById(id); if (el) el.value = '';
      });
      errorEl.classList.add('hidden');
      modal.style.display = 'flex';
      gsap.fromTo('#cc-modal .glass-card', { opacity: 0, scale: 0.95, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    };
    const closeModal = () => {
      gsap.to('#cc-modal .glass-card', { opacity: 0, scale: 0.95, y: 10, duration: 0.2, onComplete: () => modal.style.display = 'none' });
    };

    document.getElementById('btn-add-card')?.addEventListener('click', openModal);
    document.getElementById('btn-close-cc-modal')?.addEventListener('click', closeModal);
    document.getElementById('cc-modal-backdrop')?.addEventListener('click', closeModal);

    document.getElementById('btn-save-card')?.addEventListener('click', async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const nombre  = document.getElementById('cc-nombre').value.trim();
      const banco   = document.getElementById('cc-banco').value.trim();
      const marca   = document.getElementById('cc-marca').value;
      const ult4    = document.getElementById('cc-ultimos4').value.trim();
      const limite  = parseFloat(document.getElementById('cc-limite').value) || 0;
      const cierre  = parseInt(document.getElementById('cc-cierre').value, 10);
      const consumo = parseFloat(document.getElementById('cc-consumo').value) || 0;
      const tnaPct  = parseFloat(document.getElementById('cc-tna').value);

      const showErr = (msg) => { errorEl.textContent = msg; errorEl.classList.remove('hidden'); };
      if (!nombre || !banco) return showErr('Completá el alias y el banco.');
      if (!/^\d{4}$/.test(ult4)) return showErr('Los últimos 4 dígitos deben ser 4 números (sin el resto de la tarjeta).');
      if (!cierre || cierre < 1 || cierre > 31) return showErr('El día de cierre debe estar entre 1 y 31.');

      const key = push(ref(db, `users/${uid}/creditCards`)).key;
      await update(ref(db), {
        [`users/${uid}/creditCards/${key}`]: {
          Nombre: nombre,
          banco,
          marca,
          ultimos4: ult4,
          limite_total: limite,
          fecha_vencimiento: cierre,
          consumo_actual: consumo,
          tna_financiacion: (isFinite(tnaPct) && tnaPct > 0) ? tnaPct / 100 : 1.4,
          creadoEn: Date.now(),
        }
      });
      closeModal();
    });

    document.getElementById('cc-grid')?.addEventListener('click', async (e) => {
      const uid = auth.currentUser?.uid;

      const delBtn = e.target.closest('.btn-delete-card');
      if (delBtn && uid) {
        const ok = await confirmDialog({ title: 'Eliminar tarjeta', message: `¿Eliminar la tarjeta "${delBtn.dataset.name}"?` });
        if (ok) await remove(ref(db, `users/${uid}/creditCards/${delBtn.dataset.id}`));
        return;
      }

      const simBtn = e.target.closest('.btn-toggle-sim');
      if (simBtn) {
        const id  = simBtn.dataset.id;
        const box = document.querySelector(`.sim-box[data-sim-for="${id}"]`);
        const c   = store.state?.creditCards?.[id];
        if (!box || !c) return;
        if (box.classList.contains('hidden')) {
          box.innerHTML = simHtml(id, c);
          box.classList.remove('hidden');
          gsap.fromTo(box, { opacity: 0, height: 0 }, { opacity: 1, height: 'auto', duration: 0.3, ease: 'power2.out' });
        } else {
          box.classList.add('hidden');
        }
      }
    });

    const onUpdate = (e) => { if (!e.detail?.node || e.detail.node === 'creditCards') render(); };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onUpdate);
    }).observe(vc.parentElement || document.body, { childList: true });

    render();
  }
};
