/**
 * Loans.js — Préstamos
 * Tracker flexible: cargás cuánto pediste y a qué banco, y vas registrando
 * los pagos que realmente hacés (no siempre son la cuota "ideal" — a veces
 * se paga de más, a veces solo el mínimo). El saldo pendiente se actualiza
 * con cada pago que cargues.
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update, remove } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { confirmDialog, showAlert } from '../utils/dialogs.js';

const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const METHOD_LABELS = { cash: 'Efectivo', mp: 'Mercado Pago', banks: 'Banco' };

function loanCard(id, l) {
  const capital = l.capital_inicial || 0;
  const saldo   = Math.max(l.saldo_pendiente || 0, 0);
  const pagado  = capital - saldo;
  const pct     = capital > 0 ? Math.min((pagado / capital) * 100, 100) : 0;
  const saldado = saldo <= 0;
  const proxFecha = l.proximaFechaPago ? new Date(l.proximaFechaPago).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }) : null;

  return `
    <div class="loan-card glass-card rounded-[2rem] p-6 border ${saldado ? 'border-emerald-500/30' : 'border-white/5'} flex flex-col gap-4">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-base font-black text-white truncate">${escapeHtml(l.descripcion) || 'Préstamo'}</p>
          <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">${escapeHtml(l.banco) || 'Sin banco especificado'}</p>
        </div>
        <button class="btn-delete-loan text-slate-500 hover:text-rose-400 transition-colors shrink-0" data-id="${id}">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>

      <div>
        <div class="flex justify-between items-end mb-1.5">
          <p class="text-[10px] font-bold text-slate-400 uppercase">${saldado ? '🎉 Saldado' : `Pagaste $${fmt(pagado)}`}</p>
          <p class="text-xs font-black text-white">${pct.toFixed(0)}%</p>
        </div>
        <div class="h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div class="h-full ${saldado ? 'bg-emerald-500' : 'bg-amber-500'} rounded-full transition-all" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <p class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Capital Inicial</p>
          <p class="text-sm font-black text-white">$${fmt(capital)}</p>
        </div>
        <div class="text-right">
          <p class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Saldo Pendiente</p>
          <p class="text-sm font-black ${saldado ? 'text-emerald-400' : 'text-rose-400'}">$${fmt(saldo)}</p>
        </div>
      </div>

      ${l.tna ? `<p class="text-[10px] text-slate-500">TNA informada: <span class="font-bold text-slate-300">${l.tna}%</span></p>` : ''}

      <div class="flex items-center justify-between pt-1">
        <label class="text-[9px] font-bold text-slate-500 uppercase">Próximo pago estimado</label>
        <input type="date" class="loan-next-date bg-white/5 border border-white/10 px-2 py-1.5 rounded-lg text-[10px] font-bold text-white focus:outline-none focus:border-amber-500/60" data-id="${id}" value="${l.proximaFechaPago ? new Date(l.proximaFechaPago).toISOString().slice(0, 10) : ''}">
      </div>

      ${!saldado ? `
      <div class="flex gap-2 pt-2 border-t border-white/5">
        <input type="number" min="1" step="1" placeholder="Monto del pago" class="loan-pay-input flex-1 bg-white/5 border border-white/10 px-3 py-2.5 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-amber-500/60">
        <select class="loan-pay-method bg-white/5 border border-white/10 px-2 py-2.5 rounded-xl text-xs font-bold text-white focus:outline-none">
          <option value="cash" class="bg-slate-900">Efectivo</option>
          <option value="mp" class="bg-slate-900">Mercado Pago</option>
          <option value="banks" class="bg-slate-900" selected>Banco</option>
        </select>
        <button class="btn-register-payment px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-premium-dark font-black text-xs" data-id="${id}">Pagar</button>
      </div>` : ''}
    </div>`;
}

export const Loans = {
  name: 'loans',
  protected: true,

  render: () => `
    <div class="text-slate-200 pb-20" id="loans-root">
      <div class="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-400">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <h1 class="text-3xl font-black text-white tracking-tight">Préstamos</h1>
          </div>
          <p class="text-slate-500 text-sm">Cargá lo que pediste y andá registrando lo que vayas pagando, a tu ritmo</p>
        </div>
        <button id="btn-add-loan" class="px-6 py-3 rounded-2xl bg-amber-500 text-premium-dark font-black text-sm hover:opacity-90 transition-opacity">+ Nuevo Préstamo</button>
      </div>

      <div id="loans-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"></div>
      <div id="loans-empty" class="hidden py-20 text-center text-slate-600">
        <div class="text-5xl mb-4">🤝</div>
        <p class="font-bold text-slate-400">No tenés préstamos cargados</p>
      </div>

      <!-- Modal: nuevo préstamo -->
      <div id="loan-modal" class="fixed inset-0 z-[200] hidden items-center justify-center p-4">
        <div id="loan-modal-backdrop" class="absolute inset-0" style="background:rgba(5,5,15,0.92);backdrop-filter:blur(16px)"></div>
        <div class="glass-card w-full max-w-md rounded-[2.5rem] relative z-10 p-8 space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar">
          <h3 class="text-xl font-black text-white mb-2">Nuevo Préstamo</h3>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Descripción</label>
            <input id="loan-desc" type="text" maxlength="60" placeholder="Ej: Arreglo del auto" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-amber-500/60">
          </div>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Banco / Entidad</label>
            <input id="loan-banco" type="text" maxlength="40" placeholder="Ej: Banco Galicia, Ualá..." class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-amber-500/60">
          </div>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Capital solicitado</label>
            <input id="loan-capital" type="number" min="1" placeholder="500000" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-amber-500/60">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">TNA (%, opcional)</label>
              <input id="loan-tna" type="number" min="0" placeholder="65" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-amber-500/60">
            </div>
            <div>
              <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Próximo pago (opcional)</label>
              <input id="loan-next-date" type="date" class="w-full bg-white/5 border border-white/10 px-3 py-3 rounded-xl text-white font-semibold focus:outline-none focus:border-amber-500/60">
            </div>
          </div>
          <p id="loan-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5"></p>
          <div class="flex flex-col gap-2 pt-2">
            <button id="btn-save-loan" class="w-full py-4 rounded-2xl bg-amber-500 text-premium-dark font-black">Guardar Préstamo</button>
            <button id="btn-close-loan-modal" class="w-full py-3 text-slate-500 font-bold text-sm hover:text-white transition-colors">Cancelar</button>
          </div>
        </div>
      </div>
    </div>`,

  afterRender: () => {
    const auth  = getAuth();
    const modal = document.getElementById('loan-modal');
    const errorEl = document.getElementById('loan-error');

    const render = () => {
      const items = Object.entries(store.state?.loans || {});
      const grid  = document.getElementById('loans-grid');
      const empty = document.getElementById('loans-empty');
      if (!items.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
      empty.classList.add('hidden');
      grid.innerHTML = items.map(([id, l]) => loanCard(id, l)).join('');
      gsap.fromTo('.loan-card', { opacity: 0, y: 15 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out' });
    };

    const openModal = () => {
      ['loan-desc','loan-banco','loan-capital','loan-tna','loan-next-date'].forEach(id => {
        const el = document.getElementById(id); if (el) el.value = '';
      });
      errorEl.classList.add('hidden');
      modal.style.display = 'flex';
      gsap.fromTo('#loan-modal .glass-card', { opacity: 0, scale: 0.95, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    };
    const closeModal = () => {
      gsap.to('#loan-modal .glass-card', { opacity: 0, scale: 0.95, y: 10, duration: 0.2, onComplete: () => modal.style.display = 'none' });
    };

    document.getElementById('btn-add-loan')?.addEventListener('click', openModal);
    document.getElementById('btn-close-loan-modal')?.addEventListener('click', closeModal);
    document.getElementById('loan-modal-backdrop')?.addEventListener('click', closeModal);

    document.getElementById('btn-save-loan')?.addEventListener('click', async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const descripcion = document.getElementById('loan-desc').value.trim();
      const banco    = document.getElementById('loan-banco').value.trim();
      const capital  = parseFloat(document.getElementById('loan-capital').value);
      const tna      = parseFloat(document.getElementById('loan-tna').value);
      const nextDate = document.getElementById('loan-next-date').value;

      const showErr = (msg) => { errorEl.textContent = msg; errorEl.classList.remove('hidden'); };
      if (!capital || capital <= 0) return showErr('Ingresá un capital válido.');

      const key = push(ref(db, `users/${uid}/loans`)).key;
      await update(ref(db), {
        [`users/${uid}/loans/${key}`]: {
          descripcion: descripcion || 'Préstamo',
          banco: banco || '',
          capital_inicial: capital,
          saldo_pendiente: capital,
          tna: isFinite(tna) && tna > 0 ? tna : null,
          proximaFechaPago: nextDate ? new Date(nextDate).getTime() : null,
          creadoEn: Date.now(),
        }
      });
      closeModal();
    });

    document.getElementById('loans-grid')?.addEventListener('click', async (e) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const delBtn = e.target.closest('.btn-delete-loan');
      if (delBtn) {
        const ok = await confirmDialog({ title: 'Eliminar préstamo', message: '¿Seguro que querés borrar este préstamo? Esta acción no se puede deshacer.' });
        if (ok) await remove(ref(db, `users/${uid}/loans/${delBtn.dataset.id}`));
        return;
      }

      const payBtn = e.target.closest('.btn-register-payment');
      if (payBtn) {
        const id   = payBtn.dataset.id;
        const card = payBtn.closest('.loan-card');
        const amountInput  = card.querySelector('.loan-pay-input');
        const methodSelect = card.querySelector('.loan-pay-method');
        const monto  = parseFloat(amountInput.value);
        const method = methodSelect.value;

        if (!monto || monto <= 0) { amountInput.focus(); return; }
        const walletBalance = store.state?.balances?.[method] || 0;
        if (monto > walletBalance) { showAlert(`Saldo insuficiente en ${METHOD_LABELS[method]} ($${fmt(walletBalance)}).`, 'error'); return; }

        const loan = store.state?.loans?.[id];
        if (!loan) return;

        const nuevoSaldo = Math.max((loan.saldo_pendiente || 0) - monto, 0);
        const cur = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
        const txKey = push(ref(db, `users/${uid}/transactions`)).key;

        await update(ref(db), {
          [`users/${uid}/loans/${id}/saldo_pendiente`]: nuevoSaldo,
          [`users/${uid}/balances/${method}`]: (cur[method] || 0) - monto,
          [`users/${uid}/balances/total`]: (cur.total || 0) - monto,
          [`users/${uid}/transactions/${txKey}`]: {
            tipo: 'egreso',
            Monto: monto,
            descripcion: `Pago préstamo: ${loan.descripcion || loan.banco || 'Préstamo'}`,
            metodo_pago: method,
            id_categoria: 'cat_prestamos',
            isInstallment: false,
            fecha: Date.now(),
            creadoEn: Date.now(),
          }
        });
        showAlert(nuevoSaldo <= 0 ? '🎉 ¡Préstamo saldado!' : `Pago de $${fmt(monto)} registrado`, 'success');
      }
    });

    // Próximo pago estimado — se guarda solo, sin botón aparte
    document.getElementById('loans-grid')?.addEventListener('change', async (e) => {
      const input = e.target.closest('.loan-next-date');
      if (!input) return;
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      await update(ref(db), {
        [`users/${uid}/loans/${input.dataset.id}/proximaFechaPago`]: input.value ? new Date(input.value).getTime() : null,
      });
    });

    const onUpdate = (e) => { if (!e.detail?.node || e.detail.node === 'loans') render(); };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onUpdate);
    }).observe(vc.parentElement || document.body, { childList: true });

    render();
  }
};
