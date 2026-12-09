/**
 * Dashboard.js
 * High-Performance Widget Engine — Production Version
 * Real-time Firebase atomic transactions + GSAP + Tailwind v4
 */
import { Chart, registerables } from 'chart.js';
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { fetchDolares, fetchCrypto } from '../services/MarketService.js';

Chart.register(...registerables);

// --- GLOBAL STATE & CONFIG ---
let financialData = {
  dolares: [],
  cotizaciones: {},
  btc: 0,
  lastUpdate: 'Sincronizando...'
};

let patrimonioChart = null;

const FINANCIAL_TIPS = [
  'Antes de gastar, preguntate: ¿esto es un gusto o una necesidad?',
  'Separá un porcentaje fijo de cada ingreso apenas lo recibís, antes de gastar el resto.',
  'Revisá tus suscripciones cada 3 meses — es fácil pagar por cosas que ya no usás.',
  'Comparar precios antes de una compra grande puede ahorrarte más que cualquier descuento puntual.',
  'Un fondo de emergencia de 3 a 6 meses de gastos te da margen para decidir con calma, no con urgencia.',
  'Pagar solo el mínimo de la tarjeta sale mucho más caro de lo que parece — revisá el interés real.',
  'Anotar cada gasto, aunque sea chico, es la forma más simple de encontrar fugas de dinero.',
  'Una meta de ahorro con nombre y fecha se cumple más fácil que un "ahorrar en general".',
];

/** Cuenta vencimientos (suscripciones + cierre de tarjetas) en los próximos 7 días */
function countUpcomingEvents() {
  const today = new Date().getDate();
  const inNext7 = (day) => {
    if (!day) return false;
    const diff = day >= today ? day - today : day + 30 - today;
    return diff <= 7;
  };
  const subs  = Object.values(store.state?.subscriptions || {}).filter(s => inNext7(s.dia_vencimiento)).length;
  const cards = Object.values(store.state?.creditCards || {}).filter(c => inNext7(c.fecha_vencimiento)).length;
  return subs + cards;
}

const WIDGET_CATALOG = {
  monedas: [
    { id: 'w-dolar-tarjeta', name: 'Dólar Tarjeta', category: 'Monedas' },
    { id: 'w-dolar-blue', name: 'Dólar Blue', category: 'Monedas' },
    { id: 'w-dolar-oficial', name: 'Dólar Oficial', category: 'Monedas' },
    { id: 'w-dolar-mep', name: 'Dólar MEP', category: 'Monedas' },
    { id: 'w-dolar-ccl', name: 'Dólar CCL', category: 'Monedas' },
    { id: 'w-euro', name: 'Euro', category: 'Monedas' },
    { id: 'w-real', name: 'Real', category: 'Monedas' },
    { id: 'w-btc', name: 'Bitcoin', category: 'Monedas' },
    { id: 'w-eth', name: 'Ethereum', category: 'Monedas' }
  ],
  saldos: [
    { id: 'w-saldo-total', name: 'Saldo Consolidado', category: 'Saldos' },
    { id: 'w-efectivo', name: 'Efectivo Físico', category: 'Saldos' },
    { id: 'w-bancos', name: 'Cuentas Bancarias', category: 'Saldos' },
    { id: 'w-virtual', name: 'Billeteras Virtuales', category: 'Saldos' },
    { id: 'w-patrimonio-grafico', name: 'Gráfico Patrimonio', category: 'Saldos' }
  ],
  analisis: [
    { id: 'w-gasto-mensual', name: 'Gasto Mensual', category: 'Análisis' },
    { id: 'w-ingreso-mensual', name: 'Ingreso Mensual', category: 'Análisis' },
    { id: 'w-hormiga', name: 'Gasto Hormiga', category: 'Análisis' },
    { id: 'w-presupuesto', name: 'Presupuesto Restante', category: 'Análisis' },
    { id: 'w-top-categorias', name: 'Top Categorías', category: 'Análisis' },
    { id: 'w-ahorro-mes', name: 'Ahorro del Mes', category: 'Análisis' },
    { id: 'w-balance-anual', name: 'Balance Anual', category: 'Análisis' }
  ],
  deudas: [
    { id: 'w-vencimiento-tarjeta', name: 'Cierre Tarjeta', category: 'Deudas' },
    { id: 'w-limite-disponible', name: 'Límite Tarjetas', category: 'Deudas' },
    { id: 'w-prestamo-cuota', name: 'Saldo Pendiente Préstamos', category: 'Deudas' },
    { id: 'w-deuda-total', name: 'Deuda Consolidada', category: 'Deudas' },
    { id: 'w-intereses-tarjeta', name: 'Interés si pagás mínimo', category: 'Deudas' },
  ],
  fijos: [
    { id: 'w-suscripciones-total', name: 'Suscripciones ARS', category: 'Fijos' },
  ],
  supermercado: [
    { id: 'w-super-total', name: 'Gasto Supermercado', category: 'Super' },
  ],
  inversiones: [
    { id: 'w-meta-ahorro', name: 'Meta de Ahorro', category: 'Inversión' },
  ],
  herramientas: [
    { id: 'w-calculadora-dolar', name: 'Conversor Divisas', category: 'Utils' },
    { id: 'w-countdown-sueldo', name: 'Días p/ Sueldo', category: 'Utils' },
    { id: 'w-consejo-dia', name: 'Consejo Financiero', category: 'Utils' },
    { id: 'w-calendario-pagos', name: 'Agenda Pagos', category: 'Utils' }
  ]
};

