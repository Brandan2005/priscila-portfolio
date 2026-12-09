/**
 * HouseExpenses.js — Libro de Precios del Hogar
 * Registro manual de precios (sin código de barras). Si el usuario activa
 * "Compartir con la comunidad", el precio también se publica en
 * publicPrices/ (colección pública) para que lo vea cualquier usuario desde
 * el Comparador de Precios — con la zona del perfil, nunca la dirección.
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, update, push, remove } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { confirmDialog } from '../utils/dialogs.js';

const fmt    = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);
const toKey  = (s) => s.replace(/[./#$\[\]\s]/g, '_').toLowerCase().slice(0, 60);

export const CATEGORIAS_PRODUCTO = [
  { value: 'limpieza', label: '🧴 Limpieza' },
  { value: 'alimentos', label: '🍞 Alimentos y Bebidas' },
  { value: 'higiene', label: '🧼 Higiene Personal' },
  { value: 'hogar', label: '🏠 Cuidado del Hogar' },
  { value: 'bebes', label: '🍼 Bebés y Niños' },
  { value: 'mascotas', label: '🐾 Mascotas' },
  { value: 'farmacia', label: '💊 Farmacia' },
  { value: 'otros', label: '✦ Otros' },
];
const catLabel = (v) => CATEGORIAS_PRODUCTO.find(c => c.value === v)?.label.replace(/^\S+\s/, '') || 'Otros';

/**
 * Solo nombres de productos habituales, para autocompletar y que cargar el
 * primer precio sea más rápido. Ningún precio va precargado — eso lo carga
 * cada usuario con lo que realmente pagó.
 */
const PRODUCTOS_COMUNES = [
  'Cepillo de dientes', 'Pasta dental', 'Shampoo', 'Acondicionador', 'Jabón de tocador',
  'Desodorante', 'Papel higiénico', 'Toallas femeninas', 'Preservativos', 'Crema de peinar',
  'Detergente lavavajillas', 'Lavandina', 'Jabón en polvo', 'Suavizante para ropa', 'Esponja de cocina',
  'Aceite de girasol', 'Arroz', 'Fideos', 'Azúcar', 'Yerba mate', 'Café', 'Leche', 'Pan lactal',
  'Huevos', 'Harina', 'Sal fina', 'Puré de tomate', 'Agua mineral', 'Gaseosa', 'Papel de cocina',
];

// ── Extract unique comercios from existing products ────────────────────────────
function getComerciosList() {
  const products = store.state?.supermarket?.products || {};
  const set = new Set();
  Object.values(products).forEach(p => {
    if (p.ultimo_comercio) set.add(p.ultimo_comercio);
    if (p.historial_precios) {
      Object.values(p.historial_precios).forEach(h => { if (h.comercio) set.add(h.comercio); });
    }
  });
  return [...set].sort();
}

// ── Render catalog ─────────────────────────────────────────────────────────────
function renderCatalog(query = '') {
  const products = store.state?.supermarket?.products || {};
  const items = Object.entries(products)
    .map(([id, p]) => ({ id, ...p }))
    .filter(p => !query || (p.nombre || '').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));

  if (!items.length) return `
    <div class="col-span-full flex flex-col items-center justify-center py-14 text-center">
      <div class="text-4xl mb-3">📦</div>
      <p class="font-bold text-slate-400">${query ? 'Sin resultados' : 'Catálogo vacío'}</p>
      <p class="text-xs text-slate-600 mt-1">${query ? 'Probá con otro término' : 'Guardá tu primer precio'}</p>
    </div>`;

  return items.map(p => {
    const histCount = p.historial_precios ? Object.keys(p.historial_precios).length : 0;
    return `
      <div class="product-card glass-card rounded-2xl p-4 border border-white/5 hover:border-premium-accent/20 transition-all">
        <div class="flex items-start gap-3 mb-3">
          <div class="w-9 h-9 shrink-0 rounded-xl bg-premium-accent/10 flex items-center justify-center text-premium-accent font-black text-sm">
            ${(p.nombre || '?').charAt(0).toUpperCase()}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold text-white truncate">${escapeHtml(p.nombre) || '—'}</p>
            <p class="text-[10px] text-slate-600 truncate">${catLabel(p.categoria)} · ${escapeHtml(p.ultimo_comercio) || 'Sin comercio'} · ${histCount} registro${histCount !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <div class="flex items-end justify-between">
          <div>
            <p class="text-[9px] text-slate-600 uppercase font-black tracking-widest">Último precio</p>
            <p class="text-lg font-black text-premium-accent">$${fmt(p.ultimo_precio)}</p>
          </div>
          <div class="flex gap-1.5">
            <button class="btn-edit-price text-[10px] font-black px-3 py-1.5 rounded-xl bg-white/5 hover:bg-premium-accent/10 text-slate-500 hover:text-premium-accent border border-white/10 hover:border-premium-accent/30 transition-all"
              data-id="${p.id}"
              data-nombre="${(p.nombre || '').replace(/"/g,'&quot;')}"
              data-precio="${p.ultimo_precio || 0}"
              data-comercio="${(p.ultimo_comercio || '').replace(/"/g,'&quot;')}">
              Editar
            </button>
            <button class="btn-delete-price w-8 h-8 rounded-xl bg-white/5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 transition-all flex items-center justify-center"
              data-id="${p.id}" data-nombre="${(p.nombre || '').replace(/"/g,'&quot;')}">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </div>
      </div>`;
  }).join('');
}

