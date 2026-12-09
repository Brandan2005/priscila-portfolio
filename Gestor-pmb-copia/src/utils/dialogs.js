/**
 * dialogs.js
 * Reemplazo estilizado de confirm()/alert() nativos del navegador.
 * Se inyectan directo en document.body para sobrevivir a los cambios de ruta.
 */
import gsap from 'gsap';
import { escapeHtml } from './sanitize.js';

/**
 * Modal de confirmación (reemplaza confirm()).
 * Devuelve una Promise<boolean>.
 */
export function confirmDialog({ title = '¿Estás seguro?', message = '', confirmLabel = 'Eliminar', cancelLabel = 'Cancelar', danger = true } = {}) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[999] flex items-center justify-center p-4';
    overlay.innerHTML = `
      <div class="confirm-backdrop absolute inset-0" style="background:rgba(5,5,15,0.92);backdrop-filter:blur(16px)"></div>
      <div class="confirm-card glass-card w-full max-w-sm rounded-[2rem] relative z-10 p-7 space-y-5 border border-white/10">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${danger ? 'bg-rose-500/15 text-rose-400' : 'bg-premium-accent/15 text-premium-accent'}">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
          </div>
          <h3 class="text-lg font-black text-white leading-tight">${escapeHtml(title)}</h3>
        </div>
        ${message ? `<p class="text-sm text-slate-400 leading-relaxed">${escapeHtml(message)}</p>` : ''}
        <div class="flex gap-3 pt-1">
          <button class="confirm-cancel flex-1 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 font-black text-sm border border-white/10 transition-all">${escapeHtml(cancelLabel)}</button>
          <button class="confirm-ok flex-1 py-3 rounded-2xl font-black text-sm transition-all ${danger ? 'bg-rose-500 hover:bg-rose-400 text-white' : 'bg-premium-accent hover:opacity-90 text-premium-dark'}">${escapeHtml(confirmLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    gsap.fromTo(overlay.querySelector('.confirm-backdrop'), { opacity: 0 }, { opacity: 1, duration: 0.2 });
    gsap.fromTo(overlay.querySelector('.confirm-card'), { opacity: 0, scale: 0.95, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power3.out' });

    const close = (result) => {
      gsap.to(overlay, { opacity: 0, duration: 0.2, onComplete: () => { overlay.remove(); resolve(result); } });
    };
    overlay.querySelector('.confirm-ok').addEventListener('click', () => close(true));
    overlay.querySelector('.confirm-cancel').addEventListener('click', () => close(false));
    overlay.querySelector('.confirm-backdrop').addEventListener('click', () => close(false));
    const escHandler = (e) => { if (e.key === 'Escape') { close(false); document.removeEventListener('keydown', escHandler); } };
    document.addEventListener('keydown', escHandler);
  });
}

/**
 * Notificación flotante (reemplaza alert()). No bloquea, se autodestruye.
 */
export function showAlert(message, type = 'info') {
  const palette = {
    info:    { bg: 'rgba(56,189,248,0.15)',  border: 'rgba(56,189,248,0.3)',  color: '#38bdf8' },
    success: { bg: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.3)',  color: '#34d399' },
    error:   { bg: 'rgba(239,68,68,0.15)',   border: 'rgba(239,68,68,0.3)',   color: '#f87171' },
  }[type] || palette_info();
  function palette_info() { return { bg: 'rgba(56,189,248,0.15)', border: 'rgba(56,189,248,0.3)', color: '#38bdf8' }; }

  const toast = document.createElement('div');
  toast.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 z-[999] px-6 py-3.5 rounded-2xl font-bold text-sm shadow-2xl max-w-[90vw] text-center';
  toast.style.background = palette.bg;
  toast.style.border = `1px solid ${palette.border}`;
  toast.style.color = palette.color;
  toast.textContent = message;
  document.body.appendChild(toast);

  gsap.fromTo(toast, { opacity: 0, y: 20 }, {
    opacity: 1, y: 0, duration: 0.35, ease: 'power3.out',
    onComplete: () => {
      gsap.to(toast, { opacity: 0, y: 20, delay: 2.6, duration: 0.35, onComplete: () => toast.remove() });
    }
  });
}
