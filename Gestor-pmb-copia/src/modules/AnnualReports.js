/**
 * AnnualReports.js — Informes Anuales
 * Resumen del año con gráfico mensual + exportación real a PDF y Excel (CSV)
 * de todas las transacciones del año seleccionado.
 */
import { Chart, registerables } from 'chart.js';
import { store } from '../store/AppStore.js';
import gsap from 'gsap';
import { exportCSV, exportPDFTable } from '../services/ExportService.js';

Chart.register(...registerables);

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);
const MONTH_SHORT = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const CAT_LABELS = {
  cat_sueldo: 'Sueldo', cat_honorarios: 'Honorarios', cat_super: 'Supermercado',
  cat_transporte: 'Transporte', cat_ocio: 'Ocio', cat_servicios: 'Servicios',
  cat_salud: 'Salud', cat_ropa: 'Ropa', cat_educacion: 'Educación',
  cat_restaurante: 'Restaurant', cat_viajes: 'Viajes', cat_varios: 'Varios',
  cat_ahorro: 'Aporte a Meta', cat_prestamos: 'Préstamos', cat_ajuste: 'Ajuste', general: 'General',
};

let chartInstance = null;

function availableYears() {
  const years = new Set(Object.values(store.state?.transactions || {}).map(t => new Date(t.fecha).getFullYear()));
  years.add(new Date().getFullYear());
  return [...years].sort((a, b) => b - a);
}

function txOfYear(year) {
  return Object.values(store.state?.transactions || {}).filter(t => new Date(t.fecha).getFullYear() === year);
}

function monthlyTotals(tx) {
  const ingresos = Array(12).fill(0), egresos = Array(12).fill(0);
  tx.forEach(t => {
    const m = new Date(t.fecha).getMonth();
    if (t.tipo === 'ingreso') ingresos[m] += t.Monto; else egresos[m] += t.Monto;
  });
  return { ingresos, egresos };
}