// ── Module ─────────────────────────────────────────────────────────────────────
export const HouseExpenses = {
  name: 'house-expenses',
  protected: true,

  render: () => `
    <div class="text-slate-200 pb-20" id="house-root">
      <div class="mb-8">
        <div class="flex items-center gap-3 mb-1">
          <div class="w-10 h-10 rounded-2xl bg-premium-accent/15 flex items-center justify-center text-premium-accent">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <h1 class="text-3xl font-black text-white tracking-tight">Libro de Precios</h1>
        </div>
        <p class="text-slate-500 text-sm">Registrá el precio y el comercio para poder comparar</p>
      </div>

      <!-- Mode toggle -->
      <div class="flex gap-2 mb-6 p-1.5 rounded-2xl bg-white/5 border border-white/5 max-w-md">
        <button id="btn-mode-detallado" class="mode-tab flex-1 py-2.5 rounded-xl text-xs font-black uppercase transition-all bg-premium-accent text-premium-dark">
          🧾 Detallado
        </button>
        <button id="btn-mode-rapido" class="mode-tab flex-1 py-2.5 rounded-xl text-xs font-black uppercase transition-all text-slate-400 hover:text-white">
          ⚡ Rápido
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-5 gap-8">

        <!-- LEFT: Detailed form -->
        <div class="lg:col-span-2" id="house-form-col">
          <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">
            <div class="px-8 pt-8 pb-6 border-b border-white/5 bg-premium-accent/5">
              <h2 class="text-lg font-black text-white">Registrar Precio</h2>
              <p class="text-xs text-slate-500 mt-0.5">Cargalo manualmente, sin código de barras</p>
            </div>
            <div class="px-8 py-7 space-y-5">

              <!-- Name -->
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Nombre del Producto <span class="text-premium-accent">*</span></label>
                <input id="house-name" type="text" maxlength="120" list="productos-comunes"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                  placeholder="Ej: Aceite Cocinero 900ml">
                <datalist id="productos-comunes">
                  ${PRODUCTOS_COMUNES.map(p => `<option value="${p}">`).join('')}
                </datalist>
                <p class="text-[10px] text-slate-600 mt-1.5">Tip: empezá a escribir y te sugerimos productos comunes — vos ponés el precio real que pagaste</p>
              </div>

              <!-- Categoría -->
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Sección</label>
                <select id="house-categoria" class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-premium-accent">
                  ${CATEGORIAS_PRODUCTO.map(c => `<option value="${c.value}" class="bg-slate-900">${c.label}</option>`).join('')}
                </select>
              </div>

              <!-- Comercio -->
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Comercio / Lugar <span class="text-premium-accent">*</span></label>
                <input id="house-comercio" type="text" maxlength="60" list="comercios-list"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                  placeholder="Ej: Carrefour, Coto, el chino de la esquina...">
                <datalist id="comercios-list"></datalist>
              </div>

              <!-- Price -->
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Precio <span class="text-premium-accent">*</span></label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-slate-600 pointer-events-none">$</span>
                  <input id="house-price" type="number" min="0.01" step="0.01"
                    class="w-full bg-white/5 border border-white/10 pl-10 pr-4 py-4 rounded-2xl text-xl font-black text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                    placeholder="0,00">
                </div>
              </div>

              <!-- Compartir con la comunidad -->
              <div class="p-4 rounded-2xl bg-premium-accent/5 border border-premium-accent/20 space-y-3">
                <label class="flex items-center justify-between cursor-pointer">
                  <span class="text-xs font-bold text-white">🌎 Compartir con la comunidad</span>
                  <input type="checkbox" id="house-share" class="w-5 h-5 accent-premium-accent">
                </label>
                <p class="text-[10px] text-slate-500 leading-relaxed">Otros usuarios van a poder ver este precio en el Comparador, junto con tu zona (nunca tu dirección).</p>
                <label id="house-promo-wrap" class="hidden flex items-center justify-between cursor-pointer pt-2 border-t border-premium-accent/10">
                  <span class="text-xs font-bold text-slate-300">🏷️ Fue por una promoción</span>
                  <input type="checkbox" id="house-promo" class="w-5 h-5 accent-premium-accent">
                </label>
              </div>

              <p id="house-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl px-5 py-3"></p>

              <button id="house-submit"
                class="w-full py-4 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-3 transition-all"
                style="background:linear-gradient(135deg,#38bdf8,#0ea5e9);box-shadow:0 8px 32px rgba(56,189,248,0.2)">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-width="2.5" d="M5 13l4 4L19 7"/>
                </svg>
                Guardar Precio
              </button>
            </div>
          </div>
        </div>

        <!-- LEFT: Quick mode (just the total, no per-product detail) -->
        <div class="lg:col-span-2 hidden" id="house-quick-col">
          <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">
            <div class="px-8 pt-8 pb-6 border-b border-white/5 bg-premium-accent/5">
              <h2 class="text-lg font-black text-white">Gasto Rápido de Supermercado</h2>
              <p class="text-xs text-slate-500 mt-0.5">Para cuando no te interesa el detalle producto por producto</p>
            </div>
            <div class="px-8 py-7 space-y-5">
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Comercio</label>
                <input id="quick-comercio" type="text" maxlength="60" list="comercios-list"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                  placeholder="Ej: Jumbo, Coto, Día...">
              </div>
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Total gastado</label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-slate-600 pointer-events-none">$</span>
                  <input id="quick-total" type="number" min="0.01" step="0.01"
                    class="w-full bg-white/5 border border-white/10 pl-10 pr-4 py-4 rounded-2xl text-xl font-black text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                    placeholder="0,00">
                </div>
              </div>
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Método de pago</label>
                <select id="quick-method" class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-premium-accent">
                  <option value="cash" class="bg-slate-900">Efectivo</option>
                  <option value="mp" class="bg-slate-900">Mercado Pago</option>
                  <option value="banks" class="bg-slate-900">Banco</option>
                </select>
              </div>
              <p id="quick-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl px-5 py-3"></p>
              <button id="quick-submit"
                class="w-full py-4 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-3 transition-all"
                style="background:linear-gradient(135deg,#38bdf8,#0ea5e9);box-shadow:0 8px 32px rgba(56,189,248,0.2)">
                Registrar Gasto
              </button>
              <p class="text-[10px] text-slate-600 leading-relaxed">Esto se guarda como un gasto normal (categoría Supermercado) y suma a tus totales. No queda cargado producto por producto, así que no vas a poder compararlo en "Comparador de Precios".</p>
            </div>
          </div>
        </div>

        <!-- RIGHT: Catalog -->
        <div class="lg:col-span-3" id="house-catalog-col">
          <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl h-full">
            <div class="px-7 pt-7 pb-5 border-b border-white/5 flex items-center justify-between gap-4">
              <h2 class="text-base font-black text-white">Catálogo</h2>
              <div class="relative flex-1 max-w-[200px]">
                <svg class="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                <input id="catalog-search" type="text" placeholder="Filtrar..."
                  class="w-full bg-white/5 border border-white/10 pl-9 pr-4 py-2.5 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-600">
              </div>
            </div>
            <div id="product-grid" class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${renderCatalog()}
            </div>
          </div>
        </div>
      </div>

      <!-- Toast -->
      <div id="house-toast" class="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-3 shadow-2xl pointer-events-none"
        style="opacity:0;background:rgba(56,189,248,0.15);border:1px solid rgba(56,189,248,0.3);color:#38bdf8">
        <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
        <span id="house-toast-msg">Precio guardado</span>
      </div>
    </div>`,

  afterRender: () => {
    const auth = getAuth();

    const showToast = (msg, error = false) => {
      const t = document.getElementById('house-toast');
      const m = document.getElementById('house-toast-msg');
      if (!t || !m) return;
      m.textContent = msg;
      t.style.background  = error ? 'rgba(239,68,68,0.15)' : 'rgba(56,189,248,0.15)';
      t.style.borderColor = error ? 'rgba(239,68,68,0.3)'  : 'rgba(56,189,248,0.3)';
      t.style.color       = error ? '#f87171' : '#38bdf8';
      gsap.fromTo(t, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out',
        onComplete: () => gsap.to(t, { opacity: 0, y: 20, delay: 2.8, duration: 0.4 }) });
    };

    // ── Mode toggle (Detallado vs Rápido) ─────────────────────────────────────
    const detColBtn = document.getElementById('btn-mode-detallado');
    const rapColBtn = document.getElementById('btn-mode-rapido');
    const detCol    = document.getElementById('house-form-col');
    const rapCol    = document.getElementById('house-quick-col');

    const setMode = (mode) => {
      const isRapido = mode === 'rapido';
      detCol.classList.toggle('hidden', isRapido);
      rapCol.classList.toggle('hidden', !isRapido);
      detColBtn.classList.toggle('bg-premium-accent', !isRapido);
      detColBtn.classList.toggle('text-premium-dark', !isRapido);
      detColBtn.classList.toggle('text-slate-400', isRapido);
      rapColBtn.classList.toggle('bg-premium-accent', isRapido);
      rapColBtn.classList.toggle('text-premium-dark', isRapido);
      rapColBtn.classList.toggle('text-slate-400', !isRapido);
    };
    detColBtn?.addEventListener('click', () => setMode('detallado'));
    rapColBtn?.addEventListener('click', () => setMode('rapido'));

    // ── Quick mode submit: just logs a plain expense, no per-product detail ───
    document.getElementById('quick-submit')?.addEventListener('click', async () => {
      const errEl = document.getElementById('quick-error');
      const show  = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };
      errEl.classList.add('hidden');

      const uid      = auth.currentUser?.uid;
      const comercio = document.getElementById('quick-comercio').value.trim();
      const total    = parseFloat(document.getElementById('quick-total').value);
      const method   = document.getElementById('quick-method').value;

      if (!uid) return show('Sesión expirada.');
      if (!total || total <= 0) return show('Ingresá un monto válido.');

      const walletBalance = store.state?.balances?.[method] || 0;
      if (total > walletBalance) return show(`Saldo insuficiente (disponible $${fmt(walletBalance)}).`);

      const btn = document.getElementById('quick-submit');
      btn.disabled = true; btn.style.opacity = '0.7';
      try {
        const cur = store.state?.balances || { cash: 0, mp: 0, banks: 0, total: 0 };
        const txKey = push(ref(db, `users/${uid}/transactions`)).key;
        await update(ref(db), {
          [`users/${uid}/transactions/${txKey}`]: {
            tipo: 'egreso',
            Monto: total,
            descripcion: comercio ? `Supermercado: ${comercio}` : 'Supermercado',
            metodo_pago: method,
            id_categoria: 'cat_super',
            isInstallment: false,
            fecha: Date.now(),
            creadoEn: Date.now(),
          },
          [`users/${uid}/balances/${method}`]: (cur[method] || 0) - total,
          [`users/${uid}/balances/total`]: (cur.total || 0) - total,
        });
        document.getElementById('quick-comercio').value = '';
        document.getElementById('quick-total').value = '';
        showToast(`Gasto de $${fmt(total)} registrado`);
      } catch (err) {
        console.error('[HouseExpenses] quick submit error:', err);
        show('Error al guardar. Intentá de nuevo.');
      } finally {
        btn.disabled = false; btn.style.opacity = '1';
      }
    });

    const showError = (msg) => {
      const el = document.getElementById('house-error');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,0.5)' });
    };
    const clearError = () => document.getElementById('house-error')?.classList.add('hidden');

    // Populate datalist
    const refreshDatalist = () => {
      const dl = document.getElementById('comercios-list');
      if (!dl) return;
      dl.innerHTML = getComerciosList().map(c => `<option value="${c}">`).join('');
    };
    refreshDatalist();

    // Toggle promo checkbox visibility with the "share" checkbox
    document.getElementById('house-share')?.addEventListener('change', (e) => {
      document.getElementById('house-promo-wrap')?.classList.toggle('hidden', !e.target.checked);
    });

    // Save
    document.getElementById('house-submit')?.addEventListener('click', async () => {
      clearError();
      const name      = document.getElementById('house-name')?.value.trim();
      const categoria = document.getElementById('house-categoria')?.value || 'otros';
      const comercio  = document.getElementById('house-comercio')?.value.trim();
      const price     = parseFloat(document.getElementById('house-price')?.value);
      const share     = document.getElementById('house-share')?.checked;
      const promo     = document.getElementById('house-promo')?.checked;
      const btn       = document.getElementById('house-submit');

      if (!name)               { showError('El nombre es obligatorio.'); return; }
      if (!comercio)           { showError('El comercio es obligatorio.'); return; }
      if (!price || price <= 0){ showError('Ingresá un precio válido.'); return; }

      const uid = auth.currentUser?.uid;
      if (!uid) { showError('Sesión expirada.'); return; }

      const productKey = toKey(name);
      const origHTML   = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Guardando...`;
      btn.style.opacity = '0.8';

      try {
        // Generate push key for historial entry
        const histRef  = push(ref(db, `users/${uid}/supermarket/products/${productKey}/historial_precios`));
        const histKey  = histRef.key;
        const updates  = {};

        // Update product root (privado)
        updates[`users/${uid}/supermarket/products/${productKey}/nombre`]         = name;
        updates[`users/${uid}/supermarket/products/${productKey}/categoria`]      = categoria;
        updates[`users/${uid}/supermarket/products/${productKey}/ultimo_precio`]  = price;
        updates[`users/${uid}/supermarket/products/${productKey}/ultimo_comercio`]= comercio;

        // Append to historial_precios (privado)
        updates[`users/${uid}/supermarket/products/${productKey}/historial_precios/${histKey}`] = {
          precio:   price,
          comercio: comercio,
          fecha:    Date.now()
        };

        await update(ref(db), updates);

        // Publicar en la comunidad (opt-in) — colección aparte, pública
        if (share) {
          const profile = store.state?.profile || {};
          const ppRef = push(ref(db, 'publicPrices'));
          await update(ref(db), {
            [`publicPrices/${ppRef.key}`]: {
              producto: name,
              categoria,
              precio: price,
              comercio,
              provincia: profile.provincia || '',
              zona: profile.barrio || '',
              promocion: !!promo,
              uid,
              fecha: Date.now(),
            }
          });
        }

        document.getElementById('house-name').value     = '';
        document.getElementById('house-comercio').value = '';
        document.getElementById('house-price').value    = '';
        document.getElementById('house-share').checked  = false;
        document.getElementById('house-promo').checked  = false;
        document.getElementById('house-promo-wrap')?.classList.add('hidden');
        showToast(`✓ "${name}" en ${comercio} guardado a $${fmt(price)}${share ? ' · compartido con la comunidad' : ''}`);

      } catch (err) {
        console.error('[HouseExpenses]', err);
        showError('Error al guardar. Revisá tu conexión.');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHTML;
        btn.style.opacity = '1';
      }
    });

    // Edit pre-fill
    document.getElementById('product-grid')?.addEventListener('click', async (e) => {
      const editBtn = e.target.closest('.btn-edit-price');
      if (editBtn) {
        setMode('detallado');
        document.getElementById('house-name').value     = editBtn.dataset.nombre;
        document.getElementById('house-comercio').value = editBtn.dataset.comercio;
        document.getElementById('house-price').value    = editBtn.dataset.precio;
        gsap.to('#house-form-col', { y: -6, duration: 0.2, yoyo: true, repeat: 1 });
        return;
      }

      const delBtn = e.target.closest('.btn-delete-price');
      if (delBtn) {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        const ok = await confirmDialog({ title: 'Borrar producto', message: `¿Borrar "${delBtn.dataset.nombre}" de tu libro de precios? Se pierde todo el historial.` });
        if (ok) await remove(ref(db, `users/${uid}/supermarket/products/${delBtn.dataset.id}`));
      }
    });

    // Catalog search
    document.getElementById('catalog-search')?.addEventListener('input', (e) => {
      const g = document.getElementById('product-grid');
      if (g) g.innerHTML = renderCatalog(e.target.value);
    });

    // storeUpdated
    const onUpdate = (e) => {
      if (!e.detail?.node || e.detail.node === 'supermarket') {
        refreshDatalist();
        const q = document.getElementById('catalog-search')?.value || '';
        const g = document.getElementById('product-grid');
        if (g) {
          g.innerHTML = renderCatalog(q);
          gsap.fromTo('.product-card', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, stagger: 0.04, duration: 0.3, ease: 'power2.out' });
        }
      }
    };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => { for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onUpdate); })
      .observe(vc.parentElement || document.body, { childList: true });

    // GSAP entrance
    gsap.fromTo('#house-form-col',    { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' });
    gsap.fromTo('#house-catalog-col', { opacity: 0, x: 30  }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', delay: 0.15 });
    gsap.fromTo('.product-card',      { opacity: 0, y: 12  }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.4, ease: 'power2.out', delay: 0.3 });
  }
};