const DEFAULT_WIDGETS = Object.values(WIDGET_CATALOG).flat().map(w => w.id);
let activeWidgets = new Set(DEFAULT_WIDGETS);

try {
  const saved = localStorage.getItem('pmb_active_widgets');
  if (saved) {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length > 0) activeWidgets = new Set(parsed);
  }
} catch (e) { console.warn('Using default widget configuration.'); }

const colorMap = {
  rose: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'hover:border-rose-500/30', glow: 'shadow-rose-500/10' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'hover:border-emerald-500/30', glow: 'shadow-emerald-500/10' },
  slate: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'hover:border-slate-500/30', glow: 'shadow-slate-500/10' },
  indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'hover:border-indigo-500/30', glow: 'shadow-indigo-500/10' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'hover:border-amber-500/30', glow: 'shadow-amber-500/10' },
  premium: { bg: 'bg-premium-accent/10', text: 'text-premium-accent', border: 'hover:border-premium-accent/30', glow: 'shadow-premium-accent/10' }
};

// --- DATA HELPERS ---
const dataHelpers = {
  getCurrentMonthTransactions: () => {
    const transactions = store.state?.transactions || {};
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    return Object.values(transactions).filter(t => {
      const date = new Date(t.fecha);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
  },
  getTopCategories: (limit = 3) => {
    const monthTx = dataHelpers.getCurrentMonthTransactions();
    const totals = monthTx
      .filter(t => t.tipo === 'egreso')
      .reduce((acc, t) => {
        acc[t.id_categoria] = (acc[t.id_categoria] || 0) + t.Monto;
        return acc;
      }, {});
    return Object.entries(totals).sort(([, a], [, b]) => b - a).slice(0, limit);
  },
  getDaysUntilSalary: () => {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    let lastBusinessDay = lastDay.getDate();
    const dayOfWeek = lastDay.getDay();
    if (dayOfWeek === 0) lastBusinessDay -= 2;
    else if (dayOfWeek === 6) lastBusinessDay -= 1;
    const diff = lastBusinessDay - now.getDate();
    return diff > 0 ? diff : 0;
  }
};

// --- RENDER ENGINE ---
function renderCurrencyCard(title, value, colorKey, label) {
  const styles = colorMap[colorKey];
  return `
    <div class="glass-card p-6 rounded-[2rem] flex flex-col justify-between group ${styles.border} transition-all h-full bg-white/5 shadow-xl ${styles.glow}">
      <div class="flex justify-between items-start mb-6">
        <div class="p-3 rounded-2xl ${styles.bg} ${styles.text}">
           <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <div class="text-right">
          <p class="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">${label}</p>
          <p class="text-sm font-bold text-slate-100">${title}</p>
        </div>
      </div>
      <div>
        <div class="flex items-baseline gap-2">
          <span class="text-3xl font-black tracking-tighter text-white">$${Math.round(value).toLocaleString('es-AR')}</span>
          <span class="text-[10px] font-black text-emerald-400 animate-pulse">▲</span>
        </div>
      </div>
    </div>
  `;
}

function renderSummaryCard(title, value, colorKey, label) {
  const styles = colorMap[colorKey];
  return `
    <div class="glass-card p-6 rounded-[2rem] border-t-4 ${styles.border.replace('hover:', '')} flex flex-col justify-between h-full bg-white/5 shadow-lg">
      <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 pl-1">${title}</h3>
      <p class="text-3xl font-black text-white tracking-tighter">$${Math.round(value).toLocaleString('es-AR')}</p>
      <p class="mt-4 text-[9px] text-slate-500 font-bold uppercase">${label}</p>
    </div>
  `;
}

function updateDashboard() {
  try {
    const grid = document.getElementById('widget-grid');
    const updateEl = document.getElementById('last-update');
    if (updateEl) updateEl.innerText = financialData.lastUpdate;

    // Actualizar top-bar
    const totalBal = store.state?.balances?.total || 0;
    const elTopSaldo = document.getElementById('top-saldo-val');
    if (elTopSaldo) elTopSaldo.innerText = `$${Math.round(totalBal).toLocaleString('es-AR')}`;
    
    const monthTx = dataHelpers.getCurrentMonthTransactions();
    const monthlyExpense = monthTx.filter(t => t.tipo === 'egreso').reduce((s, t) => s + t.Monto, 0);
    const monthlyIncome = monthTx.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + t.Monto, 0);
    
    const elTopGasto = document.getElementById('top-gasto-val');
    if (elTopGasto) elTopGasto.innerText = `$${Math.round(monthlyExpense).toLocaleString('es-AR')}`;

    if (!grid) return;

    const getVal = (casa) => financialData.dolares?.find(d => d.casa === casa)?.venta || 0;
    const oficial = getVal('oficial') || 980;
    const blue = getVal('blue') || 1240;
    const tarjeta = oficial * 1.6;
    const euroVal = financialData.cotizaciones?.eur?.venta || 1350;
    const realVal = financialData.cotizaciones?.brl?.venta || 180;

    // Monthly data aggregators (ya calculados arriba, reused variables)
    const pettyExpense = monthTx.filter(t => t.tipo === 'egreso' && t.Monto < 5000).reduce((s, t) => s + t.Monto, 0);

    let gridHtml = '';

    activeWidgets.forEach(id => {
     try {
      // Logic mapping for all 50 possible IDs
      if (id === 'w-dolar-tarjeta') gridHtml += renderCurrencyCard('Dólar Tarjeta', tarjeta, 'rose', 'Consumo USD');
      else if (id === 'w-dolar-blue') gridHtml += renderCurrencyCard('Dólar Blue', blue, 'emerald', 'Informal');
      else if (id === 'w-dolar-oficial') gridHtml += renderCurrencyCard('Dólar Oficial', oficial, 'slate', 'Referencia');
      else if (id === 'w-euro') gridHtml += renderCurrencyCard('Euro (Blue)', euroVal, 'indigo', 'Referencia EUR');
      else if (id === 'w-real') gridHtml += renderCurrencyCard('Real', realVal, 'amber', 'Referencia BRL');
      else if (id === 'w-dolar-mep') gridHtml += renderCurrencyCard('Dólar MEP', getVal('bolsa'), 'indigo', 'Dólar Bolsa');
      else if (id === 'w-dolar-ccl') gridHtml += renderCurrencyCard('Dólar CCL', getVal('contadoconliqui'), 'indigo', 'Contado con liqui');
      else if (id === 'w-btc') gridHtml += renderCurrencyCard('Bitcoin', financialData.btc?.ask || 0, 'amber', 'Precio de compra ARS');
      else if (id === 'w-eth') gridHtml += renderCurrencyCard('Ethereum', financialData.eth?.ask || 0, 'indigo', 'Precio de compra ARS');
      else if (id === 'w-saldo-total') gridHtml += renderSummaryCard('Saldo Consolidado', store.state?.balances?.total || 0, 'premium', 'En tiempo real');
      
      else if (id === 'w-ingreso-mensual') gridHtml += renderSummaryCard('Ingreso Mes', monthlyIncome, 'emerald', 'Total acumulado');
      else if (id === 'w-gasto-mensual') gridHtml += renderSummaryCard('Gasto Mes', monthlyExpense, 'rose', 'Total acumulado');
      else if (id === 'w-hormiga') gridHtml += renderSummaryCard('Gasto Hormiga', pettyExpense, 'amber', 'Gastos < $5.000');
      
      else if (id === 'w-top-categorias') {
        const tops = dataHelpers.getTopCategories();
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-indigo-500 flex flex-col justify-between h-full bg-white/5 shadow-xl">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 pl-1">Top Gastos</h3>
            <div class="space-y-3">
              ${tops.length ? tops.map(([cat, amount]) => `
                <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                  <span class="text-[10px] font-bold text-slate-300 uppercase">${cat}</span>
                  <span class="text-xs font-black text-white">$${amount.toLocaleString('es-AR')}</span>
                </div>
              `).join('') : '<p class="text-[10px] text-slate-600">Sin datos este mes</p>'}
            </div>
            <p class="mt-4 text-[9px] text-slate-500 font-bold uppercase">Análisis por Categoría</p>
          </div>
        `;
      }
      else if (id === 'w-limite-disponible') {
        const totalLimit = Object.values(store.state?.creditCards || {}).reduce((s, c) => s + (c.limite_total || 0), 0);
        gridHtml += renderSummaryCard('Límite Tarjetas', totalLimit, 'indigo', 'Capacidad crediticia');
      }
      else if (id === 'w-prestamo-cuota') {
        const totalPending = Object.values(store.state?.loans || {}).reduce((s, l) => s + Math.max(l.saldo_pendiente || 0, 0), 0);
        gridHtml += renderSummaryCard('Saldo Pendiente Préstamos', totalPending, 'rose', 'Total a devolver');
      }
      else if (id === 'w-suscripciones-total') {
        const totalARS = Object.values(store.state?.subscriptions || {}).reduce((s, sub) => s + (sub.costo_usd * tarjeta), 0);
        gridHtml += renderSummaryCard('Suscripciones ARS', totalARS, 'rose', 'Convertido @ Tarjeta');
      }
      else if (id === 'w-meta-ahorro') {
        const primaryGoal = Object.values(store.state?.savingsGoals || {})[0] || { Nombre_meta: 'Sin metas aún', monto_actual: 0, monto_objetivo: 100000 };
        const progress = Math.min((primaryGoal.monto_actual / primaryGoal.monto_objetivo) * 100, 100);
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-premium-accent flex flex-col justify-between h-full bg-white/5">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 pl-1">Meta Ahorro</h3>
            <div>
              <div class="flex justify-between items-end mb-2">
                <span class="text-sm font-black text-white">${escapeHtml(primaryGoal.Nombre_meta)}</span>
                <span class="text-[10px] font-bold text-premium-accent">${progress.toFixed(1)}%</span>
              </div>
              <div class="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div class="h-full bg-gradient-to-r from-premium-accent to-blue-500" style="width: ${progress}%"></div>
              </div>
            </div>
            <p class="mt-4 text-[9px] text-slate-500 font-bold uppercase">Objetivo de Ahorro</p>
          </div>
        `;
      }
      else if (id === 'w-countdown-sueldo') {
        const days = dataHelpers.getDaysUntilSalary();
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-amber-500 flex flex-col justify-between h-full bg-white/5">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 pl-1">Próximo Cobro</h3>
            <p class="text-4xl font-black text-white">${days} <span class="text-xs font-bold text-slate-500 uppercase">Días</span></p>
            <p class="mt-4 text-[9px] text-slate-500 font-bold uppercase">Cuenta Regresiva</p>
          </div>
        `;
      }
      else if (id === 'w-vencimiento-tarjeta') {
        const cards = Object.values(store.state?.creditCards || {});
        const today = new Date().getDate();
        const next = cards.map(c => c.fecha_vencimiento).filter(Boolean)
          .map(d => (d >= today ? d - today : d + 30 - today))
          .sort((a, b) => a - b)[0];
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-rose-500 flex flex-col justify-between h-full bg-white/5">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 pl-1">Próximo Cierre</h3>
            <p class="text-4xl font-black text-white">${cards.length ? `${next} <span class="text-xs font-bold text-slate-500 uppercase">Días</span>` : '—'}</p>
            <p class="mt-4 text-[9px] text-slate-500 font-bold uppercase">${cards.length ? 'Tarjeta más próxima' : 'Sin tarjetas cargadas'}</p>
          </div>
        `;
      }
      else if (id === 'w-intereses-tarjeta') {
        const cards = Object.values(store.state?.creditCards || {});
        const totalConsumo = cards.reduce((s, c) => s + (c.consumo_actual || 0), 0);
        const promTna = cards.length ? cards.reduce((s, c) => s + (c.tna_financiacion || 1.4), 0) / cards.length : 0;
        gridHtml += renderSummaryCard('Interés si pagás mínimo (1 mes)', totalConsumo * (promTna / 12), 'rose', 'Estimado sobre consumo actual');
      }
      else if (id === 'w-deuda-total') {
        const cardDebt = Object.values(store.state?.creditCards || {}).reduce((s, c) => s + (c.consumo_actual || 0), 0);
        const loanDebt = Object.values(store.state?.loans || {}).reduce((s, l) => s + Math.max(l.saldo_pendiente || 0, 0), 0);
        gridHtml += renderSummaryCard('Deuda Consolidada', cardDebt + loanDebt, 'rose', 'Tarjetas + Préstamos');
      }
      else if (id === 'w-presupuesto') {
        const budgets = store.state?.budgets || {};
        const ids = Object.keys(budgets);
        const spent = dataHelpers.getCurrentMonthTransactions()
          .filter(t => t.tipo === 'egreso')
          .reduce((acc, t) => { acc[t.id_categoria] = (acc[t.id_categoria] || 0) + t.Monto; return acc; }, {});
        const totalLimite = ids.reduce((s, c) => s + budgets[c], 0);
        const totalGastado = ids.reduce((s, c) => s + (spent[c] || 0), 0);
        gridHtml += renderSummaryCard('Presupuesto Restante', Math.max(totalLimite - totalGastado, 0), 'premium', ids.length ? `de $${totalLimite.toLocaleString('es-AR')} planificados` : 'Sin presupuestos configurados');
      }
      else if (id === 'w-efectivo') gridHtml += renderSummaryCard('Efectivo Físico', store.state?.balances?.cash || 0, 'emerald', 'Billetera física');
      else if (id === 'w-bancos') gridHtml += renderSummaryCard('Cuentas Bancarias', store.state?.balances?.banks || 0, 'indigo', 'Débito / Banco');
      else if (id === 'w-virtual') gridHtml += renderSummaryCard('Billeteras Virtuales', store.state?.balances?.mp || 0, 'slate', 'Mercado Pago y similares');
      else if (id === 'w-super-total') {
        const superSpent = monthTx.filter(t => t.tipo === 'egreso' && t.id_categoria === 'cat_super').reduce((s, t) => s + t.Monto, 0);
        gridHtml += renderSummaryCard('Gasto Supermercado', superSpent, 'amber', 'Este mes');
      }
      else if (id === 'w-ahorro-mes') {
        gridHtml += renderSummaryCard('Ahorro del Mes', monthlyIncome - monthlyExpense, 'emerald', 'Ingresos - Gastos');
      }
      else if (id === 'w-balance-anual') {
        const yearTx = Object.values(store.state?.transactions || {}).filter(t => new Date(t.fecha).getFullYear() === new Date().getFullYear());
        const yearIn = yearTx.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + t.Monto, 0);
        const yearOut = yearTx.filter(t => t.tipo === 'egreso').reduce((s, t) => s + t.Monto, 0);
        gridHtml += renderSummaryCard('Balance Anual', yearIn - yearOut, 'premium', `${new Date().getFullYear()}`);
      }
      else if (id === 'w-patrimonio-grafico') {
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-premium-accent flex flex-col justify-between h-full bg-white/5">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">Distribución</h3>
            <div class="relative w-full max-w-[120px] aspect-square mx-auto"><canvas id="dash-patrimonio-chart"></canvas></div>
          </div>
        `;
      }
      else if (id === 'w-calculadora-dolar') {
        const oficialVal = getVal('oficial') || oficial;
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-emerald-500 flex flex-col justify-between h-full bg-white/5">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">Conversor USD → ARS</h3>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-black">U$D</span>
              <input type="number" min="0" class="dolar-calc-input w-full bg-white/5 border border-white/10 pl-12 pr-3 py-2.5 rounded-xl text-sm font-black text-white focus:outline-none focus:border-premium-accent" placeholder="1" data-rate="${oficialVal}">
            </div>
            <p class="dolar-calc-result mt-3 text-lg font-black text-emerald-400">$${Math.round(oficialVal).toLocaleString('es-AR')}</p>
            <p class="mt-1 text-[9px] text-slate-500 font-bold uppercase">Al dólar oficial</p>
          </div>
        `;
      }
      else if (id === 'w-consejo-dia') {
        const tipIdx = Math.floor(Date.now() / 86400000) % FINANCIAL_TIPS.length;
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-amber-500 flex flex-col justify-between h-full bg-white/5">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">💡 Consejo del Día</h3>
            <p class="text-sm font-bold text-slate-200 leading-relaxed">${FINANCIAL_TIPS[tipIdx]}</p>
          </div>
        `;
      }
      else if (id === 'w-calendario-pagos') {
        const upcoming = countUpcomingEvents();
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-indigo-500 flex flex-col justify-between h-full bg-white/5">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">Próximos 7 días</h3>
            <p class="text-4xl font-black text-white">${upcoming} <span class="text-xs font-bold text-slate-500 uppercase">Vencimientos</span></p>
            <a href="/tools/calendar" data-link class="mt-4 text-[9px] text-premium-accent font-black uppercase">Ver calendario →</a>
          </div>
        `;
      }
      else {
        // Fallback for widgets in development
        const info = Object.values(WIDGET_CATALOG).flat().find(w => w.id === id);
        gridHtml += `
          <div class="glass-card p-6 rounded-[2rem] flex flex-col justify-between h-full opacity-60 grayscale bg-white/5 border border-white/5">
            <h3 class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">${info?.category || 'Módulo'}</h3>
            <div>
              <p class="text-sm font-bold text-slate-400 mb-1">${info?.name || 'Widget'}</p>
              <p class="text-[9px] text-premium-accent font-black uppercase">Lógica en Desarrollo</p>
            </div>
          </div>
        `;
      }
     } catch (widgetErr) {
       console.error(`[Dashboard] Widget "${id}" error:`, widgetErr);
       gridHtml += `
         <div class="glass-card p-6 rounded-[2rem] flex flex-col justify-between h-full bg-rose-500/5 border border-rose-500/20">
           <h3 class="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-2">Error</h3>
           <p class="text-xs text-slate-400">Este widget no pudo cargar. Probá quitarlo y agregarlo de nuevo desde Configuración.</p>
         </div>`;
     }
    });

    grid.innerHTML = gridHtml || '<div class="col-span-full py-10 text-center text-slate-500">Sin widgets activos</div>';

    // Patrimonio doughnut chart (recreated on every render, previous instance destroyed first)
    if (patrimonioChart) { patrimonioChart.destroy(); patrimonioChart = null; }
    const patrimonioCanvas = document.getElementById('dash-patrimonio-chart');
    if (patrimonioCanvas) {
      const bal = store.state?.balances || { cash: 0, mp: 0, banks: 0 };
      const values = [bal.cash || 0, bal.mp || 0, bal.banks || 0];
      const allZero = values.every(v => v === 0);
      patrimonioChart = new Chart(patrimonioCanvas, {
        type: 'doughnut',
        data: {
          labels: ['Efectivo', 'Virtual', 'Banco'],
          datasets: [{ data: allZero ? [1, 1, 1] : values, backgroundColor: allZero ? ['#1e293b','#1e293b','#1e293b'] : ['#34d399','#38bdf8','#818cf8'], borderWidth: 0 }]
        },
        options: { responsive: true, cutout: '65%', plugins: { legend: { display: false }, tooltip: { enabled: !allZero } } }
      });
    }

    // Optimized GSAP In-animation
    gsap.fromTo('#widget-grid > div',
      { opacity: 0, y: 15 },
      { opacity: 1, y: 0, stagger: 0.03, duration: 0.4, ease: 'power2.out', clearProps: 'transform' }
    );
  } catch (err) { console.error('Dashboard Engine Error:', err); }
}

