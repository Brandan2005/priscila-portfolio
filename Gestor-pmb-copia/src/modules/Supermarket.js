/**
 * Supermarket.js — Comparador de Precios
 * GestorPMB · Vanilla JS · Tailwind v4 · GSAP · Firebase
 * Combina tu historial privado (Libro de Precios) con lo que otros usuarios
 * compartieron en publicPrices/ — comercio, zona (provincia/barrio) y si fue
 * por promoción. La lectura de publicPrices es puntual (get, no listener
 * permanente) para no bajar toda la colección compartida todo el tiempo.
 */
import { Chart, registerables } from 'chart.js';
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, get, push, set } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { confirmDialog, showAlert } from '../utils/dialogs.js';

Chart.register(...registerables);

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);
const normalize = (s) => (s || '').trim().toLowerCase();
let timelineChart = null;

/** Tu propio historial completo (todas las cargas, no solo la última por comercio) ordenado por fecha */
function buildTimeline(productName) {
  const target = normalize(productName);
  const myProducts = Object.values(store.state?.supermarket?.products || {});
  const mine = myProducts.find(p => normalize(p.nombre) === target);
  if (!mine?.historial_precios) return [];
  return Object.values(mine.historial_precios)
    .filter(e => e.fecha)
    .sort((a, b) => a.fecha - b.fecha);
}

let publicPricesCache = null; // { [id]: {...} } — fetched on demand

async function loadPublicPrices(force = false) {
  if (publicPricesCache && !force) return publicPricesCache;
  try {
    const snap = await get(ref(db, 'publicPrices'));
    publicPricesCache = snap.val() || {};
  } catch (err) {
    console.error('[Supermarket] Error cargando precios de la comunidad:', err);
    publicPricesCache = publicPricesCache || {};
  }
  return publicPricesCache;
}

// ── Build a merged comparison (privado + comunidad) for a normalized product name ──
function buildComparison(productName) {
  const target = normalize(productName);
  const rows = [];

  // Privado: tu propio historial (si tenés un producto con ese nombre exacto)
  const myProducts = Object.values(store.state?.supermarket?.products || {});
  const mine = myProducts.find(p => normalize(p.nombre) === target);
  if (mine?.historial_precios) {
    const byStore = {};
    Object.values(mine.historial_precios).forEach(entry => {
      const c = entry.comercio || 'Desconocido';
      if (!byStore[c] || entry.fecha > byStore[c].fecha) byStore[c] = entry;
    });
    Object.entries(byStore).forEach(([comercio, entry]) => {
      rows.push({ comercio, precio: entry.precio, fecha: entry.fecha, source: 'privado', zona: '', promo: false });
    });
  }

  // Comunidad: entradas públicas que coinciden con el nombre normalizado
  Object.entries(publicPricesCache || {}).forEach(([id, pp]) => {
    if (normalize(pp.producto) !== target) return;
    const zona = [pp.zona, pp.provincia].filter(Boolean).join(', ');
    rows.push({ id, comercio: pp.comercio, precio: pp.precio, fecha: pp.fecha, source: 'comunidad', zona, promo: !!pp.promocion });
  });

  return rows.sort((a, b) => a.precio - b.precio);
}

