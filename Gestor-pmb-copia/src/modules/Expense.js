/**
 * Expense.js — Módulo de Registro de Gastos
 * GestorPMB · Vanilla JS · Tailwind v4 · GSAP · Firebase
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';

// ── Config ─────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { value: 'cat_super',      label: '🛒 Supermercado' },
  { value: 'cat_transporte', label: '🚗 Transporte' },
  { value: 'cat_ocio',       label: '🎬 Ocio / Entretenimiento' },
  { value: 'cat_servicios',  label: '💡 Servicios / Facturas' },
  { value: 'cat_salud',      label: '💊 Salud / Farmacia' },
  { value: 'cat_ropa',       label: '👕 Indumentaria' },
  { value: 'cat_educacion',  label: '📚 Educación' },
  { value: 'cat_restaurante',label: '🍽️ Restaurante / Delivery' },
  { value: 'cat_viajes',     label: '✈️ Viajes / Hotel' },
  { value: 'cat_varios',     label: '✦ Varios' },
];

const WALLET_METHODS = [
  { value: 'cash',  label: 'Efectivo',     icon: '💵' },
  { value: 'mp',    label: 'Mercado Pago', icon: '📱' },
  { value: 'banks', label: 'Banco/Débito', icon: '🏦' },
];

const todayISO = () => new Date().toISOString().split('T')[0];
const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 });
const catLabel = (id) => CATEGORIES.find(c => c.value === id)?.label?.replace(/^\S+\s/, '') || 'Gasto';

function renderRecentList(transactions) {
  const items = Object.values(transactions || {})
    .filter(t => t.tipo === 'egreso')
    .sort((a, b) => (b.fecha || 0) - (a.fecha || 0))
    .slice(0, 6);

  if (!items.length) return `
    <div class="flex flex-col items-center justify-center py-16 text-center">
      <div class="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 text-2xl">🧾</div>
      <p class="font-bold text-slate-400">Sin gastos recientes</p>
      <p class="text-xs text-slate-600 mt-1">Los registros aparecerán aquí</p>
    </div>`;

  return items.map(t => {
    const date = t.fecha ? new Date(t.fecha).toLocaleDateString('es-AR', { day:'2-digit', month:'short' }) : '—';
    const isCredit = t.isInstallment;
    return `
      <div class="expense-item flex items-center gap-4 p-4 rounded-2xl bg-white/3 border border-white/5 hover:bg-white/5 transition-all">
        <div class="w-10 h-10 shrink-0 rounded-xl ${isCredit ? 'bg-violet-500/10 text-violet-400' : 'bg-rose-500/10 text-rose-400'} flex items-center justify-center font-black text-sm">
          ${date.split(' ')[0]}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-white truncate">${escapeHtml(t.descripcion) || 'Sin descripción'}</p>
          <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wide mt-0.5">
            ${catLabel(t.id_categoria)} · ${isCredit ? '💳 Crédito' : t.metodo_pago}
            ${isCredit && t.installmentData ? ` · Cuota ${t.installmentData.cuota_actual}/${t.installmentData.cuotas_totales}` : ''}
          </p>
        </div>
        <span class="${isCredit ? 'text-violet-400' : 'text-rose-400'} font-black text-sm shrink-0">
          -$${fmt(t.Monto)}
        </span>
      </div>`;
  }).join('');
}

// ── Module ─────────────────────────────────────────────────────────────────────
export const Expense = {
  name: 'expense',
  protected: true,

  render: () => {
    const balances = store.state.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
    const transactions = store.state.transactions || {};

    return `
      <div class="text-slate-200 pb-20" id="expense-root">

        <!-- Title -->
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-2xl bg-rose-500/15 flex items-center justify-center text-rose-400">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M20 12H4"/></svg>
            </div>
            <h1 class="text-3xl font-black text-white tracking-tight">Carga de Gastos</h1>
          </div>
          <p class="text-slate-500 text-sm">Registrá un nuevo egreso o gasto con tarjeta</p>
        </div>

        <!-- Balance Pills -->
        <div class="grid grid-cols-3 gap-3 mb-8">
          ${WALLET_METHODS.map(m => `
            <div class="glass-card rounded-2xl p-4 border border-white/5 text-center">
              <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">${m.label}</p>
              <p class="text-lg font-black text-white" id="exp-bal-${m.value}">$${fmt(balances[m.value])}</p>
            </div>`).join('')}
        </div>

        <!-- 2-col layout -->
        <div class="grid grid-cols-1 lg:grid-cols-5 gap-8">

          <!-- LEFT: Form -->
          <div class="lg:col-span-3" id="expense-form-col">
            <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">

              <div class="px-8 pt-8 pb-6 border-b border-white/5 bg-rose-500/5">
                <h2 class="text-lg font-black text-white">Nuevo Gasto</h2>
                <p class="text-xs text-slate-500 mt-0.5">Los campos marcados con * son requeridos</p>
              </div>

              <form id="expense-form" class="px-8 py-7 space-y-6" novalidate>

                <!-- Monto -->
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Monto <span class="text-rose-500">*</span></label>
                  <div class="relative">
                    <span class="absolute left-5 top-1/2 -translate-y-1/2 text-3xl font-black text-slate-600 pointer-events-none">$</span>
                    <input id="exp-amount" type="number" min="0.01" step="0.01" required
                      class="w-full bg-white/5 border border-white/10 pl-12 pr-5 py-5 rounded-2xl text-3xl font-black text-white focus:outline-none focus:border-rose-500/60 transition-colors placeholder-slate-700"
                      placeholder="0,00">
                  </div>
                </div>

                <!-- Fecha + Categoría -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Fecha <span class="text-rose-500">*</span></label>
                    <input id="exp-date" type="date" value="${todayISO()}" required
                      class="w-full bg-white/5 border border-white/10 px-5 py-4 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-rose-500/60 transition-colors">
                  </div>
                  <div>
                    <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Categoría <span class="text-rose-500">*</span></label>
                    <select id="exp-category" required
                      class="w-full bg-white/5 border border-white/10 px-5 py-4 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-rose-500/60 transition-colors appearance-none cursor-pointer">
                      ${CATEGORIES.map(c => `<option value="${c.value}" class="bg-slate-900">${c.label}</option>`).join('')}
                    </select>
                  </div>
                </div>

                <!-- Descripción -->
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Descripción</label>
                  <input id="exp-desc" type="text" maxlength="120"
                    class="w-full bg-white/5 border border-white/10 px-5 py-4 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-rose-500/60 transition-colors placeholder-slate-700"
                    placeholder="Ej: Compra en Disco, nafta, streaming...">
                </div>

                <!-- Método de Pago -->
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Método de Pago <span class="text-rose-500">*</span></label>
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-3" id="exp-method-selector">
                    ${WALLET_METHODS.map(m => `
                      <button type="button" data-method="${m.value}" class="exp-method-btn py-4 px-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-2 bg-white/5 border-white/10 text-slate-400">
                        <span class="text-xl">${m.icon}</span>
                        <span>${m.label}</span>
                      </button>`).join('')}
                    <button type="button" data-method="credit" class="exp-method-btn py-4 px-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-2 bg-white/5 border-white/10 text-slate-400">
                      <span class="text-xl">💳</span>
                      <span>Tarjeta Crédito</span>
                    </button>
                  </div>
                  <input type="hidden" id="exp-method" value="cash">
                </div>

                <!-- Credit Block (hidden by default) -->
                <div id="credit-block" class="overflow-hidden rounded-2xl border border-violet-500/20 bg-violet-500/5" style="max-height:0;opacity:0">
                  <div class="p-5 space-y-4">
                    <p class="text-xs font-black text-violet-400 uppercase tracking-widest">📋 Detalle de Cuotas</p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Banco / Tarjeta</label>
                        <input id="exp-bank" type="text" maxlength="40"
                          class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm font-semibold text-white focus:outline-none focus:border-violet-500/60 transition-colors placeholder-slate-700"
                          placeholder="Ej: Visa Galicia, Mastercard...">
                      </div>
                      <div>
                        <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Cuotas Totales</label>
                        <input id="exp-installments" type="number" min="1" max="60" value="1"
                          class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-violet-500/60 transition-colors">
                      </div>
                      <div>
                        <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Cuota Actual</label>
                        <input id="exp-installment-current" type="number" min="1" max="60" value="1"
                          class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-violet-500/60 transition-colors">
                      </div>
                      <div>
                        <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Valor por Cuota</label>
                        <input id="exp-installment-value" type="number" min="0.01" step="0.01"
                          class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-violet-500/60 transition-colors"
                          placeholder="Auto-calculado">
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Error -->
                <p id="expense-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl px-5 py-3"></p>

                <!-- Submit -->
                <button type="submit" id="expense-submit"
                  class="w-full py-5 rounded-2xl font-black text-base text-white flex items-center justify-center gap-3 transition-all shadow-lg"
                  style="background:linear-gradient(135deg,#ef4444,#dc2626);box-shadow:0 8px 32px rgba(239,68,68,0.25)">
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M20 12H4"/></svg>
                  Registrar Gasto
                </button>

              </form>
            </div>
          </div>

          <!-- RIGHT: Recent -->
          <div class="lg:col-span-2" id="expense-list-col">
            <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl h-full">
              <div class="px-7 pt-7 pb-5 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h2 class="text-base font-black text-white">Últimos Gastos</h2>
                  <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wide mt-0.5">Más recientes primero</p>
                </div>
                <div class="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 text-lg">↓</div>
              </div>
              <div id="expense-recent-list" class="p-5 space-y-3">
                ${renderRecentList(transactions)}
              </div>
            </div>
          </div>

        </div>

        <!-- Toast -->
        <div id="expense-toast"
          class="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-3 shadow-2xl pointer-events-none"
          style="opacity:0;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171">
          <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
          <span id="expense-toast-msg">Gasto registrado</span>
        </div>

      </div>`;
  },

  afterRender: () => {
    const auth = getAuth();
    let selectedMethod = 'cash';

    // ── Method selector ──────────────────────────────────────────────────────
    const creditBlock = document.getElementById('credit-block');

    const selectMethod = (method) => {
      selectedMethod = method;
      document.getElementById('exp-method').value = method;

      document.querySelectorAll('.exp-method-btn').forEach(btn => {
        const active = btn.dataset.method === method;
        const isCredit = method === 'credit';
        const color = isCredit ? '139,92,246' : '239,68,68';
        btn.style.background  = active ? `rgba(${color},0.12)` : 'rgba(255,255,255,0.04)';
        btn.style.borderColor = active ? `rgba(${color},0.4)`  : 'rgba(255,255,255,0.08)';
        btn.style.color       = active ? (isCredit ? '#a78bfa' : '#f87171') : '#64748b';
      });

      // Show/hide credit block
      if (method === 'credit') {
        const fullH = creditBlock.scrollHeight || 260;
        gsap.to(creditBlock, { maxHeight: fullH + 40, opacity: 1, duration: 0.4, ease: 'power2.out' });
      } else {
        gsap.to(creditBlock, { maxHeight: 0, opacity: 0, duration: 0.3, ease: 'power2.in' });
      }
    };

    selectMethod('cash');

    document.querySelectorAll('.exp-method-btn').forEach(btn =>
      btn.addEventListener('click', () => selectMethod(btn.dataset.method))
    );

    // Auto-calculate cuota value
    const calcInstallment = () => {
      const amount = parseFloat(document.getElementById('exp-amount')?.value) || 0;
      const total  = parseInt(document.getElementById('exp-installments')?.value) || 1;
      const valEl  = document.getElementById('exp-installment-value');
      if (valEl && amount > 0 && total > 0) valEl.value = (amount / total).toFixed(2);
    };
    document.getElementById('exp-amount')?.addEventListener('input', calcInstallment);
    document.getElementById('exp-installments')?.addEventListener('input', calcInstallment);

    // ── Toast ────────────────────────────────────────────────────────────────
    const showToast = (msg, error = false) => {
      const toast = document.getElementById('expense-toast');
      const msgEl = document.getElementById('expense-toast-msg');
      if (!toast || !msgEl) return;
      msgEl.textContent     = msg;
      toast.style.background  = error ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)';
      toast.style.borderColor = error ? 'rgba(239,68,68,0.3)'  : 'rgba(16,185,129,0.3)';
      toast.style.color       = error ? '#f87171' : '#34d399';
      gsap.fromTo(toast,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out',
          onComplete: () => gsap.to(toast, { opacity: 0, y: 20, delay: 2.8, duration: 0.4 }) }
      );
    };

    // ── Error ────────────────────────────────────────────────────────────────
    const showError = (msg) => {
      const el = document.getElementById('expense-error');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,0.5)' });
    };
    const clearError = () => document.getElementById('expense-error')?.classList.add('hidden');

    // ── Form submit ──────────────────────────────────────────────────────────
    document.getElementById('expense-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();

      const amountRaw = parseFloat(document.getElementById('exp-amount')?.value);
      const dateVal   = document.getElementById('exp-date')?.value;
      const category  = document.getElementById('exp-category')?.value;
      const desc      = (document.getElementById('exp-desc')?.value || '').trim();
      const submitBtn = document.getElementById('expense-submit');
      const isCredit  = selectedMethod === 'credit';

      if (!amountRaw || amountRaw <= 0) { showError('Ingresá un monto válido mayor a $0.'); return; }
      if (!dateVal)                      { showError('Seleccioná la fecha del gasto.'); return; }

      const uid = auth.currentUser?.uid;
      if (!uid) { showError('Sesión expirada. Volvé a iniciar sesión.'); return; }

      // Validate wallet balance for non-credit payments
      if (!isCredit) {
        const walletBalance = store.state?.balances?.[selectedMethod] || 0;
        if (amountRaw > walletBalance) {
          showError(`Saldo insuficiente en ${selectedMethod} ($${fmt(walletBalance)}). Usá otra billetera o crédito.`);
          return;
        }
      }

      // Loading
      const origHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Guardando...`;
      submitBtn.style.opacity = '0.8';

      try {
        const txRef = push(ref(db, `users/${uid}/transactions`));
        const txKey = txRef.key;
        const now   = new Date(dateVal).getTime() || Date.now();
        const updates = {};

        // Transaction record
        const txData = {
          tipo:          'egreso',
          Monto:         amountRaw,
          fecha:         now,
          id_categoria:  category,
          metodo_pago:   selectedMethod,
          descripcion:   desc || catLabel(category),
          isInstallment: isCredit,
          creadoEn:      Date.now()
        };

        if (isCredit) {
          txData.installmentData = {
            banco:          (document.getElementById('exp-bank')?.value || '').trim() || 'Tarjeta',
            cuotas_totales: parseInt(document.getElementById('exp-installments')?.value) || 1,
            cuota_actual:   parseInt(document.getElementById('exp-installment-current')?.value) || 1,
            valor_cuota:    parseFloat(document.getElementById('exp-installment-value')?.value) || amountRaw
          };
        }

        updates[`users/${uid}/transactions/${txKey}`] = txData;

        // Only deduct from balances for non-credit payments
        if (!isCredit) {
          const cur = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
          updates[`users/${uid}/balances/${selectedMethod}`] = (cur[selectedMethod] || 0) - amountRaw;
          updates[`users/${uid}/balances/total`]             = (cur.total || 0) - amountRaw;
        }

        await update(ref(db), updates);
        // onValue en Firebase.js dispara storeUpdated → reactivity

        // Reset form
        document.getElementById('exp-amount').value  = '';
        document.getElementById('exp-desc').value    = '';
        document.getElementById('exp-date').value    = todayISO();
        document.getElementById('exp-category').selectedIndex = 0;
        if (isCredit) {
          document.getElementById('exp-bank').value = '';
          document.getElementById('exp-installments').value = '1';
          document.getElementById('exp-installment-current').value = '1';
          document.getElementById('exp-installment-value').value = '';
        }
        selectMethod('cash');

        showToast(
          isCredit
            ? `✓ Gasto en cuotas de $${amountRaw.toLocaleString('es-AR')} registrado`
            : `✓ Gasto de $${amountRaw.toLocaleString('es-AR')} registrado`
        );

      } catch (err) {
        console.error('[Expense] Error:', err);
        showError('Error al guardar. Revisá tu conexión e intentá de nuevo.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHTML;
        submitBtn.style.opacity = '1';
      }
    });

    // ── Reactive list refresh ────────────────────────────────────────────────
    const refreshList = (e) => {
      if (!e.detail?.node || ['transactions','balances'].includes(e.detail.node)) {
        const listEl = document.getElementById('expense-recent-list');
        if (listEl) {
          listEl.innerHTML = renderRecentList(store.state.transactions || {});
          gsap.fromTo('.expense-item', { opacity: 0, x: 10 }, { opacity: 1, x: 0, stagger: 0.05, duration: 0.3, ease: 'power2.out' });
        }
        // Update balance pills
        const b = store.state.balances || {};
        WALLET_METHODS.forEach(m => {
          const el = document.getElementById(`exp-bal-${m.value}`);
          if (el) el.textContent = `$${fmt(b[m.value])}`;
        });
      }
    };
    window.addEventListener('storeUpdated', refreshList);

    // Cleanup on view change
    const vc = document.getElementById('view-container');
    if (vc) {
      new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.removedNodes.length) window.removeEventListener('storeUpdated', refreshList);
        }
      }).observe(vc.parentElement || document.body, { childList: true });
    }

    // ── GSAP entrance ────────────────────────────────────────────────────────
    gsap.fromTo('#expense-form-col', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' });
    gsap.fromTo('#expense-list-col', { opacity: 0, x: 30  }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', delay: 0.15 });
    gsap.fromTo('.expense-item',     { opacity: 0, y: 10  }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out', delay: 0.3 });
  }
};
