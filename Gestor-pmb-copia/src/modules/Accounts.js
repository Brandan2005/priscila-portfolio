/**
 * Accounts.js — Billeteras y Cuentas
 * Vista consolidada de las 3 billeteras (Efectivo / Mercado Pago / Banco)
 * con gráfico de distribución (Chart.js) y ajuste manual de saldo con
 * auditoría (queda registrado como una transacción de ajuste, nunca se
 * pisa el número en silencio).
 */
import { Chart, registerables } from 'chart.js';
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';

Chart.register(...registerables);

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);

const WALLETS = [
  { key: 'cash',  label: 'Efectivo',       icon: '💵', color: '#34d399' },
  { key: 'mp',    label: 'Mercado Pago',   icon: '📱', color: '#38bdf8' },
  { key: 'banks', label: 'Banco / Débito', icon: '🏦', color: '#818cf8' },
];

let chartInstance = null;

function walletCard(w, value) {
  return `
    <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 flex flex-col gap-4">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-white/5 flex items-center justify-center text-xl">${w.icon}</div>
        <p class="text-sm font-black text-white">${w.label}</p>
      </div>
      <p class="text-3xl font-black text-white tracking-tighter">$${fmt(value)}</p>
      <button class="btn-adjust-wallet w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-black uppercase border border-white/10 transition-all" data-key="${w.key}" data-label="${w.label}" data-value="${value}">
        Ajustar Saldo
      </button>
    </div>`;
}

export const Accounts = {
  name: 'accounts',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="acc-root">
      <div class="mb-8">
        <h1 class="text-3xl font-black text-white tracking-tight">Billeteras y Cuentas</h1>
        <p class="text-slate-500 text-sm mt-1">Centralizá el saldo de tus bancos y billeteras virtuales</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div id="acc-wallets" class="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-5"></div>
        <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 flex flex-col items-center justify-center">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 self-start">Distribución</p>
          <div class="relative w-full max-w-[200px] aspect-square">
            <canvas id="acc-chart"></canvas>
          </div>
          <p class="text-xs text-slate-500 font-bold mt-4">Saldo total: <span class="text-white">$${fmt(store.state?.balances?.total || 0)}</span></p>
        </div>
      </div>

      <div id="acc-modal" class="fixed inset-0 z-[200] hidden items-center justify-center p-4">
        <div id="acc-modal-backdrop" class="absolute inset-0" style="background:rgba(5,5,15,0.92);backdrop-filter:blur(16px)"></div>
        <div class="glass-card w-full max-w-sm rounded-[2.5rem] relative z-10 p-8 space-y-4">
          <h3 id="acc-modal-title" class="text-xl font-black text-white">Ajustar Saldo</h3>
          <p class="text-xs text-slate-500">Corregí el saldo real de esta billetera. La diferencia queda registrada como un movimiento de ajuste en tu historial.</p>
          <div>
            <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Nuevo saldo</label>
            <input id="acc-new-value" type="number" step="0.01" class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-lg font-black text-white focus:outline-none focus:border-premium-accent">
          </div>
          <div class="flex flex-col gap-2 pt-2">
            <button id="btn-save-adjust" class="w-full py-4 rounded-2xl bg-premium-accent text-premium-dark font-black">Guardar Ajuste</button>
            <button id="btn-close-acc-modal" class="w-full py-3 text-slate-500 font-bold text-sm hover:text-white transition-colors">Cancelar</button>
          </div>
        </div>
      </div>
    </div>`,

  afterRender: () => {
    const auth  = getAuth();
    const modal = document.getElementById('acc-modal');
    let adjustKey = null;

    const renderWallets = () => {
      const balances = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
      document.getElementById('acc-wallets').innerHTML = WALLETS.map(w => walletCard(w, balances[w.key] || 0)).join('');
      gsap.fromTo('#acc-wallets > div', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.35, ease: 'power2.out' });
      renderChart(balances);
    };

    const renderChart = (balances) => {
      const canvas = document.getElementById('acc-chart');
      if (!canvas) return;
      const values = WALLETS.map(w => Math.max(balances[w.key] || 0, 0));
      const allZero = values.every(v => v === 0);
      if (chartInstance) chartInstance.destroy();
      chartInstance = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels: WALLETS.map(w => w.label),
          datasets: [{
            data: allZero ? [1, 1, 1] : values,
            backgroundColor: allZero ? ['#1e293b', '#1e293b', '#1e293b'] : WALLETS.map(w => w.color),
            borderWidth: 0,
          }]
        },
        options: {
          responsive: true,
          cutout: '70%',
          plugins: { legend: { display: false }, tooltip: { enabled: !allZero } }
        }
      });
    };

    document.getElementById('acc-wallets')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-adjust-wallet');
      if (!btn) return;
      adjustKey = btn.dataset.key;
      document.getElementById('acc-modal-title').textContent = `Ajustar ${btn.dataset.label}`;
      document.getElementById('acc-new-value').value = btn.dataset.value;
      modal.style.display = 'flex';
      gsap.fromTo('#acc-modal .glass-card', { opacity: 0, scale: 0.95, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    });

    const closeModal = () => {
      gsap.to('#acc-modal .glass-card', { opacity: 0, scale: 0.95, y: 10, duration: 0.2, onComplete: () => modal.style.display = 'none' });
    };
    document.getElementById('btn-close-acc-modal')?.addEventListener('click', closeModal);
    document.getElementById('acc-modal-backdrop')?.addEventListener('click', closeModal);

    document.getElementById('btn-save-adjust')?.addEventListener('click', async () => {
      const uid = auth.currentUser?.uid;
      if (!uid || !adjustKey) return;
      const nuevo = parseFloat(document.getElementById('acc-new-value').value);
      if (!isFinite(nuevo)) return;

      const cur = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
      const anterior = cur[adjustKey] || 0;
      const diff = nuevo - anterior;
      if (diff === 0) { closeModal(); return; }

      const txKey = push(ref(db, `users/${uid}/transactions`)).key;
      await update(ref(db), {
        [`users/${uid}/balances/${adjustKey}`]: nuevo,
        [`users/${uid}/balances/total`]: (cur.total || 0) + diff,
        [`users/${uid}/transactions/${txKey}`]: {
          tipo: diff > 0 ? 'ingreso' : 'egreso',
          Monto: Math.abs(diff),
          descripcion: 'Ajuste manual de saldo',
          metodo_pago: adjustKey,
          id_categoria: 'cat_ajuste',
          isInstallment: false,
          fecha: Date.now(),
          creadoEn: Date.now(),
        }
      });
      closeModal();
    });

    const onUpdate = (e) => { if (!e.detail?.node || e.detail.node === 'balances') renderWallets(); };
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

    renderWallets();
  }
};