function renderComparison(productName) {
  const comparison = buildComparison(productName);

  if (!comparison.length) return `
    <div class="text-center py-12 text-slate-500">
      <div class="text-4xl mb-3">📊</div>
      <p class="font-bold">Sin precios registrados todavía</p>
      <p class="text-sm mt-1 text-slate-600">Cargalo en el Libro de Precios — activá "Compartir con la comunidad" para que otros también lo vean</p>
    </div>`;

  const cheapest = comparison[0];
  const savings  = comparison[comparison.length - 1].precio - cheapest.precio;

  return `
    <div class="space-y-3">
      ${savings > 0 ? `
        <div class="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 mb-2">
          <span class="text-lg">💰</span>
          <p class="text-sm text-emerald-400 font-bold">Podés ahorrar hasta <span class="text-white">$${fmt(savings)}</span> eligiendo el más barato</p>
        </div>` : ''}
      ${comparison.map((item, idx) => {
        const isBest = idx === 0;
        const diff   = item.precio - cheapest.precio;
        const pct    = cheapest.precio > 0 ? ((diff / cheapest.precio) * 100).toFixed(1) : 0;
        const date   = item.fecha ? new Date(item.fecha).toLocaleDateString('es-AR', { day:'2-digit', month:'short' }) : '—';

        return `
          <div class="compare-card glass-card rounded-2xl p-5 border transition-all ${isBest
            ? 'border-emerald-500/40 shadow-lg shadow-emerald-500/10'
            : 'border-white/5'
          }">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-black text-base
                  ${isBest ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/5 text-slate-400'}">
                  ${isBest ? '🏆' : `#${idx + 1}`}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <p class="text-sm font-black text-white truncate">${escapeHtml(item.comercio)}</p>
                    ${isBest ? `<span class="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 tracking-wider">✓ MEJOR PRECIO</span>` : ''}
                    ${item.promo ? `<span class="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 tracking-wider">🏷️ Promo</span>` : ''}
                  </div>
                  <p class="text-[10px] text-slate-600 mt-0.5">
                    ${item.source === 'comunidad' ? `🌎 Comunidad${item.zona ? ' · ' + escapeHtml(item.zona) : ''}` : '👤 Vos'} · ${date}
                  </p>
                </div>
              </div>
              <div class="text-right shrink-0">
                <p class="text-xl font-black ${isBest ? 'text-emerald-400' : 'text-white'}">$${fmt(item.precio)}</p>
                ${!isBest ? `<p class="text-[10px] font-bold text-rose-400 mt-0.5">+$${fmt(diff)} (+${pct}%)</p>` : ''}
              </div>
            </div>
            ${item.source === 'comunidad' ? `
              <button class="btn-report-price mt-3 text-[9px] font-bold text-slate-600 hover:text-rose-400 transition-colors" data-id="${item.id}">
                🚩 Reportar este precio
              </button>` : ''}
          </div>`;
      }).join('')}
    </div>`;
}

// ── Render product search results (privado + comunidad combinados) ─────────────
function renderSearchResults(query) {
  if (!query || query.length < 2) return '';

  const seen = new Map(); // normalized name -> { nombre, mine, community }
  const myProducts = Object.values(store.state?.supermarket?.products || {});
  myProducts.forEach(p => {
    if (!normalize(p.nombre).includes(normalize(query))) return;
    seen.set(normalize(p.nombre), { nombre: p.nombre, mine: true, community: false });
  });
  Object.values(publicPricesCache || {}).forEach(pp => {
    if (!normalize(pp.producto).includes(normalize(query))) return;
    const key = normalize(pp.producto);
    const existing = seen.get(key);
    if (existing) existing.community = true;
    else seen.set(key, { nombre: pp.producto, mine: false, community: true });
  });

  const matches = [...seen.values()].slice(0, 8);
  if (!matches.length) return `
    <div class="p-4 text-center text-sm text-slate-500">Sin productos con ese nombre todavía</div>`;

  return matches.map(m => `
    <button class="result-item w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-left"
      data-nombre="${escapeHtml(m.nombre)}">
      <div class="w-8 h-8 shrink-0 rounded-lg bg-premium-accent/10 flex items-center justify-center text-premium-accent font-black text-sm">
        ${(m.nombre || '?').charAt(0).toUpperCase()}
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-bold text-white truncate">${escapeHtml(m.nombre)}</p>
        <p class="text-[10px] text-slate-500">${m.mine ? '👤 Vos' : ''}${m.mine && m.community ? ' · ' : ''}${m.community ? '🌎 Comunidad' : ''}</p>
      </div>
      <svg class="w-4 h-4 text-slate-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-width="2" d="M9 5l7 7-7 7"/>
      </svg>
    </button>`).join('');
}