// --- EXPORTED MODULE ---
export const Dashboard = {
  name: 'dashboard',
  protected: true,
  render: () => {
    return `
      <div class="text-slate-200 pb-20">

        <!-- Page Title -->
        <div class="mb-8">
          <h1 class="text-3xl font-black text-white tracking-tight">Dashboard</h1>
          <p class="text-slate-500 text-sm mt-1">Panel de control financiero en tiempo real</p>
        </div>

        <main>
          <!-- Main Overview (Saldo y Gastos) -->
          <div class="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="glass-card p-6 rounded-[2rem] border border-white/5 bg-gradient-to-br from-emerald-500/10 to-transparent flex flex-col justify-center">
              <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Saldo Consolidado</p>
              <p id="top-saldo-val" class="text-4xl font-black text-white tracking-tighter">$0</p>
            </div>
            <div class="glass-card p-6 rounded-[2rem] border border-white/5 bg-gradient-to-br from-rose-500/10 to-transparent flex flex-col justify-center">
              <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Gastos del Mes</p>
              <p id="top-gasto-val" class="text-4xl font-black text-white tracking-tighter">$0</p>
            </div>
          </div>

          <!-- Actions -->
          <div class="grid grid-cols-3 gap-4 mb-10">
            <button id="btn-quick-income" class="p-6 rounded-[2rem] glass-card border-l-4 border-emerald-500 flex flex-col md:flex-row items-center gap-4 hover:bg-emerald-500/5 transition-all group">
              <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg></div>
              <div class="text-center md:text-left leading-tight"><p class="text-xs text-slate-400 font-bold uppercase tracking-tighter mb-1 hidden md:block">Saldo</p><p class="text-sm md:text-lg font-black text-white">Ingreso</p></div>
            </button>
            <button id="btn-quick-expense" class="p-6 rounded-[2rem] glass-card border-l-4 border-rose-500 flex flex-col md:flex-row items-center gap-4 hover:bg-rose-500/5 transition-all group">
              <div class="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M20 12H4"/></svg></div>
              <div class="text-center md:text-left leading-tight"><p class="text-xs text-slate-400 font-bold uppercase tracking-tighter mb-1 hidden md:block">Gasto</p><p class="text-sm md:text-lg font-black text-white">Registrar</p></div>
            </button>
            <a href="/finance/loans" data-link class="p-6 rounded-[2rem] glass-card border-l-4 border-amber-500 flex flex-col md:flex-row items-center gap-4 hover:bg-amber-500/5 transition-all group">
              <div class="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div>
              <div class="text-center md:text-left leading-tight"><p class="text-xs text-slate-400 font-bold uppercase tracking-tighter mb-1 hidden md:block">Préstamos</p><p class="text-sm md:text-lg font-black text-white">Mis Préstamos</p></div>
            </a>
          </div>

          <div id="widget-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 min-h-[400px]"></div>
        </main>

        <!-- Config Modal -->
        <div id="modal-config" class="fixed inset-0 z-[200] hidden flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-premium-dark/95 backdrop-blur-xl"></div>
          <div class="glass-card w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-[2.5rem] flex flex-col relative z-10">
            <div class="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
              <h3 class="text-xl font-black text-white">Configuración</h3>
              <div class="flex items-center gap-2">
                <button id="btn-select-all-widgets" class="text-[10px] font-black uppercase px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors">Marcar todos</button>
                <button id="btn-select-none-widgets" class="text-[10px] font-black uppercase px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors">Ninguno</button>
                <button id="btn-close-config" class="p-2 hover:bg-white/10 rounded-xl bg-white/5"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
              </div>
            </div>
            <div class="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
               ${Object.entries(WIDGET_CATALOG).map(([cat, items]) => `
                 <div>
                   <h4 class="text-[10px] font-black uppercase text-premium-accent mb-4 pl-2">${cat}</h4>
                   <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     ${items.map(i => `
                       <label class="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/10 transition-all">
                         <span class="text-sm font-bold text-slate-200">${i.name}</span>
                         <input type="checkbox" data-id="${i.id}" class="widget-toggle" ${activeWidgets.has(i.id) ? 'checked' : ''}>
                       </label>
                     `).join('')}
                   </div>
                 </div>
               `).join('')}
            </div>
            <div class="p-6 border-t border-white/5 bg-white/5">
              <button id="btn-apply-config" class="w-full py-4 rounded-2xl bg-premium-accent text-premium-dark font-black">Guardar Cambios</button>
            </div>
          </div>
        </div>

        <!-- Transaction Modal -->
        <div id="modal-action" class="fixed inset-0 z-[200] hidden items-center justify-center p-4" style="display:none">
          <div id="modal-action-backdrop" class="absolute inset-0" style="background:rgba(5,5,15,0.92);backdrop-filter:blur(16px)"></div>
          <div class="glass-card w-full max-w-md rounded-[2.5rem] relative z-10 shadow-2xl overflow-hidden" style="border:1px solid rgba(255,255,255,0.08)">

            <!-- Modal Header -->
            <div id="modal-action-header" class="px-8 pt-8 pb-6 border-b border-white/5">
              <div class="flex items-center gap-4">
                <div id="modal-action-icon" class="w-12 h-12 rounded-2xl flex items-center justify-center text-white">
                  <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
                </div>
                <div>
                  <h3 id="modal-action-title" class="text-xl font-black text-white">Registrar Ingreso</h3>
                  <p id="modal-action-subtitle" class="text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">Impacta en saldo y billetera</p>
                </div>
              </div>
            </div>

            <!-- Modal Body -->
            <div class="px-8 py-6 space-y-5">

              <!-- Amount -->
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Monto</label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-500 pointer-events-none">$</span>
                  <input
                    id="action-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    class="w-full bg-white/5 border border-white/10 pl-10 pr-4 py-4 rounded-2xl text-2xl font-black text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                    placeholder="0.00"
                  >
                </div>
              </div>

              <!-- Description -->
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Descripción</label>
                <input
                  id="action-description"
                  type="text"
                  maxlength="80"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                  placeholder="Ej: Honorarios, Supermercado..."
                >
              </div>

              <!-- Payment Method -->
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Billetera / Método</label>
                <div class="grid grid-cols-3 gap-2" id="method-selector">
                  <button type="button" data-method="cash"
                    class="method-btn py-3 px-2 rounded-xl text-xs font-bold border transition-all bg-white/5 border-white/10 text-slate-400 flex flex-col items-center gap-1.5">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z"/></svg>
                    Efectivo
                  </button>
                  <button type="button" data-method="mp"
                    class="method-btn py-3 px-2 rounded-xl text-xs font-bold border transition-all bg-white/5 border-white/10 text-slate-400 flex flex-col items-center gap-1.5">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
                    Mercado Pago
                  </button>
                  <button type="button" data-method="banks"
                    class="method-btn py-3 px-2 rounded-xl text-xs font-bold border transition-all bg-white/5 border-white/10 text-slate-400 flex flex-col items-center gap-1.5">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M3 6l9-3 9 3v2H3V6zm0 4h18M5 10v8m4-8v8m4-8v8m4-8v8M3 18h18"/></svg>
                    Banco
                  </button>
                </div>
              </div>

              <!-- Error message -->
              <p id="modal-action-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5"></p>

            </div>

            <!-- Modal Footer -->
            <div class="px-8 pb-8 flex flex-col gap-3">
              <button id="btn-submit-action"
                class="w-full py-4 rounded-2xl font-black text-base text-white transition-all flex items-center justify-center gap-3">
                Guardar
              </button>
              <button id="btn-close-action"
                class="w-full py-3 text-slate-500 font-bold text-sm hover:text-white transition-colors">
                Cancelar
              </button>
            </div>
          </div>
        </div>

        <!-- Toast Notification -->
        <div id="toast-notification"
          class="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-3 shadow-2xl"
          style="opacity:0;pointer-events:none;background:rgba(16,185,129,0.15);border:1px solid rgba(16,185,129,0.3);color:#34d399">
          <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
          <span id="toast-message">Operación exitosa</span>
        </div>
      </div>
    `;
  },
  afterRender: () => {
    try {
      const auth        = getAuth();
      const modalConfig = document.getElementById('modal-config');
      const modalAction = document.getElementById('modal-action');
      const errorEl     = document.getElementById('modal-action-error');

      // ── Config Modal ─────────────────────────────────────────────────────────
      document.getElementById('btn-close-config')?.addEventListener('click', () => {
        modalConfig?.classList.add('hidden');
      });

      document.getElementById('btn-select-all-widgets')?.addEventListener('click', () => {
        document.querySelectorAll('.widget-toggle').forEach(t => { t.checked = true; });
      });
      document.getElementById('btn-select-none-widgets')?.addEventListener('click', () => {
        document.querySelectorAll('.widget-toggle').forEach(t => { t.checked = false; });
      });

      document.getElementById('btn-apply-config')?.addEventListener('click', () => {
        const toggles = document.querySelectorAll('.widget-toggle');
        activeWidgets.clear();
        toggles.forEach(t => { if (t.checked) activeWidgets.add(t.dataset.id); });
        localStorage.setItem('pmb_active_widgets', JSON.stringify(Array.from(activeWidgets)));
        modalConfig?.classList.add('hidden');
        updateDashboard();
      });

      // ── Toast helper ─────────────────────────────────────────────────────────
      const showToast = (message, isError = false) => {
        const toast = document.getElementById('toast-notification');
        const msg   = document.getElementById('toast-message');
        if (!toast || !msg) return;

        msg.textContent = message;
        toast.style.background = isError
          ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)';
        toast.style.borderColor = isError
          ? 'rgba(239,68,68,0.3)'  : 'rgba(16,185,129,0.3)';
        toast.style.color = isError ? '#f87171' : '#34d399';

        gsap.fromTo(toast,
          { opacity: 0, y: 20, pointerEvents: 'none' },
          { opacity: 1, y: 0,  pointerEvents: 'auto', duration: 0.4, ease: 'power3.out',
            onComplete: () => {
              gsap.to(toast, { opacity: 0, y: 20, delay: 2.5, duration: 0.4,
                onComplete: () => { toast.style.pointerEvents = 'none'; }
              });
            }
          }
        );
      };

      // ── Transaction Modal state ───────────────────────────────────────────────
      let txType         = 'income';   // 'income' | 'expense'
      let selectedMethod = 'cash';     // 'cash' | 'mp' | 'banks'

      const METHOD_LABELS = { cash: 'Efectivo', mp: 'Mercado Pago', banks: 'Banco' };

      const openModal = (type) => {
        txType = type;
        const isIncome = type === 'income';

        // Header color
        const icon   = document.getElementById('modal-action-icon');
        const title  = document.getElementById('modal-action-title');
        const header = document.getElementById('modal-action-header');
        const submit = document.getElementById('btn-submit-action');

        if (icon) icon.style.background = isIncome
          ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)';
        if (icon) icon.style.color = isIncome ? '#34d399' : '#f87171';
        if (icon) icon.innerHTML = isIncome
          ? '<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>'
          : '<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M20 12H4"/></svg>';
        if (title) title.textContent = isIncome ? 'Registrar Ingreso' : 'Registrar Gasto';
        if (submit) {
          submit.style.background = isIncome ? '#10b981' : '#ef4444';
          submit.textContent = isIncome ? 'Guardar Ingreso' : 'Guardar Gasto';
        }

        // Reset fields
        const amountEl = document.getElementById('action-amount');
        const descEl   = document.getElementById('action-description');
        if (amountEl) amountEl.value = '';
        if (descEl)   descEl.value   = '';
        if (errorEl)  { errorEl.textContent = ''; errorEl.classList.add('hidden'); }

        // Reset method selector — default to cash
        selectedMethod = 'cash';
        selectMethod('cash');

        // Show modal
        modalAction.style.display = 'flex';
        gsap.fromTo('#modal-action .glass-card',
          { opacity: 0, scale: 0.95, y: 20 },
          { opacity: 1, scale: 1,    y: 0, duration: 0.35, ease: 'power3.out' }
        );
        amountEl?.focus();
      };

      const closeModal = () => {
        gsap.to('#modal-action .glass-card', {
          opacity: 0, scale: 0.95, y: 10, duration: 0.25, ease: 'power2.in',
          onComplete: () => { modalAction.style.display = 'none'; }
        });
      };

      // Method selector highlight
      const selectMethod = (method) => {
        selectedMethod = method;
        document.querySelectorAll('.method-btn').forEach(btn => {
          const isActive = btn.dataset.method === method;
          btn.style.background    = isActive ? 'rgba(56,189,248,0.12)' : 'rgba(255,255,255,0.04)';
          btn.style.borderColor   = isActive ? 'rgba(56,189,248,0.4)'  : 'rgba(255,255,255,0.08)';
          btn.style.color         = isActive ? '#38bdf8' : '#64748b';
        });
      };

      document.querySelectorAll('.method-btn').forEach(btn => {
        btn.addEventListener('click', () => selectMethod(btn.dataset.method));
      });

      document.getElementById('btn-quick-income')?.addEventListener('click',  () => openModal('income'));
      document.getElementById('btn-quick-expense')?.addEventListener('click', () => openModal('expense'));
      document.getElementById('btn-close-action')?.addEventListener('click',  closeModal);
      document.getElementById('modal-action-backdrop')?.addEventListener('click', closeModal);

      // ── Save Transaction (Atomic Firebase Update) ────────────────────────────
      document.getElementById('btn-submit-action')?.addEventListener('click', async () => {
        const amountRaw = parseFloat(document.getElementById('action-amount')?.value);
        const desc      = (document.getElementById('action-description')?.value || '').trim();
        const submitBtn = document.getElementById('btn-submit-action');

        // Client-side validation
        const showError = (msg) => {
          if (!errorEl) return;
          errorEl.textContent = msg;
          errorEl.classList.remove('hidden');
          gsap.fromTo(errorEl, { x: -6 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,0.5)' });
        };
        if (!errorEl) return;
        errorEl.classList.add('hidden');

        if (!amountRaw || amountRaw <= 0) { showError('Ingresá un monto válido mayor a $0.'); return; }
        if (!desc)                         { showError('Agregá una descripción breve.'); return; }

        const uid = auth.currentUser?.uid;
        if (!uid) { showError('Sesión expirada. Volvé a iniciar sesión.'); return; }

        // Egreso: validate there's enough balance in the selected wallet
        if (txType === 'expense') {
          const walletBalance = store.state?.balances?.[selectedMethod] || 0;
          if (amountRaw > walletBalance) {
            showError(`Saldo insuficiente en ${METHOD_LABELS[selectedMethod]} ($${walletBalance.toLocaleString('es-AR')}).`);
            return;
          }
        }

        // Loading state
        const originalText = submitBtn.textContent;
        submitBtn.disabled    = true;
        submitBtn.textContent = 'Guardando...';
        submitBtn.style.opacity = '0.7';

        try {
          // 1️⃣  Generate a push key for the new transaction
          const txRef  = push(ref(db, `users/${uid}/transactions`));
          const txKey  = txRef.key;
          const now    = Date.now();
          const sign   = txType === 'income' ? 1 : -1;

          // Current balances from store (safe fallback to 0)
          const cur = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
          const newWallet = (cur[selectedMethod] || 0) + sign * amountRaw;
          const newTotal  = (cur.total            || 0) + sign * amountRaw;

          // 2️⃣  Build atomic multi-path update
          const updates = {};

          // 2️⃣  Transaction record — fields match database.rules.json exactly
          updates[`users/${uid}/transactions/${txKey}`] = {
            tipo:          txType === 'income' ? 'ingreso' : 'egreso',
            Monto:         amountRaw,
            descripcion:   desc,
            metodo_pago:   selectedMethod,   // 'cash' | 'mp' | 'banks'
            id_categoria:  'general',
            isInstallment: false,
            fecha:         now,
            creadoEn:      now
          };

          // Wallet balance (selected method)
          updates[`users/${uid}/balances/${selectedMethod}`] = newWallet;

          // Total balance
          updates[`users/${uid}/balances/total`] = newTotal;

          // 3️⃣  Execute atomic write
          await update(ref(db), updates);
          // ℹ️  No optimistic update needed — onValue() in Firebase.js
          //     will fire within milliseconds and update store + re-render.

          closeModal();
          updateDashboard();
          showToast(
            txType === 'income'
              ? `✓ Ingreso de $${amountRaw.toLocaleString('es-AR')} registrado`
              : `✓ Gasto de $${amountRaw.toLocaleString('es-AR')} registrado`
          );

        } catch (err) {
          console.error('[Dashboard] Transaction error:', err);
          showError('Error al guardar. Revisá tu conexión e intentá de nuevo.');
          submitBtn.disabled    = false;
          submitBtn.textContent = originalText;
          submitBtn.style.opacity = '1';
        }
      });

      // ── Reactivity: re-render whenever Firebase pushes a store change ─────────
      const onStoreUpdate = () => updateDashboard();
      window.addEventListener('storeUpdated', onStoreUpdate);

      // Conversor USD→ARS widget (delegado, sobrevive a los re-renders del grid)
      document.getElementById('widget-grid')?.addEventListener('input', (e) => {
        if (!e.target.classList.contains('dolar-calc-input')) return;
        const rate   = parseFloat(e.target.dataset.rate) || 0;
        const amount = parseFloat(e.target.value) || 1;
        const resultEl = e.target.closest('.glass-card')?.querySelector('.dolar-calc-result');
        if (resultEl) resultEl.textContent = `$${Math.round(amount * rate).toLocaleString('es-AR')}`;
      });

      // Clean up listener when the view is replaced (Router swaps the DOM)
      const viewContainer = document.getElementById('view-container');
      if (viewContainer) {
        const observer = new MutationObserver((mutations) => {
          for (const m of mutations) {
            if (m.removedNodes.length) {
              window.removeEventListener('storeUpdated', onStoreUpdate);
              if (patrimonioChart) { patrimonioChart.destroy(); patrimonioChart = null; }
              observer.disconnect();
            }
          }
        });
        observer.observe(viewContainer.parentElement || document.body, { childList: true });
      }

      // ── Financial Data Polling (DolarAPI + CriptoYa vía MarketService) ────────
      const fetchFinancialData = async () => {
        try {
          const [resEur, resBrl] = await Promise.all([
            fetch('https://dolarapi.com/v1/cotizaciones/eur'),
            fetch('https://dolarapi.com/v1/cotizaciones/brl')
          ]);
          financialData.dolares = await fetchDolares();
          financialData.cotizaciones = {
            eur: await resEur.json().catch(()=>({})),
            brl: await resBrl.json().catch(()=>({}))
          };
          const [btc, eth] = await Promise.all([
            fetchCrypto('btc').catch(() => null),
            fetchCrypto('eth').catch(() => null),
          ]);
          financialData.btc = btc;
          financialData.eth = eth;
          financialData.lastUpdate = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } catch (e) {
          financialData.lastUpdate = 'Modo Offline';
        }
        updateDashboard();
      };

      fetchFinancialData();

    } catch (err) { console.error('[Dashboard] afterRender error:', err); }
  }
};
