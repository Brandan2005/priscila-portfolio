/**
 * Income.js
 * Módulo completo de registro de ingresos — GestorPMB
 * Vanilla JS · Tailwind v4 · GSAP · Firebase Realtime DB
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';

// ── Constantes ─────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { value: 'cat_sueldo',      label: '💼 Sueldo / Salario' },
  { value: 'cat_honorarios',  label: '📋 Honorarios / Freelance' },
  { value: 'cat_inversiones', label: '📈 Inversiones / Dividendos' },
  { value: 'cat_ventas',      label: '🛒 Ventas' },
  { value: 'cat_regalos',     label: '🎁 Regalos / Donaciones' },
  { value: 'cat_alquileres',  label: '🏠 Alquileres' },
  { value: 'cat_reembolsos',  label: '↩️ Reembolsos / Devoluciones' },
  { value: 'cat_otros',       label: '✦ Otros' },
];

const METHODS = [
  { value: 'cash',  label: 'Efectivo',     icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z"/></svg>` },
  { value: 'mp',    label: 'Mercado Pago', icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>` },
  { value: 'banks', label: 'Banco',         icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M3 6l9-3 9 3v2H3V6zm0 4h18M5 10v8m4-8v8m4-8v8m4-8v8M3 18h18"/></svg>` },
];

// ── Helpers ────────────────────────────────────────────────────────────────────
const todayISO = () => new Date().toISOString().split('T')[0];

const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 });

function renderRecentList(transactions) {
  const recents = Object.values(transactions || {})
    .filter(t => t.tipo === 'ingreso')
    .sort((a, b) => (b.fecha || 0) - (a.fecha || 0))
    .slice(0, 6);

  if (!recents.length) {
    return `
      <div class="flex flex-col items-center justify-center py-16 text-center">
        <div class="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 text-2xl">💸</div>
        <p class="font-bold text-slate-400">Sin ingresos recientes</p>
        <p class="text-xs text-slate-600 mt-1">Los registros aparecerán aquí</p>
      </div>`;
  }

  const catLabel = (id) => CATEGORIES.find(c => c.value === id)?.label?.replace(/^\S+\s/, '') || 'General';
  const methodLabel = (m) => METHODS.find(x => x.value === m)?.label || m;

  return recents.map(t => {
    const date = t.fecha ? new Date(t.fecha).toLocaleDateString('es-AR', { day:'2-digit', month:'short' }) : '—';
    return `
      <div class="income-item flex items-center gap-4 p-4 rounded-2xl bg-white/3 border border-white/5 hover:bg-white/5 transition-all">
        <div class="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-black text-sm">
          ${date.split(' ')[0]}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-white truncate">${escapeHtml(t.descripcion) || 'Sin descripción'}</p>
          <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wide mt-0.5">
            ${catLabel(t.id_categoria)} · ${methodLabel(t.metodo_pago)}
          </p>
        </div>
        <span class="text-emerald-400 font-black text-sm shrink-0">+$${fmt(t.Monto)}</span>
      </div>`;
  }).join('');
}

// ── Module ─────────────────────────────────────────────────────────────────────
export const Income = {
  name: 'income',
  protected: true,

  render: () => {
    const balances = store.state.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
    const transactions = store.state.transactions || {};

    return `
      <div class="text-slate-200 pb-20" id="income-root">

        <!-- Page Title -->
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-400">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
              </svg>
            </div>
            <h1 class="text-3xl font-black text-white tracking-tight">Ingreso de Dinero</h1>
          </div>
          <p class="text-slate-500 text-sm ml-13">Registrá un nuevo ingreso en tu economía personal</p>
        </div>

        <!-- Saldo quick-view -->
        <div class="grid grid-cols-3 gap-3 mb-8">
          ${METHODS.map(m => `
            <div class="glass-card rounded-2xl p-4 border border-white/5 text-center">
              <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">${m.label}</p>
              <p class="text-lg font-black text-white">$${fmt(balances[m.value])}</p>
            </div>`).join('')}
        </div>

        <!-- 2-col layout -->
        <div class="grid grid-cols-1 lg:grid-cols-5 gap-8">

          <!-- ── LEFT: Form ── -->
          <div class="lg:col-span-3" id="income-form-col">
            <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">

              <!-- Form header -->
              <div class="px-8 pt-8 pb-6 border-b border-white/5 bg-emerald-500/5">
                <h2 class="text-lg font-black text-white">Nuevo Ingreso</h2>
                <p class="text-xs text-slate-500 mt-0.5">Todos los campos marcados son requeridos</p>
              </div>

              <form id="income-form" class="px-8 py-7 space-y-6" novalidate>

                <!-- Monto -->
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Monto <span class="text-emerald-500">*</span>
                  </label>
                  <div class="relative">
                    <span class="absolute left-5 top-1/2 -translate-y-1/2 text-3xl font-black text-slate-600 pointer-events-none select-none">$</span>
                    <input
                      id="income-amount"
                      name="amount"
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      class="w-full bg-white/5 border border-white/10 pl-12 pr-5 py-5 rounded-2xl text-3xl font-black text-white focus:outline-none focus:border-emerald-500/60 transition-colors placeholder-slate-700"
                      placeholder="0,00"
                    >
                  </div>
                </div>

                <!-- Fecha + Categoría row -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <!-- Fecha -->
                  <div>
                    <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                      Fecha <span class="text-emerald-500">*</span>
                    </label>
                    <input
                      id="income-date"
                      name="date"
                      type="date"
                      required
                      value="${todayISO()}"
                      class="w-full bg-white/5 border border-white/10 px-5 py-4 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-emerald-500/60 transition-colors"
                    >
                  </div>

                  <!-- Categoría -->
                  <div>
                    <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                      Origen / Categoría <span class="text-emerald-500">*</span>
                    </label>
                    <select
                      id="income-category"
                      name="category"
                      required
                      class="w-full bg-white/5 border border-white/10 px-5 py-4 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-emerald-500/60 transition-colors appearance-none cursor-pointer"
                    >
                      ${CATEGORIES.map(c => `<option value="${c.value}" class="bg-slate-900">${c.label}</option>`).join('')}
                    </select>
                  </div>
                </div>

                <!-- Billetera de Destino -->
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                    Billetera de Destino <span class="text-emerald-500">*</span>
                  </label>
                  <div class="grid grid-cols-3 gap-3" id="income-method-selector">
                    ${METHODS.map(m => `
                      <button type="button" data-method="${m.value}"
                        class="income-method-btn py-4 px-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-2 bg-white/5 border-white/10 text-slate-400">
                        ${m.icon}
                        <span>${m.label}</span>
                        <span class="text-[9px] text-slate-600">$${fmt(balances[m.value])}</span>
                      </button>`).join('')}
                  </div>
                  <input type="hidden" id="income-method" name="method" value="cash">
                </div>

                <!-- Descripción -->
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    Descripción / Comentario
                  </label>
                  <input
                    id="income-desc"
                    name="description"
                    type="text"
                    maxlength="120"
                    class="w-full bg-white/5 border border-white/10 px-5 py-4 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-emerald-500/60 transition-colors placeholder-slate-700"
                    placeholder="Ej: Sueldo marzo, comisión venta, etc."
                  >
                </div>

                <!-- Error -->
                <p id="income-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl px-5 py-3"></p>

                <!-- Submit -->
                <button
                  type="submit"
                  id="income-submit"
                  class="w-full py-5 rounded-2xl font-black text-base text-white flex items-center justify-center gap-3 transition-all shadow-lg"
                  style="background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 8px 32px rgba(16,185,129,0.25)"
                >
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                  </svg>
                  Registrar Ingreso
                </button>

              </form>
            </div>
          </div>

          <!-- ── RIGHT: Recientes ── -->
          <div class="lg:col-span-2" id="income-list-col">
            <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl h-full">

              <div class="px-7 pt-7 pb-5 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h2 class="text-base font-black text-white">Últimos Ingresos</h2>
                  <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wide mt-0.5">Más recientes primero</p>
                </div>
                <div class="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-lg">↑</div>
              </div>

              <div id="income-recent-list" class="p-5 space-y-3">
                ${renderRecentList(transactions)}
              </div>
            </div>
          </div>

        </div>

        <!-- Toast -->
        <div id="income-toast"
          class="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-3 shadow-2xl pointer-events-none"
          style="opacity:0;background:rgba(16,185,129,0.15);border:1px solid rgba(16,185,129,0.3);color:#34d399">
          <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-width="2.5" d="M5 13l4 4L19 7"/>
          </svg>
          <span id="income-toast-msg">Ingreso registrado</span>
        </div>

      </div>
    `;
  },

  afterRender: () => {
    const auth = getAuth();

    // ── Method selector ──────────────────────────────────────────────────────
    let selectedMethod = 'cash';

    const selectMethod = (method) => {
      selectedMethod = method;
      document.getElementById('income-method').value = method;
      document.querySelectorAll('.income-method-btn').forEach(btn => {
        const active = btn.dataset.method === method;
        btn.style.background   = active ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.04)';
        btn.style.borderColor  = active ? 'rgba(16,185,129,0.4)'  : 'rgba(255,255,255,0.08)';
        btn.style.color        = active ? '#34d399' : '#64748b';
      });
    };

    // Activate cash by default
    selectMethod('cash');

    document.querySelectorAll('.income-method-btn').forEach(btn => {
      btn.addEventListener('click', () => selectMethod(btn.dataset.method));
    });

    // ── Toast ────────────────────────────────────────────────────────────────
    const showToast = (msg, error = false) => {
      const toast = document.getElementById('income-toast');
      const msgEl = document.getElementById('income-toast-msg');
      if (!toast || !msgEl) return;
      msgEl.textContent   = msg;
      toast.style.background   = error ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)';
      toast.style.borderColor  = error ? 'rgba(239,68,68,0.3)'  : 'rgba(16,185,129,0.3)';
      toast.style.color        = error ? '#f87171' : '#34d399';
      gsap.fromTo(toast,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out',
          onComplete: () => gsap.to(toast, { opacity: 0, y: 20, delay: 2.8, duration: 0.4 })
        }
      );
    };

    // ── Error helper ─────────────────────────────────────────────────────────
    const showError = (msg) => {
      const el = document.getElementById('income-error');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,0.5)' });
    };
    const clearError = () => document.getElementById('income-error')?.classList.add('hidden');

    // ── Form submit ──────────────────────────────────────────────────────────
    document.getElementById('income-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();

      const amountRaw = parseFloat(document.getElementById('income-amount')?.value);
      const dateVal   = document.getElementById('income-date')?.value;
      const category  = document.getElementById('income-category')?.value;
      const desc      = (document.getElementById('income-desc')?.value || '').trim();
      const submitBtn = document.getElementById('income-submit');

      // Validaciones
      if (!amountRaw || amountRaw <= 0) { showError('Ingresá un monto válido mayor a $0.'); return; }
      if (!dateVal)                      { showError('Seleccioná la fecha del ingreso.'); return; }
      if (!selectedMethod)               { showError('Elegí una billetera de destino.'); return; }

      const uid = auth.currentUser?.uid;
      if (!uid) { showError('Sesión expirada. Volvé a iniciar sesión.'); return; }

      // Loading
      const origHTML    = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
        </svg>
        Guardando...`;
      submitBtn.style.opacity = '0.8';

      try {
        const txRef  = push(ref(db, `users/${uid}/transactions`));
        const txKey  = txRef.key;
        const now    = new Date(dateVal).getTime() || Date.now();

        const cur       = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
        const newWallet = (cur[selectedMethod] || 0) + amountRaw;
        const newTotal  = (cur.total || 0) + amountRaw;

        const updates = {};

        // Transacción — propiedades estrictas del esquema DB
        updates[`users/${uid}/transactions/${txKey}`] = {
          tipo:          'ingreso',
          Monto:         amountRaw,
          fecha:         now,
          id_categoria:  category,
          metodo_pago:   selectedMethod,
          descripcion:   desc || CATEGORIES.find(c => c.value === category)?.label?.replace(/^\S+\s/, '') || 'Ingreso',
          isInstallment: false,
          creadoEn:      Date.now()
        };

        // Balances
        updates[`users/${uid}/balances/${selectedMethod}`] = newWallet;
        updates[`users/${uid}/balances/total`]             = newTotal;

        await update(ref(db), updates);
        // onValue en Firebase.js actualizará store y disparará storeUpdated

        // Reset form
        document.getElementById('income-amount').value = '';
        document.getElementById('income-desc').value   = '';
        document.getElementById('income-date').value   = todayISO();
        document.getElementById('income-category').selectedIndex = 0;
        selectMethod('cash');

        showToast(`✓ Ingreso de $${amountRaw.toLocaleString('es-AR')} registrado exitosamente`);

      } catch (err) {
        console.error('[Income] Error:', err);
        showError('Error al guardar. Revisá tu conexión e intentá de nuevo.');
      } finally {
        submitBtn.disabled      = false;
        submitBtn.innerHTML     = origHTML;
        submitBtn.style.opacity = '1';
      }
    });

    // ── Reactive update — refresh list when transactions change ──────────────
    const refreshList = (e) => {
      if (!e.detail?.node || e.detail.node === 'transactions' || e.detail.node === 'balances') {
        const listEl = document.getElementById('income-recent-list');
        if (listEl) {
          listEl.innerHTML = renderRecentList(store.state.transactions || {});
          gsap.fromTo('.income-item',
            { opacity: 0, x: -10 },
            { opacity: 1, x: 0, stagger: 0.05, duration: 0.3, ease: 'power2.out' }
          );
        }
        // Also update wallet balances in method buttons
        const b = store.state.balances || {};
        document.querySelectorAll('.income-method-btn').forEach(btn => {
          const span = btn.querySelector('span:last-child');
          if (span) span.textContent = `$${fmt(b[btn.dataset.method])}`;
        });
      }
    };
    window.addEventListener('storeUpdated', refreshList);

    // Cleanup on view change
    const vc = document.getElementById('view-container');
    if (vc) {
      new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.removedNodes.length) {
            window.removeEventListener('storeUpdated', refreshList);
          }
        }
      }).observe(vc.parentElement || document.body, { childList: true });
    }

    // ── GSAP entrance animations ─────────────────────────────────────────────
    gsap.fromTo('#income-form-col',
      { opacity: 0, x: -30 },
      { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' }
    );
    gsap.fromTo('#income-list-col',
      { opacity: 0, x: 30 },
      { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', delay: 0.15 }
    );
    gsap.fromTo('.income-item',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out', delay: 0.3 }
    );
  }
};