// ── Module ─────────────────────────────────────────────────────────────────────
export const Supermarket = {
  name: 'supermarket',
  protected: true,

  render: () => `
    <div class="text-slate-200 pb-20" id="super-root">

      <!-- Title -->
      <div class="mb-8">
        <div class="flex items-center gap-3 mb-1">
          <div class="w-10 h-10 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-400">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          </div>
          <h1 class="text-3xl font-black text-white tracking-tight">Comparador de Precios</h1>
        </div>
        <p class="text-slate-500 text-sm">Combina tus precios con los que compartió la comunidad</p>
      </div>

      <!-- Search Box (hero) -->
      <div id="super-search-wrap" class="glass-card rounded-[2rem] border border-white/5 p-6 mb-8 shadow-2xl">
        <div class="relative">
          <svg class="w-5 h-5 text-slate-500 absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input id="super-search" type="text" autocomplete="off"
            class="w-full bg-white/5 border border-white/10 pl-12 pr-5 py-4 rounded-2xl text-base font-semibold text-white focus:outline-none focus:border-emerald-500/50 transition-colors placeholder-slate-600"
            placeholder="Buscá un producto... (ej: Aceite, Leche, Pan)">
        </div>
        <!-- Dropdown results -->
        <div id="super-results" class="mt-3 rounded-2xl bg-white/3 border border-white/5 overflow-hidden hidden"></div>
        <p id="super-sync-status" class="mt-3 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Sincronizando precios de la comunidad...</p>
      </div>

      <!-- Comparison area -->
      <div id="super-comparison" class="hidden">
        <!-- Product header -->
        <div class="flex items-center gap-4 mb-6">
          <div id="comp-icon" class="w-14 h-14 rounded-2xl bg-premium-accent/10 flex items-center justify-center text-premium-accent font-black text-2xl shrink-0">?</div>
          <div>
            <h2 id="comp-name" class="text-2xl font-black text-white">—</h2>
            <p id="comp-meta" class="text-xs text-slate-500 mt-0.5">—</p>
          </div>
          <button id="btn-clear-comp"
            class="ml-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white text-xs font-bold border border-white/10 transition-all">
            ✕ Limpiar
          </button>
        </div>
        <!-- Cards -->
        <div id="comp-cards"></div>

        <!-- Evolución de precio (tu historial) -->
        <div id="comp-timeline-wrap" class="hidden mt-6">
          <h3 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">📈 Cómo evolucionó lo que vos pagaste</h3>
          <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5">
            <div class="h-[200px]"><canvas id="comp-timeline-chart"></canvas></div>
            <p id="comp-timeline-summary" class="text-xs text-slate-500 mt-4 text-center"></p>
          </div>
        </div>
      </div>

      <!-- Empty state (initial) -->
      <div id="super-empty" class="flex flex-col items-center justify-center py-24 text-center">
        <div class="text-5xl mb-4">🔍</div>
        <p class="text-xl font-black text-white mb-2">Buscá un producto para comparar</p>
        <p class="text-slate-500 text-sm max-w-sm">Escribí el nombre arriba para ver dónde lo encontraron más barato — tanto vos como el resto de la comunidad</p>
        <a href="/household/expenses" data-link
          class="mt-6 px-6 py-3 rounded-2xl bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent font-black text-sm border border-premium-accent/20 transition-all">
          Ir al Libro de Precios →
        </a>
      </div>
    </div>`,

  afterRender: () => {
    let selectedProductName = null;

    const showComparison = (productName) => {
      selectedProductName = productName;
      const comparison = buildComparison(productName);
      const total = comparison.length;

      document.getElementById('comp-icon').textContent = productName.charAt(0).toUpperCase();
      document.getElementById('comp-name').textContent = productName;
      document.getElementById('comp-meta').textContent =
        total ? `${total} registro${total !== 1 ? 's' : ''} encontrados` : 'Sin registros todavía';

      document.getElementById('comp-cards').innerHTML = renderComparison(productName);

      // Evolución de precio (tu historial privado, cronológico)
      const timeline = buildTimeline(productName);
      const timelineWrap = document.getElementById('comp-timeline-wrap');
      if (timelineChart) { timelineChart.destroy(); timelineChart = null; }
      if (timeline.length >= 2) {
        timelineWrap.classList.remove('hidden');
        const canvas = document.getElementById('comp-timeline-chart');
        timelineChart = new Chart(canvas, {
          type: 'line',
          data: {
            labels: timeline.map(e => new Date(e.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: '2-digit' })),
            datasets: [{
              data: timeline.map(e => e.precio),
              borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.1)',
              fill: true, tension: 0.3, pointRadius: 4, pointBackgroundColor: '#38bdf8',
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 9 } } },
              y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 9 } } },
            }
          }
        });
        const first = timeline[0], last = timeline[timeline.length - 1];
        const pct = first.precio > 0 ? (((last.precio - first.precio) / first.precio) * 100).toFixed(1) : 0;
        const fechaFirst = new Date(first.fecha).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
        document.getElementById('comp-timeline-summary').textContent =
          `De $${fmt(first.precio)} en ${fechaFirst} a $${fmt(last.precio)} ahora · ${pct >= 0 ? '+' : ''}${pct}%`;
      } else {
        timelineWrap.classList.add('hidden');
      }

      document.getElementById('super-empty').classList.add('hidden');
      document.getElementById('super-comparison').classList.remove('hidden');

      gsap.fromTo('.compare-card',
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, stagger: 0.1, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }
      );

      document.getElementById('super-results').classList.add('hidden');
      document.getElementById('super-search').value = productName;
    };

    const clearComparison = () => {
      selectedProductName = null;
      document.getElementById('super-comparison').classList.add('hidden');
      document.getElementById('super-empty').classList.remove('hidden');
      document.getElementById('super-search').value = '';
      document.getElementById('super-results').classList.add('hidden');
    };

    // Search input
    let searchTimeout;
    document.getElementById('super-search')?.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      const q    = e.target.value.trim();
      const res  = document.getElementById('super-results');
      if (!q || q.length < 2) { res.classList.add('hidden'); return; }
      searchTimeout = setTimeout(() => {
        const html = renderSearchResults(q);
        res.innerHTML = html;
        res.classList.toggle('hidden', !html);
      }, 180);
    });

    // Click on result
    document.getElementById('super-results')?.addEventListener('click', (e) => {
      const item = e.target.closest('.result-item');
      if (item) showComparison(item.dataset.nombre);
    });

    // Clear button
    document.getElementById('btn-clear-comp')?.addEventListener('click', clearComparison);

    // Reportar un precio de la comunidad como incorrecto/sospechoso
    document.getElementById('comp-cards')?.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-report-price');
      if (!btn) return;
      const uid = getAuth().currentUser?.uid;
      if (!uid) return;
      const ok = await confirmDialog({
        title: 'Reportar precio', danger: false, confirmLabel: 'Reportar',
        message: '¿Este precio te parece incorrecto, viejo o spam? Lo vamos a revisar.',
      });
      if (!ok) return;
      try {
        const reportRef = push(ref(db, 'priceReports'));
        await set(reportRef, { priceId: btn.dataset.id, motivo: 'Reportado desde el Comparador', uid });
        showAlert('Gracias, lo vamos a revisar 🙏', 'success');
      } catch (err) {
        console.error('[Supermarket] report error:', err);
      }
    });

    // Click outside dropdown
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#super-search-wrap')) {
        document.getElementById('super-results')?.classList.add('hidden');
      }
    });

    // storeUpdated — refresh comparison if product is selected (tus propios cambios)
    const onUpdate = (e) => {
      if (!e.detail?.node || e.detail.node === 'supermarket') {
        if (selectedProductName) showComparison(selectedProductName);
      }
    };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) if (m.removedNodes.length) {
        window.removeEventListener('storeUpdated', onUpdate);
        if (timelineChart) { timelineChart.destroy(); timelineChart = null; }
      }
    }).observe(vc.parentElement || document.body, { childList: true });

    // Entrance animation
    gsap.fromTo('#super-search-wrap',
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
    );
    gsap.fromTo('#super-empty',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', delay: 0.2 }
    );

    // Fetch community prices once (puntual, no listener permanente)
    loadPublicPrices(true).then(data => {
      const statusEl = document.getElementById('super-sync-status');
      if (statusEl) {
        const count = Object.keys(data).length;
        statusEl.textContent = count
          ? `🌎 ${count} precios compartidos por la comunidad`
          : 'Todavía nadie compartió precios en tu zona — ¡sé el primero!';
      }
    });
  }
};