export const AnnualReports = {
  name: 'annual-reports',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="ar-root">
      <div class="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-3xl font-black text-white tracking-tight">Informes Anuales</h1>
          <p class="text-slate-500 text-sm mt-1">Analizá el rendimiento de tus finanzas a lo largo del año y descargá tus datos</p>
        </div>
        <select id="ar-year" class="bg-white/5 border border-white/10 px-4 py-3 rounded-2xl text-white font-black focus:outline-none focus:border-premium-accent">
          ${availableYears().map(y => `<option value="${y}" class="bg-slate-900">${y}</option>`).join('')}
        </select>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div class="glass-card rounded-[2rem] p-6 border border-emerald-500/20 bg-emerald-500/5">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Ingresos del año</p>
          <p id="ar-total-ingresos" class="text-2xl font-black text-emerald-400">$0</p>
        </div>
        <div class="glass-card rounded-[2rem] p-6 border border-rose-500/20 bg-rose-500/5">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Gastos del año</p>
          <p id="ar-total-egresos" class="text-2xl font-black text-rose-400">$0</p>
        </div>
        <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Balance neto</p>
          <p id="ar-balance" class="text-2xl font-black text-white">$0</p>
        </div>
      </div>

      <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 mb-8">
        <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Ingresos vs Gastos por mes</p>
        <div class="h-[260px]"><canvas id="ar-chart"></canvas></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <div>
          <h2 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">Top categorías de gasto</h2>
          <div id="ar-top-cats" class="space-y-2.5"></div>
        </div>
        <div>
          <h2 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">Descargar información</h2>
          <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 space-y-3">
            <p class="text-xs text-slate-400 leading-relaxed">Descargá el listado completo de movimientos del año seleccionado (ingresos, gastos, suscripciones y préstamos incluidos).</p>
            <button id="btn-export-pdf" class="w-full py-3.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-black text-sm border border-rose-500/20 transition-all flex items-center justify-center gap-2">
              📄 Descargar PDF
            </button>
            <button id="btn-export-csv" class="w-full py-3.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-black text-sm border border-emerald-500/20 transition-all flex items-center justify-center gap-2">
              📊 Descargar Excel (CSV)
            </button>
          </div>
        </div>
      </div>
    </div>`,

  afterRender: () => {
    const yearSelect = document.getElementById('ar-year');

    const render = () => {
      const year = parseInt(yearSelect.value, 10);
      const tx = txOfYear(year);
      const totalIngresos = tx.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + t.Monto, 0);
      const totalEgresos  = tx.filter(t => t.tipo === 'egreso').reduce((s, t) => s + t.Monto, 0);

      document.getElementById('ar-total-ingresos').textContent = `$${fmt(totalIngresos)}`;
      document.getElementById('ar-total-egresos').textContent  = `$${fmt(totalEgresos)}`;
      const balEl = document.getElementById('ar-balance');
      balEl.textContent = `$${fmt(totalIngresos - totalEgresos)}`;
      balEl.className = `text-2xl font-black ${totalIngresos - totalEgresos >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;

      const { ingresos, egresos } = monthlyTotals(tx);
      const canvas = document.getElementById('ar-chart');
      if (chartInstance) chartInstance.destroy();
      chartInstance = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: MONTH_SHORT,
          datasets: [
            { label: 'Ingresos', data: ingresos, backgroundColor: '#34d399', borderRadius: 4 },
            { label: 'Gastos',   data: egresos,  backgroundColor: '#f87171', borderRadius: 4 },
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { labels: { color: '#94a3b8', font: { size: 10 } } } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 9 } } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 9 } } },
          }
        }
      });

      const catTotals = {};
      tx.filter(t => t.tipo === 'egreso').forEach(t => { catTotals[t.id_categoria] = (catTotals[t.id_categoria] || 0) + t.Monto; });
      const topCats = Object.entries(catTotals).sort(([, a], [, b]) => b - a).slice(0, 6);
      document.getElementById('ar-top-cats').innerHTML = topCats.map(([cat, amount]) => `
        <div class="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
          <span class="text-xs font-bold text-slate-300">${CAT_LABELS[cat] || cat}</span>
          <span class="text-sm font-black text-white">$${fmt(amount)}</span>
        </div>`).join('') || '<p class="text-xs text-slate-600 text-center py-6">Sin gastos registrados este año</p>';

      gsap.fromTo('#ar-top-cats > div', { opacity: 0, x: -8 }, { opacity: 1, x: 0, stagger: 0.05, duration: 0.3, ease: 'power2.out' });
    };

    const buildRows = (year) => {
      const CAT = (id) => CAT_LABELS[id] || id || 'General';
      const METHOD = { cash: 'Efectivo', mp: 'Mercado Pago', banks: 'Banco' };
      return txOfYear(year)
        .sort((a, b) => a.fecha - b.fecha)
        .map(t => ({
          fecha: new Date(t.fecha).toLocaleDateString('es-AR'),
          tipo: t.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
          categoria: CAT(t.id_categoria),
          descripcion: t.descripcion || '—',
          metodo: METHOD[t.metodo_pago] || t.metodo_pago || '—',
          monto: `$${fmt(t.Monto)}`,
        }));
    };

    document.getElementById('btn-export-pdf')?.addEventListener('click', async () => {
      const year = parseInt(yearSelect.value, 10);
      const rows = buildRows(year);
      const tx   = txOfYear(year);
      const totalIngresos = tx.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + t.Monto, 0);
      const totalEgresos  = tx.filter(t => t.tipo === 'egreso').reduce((s, t) => s + t.Monto, 0);
      await exportPDFTable({
        title: `GestorPMB — Informe Anual ${year}`,
        subtitle: `Ingresos: $${fmt(totalIngresos)}   ·   Gastos: $${fmt(totalEgresos)}   ·   Balance: $${fmt(totalIngresos - totalEgresos)}`,
        columns: [
          { header: 'Fecha', key: 'fecha', width: 0.14 },
          { header: 'Tipo', key: 'tipo', width: 0.12 },
          { header: 'Categoría', key: 'categoria', width: 0.18 },
          { header: 'Descripción', key: 'descripcion', width: 0.32 },
          { header: 'Método', key: 'metodo', width: 0.12 },
          { header: 'Monto', key: 'monto', width: 0.12 },
        ],
        rows,
        filename: `GestorPMB_Informe_${year}.pdf`,
      });
    });

    document.getElementById('btn-export-csv')?.addEventListener('click', () => {
      const year = parseInt(yearSelect.value, 10);
      exportCSV(
        [
          { header: 'Fecha', key: 'fecha' },
          { header: 'Tipo', key: 'tipo' },
          { header: 'Categoría', key: 'categoria' },
          { header: 'Descripción', key: 'descripcion' },
          { header: 'Método', key: 'metodo' },
          { header: 'Monto', key: 'monto' },
        ],
        buildRows(year),
        `GestorPMB_Movimientos_${year}.csv`
      );
    });

    yearSelect.addEventListener('change', render);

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
