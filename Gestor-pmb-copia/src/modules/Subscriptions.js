/**
 * Subscriptions.js
 * Módulo de Suscripciones y Pagos Recurrentes
 * Con cálculo de impuestos de Argentina (Dólar Tarjeta) y logos reales
 */
import { store } from '../store/AppStore.js';
import { db } from '../services/Firebase.js';
import { ref, push, update, remove } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import gsap from 'gsap';
import { escapeHtml } from '../utils/sanitize.js';
import { confirmDialog, showAlert } from '../utils/dialogs.js';

// Logos oficiales (URLs públicas confiables)
const SERVICES = [
  { id: 'netflix', name: 'Netflix', color: 'from-red-600 to-red-900', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg' },
  { id: 'spotify', name: 'Spotify', color: 'from-green-500 to-green-700', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Spotify_logo_with_text.svg' },
  { id: 'youtube', name: 'YouTube Premium', color: 'from-red-500 to-red-700', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/YouTube_Logo_2017.svg' },
  { id: 'prime', name: 'Prime Video', color: 'from-blue-500 to-blue-700', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Prime_Video.png' },
  { id: 'disney', name: 'Disney+', color: 'from-blue-700 to-indigo-900', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg' },
  { id: 'max', name: 'Max', color: 'from-blue-600 to-blue-900', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Max_logo.svg' },
  { id: 'apple', name: 'Apple One / TV', color: 'from-slate-700 to-slate-900', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
  { id: 'chatgpt', name: 'ChatGPT Plus', color: 'from-teal-600 to-teal-800', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg' },
  { id: 'icloud', name: 'iCloud+', color: 'from-blue-400 to-blue-600', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/1c/ICloud_logo.svg' },
  { id: 'google', name: 'Google One', color: 'from-yellow-500 to-red-500', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a4/Google_One_logo.svg' },
  { id: 'adobe', name: 'Adobe CC', color: 'from-red-500 to-red-700', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Adobe_Creative_Cloud_rainbow_icon.svg' },
  { id: 'custom', name: 'Otro (Personalizado)', color: 'from-slate-600 to-slate-800', logo: '' }
];

let dolarTarjeta = 1600; // Fallback
let isFetchingDolar = true;

const fetchDolarTarjeta = async () => {
  try {
    const res = await fetch('https://dolarapi.com/v1/dolares/tarjeta');
    const data = await res.json();
    if (data.venta) dolarTarjeta = data.venta;
  } catch (e) {
    console.error('Error fetching dolar tarjeta', e);
  } finally {
    isFetchingDolar = false;
  }
};

const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function renderCards(subs) {
  const items = Object.entries(subs || {}).map(([id, s]) => ({ id, ...s }));
  
  if (!items.length) {
    return `
      <div class="col-span-full flex flex-col items-center justify-center py-20 text-center">
        <div class="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 text-3xl">🔁</div>
        <p class="font-bold text-slate-400 text-lg">No tenés suscripciones activas</p>
        <p class="text-slate-600 text-sm mt-1">Agregá tus servicios para controlar tus gastos fijos</p>
      </div>`;
  }

  return items.map(sub => {
    const service = SERVICES.find(s => s.id === sub.serviceId) || SERVICES[SERVICES.length - 1];
    const isARS = sub.currency === 'ARS';
    const finalARS = isARS ? (sub.costUSD * dolarTarjeta) : 0;
    
    return `
      <div class="sub-card glass-card rounded-[2rem] p-6 border border-white/5 hover:border-indigo-500/30 transition-all flex flex-col justify-between group overflow-hidden relative">
        <div class="absolute inset-0 bg-gradient-to-br ${service.color} opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none"></div>
        
        <div class="relative z-10 flex justify-between items-start mb-6">
          <div class="w-12 h-12 rounded-2xl bg-white/10 p-2 flex items-center justify-center backdrop-blur-md">
            ${service.logo 
              ? `<img src="${service.logo}" alt="${service.name}" class="max-w-full max-h-full object-contain filter ${service.id==='apple'||service.id==='chatgpt'?'invert opacity-80':''}">` 
              : `<span class="text-xl">💳</span>`}
          </div>
          <button class="btn-delete-sub w-8 h-8 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors" data-id="${sub.id}" data-name="${escapeHtml(sub.customName || service.name)}" title="Eliminar Suscripción">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>

        <div class="relative z-10">
          <h3 class="text-lg font-black text-white mb-1">${escapeHtml(sub.customName) || service.name}</h3>
          
          <div class="mt-4 pt-4 border-t border-white/10 space-y-2">
            <div class="flex justify-between items-end">
              <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Costo Base (USD)</span>
              <span class="text-sm font-bold text-slate-300">U$D ${fmt(sub.costUSD)}</span>
            </div>
            
            <div class="flex justify-between items-end">
              <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Moneda de Pago</span>
              <span class="text-[10px] font-black px-2 py-0.5 rounded-md ${isARS ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}">
                ${isARS ? 'Pesos (ARS)' : 'Dólares (USD)'}
              </span>
            </div>

            <div class="flex justify-between items-end pt-2">
              <span class="text-[10px] font-black text-white uppercase tracking-widest">Impacto Mensual</span>
              <span class="text-xl font-black ${isARS ? 'text-amber-400' : 'text-emerald-400'}">
                ${isARS ? `$${fmt(finalARS)}` : `U$D ${fmt(sub.costUSD)}`}
              </span>
            </div>
            
            ${isARS ? `<p class="text-[9px] text-slate-500 text-right leading-tight mt-1">Incluye Impuesto PAIS y Ganancias<br>(Dólar Tarjeta: $${fmt(dolarTarjeta)})</p>` : ''}

            <div class="flex justify-between items-end pt-2 border-t border-white/5 mt-2">
              <span class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Se cobra el</span>
              <span class="text-[10px] font-black text-white">Día ${sub.dia_vencimiento || 1}</span>
            </div>
            ${sub.tarjeta_id && store.state?.creditCards?.[sub.tarjeta_id] ? `
            <div class="flex justify-between items-end">
              <span class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Con la tarjeta</span>
              <span class="text-[10px] font-black text-premium-accent">${escapeHtml(store.state.creditCards[sub.tarjeta_id].Nombre)}</span>
            </div>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

export const Subscriptions = {
  name: 'subscriptions',
  protected: true,

  render: () => {
    return `
      <div class="text-slate-200 pb-20" id="subs-root">
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-1">
            <div class="w-10 h-10 rounded-2xl bg-indigo-500/15 flex items-center justify-center text-indigo-400">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
            </div>
            <h1 class="text-3xl font-black text-white tracking-tight">Suscripciones y Servicios</h1>
          </div>
          <p class="text-slate-500 text-sm">Gestioná tus gastos fijos recurrentes calculando los impuestos reales de Argentina</p>
        </div>

        <!-- Totals -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8" id="subs-totals">
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-emerald-500 bg-white/5 flex flex-col justify-between shadow-xl">
            <h3 class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total en Dólares Puros</h3>
            <p class="text-3xl font-black text-white" id="total-usd">U$D 0.00</p>
            <p class="text-xs text-slate-500 mt-2">Pagado sin impuestos (desde caja de ahorro USD)</p>
          </div>
          <div class="glass-card p-6 rounded-[2rem] border-t-4 border-amber-500 bg-white/5 flex flex-col justify-between shadow-xl">
            <h3 class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total en Pesos (Aprox)</h3>
            <p class="text-3xl font-black text-white" id="total-ars">$0.00</p>
            <p class="text-xs text-slate-500 mt-2">Pagado con tarjeta incluyendo todos los impuestos</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Form -->
          <div class="lg:col-span-1">
            <div class="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl lg:sticky lg:top-24">
              <div class="px-6 pt-6 pb-4 border-b border-white/5 bg-indigo-500/5">
                <h2 class="text-lg font-black text-white">Nueva Suscripción</h2>
              </div>
              <div class="p-6 space-y-5">
                
                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Servicio</label>
                  <select id="sub-service" class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-bold text-white focus:outline-none focus:border-indigo-500/60 transition-colors appearance-none cursor-pointer">
                    ${SERVICES.map(s => `<option value="${s.id}" class="bg-slate-900 text-white">${s.name}</option>`).join('')}
                  </select>
                </div>

                <div id="custom-name-container" class="hidden">
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Nombre del Servicio</label>
                  <input id="sub-custom-name" type="text" maxlength="40" class="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-indigo-500/60 transition-colors" placeholder="Ej: PlayStation Plus">
                </div>

                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Costo Original (USD)</label>
                  <div class="relative">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-slate-600 pointer-events-none">U$D</span>
                    <input id="sub-cost" type="number" min="0.01" step="0.01" class="w-full bg-white/5 border border-white/10 pl-14 pr-4 py-4 rounded-2xl text-xl font-black text-white focus:outline-none focus:border-indigo-500/60 transition-colors" placeholder="0.00">
                  </div>
                  <p class="text-[9px] text-slate-500 mt-2 leading-tight">Ingresá el valor base en dólares, tal como figura en la página oficial del servicio.</p>
                </div>

                <div>
                  <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">¿En qué moneda lo pagás?</label>
                  <div class="grid grid-cols-2 gap-2">
                    <label class="flex flex-col items-center justify-center p-3 rounded-xl border border-white/10 bg-white/5 cursor-pointer hover:bg-white/10 transition-colors group relative">
                      <input type="radio" name="sub-currency" value="ARS" checked class="peer sr-only">
                      <div class="absolute inset-0 border-2 border-transparent peer-checked:border-amber-500 rounded-xl transition-all"></div>
                      <span class="text-xl mb-1">🇦🇷</span>
                      <span class="text-xs font-bold text-white">En Pesos</span>
                      <span class="text-[9px] text-slate-400">Con impuestos</span>
                    </label>
                    <label class="flex flex-col items-center justify-center p-3 rounded-xl border border-white/10 bg-white/5 cursor-pointer hover:bg-white/10 transition-colors group relative">
                      <input type="radio" name="sub-currency" value="USD" class="peer sr-only">
                      <div class="absolute inset-0 border-2 border-transparent peer-checked:border-emerald-500 rounded-xl transition-all"></div>
                      <span class="text-xl mb-1">🇺🇸</span>
                      <span class="text-xs font-bold text-white">En Dólares</span>
                      <span class="text-[9px] text-slate-400">Sin impuestos</span>
                    </label>
                  </div>
                </div>
                
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Día de cobro</label>
                    <input id="sub-due-day" type="number" min="1" max="31" placeholder="15" class="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-indigo-500/60">
                  </div>
                  <div>
                    <label class="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Tarjeta</label>
                    <select id="sub-card" class="w-full bg-white/5 border border-white/10 px-3 py-3 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-indigo-500/60">
                      <option value="" class="bg-slate-900">Sin especificar</option>
                    </select>
                  </div>
                </div>

                <div id="sub-preview" class="p-4 rounded-xl bg-white/5 border border-white/5 hidden">
                  <p class="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Costo Total Mensual (Estimado)</p>
                  <p id="sub-preview-amount" class="text-2xl font-black text-white"></p>
                </div>

                <p id="sub-error" class="hidden text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2"></p>

                <button id="sub-submit" class="w-full py-4 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-2 transition-all shadow-lg" style="background:linear-gradient(135deg,#6366f1,#4338ca);box-shadow:0 8px 32px rgba(99,102,241,0.25)">
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
                  Agregar Suscripción
                </button>
              </div>
            </div>
          </div>

          <!-- Cards Layout -->
          <div class="lg:col-span-2">
            <div id="subs-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Rendered via JS -->
              <div class="col-span-full py-10 text-center text-slate-500">
                <svg class="w-8 h-8 animate-spin mx-auto" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
              </div>
            </div>
          </div>

        </div>

      </div>
    `;
  },
  afterRender: async () => {
    const auth = getAuth();
    await fetchDolarTarjeta();
    
    const uiPreview = document.getElementById('sub-preview');
    const uiPreviewAmt = document.getElementById('sub-preview-amount');

    const populateCardSelect = () => {
      const sel = document.getElementById('sub-card');
      if (!sel) return;
      const cards = Object.entries(store.state?.creditCards || {});
      const current = sel.value;
      sel.innerHTML = '<option value="" class="bg-slate-900">Sin especificar</option>' +
        cards.map(([id, c]) => `<option value="${id}" class="bg-slate-900">${escapeHtml(c.Nombre)} (••${escapeHtml(c.ultimos4) || '----'})</option>`).join('');
      sel.value = current;
    };
    populateCardSelect();

    // Updates the preview box in the form
    const updatePreview = () => {
      const cost = parseFloat(document.getElementById('sub-cost').value) || 0;
      const currency = document.querySelector('input[name="sub-currency"]:checked')?.value || 'ARS';
      
      if (cost <= 0) {
        uiPreview.classList.add('hidden');
        return;
      }
      
      uiPreview.classList.remove('hidden');
      if (currency === 'ARS') {
        uiPreviewAmt.textContent = `$${fmt(cost * dolarTarjeta)}`;
        uiPreviewAmt.className = 'text-2xl font-black text-amber-400';
      } else {
        uiPreviewAmt.textContent = `U$D ${fmt(cost)}`;
        uiPreviewAmt.className = 'text-2xl font-black text-emerald-400';
      }
    };

    document.getElementById('sub-cost')?.addEventListener('input', updatePreview);
    document.querySelectorAll('input[name="sub-currency"]').forEach(r => r.addEventListener('change', updatePreview));

    document.getElementById('sub-service')?.addEventListener('change', (e) => {
      const container = document.getElementById('custom-name-container');
      if (e.target.value === 'custom') {
        container.classList.remove('hidden');
      } else {
        container.classList.add('hidden');
        document.getElementById('sub-custom-name').value = '';
      }
    });

    const refreshGrid = () => {
      const subs = store.state.subscriptions || {};
      const grid = document.getElementById('subs-grid');
      if (grid) {
        grid.innerHTML = renderCards(subs);
        gsap.fromTo('.sub-card', { opacity: 0, y: 15 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.4, ease: 'power2.out' });
      }

      // Calculate totals
      let totalUSD = 0;
      let totalARS = 0;
      Object.values(subs).forEach(s => {
        if (s.currency === 'USD') totalUSD += s.costUSD;
        else totalARS += (s.costUSD * dolarTarjeta);
      });

      const elUSD = document.getElementById('total-usd');
      const elARS = document.getElementById('total-ars');
      if (elUSD) elUSD.textContent = `U$D ${fmt(totalUSD)}`;
      if (elARS) elARS.textContent = `$${fmt(totalARS)}`;
    };

    // First render
    refreshGrid();

    // Store update reactivity
    const onStoreUpdate = (e) => {
      if (!e.detail?.node || e.detail.node === 'subscriptions') {
        refreshGrid();
      }
      if (!e.detail?.node || e.detail.node === 'creditCards') {
        populateCardSelect();
      }
    };
    window.addEventListener('storeUpdated', onStoreUpdate);
    const vc = document.getElementById('view-container');
    if (vc) {
      new MutationObserver(ms => {
        for (const m of ms) if (m.removedNodes.length) window.removeEventListener('storeUpdated', onStoreUpdate);
      }).observe(vc.parentElement || document.body, { childList:true });
    }

    // Submit handler
    document.getElementById('sub-submit')?.addEventListener('click', async () => {
      const errEl = document.getElementById('sub-error');
      const showError = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };
      errEl.classList.add('hidden');

      const serviceId = document.getElementById('sub-service').value;
      const customName = document.getElementById('sub-custom-name').value.trim();
      const costUSD = parseFloat(document.getElementById('sub-cost').value);
      const currency = document.querySelector('input[name="sub-currency"]:checked')?.value || 'ARS';
      const dueDayRaw = parseInt(document.getElementById('sub-due-day').value, 10);
      const dueDay = (dueDayRaw >= 1 && dueDayRaw <= 31) ? dueDayRaw : 1;
      const cardId = document.getElementById('sub-card').value || '';

      if (serviceId === 'custom' && !customName) { showError('Ingresá un nombre para el servicio personalizado.'); return; }
      if (!costUSD || costUSD <= 0) { showError('Ingresá un costo base válido en dólares.'); return; }

      const uid = auth.currentUser?.uid;
      if (!uid) { showError('Sesión expirada.'); return; }

      const btn = document.getElementById('sub-submit');
      const orig = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = 'Guardando...';

      try {
        const subRef = push(ref(db, `users/${uid}/subscriptions`));
        await update(ref(db), {
          [`users/${uid}/subscriptions/${subRef.key}`]: {
            // Campos requeridos por las reglas de Firebase:
            Nombre: serviceId === 'custom' ? customName : serviceId,
            costo_usd: costUSD,
            dia_vencimiento: dueDay,

            // Campos extra de nuestra lógica:
            serviceId,
            customName: serviceId === 'custom' ? customName : '',
            costUSD,
            currency,
            tarjeta_id: cardId,
            createdAt: Date.now()
          }
        });

        // Reset form
        document.getElementById('sub-cost').value = '';
        document.getElementById('sub-custom-name').value = '';
        document.getElementById('sub-service').value = 'netflix';
        document.getElementById('sub-due-day').value = '';
        document.getElementById('sub-card').value = '';
        document.getElementById('custom-name-container').classList.add('hidden');
        uiPreview.classList.add('hidden');
        document.querySelector('input[value="ARS"]').checked = true;

      } catch (e) {
        showError('Error al guardar. Revisá tu conexión a internet.');
      } finally {
        btn.disabled = false; btn.innerHTML = orig;
      }
    });

    // Delete handler
    document.getElementById('subs-grid')?.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-delete-sub');
      if (btn) {
        const ok = await confirmDialog({ title: 'Eliminar suscripción', message: `¿Eliminar la suscripción a ${btn.dataset.name}?` });
        if (!ok) return;
        const uid = auth.currentUser?.uid;
        if (uid) {
          try {
            await remove(ref(db, `users/${uid}/subscriptions/${btn.dataset.id}`));
          } catch (err) {
            showAlert('Error al eliminar la suscripción', 'error');
          }
        }
      }
    });

    // Enter animations
    gsap.fromTo('#subs-totals > div', { opacity: 0, y: -20 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' });
  }
};
