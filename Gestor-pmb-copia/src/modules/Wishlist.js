/**
 * Wishlist.js — Lista de Deseos + Calculador de Meta de Ahorro
 * GestorPMB · Vanilla JS · Tailwind v4 · GSAP · Firebase
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, update, remove, push } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { confirmDialog, showAlert } from '../utils/dialogs.js';

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(n || 0);
const fmtDate = (ts) => ts ? new Date(ts).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }) : '—';

function renderCards() {
  const items = Object.entries(store.state?.wishlist || {}).map(([id, d]) => ({ id, ...d }));
  if (!items.length) return `
    <div class="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div class="text-5xl mb-4">🛍️</div>
      <p class="font-bold text-slate-400 text-lg">Tu lista de deseos está vacía</p>
      <p class="text-slate-600 text-sm mt-1">Agregá productos que querés comprar</p>
    </div>`;
  return items.map(d => {
    const goal = d.metaId ? store.state?.savingsGoals?.[d.metaId] : null;
    const pct  = goal ? Math.min((goal.monto_actual || 0) / (goal.monto_objetivo || 1) * 100, 100) : 0;

    return `
    <div class="wish-card glass-card rounded-2xl p-5 border border-white/5 hover:border-premium-accent/20 transition-all flex flex-col gap-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <p class="font-black text-white text-base leading-tight">${escapeHtml(d.producto) || '—'}</p>
          <p class="text-2xl font-black text-premium-accent mt-1">$${fmt(d.precio)}</p>
        </div>
        <div class="flex gap-1.5 shrink-0">
          ${d.envio_gratis ? '<span class="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-black">Envío Gratis</span>' : ''}
          ${d.permite_cuotas ? '<span class="text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-black">Cuotas</span>' : ''}
        </div>
      </div>
      ${goal ? `
        <div class="p-3 rounded-xl bg-premium-accent/5 border border-premium-accent/20">
          <div class="flex justify-between items-center mb-1.5">
            <span class="text-[9px] font-black text-premium-accent uppercase tracking-widest">🎯 Ahorrando para esto</span>
            <span class="text-[10px] font-black text-white">${pct.toFixed(0)}%</span>
          </div>
          <div class="w-full h-1.5 bg-white/5 rounded-full overflow-hidden"><div class="h-full bg-premium-accent" style="width:${pct}%"></div></div>
        </div>` : ''}
      ${d.descuentos ? `<p class="text-xs text-amber-400 bg-amber-500/5 border border-amber-500/15 rounded-xl px-3 py-1.5">🏦 ${escapeHtml(d.descuentos)}</p>` : ''}
      ${d.garantia  ? `<p class="text-xs text-slate-500">🛡️ Garantía: ${escapeHtml(d.garantia)}</p>` : ''}
      ${d.pros ? `<p class="text-xs text-emerald-400/80">✓ ${escapeHtml(d.pros).replace(/\n/g,'  ·  ')}</p>` : ''}
      ${d.contras ? `<p class="text-xs text-rose-400/80">✗ ${escapeHtml(d.contras).replace(/\n/g,'  ·  ')}</p>` : ''}
      <div class="flex flex-wrap gap-2 mt-1 pt-3 border-t border-white/5">
        ${d.url ? `<a href="${escapeHtml(d.url)}" target="_blank" rel="noopener" class="text-[10px] font-black px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-all">🔗 Ver</a>` : ''}
        <button class="btn-edit text-[10px] font-black px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-all"
          data-id="${d.id}" data-producto="${encodeURIComponent(d.producto||'')}" data-precio="${d.precio||0}"
          data-url="${encodeURIComponent(d.url||'')}" data-descuentos="${encodeURIComponent(d.descuentos||'')}"
          data-garantia="${encodeURIComponent(d.garantia||'')}" data-pros="${encodeURIComponent(d.pros||'')}"
          data-contras="${encodeURIComponent(d.contras||'')}"
          data-envio="${d.envio_gratis?'1':'0'}" data-cuotas="${d.permite_cuotas?'1':'0'}">✏️ Editar</button>
        <button class="btn-delete text-[10px] font-black px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
          data-id="${d.id}" data-nombre="${encodeURIComponent(d.producto||'')}">🗑️ Borrar</button>
        ${goal
          ? `<a href="/analysis/goals" data-link class="btn-view-goal text-[10px] font-black px-3 py-1.5 rounded-lg bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent border border-premium-accent/20 transition-all ml-auto">📊 Ver progreso</a>`
          : `<button class="btn-goal text-[10px] font-black px-3 py-1.5 rounded-lg bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent border border-premium-accent/20 transition-all ml-auto"
              data-id="${d.id}" data-nombre="${encodeURIComponent(d.producto||'')}" data-precio="${d.precio||0}">⭐ Meta de Ahorro</button>`}
      </div>
    </div>`;
  }).join('');
}

export const Wishlist = {
  name: 'wishlist',
  protected: true,

  render: () => `
    <div class="text-slate-200 pb-20" id="wish-root">
      <div class="mb-8">
        <div class="flex items-center gap-3 mb-1">
          <div class="w-10 h-10 rounded-2xl bg-pink-500/15 flex items-center justify-center text-pink-400">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
          </div>
          <h1 class="text-3xl font-black text-white tracking-tight">Lista de Deseos</h1>
        </div>
        <p class="text-slate-500 text-sm">Planificá compras grandes y convertílas en metas de ahorro</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <!-- FORM -->
        <div class="lg:col-span-2" id="wish-form-col">
          <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">
            <div class="px-8 pt-8 pb-6 border-b border-white/5 bg-pink-500/5">
              <h2 id="form-title" class="text-lg font-black text-white">Nuevo Deseo</h2>
              <p class="text-xs text-slate-500 mt-0.5">Solo Producto y Precio son obligatorios</p>
            </div>
            <div class="px-8 py-7 space-y-5">
              <input type="hidden" id="wish-edit-id">
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Producto <span class="text-pink-400">*</span></label>
                <input id="wish-producto" type="text" maxlength="120"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-pink-500/60 transition-colors placeholder-slate-700"
                  placeholder="Ej: LG OLED 55, iPhone 16, Sillón...">
              </div>
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Precio <span class="text-pink-400">*</span></label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-slate-600 pointer-events-none">$</span>
                  <input id="wish-precio" type="number" min="0.01" step="0.01"
                    class="w-full bg-white/5 border border-white/10 pl-10 pr-4 py-4 rounded-2xl text-xl font-black text-white focus:outline-none focus:border-pink-500/60 transition-colors placeholder-slate-700"
                    placeholder="0,00">
                </div>
              </div>
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Link / URL</label>
                <div class="flex gap-2">
                  <input id="wish-url" type="url"
                    class="flex-1 bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-pink-500/60 transition-colors placeholder-slate-700"
                    placeholder="https://...">
                  <button id="btn-test-url" class="px-4 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-all text-sm" title="Probar link">🔗</button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <label class="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/8 transition-all">
                  <span class="text-sm font-bold text-slate-300">Envío Gratis</span>
                  <div class="relative"><input type="checkbox" id="wish-envio" class="sr-only peer"><div class="w-10 h-5 rounded-full bg-white/10 peer-checked:bg-emerald-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"></div></div>
                </label>
                <label class="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/8 transition-all">
                  <span class="text-sm font-bold text-slate-300">Cuotas</span>
                  <div class="relative"><input type="checkbox" id="wish-cuotas" class="sr-only peer"><div class="w-10 h-5 rounded-full bg-white/10 peer-checked:bg-blue-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"></div></div>
                </label>
              </div>
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Descuentos Bancarios</label>
                <input id="wish-descuentos" type="text" maxlength="80"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-pink-500/60 transition-colors placeholder-slate-700"
                  placeholder="Ej: 15% con Galicia los lunes">
              </div>
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Garantía</label>
                <input id="wish-garantia" type="text" maxlength="60"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-pink-500/60 transition-colors placeholder-slate-700"
                  placeholder="Ej: 12 meses de fábrica">
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">✓ Pros</label>
                  <textarea id="wish-pros" rows="3" maxlength="300"
                    class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-2xl text-xs font-semibold text-white focus:outline-none focus:border-emerald-500/50 transition-colors placeholder-slate-700 resize-none"
                    placeholder="Un punto por línea"></textarea>
                </div>
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">✗ Contras</label>
                  <textarea id="wish-contras" rows="3" maxlength="300"
                    class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-2xl text-xs font-semibold text-white focus:outline-none focus:border-rose-500/50 transition-colors placeholder-slate-700 resize-none"
                    placeholder="Un punto por línea"></textarea>
                </div>
              </div>
              <p id="wish-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl px-5 py-3"></p>
              <div class="flex gap-3">
                <button id="wish-submit" class="flex-1 py-4 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-2 transition-all"
                  style="background:linear-gradient(135deg,#ec4899,#db2777);box-shadow:0 8px 32px rgba(236,72,153,0.2)">
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                  Guardar en Lista
                </button>
                <button id="wish-cancel-edit" class="hidden px-4 py-4 rounded-2xl font-black text-xs text-slate-400 hover:text-white bg-white/5 border border-white/10 transition-all">✕</button>
              </div>
            </div>
          </div>
        </div>

        <!-- CARDS -->
        <div class="lg:col-span-3" id="wish-cards-col">
          <div id="wish-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${renderCards()}
          </div>
        </div>
      </div>

      <!-- GOAL MODAL -->
      <div id="modal-goal" class="fixed inset-0 z-[200] items-center justify-center p-4" style="display:none">
        <div id="modal-goal-bg" class="absolute inset-0" style="background:rgba(5,5,15,0.92);backdrop-filter:blur(16px)"></div>
        <div class="glass-card w-full max-w-lg rounded-[2.5rem] relative z-10 shadow-2xl overflow-hidden border border-white/8">
          <div class="px-8 pt-8 pb-6 border-b border-white/5 bg-premium-accent/5">
            <h3 class="text-xl font-black text-white">⭐ Calculador de Meta</h3>
            <p id="goal-product-name" class="text-xs text-slate-500 mt-0.5"></p>
          </div>
          <div class="px-8 py-6 space-y-5">
            <div class="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5">
              <p class="text-sm text-slate-400">Meta de ahorro:</p>
              <p id="goal-amount" class="text-xl font-black text-premium-accent">$0</p>
            </div>
            <!-- Mode tabs -->
            <div class="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5">
              <button id="tab-a" class="flex-1 py-2.5 rounded-xl text-xs font-black transition-all bg-premium-accent text-premium-dark">📅 Elegir Fecha</button>
              <button id="tab-b" class="flex-1 py-2.5 rounded-xl text-xs font-black transition-all text-slate-400 hover:text-white">💰 Elegir Cuota</button>
            </div>
            <!-- Mode A -->
            <div id="mode-a" class="space-y-4">
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Fecha objetivo</label>
                <input id="goal-date" type="date"
                  class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-premium-accent transition-colors">
                <p class="text-[10px] text-slate-600 mt-1.5">Ej: si es para el cumpleaños de mamá, poné esa fecha exacta</p>
              </div>
              <div id="result-a" class="p-4 rounded-2xl bg-white/5 border border-white/5 hidden space-y-2">
                <div>
                  <p class="text-xs text-slate-500 mb-1">Te conviene ahorrar:</p>
                  <p id="cuota-result" class="text-2xl font-black text-premium-accent"></p>
                </div>
                <p id="months-result" class="text-xs text-slate-500"></p>
              </div>
            </div>
            <!-- Mode B -->
            <div id="mode-b" class="space-y-4 hidden">
              <div>
                <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Cuota mensual que puedo ahorrar</label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-slate-600 pointer-events-none">$</span>
                  <input id="goal-cuota" type="number" min="1" step="1"
                    class="w-full bg-white/5 border border-white/10 pl-10 pr-4 py-4 rounded-2xl text-xl font-black text-white focus:outline-none focus:border-premium-accent transition-colors placeholder-slate-700"
                    placeholder="0,00">
                </div>
              </div>
              <div id="result-b" class="p-4 rounded-2xl bg-white/5 border border-white/5 hidden">
                <p class="text-xs text-slate-500 mb-1">Alcanzarás tu meta en:</p>
                <p id="date-result" class="text-2xl font-black text-premium-accent"></p>
                <p id="month-count-result" class="text-xs text-slate-500 mt-1"></p>
              </div>
            </div>
          </div>
          <div class="px-8 pb-8 flex flex-col gap-3">
            <button id="btn-create-goal" class="w-full py-4 rounded-2xl font-black text-sm text-white transition-all flex items-center justify-center gap-2"
              style="background:linear-gradient(135deg,#38bdf8,#0ea5e9);box-shadow:0 8px 32px rgba(56,189,248,0.2)">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
              Crear Meta Oficial
            </button>
            <button id="btn-close-goal" class="w-full py-3 text-slate-500 font-bold text-sm hover:text-white transition-colors">Cancelar</button>
          </div>
        </div>
      </div>

      <!-- Toast -->
      <div id="wish-toast" class="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-3 shadow-2xl pointer-events-none"
        style="opacity:0;background:rgba(236,72,153,0.15);border:1px solid rgba(236,72,153,0.3);color:#f472b6">
        <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
        <span id="wish-toast-msg">Guardado</span>
      </div>
    </div>`,

  afterRender: () => {
    const auth = getAuth();

    // ── Helpers ────────────────────────────────────────────────────────────────
    const toast = (msg, ok = true) => {
      const t = document.getElementById('wish-toast');
      const m = document.getElementById('wish-toast-msg');
      if (!t || !m) return;
      m.textContent = msg;
      t.style.background  = ok ? 'rgba(236,72,153,0.15)' : 'rgba(239,68,68,0.15)';
      t.style.borderColor = ok ? 'rgba(236,72,153,0.3)'  : 'rgba(239,68,68,0.3)';
      t.style.color       = ok ? '#f472b6' : '#f87171';
      gsap.fromTo(t, { opacity:0, y:20 }, { opacity:1, y:0, duration:0.4, ease:'power3.out',
        onComplete: () => gsap.to(t, { opacity:0, y:20, delay:2.8, duration:0.4 }) });
    };
    const showErr = (msg) => {
      const e = document.getElementById('wish-error');
      if (!e) return;
      e.textContent = msg; e.classList.remove('hidden');
      gsap.fromTo(e, { x:-6 }, { x:0, duration:0.3, ease:'elastic.out(1,0.5)' });
    };
    const clearErr = () => document.getElementById('wish-error')?.classList.add('hidden');

    // ── Form helpers ───────────────────────────────────────────────────────────
    const resetForm = () => {
      ['wish-edit-id','wish-producto','wish-precio','wish-url','wish-descuentos','wish-garantia','wish-pros','wish-contras']
        .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
      document.getElementById('wish-envio').checked  = false;
      document.getElementById('wish-cuotas').checked = false;
      document.getElementById('form-title').textContent = 'Nuevo Deseo';
      document.getElementById('wish-cancel-edit').classList.add('hidden');
      clearErr();
    };

    const prefillForm = (btn) => {
      document.getElementById('wish-edit-id').value   = btn.dataset.id;
      document.getElementById('wish-producto').value  = decodeURIComponent(btn.dataset.producto);
      document.getElementById('wish-precio').value    = btn.dataset.precio;
      document.getElementById('wish-url').value       = decodeURIComponent(btn.dataset.url);
      document.getElementById('wish-descuentos').value= decodeURIComponent(btn.dataset.descuentos);
      document.getElementById('wish-garantia').value  = decodeURIComponent(btn.dataset.garantia);
      document.getElementById('wish-pros').value      = decodeURIComponent(btn.dataset.pros);
      document.getElementById('wish-contras').value   = decodeURIComponent(btn.dataset.contras);
      document.getElementById('wish-envio').checked   = btn.dataset.envio === '1';
      document.getElementById('wish-cuotas').checked  = btn.dataset.cuotas === '1';
      document.getElementById('form-title').textContent = 'Editar Deseo';
      document.getElementById('wish-cancel-edit').classList.remove('hidden');
      gsap.to('#wish-form-col', { y:-6, duration:0.2, yoyo:true, repeat:1 });
      document.getElementById('wish-producto').focus();
    };

    // ── Save / Edit ────────────────────────────────────────────────────────────
    document.getElementById('wish-submit')?.addEventListener('click', async () => {
      clearErr();
      const producto = document.getElementById('wish-producto')?.value.trim();
      const precio   = parseFloat(document.getElementById('wish-precio')?.value);
      if (!producto)         { showErr('El nombre del producto es obligatorio.'); return; }
      if (!precio || precio<=0){ showErr('Ingresá un precio válido.'); return; }
      const uid = auth.currentUser?.uid;
      if (!uid) { showErr('Sesión expirada.'); return; }

      const editId  = document.getElementById('wish-edit-id')?.value;
      const existing = editId ? store.state?.wishlist?.[editId] : null;
      const key    = editId || push(ref(db, `users/${uid}/wishlist`)).key;
      const btn    = document.getElementById('wish-submit');
      const orig   = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = '⏳ Guardando...'; btn.style.opacity = '0.8';

      try {
        const updates = {};
        updates[`users/${uid}/wishlist/${key}`] = {
          producto,
          precio,
          url:           document.getElementById('wish-url')?.value.trim()         || '',
          envio_gratis:  document.getElementById('wish-envio')?.checked             || false,
          permite_cuotas:document.getElementById('wish-cuotas')?.checked            || false,
          descuentos:    document.getElementById('wish-descuentos')?.value.trim()   || '',
          garantia:      document.getElementById('wish-garantia')?.value.trim()     || '',
          pros:          document.getElementById('wish-pros')?.value.trim()         || '',
          contras:       document.getElementById('wish-contras')?.value.trim()      || '',
          metaId:        existing?.metaId || null,
          creadoEn:      existing?.creadoEn || Date.now()
        };

        // Si el precio cambió y este deseo ya tiene una meta vinculada, mantenemos
        // el objetivo de la meta sincronizado con el precio real del producto.
        if (existing?.metaId && existing.precio !== precio) {
          updates[`users/${uid}/savingsGoals/${existing.metaId}/monto_objetivo`] = precio;
        }

        await update(ref(db), updates);
        resetForm();
        toast(`✓ "${producto}" guardado`);
      } catch (err) {
        console.error('[Wishlist]', err);
        showErr('Error al guardar. Revisá tu conexión.');
      } finally {
        btn.disabled = false; btn.innerHTML = orig; btn.style.opacity = '1';
      }
    });

    document.getElementById('wish-cancel-edit')?.addEventListener('click', resetForm);

    // ── Cards event delegation ─────────────────────────────────────────────────
    document.getElementById('wish-grid')?.addEventListener('click', async (e) => {
      const uid = auth.currentUser?.uid;

      // Edit
      const editBtn = e.target.closest('.btn-edit');
      if (editBtn) { prefillForm(editBtn); return; }

      // Delete
      const delBtn = e.target.closest('.btn-delete');
      if (delBtn && uid) {
        const nombre = decodeURIComponent(delBtn.dataset.nombre);
        const ok = await confirmDialog({ title: 'Borrar deseo', message: `¿Borrar "${nombre}" de tu lista de deseos?` });
        if (!ok) return;
        try {
          await remove(ref(db, `users/${uid}/wishlist/${delBtn.dataset.id}`));
          toast(`🗑️ "${nombre}" eliminado`);
        } catch { toast('Error al borrar', false); }
        return;
      }

      // Open Goal Modal
      const goalBtn = e.target.closest('.btn-goal');
      if (goalBtn) {
        currentGoalId    = goalBtn.dataset.id;
        currentGoalName  = decodeURIComponent(goalBtn.dataset.nombre);
        currentGoalPrice = parseFloat(goalBtn.dataset.precio) || 0;
        document.getElementById('goal-product-name').textContent = currentGoalName;
        document.getElementById('goal-amount').textContent = `$${fmt(currentGoalPrice)}`;
        document.getElementById('result-a').classList.add('hidden');
        document.getElementById('result-b').classList.add('hidden');
        if (document.getElementById('goal-date'))
          document.getElementById('goal-date').value = '';
        if (document.getElementById('goal-cuota'))
          document.getElementById('goal-cuota').value = '';
        const modal = document.getElementById('modal-goal');
        modal.style.display = 'flex';
        gsap.fromTo('#modal-goal .glass-card', { opacity:0, scale:0.95, y:20 }, { opacity:1, scale:1, y:0, duration:0.35, ease:'power3.out' });
      }
    });

    // ── Goal Modal ─────────────────────────────────────────────────────────────
    let currentGoalId = null, currentGoalName = '', currentGoalPrice = 0;

    const closeGoalModal = () => {
      gsap.to('#modal-goal .glass-card', { opacity:0, scale:0.95, y:10, duration:0.25, ease:'power2.in',
        onComplete: () => { document.getElementById('modal-goal').style.display = 'none'; } });
    };
    document.getElementById('btn-close-goal')?.addEventListener('click', closeGoalModal);
    document.getElementById('modal-goal-bg')?.addEventListener('click', closeGoalModal);

    // Tabs
    const setTab = (mode) => {
      const isA = mode === 'a';
      document.getElementById('mode-a').classList.toggle('hidden', !isA);
      document.getElementById('mode-b').classList.toggle('hidden', isA);
      const tA = document.getElementById('tab-a');
      const tB = document.getElementById('tab-b');
      tA.style.background = isA ? 'var(--color-premium-accent,#38bdf8)' : 'transparent';
      tA.style.color      = isA ? '#0f172a' : '#94a3b8';
      tB.style.background = !isA ? 'var(--color-premium-accent,#38bdf8)' : 'transparent';
      tB.style.color      = !isA ? '#0f172a' : '#94a3b8';
    };
    document.getElementById('tab-a')?.addEventListener('click', () => setTab('a'));
    document.getElementById('tab-b')?.addEventListener('click', () => setTab('b'));

    // Mode A: Fecha exacta → sugerencia por día, semana o mes según cuánto falta
    document.getElementById('goal-date')?.addEventListener('change', (e) => {
      const val = e.target.value; // "YYYY-MM-DD"
      if (!val || !currentGoalPrice) return;
      const target = new Date(val + 'T00:00:00');
      const now    = new Date();
      const days   = Math.ceil((target - now) / 86400000);
      const resultBox = document.getElementById('result-a');
      if (days <= 0) { resultBox.classList.add('hidden'); return; }

      const weeks  = days / 7;
      const months = days / 30.44;
      let cuotaTexto, detalleTexto;

      if (days <= 31) {
        // Muy cerca: recomendamos por día y por semana
        const porDia    = currentGoalPrice / days;
        const porSemana = currentGoalPrice / Math.max(weeks, 1);
        cuotaTexto   = `$${fmt(porDia)}/día`;
        detalleTexto = `O $${fmt(porSemana)}/semana · Faltan ${days} día${days !== 1 ? 's' : ''}`;
      } else if (days <= 90) {
        // 1 a 3 meses: por semana
        const porSemana = currentGoalPrice / weeks;
        cuotaTexto   = `$${fmt(porSemana)}/semana`;
        detalleTexto = `O $${fmt(currentGoalPrice / months)}/mes · Faltan ${Math.round(weeks)} semanas`;
      } else {
        // Más de 3 meses: por mes
        const porMes = currentGoalPrice / months;
        cuotaTexto   = `$${fmt(porMes)}/mes`;
        detalleTexto = `Faltan ${Math.round(months)} meses para el ${target.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })}`;
      }

      document.getElementById('cuota-result').textContent = cuotaTexto;
      document.getElementById('months-result').textContent = detalleTexto;
      resultBox.classList.remove('hidden');
    });

    // Mode B: Monthly → Target date
    document.getElementById('goal-cuota')?.addEventListener('input', (e) => {
      const cuota = parseFloat(e.target.value);
      if (!cuota || cuota <= 0 || !currentGoalPrice) { document.getElementById('result-b').classList.add('hidden'); return; }
      const months = Math.ceil(currentGoalPrice / cuota);
      const target = new Date();
      target.setMonth(target.getMonth() + months);
      const label  = target.toLocaleDateString('es-AR', { month:'long', year:'numeric' });
      document.getElementById('date-result').textContent       = label.charAt(0).toUpperCase() + label.slice(1);
      document.getElementById('month-count-result').textContent= `${months} mes${months!==1?'es':''} ahorrando $${fmt(cuota)}/mes`;
      document.getElementById('result-b').classList.remove('hidden');
    });

    // Create Official Goal
    document.getElementById('btn-create-goal')?.addEventListener('click', async () => {
      const uid = auth.currentUser?.uid;
      if (!uid || !currentGoalPrice) return;
      const btn  = document.getElementById('btn-create-goal');
      const orig = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = '⏳ Creando...'; btn.style.opacity = '0.8';

      try {
        const goalKey = push(ref(db, `users/${uid}/savingsGoals`)).key;

        // Detect active mode for metadata
        const isA = !document.getElementById('mode-a').classList.contains('hidden');
        const dateVal = document.getElementById('goal-date')?.value;
        const meta = isA
          ? { fecha_limite: dateVal ? new Date(dateVal + 'T00:00:00').getTime() : null }
          : { cuota_mensual: parseFloat(document.getElementById('goal-cuota')?.value) || 0 };

        const updates = {};
        updates[`users/${uid}/savingsGoals/${goalKey}`] = {
          Nombre_meta:   currentGoalName,
          monto_objetivo: currentGoalPrice,
          monto_actual:   0,
          wishlistId:     currentGoalId,
          ...meta,
          creadoEn: Date.now()
        };
        // Vínculo bidireccional: el deseo queda marcado con su meta
        updates[`users/${uid}/wishlist/${currentGoalId}/metaId`] = goalKey;
        await update(ref(db), updates);
        closeGoalModal();
        toast(`⭐ Meta "${currentGoalName}" creada exitosamente`);
      } catch (err) {
        console.error('[Wishlist] goal error:', err);
        toast('Error al crear la meta', false);
      } finally {
        btn.disabled = false; btn.innerHTML = orig; btn.style.opacity = '1';
      }
    });

    // ── Test URL button ────────────────────────────────────────────────────────
    document.getElementById('btn-test-url')?.addEventListener('click', () => {
      const url = document.getElementById('wish-url')?.value.trim();
      if (url) window.open(url, '_blank', 'noopener');
    });

    // ── storeUpdated reactivity ────────────────────────────────────────────────
    const onUpdate = (e) => {
      if (!e.detail?.node || e.detail.node === 'wishlist' || e.detail.node === 'savingsGoals') {
        const g = document.getElementById('wish-grid');
        if (g) {
          g.innerHTML = renderCards();
          gsap.fromTo('.wish-card', { opacity:0, y:12 }, { opacity:1, y:0, stagger:0.06, duration:0.35, ease:'power2.out' });
        }
      }
    };
    window.addEventListener('storeUpdated', onUpdate);
    const vc = document.getElementById('view-container');
    if (vc) new MutationObserver(ms => {
      for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onUpdate);
    }).observe(vc.parentElement || document.body, { childList:true });

    // ── GSAP entrance ──────────────────────────────────────────────────────────
    gsap.fromTo('#wish-form-col', { opacity:0, x:-30 }, { opacity:1, x:0, duration:0.6, ease:'power3.out' });
    gsap.fromTo('#wish-cards-col',{ opacity:0, x:30  }, { opacity:1, x:0, duration:0.6, ease:'power3.out', delay:0.15 });
    gsap.fromTo('.wish-card',     { opacity:0, y:12  }, { opacity:1, y:0, stagger:0.06, duration:0.35, ease:'power2.out', delay:0.3 });
  }
};
