/**
 * History.js — Historial de Movimientos
 * GestorPMB · Vanilla JS · Tailwind v4 · GSAP · Firebase
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, update } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { exportCSV } from '../services/ExportService.js';

// ── Category map ───────────────────────────────────────────────────────────────
const CAT_LABELS = {
  cat_sueldo: 'Sueldo', cat_honorarios: 'Honorarios', cat_inversiones: 'Inversiones',
  cat_ventas: 'Ventas', cat_regalos: 'Regalos', cat_alquileres: 'Alquileres',
  cat_reembolsos: 'Reembolsos', cat_super: 'Supermercado', cat_transporte: 'Transporte',
  cat_ocio: 'Ocio', cat_servicios: 'Servicios', cat_salud: 'Salud',
  cat_ropa: 'Ropa', cat_educacion: 'Educación', cat_restaurante: 'Restaurant',
  cat_viajes: 'Viajes', cat_varios: 'Varios', cat_otros: 'Otros', cat_ahorro: 'Aporte a Meta',
  cat_prestamos: 'Préstamos', cat_ajuste: 'Ajuste de Saldo', general: 'General'
};
const METHOD_LABELS = { cash: 'Efectivo', mp: 'Mercado Pago', banks: 'Banco', credit: 'Crédito' };

const fmt    = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);
const fmtDate = (ts) => ts ? new Date(ts).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const catLabel = (id) => CAT_LABELS[id] || id || 'General';
const methodLabel = (m) => METHOD_LABELS[m] || m || '—';

// ── Filter state (module-level, persists across reactive re-renders) ───────────
let filterState = { month: 'all', type: 'all', sort: 'newest' };

// ── Build month options from transaction list ──────────────────────────────────
function buildMonthOptions(txArray) {
  const seen = new Set();
  const months = [];
  txArray.forEach(t => {
    if (!t.fecha) return;
    const d = new Date(t.fecha);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!seen.has(key)) {
      seen.add(key);
      months.push({ key, label: d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }) });
    }
  });
  months.sort((a, b) => b.key.localeCompare(a.key));
  return months;
}

// ── Apply filters ──────────────────────────────────────────────────────────────
function applyFilters(txArray) {
  let list = [...txArray];

  if (filterState.month !== 'all') {
    const [yr, mo] = filterState.month.split('-').map(Number);
    list = list.filter(t => {
      const d = new Date(t.fecha || 0);
      return d.getFullYear() === yr && d.getMonth() + 1 === mo;
    });
  }

  if (filterState.type === 'income')  list = list.filter(t => t.tipo === 'ingreso');
  if (filterState.type === 'expense') list = list.filter(t => t.tipo === 'egreso' && !t.isInstallment);
  if (filterState.type === 'credit')  list = list.filter(t => t.isInstallment === true);

  if (filterState.sort === 'oldest') list.sort((a, b) => (a.fecha || 0) - (b.fecha || 0));
  else if (filterState.sort === 'highest') list.sort((a, b) => (b.Monto || 0) - (a.Monto || 0));
  else if (filterState.sort === 'lowest')  list.sort((a, b) => (a.Monto || 0) - (b.Monto || 0));
  else list.sort((a, b) => (b.fecha || 0) - (a.fecha || 0)); // newest

  return list;
}

// ── Render a single transaction card ──────────────────────────────────────────
function renderCard(tx) {
  const isIncome = tx.tipo === 'ingreso';
  const isCredit = tx.isInstallment === true;
  const isPaid   = tx.isPaid === true;

  let borderClass, iconBg, iconColor, amountColor, sign;
  if (isIncome) {
    borderClass = 'border-l-emerald-500'; iconBg = 'bg-emerald-500/10'; iconColor = 'text-emerald-400'; amountColor = 'text-emerald-400'; sign = '+';
  } else if (isCredit) {
    borderClass = isPaid ? 'border-l-slate-600' : 'border-l-violet-500';
    iconBg = 'bg-violet-500/10'; iconColor = 'text-violet-400'; amountColor = 'text-violet-400'; sign = '-';
  } else {
    borderClass = 'border-l-rose-500'; iconBg = 'bg-rose-500/10'; iconColor = 'text-rose-400'; amountColor = 'text-rose-400'; sign = '-';
  }

  const installmentBadge = isCredit
    ? `<span class="text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${isPaid ? 'bg-slate-700 text-slate-500' : 'bg-violet-500/15 text-violet-400'} border ${isPaid ? 'border-slate-600' : 'border-violet-500/30'}">
        ${isPaid ? '✓ Pagada' : `Cuota ${tx.installmentData?.cuota_actual || 1}/${tx.installmentData?.cuotas_totales || 1}`}
      </span>`
    : '';

  const paidBtn = isCredit && !isPaid
    ? `<button class="btn-mark-paid text-[10px] font-black px-3 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-400 border border-violet-500/30 transition-all whitespace-nowrap" data-txid="${tx._id}">
        Marcar Pagada
      </button>`
    : '';

  return `
    <div class="history-card glass-card rounded-2xl border-l-4 ${borderClass} p-5 flex items-center gap-4 ${isPaid ? 'opacity-50' : ''}" data-txid="${tx._id}">
      <!-- Icon -->
      <div class="w-11 h-11 shrink-0 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center">
        ${isIncome
          ? `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>`
          : isCredit
            ? `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>`
            : `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M20 12H4"/></svg>`
        }
      </div>

      <!-- Info -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap mb-0.5">
          <p class="text-sm font-bold text-white truncate">${escapeHtml(tx.descripcion) || catLabel(tx.id_categoria)}</p>
          ${installmentBadge}
        </div>
        <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
          ${fmtDate(tx.fecha)} · ${catLabel(tx.id_categoria)} · ${methodLabel(tx.metodo_pago)}
          ${tx.installmentData?.banco ? ` · ${escapeHtml(tx.installmentData.banco)}` : ''}
        </p>
      </div>

      <!-- Amount + action -->
      <div class="flex flex-col items-end gap-2 shrink-0">
        <span class="${amountColor} font-black text-base">${sign}$${fmt(tx.Monto)}</span>
        ${paidBtn}
      </div>
    </div>`;
}

// ── Render the full list into #history-list ────────────────────────────────────
function renderList(txArray) {
  const listEl = document.getElementById('history-list');
  if (!listEl) return;

  if (!txArray.length) {
    listEl.innerHTML = `
      <div class="flex flex-col items-center justify-center py-24 text-center">
        <div class="text-5xl mb-4">📭</div>
        <p class="font-bold text-slate-400 text-lg">Sin movimientos</p>
        <p class="text-slate-600 text-sm mt-1">Probá cambiando los filtros</p>
      </div>`;
    return;
  }

  listEl.innerHTML = txArray.map(renderCard).join('');

  gsap.fromTo('.history-card',
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, stagger: 0.04, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
  );

  // Bind "Marcar Pagada" buttons
  listEl.querySelectorAll('.btn-mark-paid').forEach(btn => {
    btn.addEventListener('click', () => markAsPaid(btn.dataset.txid, btn));
  });
}

// ── Main render function (called on filter change + storeUpdated) ──────────────
function renderHistory() {
  const raw = store.state?.transactions || {};
  const txArray = Object.entries(raw).map(([id, tx]) => ({ ...tx, _id: id }));
  const filtered = applyFilters(txArray);

  // Update month select options
  const monthSel = document.getElementById('filter-month');
  if (monthSel) {
    const currentVal = monthSel.value;
    const months = buildMonthOptions(txArray);
    monthSel.innerHTML = `<option value="all">Todos los meses</option>` +
      months.map(m => `<option value="${m.key}" ${m.key === currentVal ? 'selected' : ''}>${m.label.charAt(0).toUpperCase() + m.label.slice(1)}</option>`).join('');
  }

  // Summary bar
  const incomeTotal  = txArray.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + (t.Monto || 0), 0);
  const expenseTotal = txArray.filter(t => t.tipo === 'egreso').reduce((s, t) => s + (t.Monto || 0), 0);
  const creditTotal  = txArray.filter(t => t.isInstallment && !t.isPaid).reduce((s, t) => s + (t.Monto || 0), 0);

  const si = document.getElementById('summary-income');
  const se = document.getElementById('summary-expense');
  const sc = document.getElementById('summary-credit');
  const sk = document.getElementById('summary-count');
  if (si) si.textContent = `+$${fmt(incomeTotal)}`;
  if (se) se.textContent = `-$${fmt(expenseTotal)}`;
  if (sc) sc.textContent = `$${fmt(creditTotal)}`;
  if (sk) sk.textContent = `${filtered.length} movimiento${filtered.length !== 1 ? 's' : ''}`;

  renderList(filtered);
}

// ── Mark installment as paid (atomic update) ───────────────────────────────────
async function markAsPaid(txId, btn) {
  if (!txId || !btn) return;
  const auth = getAuth();
  const uid  = auth.currentUser?.uid;
  if (!uid) return;

  const origText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Guardando...';

  try {
    const tx = store.state?.transactions?.[txId];
    const updates = {};
    updates[`users/${uid}/transactions/${txId}/isPaid`] = true;

    // Deduct from banks balance (payment settled)
    if (tx?.Monto) {
      const cur = store.state?.balances || { banks: 0, total: 0 };
      updates[`users/${uid}/balances/banks`] = (cur.banks || 0) - tx.Monto;
      updates[`users/${uid}/balances/total`] = (cur.total || 0) - tx.Monto;
    }

    await update(ref(db), updates);
    // storeUpdated will re-render the list automatically

  } catch (err) {
    console.error('[History] markAsPaid error:', err);
    btn.disabled = false;
    btn.textContent = origText;
  }
}

// ── Module ─────────────────────────────────────────────────────────────────────
export const History = {
  name: 'history',
  protected: true,

  render: () => `
    <div class="text-slate-200 pb-20" id="history-root">

      <!-- Title -->
      <div class="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-2xl bg-blue-500/15 flex items-center justify-center text-blue-400">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
              </svg>
            </div>
            <h1 class="text-3xl font-black text-white tracking-tight">Historial de Movimientos</h1>
          </div>
          <p class="text-slate-500 text-sm">Todos tus ingresos, gastos y cuotas en un solo lugar</p>
        </div>
        <button id="btn-export-history" class="px-5 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-black text-xs uppercase tracking-wide transition-all flex items-center gap-2">
          📊 Exportar lo filtrado
        </button>
      </div>

      <!-- Summary Bar -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8" id="history-summary">
        <div class="glass-card rounded-2xl p-4 border border-white/5 text-center">
          <p class="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Ingresos</p>
          <p class="text-base font-black text-emerald-400" id="summary-income">$0,00</p>
        </div>
        <div class="glass-card rounded-2xl p-4 border border-white/5 text-center">
          <p class="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Egresos</p>
          <p class="text-base font-black text-rose-400" id="summary-expense">$0,00</p>
        </div>
        <div class="glass-card rounded-2xl p-4 border border-white/5 text-center">
          <p class="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Cuotas Pend.</p>
          <p class="text-base font-black text-violet-400" id="summary-credit">$0,00</p>
        </div>
        <div class="glass-card rounded-2xl p-4 border border-white/5 text-center">
          <p class="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Mostrando</p>
          <p class="text-base font-black text-white" id="summary-count">0</p>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="glass-card rounded-2xl border border-white/5 p-4 mb-6 flex flex-wrap gap-3 items-center">
        <svg class="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
        </svg>
        <select id="filter-month"
          class="bg-white/5 border border-white/10 text-sm font-bold text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-premium-accent transition-colors cursor-pointer appearance-none flex-1 min-w-[160px]">
          <option value="all">Todos los meses</option>
        </select>
        <select id="filter-type"
          class="bg-white/5 border border-white/10 text-sm font-bold text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-premium-accent transition-colors cursor-pointer appearance-none flex-1 min-w-[160px]">
          <option value="all">Todos los tipos</option>
          <option value="income">Solo Ingresos</option>
          <option value="expense">Solo Egresos</option>
          <option value="credit">Solo Deudas (Cuotas)</option>
        </select>
        <select id="filter-sort"
          class="bg-white/5 border border-white/10 text-sm font-bold text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-premium-accent transition-colors cursor-pointer appearance-none flex-1 min-w-[160px]">
          <option value="newest">Más recientes primero</option>
          <option value="oldest">Más antiguos primero</option>
          <option value="highest">Mayor monto primero</option>
          <option value="lowest">Menor monto primero</option>
        </select>
      </div>

      <!-- Transaction List -->
      <div id="history-list" class="space-y-3">
        <div class="flex items-center justify-center py-16">
          <div class="w-8 h-8 border-2 border-premium-accent/30 border-t-premium-accent rounded-full animate-spin"></div>
        </div>
      </div>

    </div>`,

  afterRender: () => {
    // ── Filter listeners ───────────────────────────────────────────────────────
    document.getElementById('filter-month')?.addEventListener('change', (e) => {
      filterState.month = e.target.value;
      renderHistory();
    });
    document.getElementById('filter-type')?.addEventListener('change', (e) => {
      filterState.type = e.target.value;
      renderHistory();
    });
    document.getElementById('filter-sort')?.addEventListener('change', (e) => {
      filterState.sort = e.target.value;
      renderHistory();
    });

    document.getElementById('btn-export-history')?.addEventListener('click', () => {
      const all = Object.values(store.state?.transactions || {});
      const filtered = applyFilters(all);
      exportCSV(
        [
          { header: 'Fecha', key: 'fecha' },
          { header: 'Tipo', key: 'tipo' },
          { header: 'Categoría', key: 'categoria' },
          { header: 'Descripción', key: 'descripcion' },
          { header: 'Método', key: 'metodo' },
          { header: 'Monto', key: 'monto' },
        ],
        filtered.map(t => ({
          fecha: fmtDate(t.fecha),
          tipo: t.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
          categoria: catLabel(t.id_categoria),
          descripcion: t.descripcion || '—',
          metodo: methodLabel(t.metodo_pago),
          monto: `$${fmt(t.Monto)}`,
        })),
        `GestorPMB_Historial_${new Date().toISOString().slice(0, 10)}.csv`
      );
    });

    // ── storeUpdated reactive subscription ─────────────────────────────────────
    const onStoreUpdate = (e) => {
      if (!e.detail?.node || ['transactions', 'balances'].includes(e.detail.node)) {
        renderHistory();
      }
    };
    window.addEventListener('storeUpdated', onStoreUpdate);

    // Cleanup on view change
    const vc = document.getElementById('view-container');
    if (vc) {
      new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.removedNodes.length) window.removeEventListener('storeUpdated', onStoreUpdate);
        }
      }).observe(vc.parentElement || document.body, { childList: true });
    }

    // ── GSAP entrance ──────────────────────────────────────────────────────────
    gsap.fromTo('#history-summary > div',
      { opacity: 0, y: -10 },
      { opacity: 1, y: 0, stagger: 0.08, duration: 0.4, ease: 'power2.out' }
    );

    // Initial render
    renderHistory();
  }
};
