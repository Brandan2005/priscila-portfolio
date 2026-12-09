/**
 * Market.js — Cotizaciones y Mercado
 * Dólar (todas las variantes), Bitcoin y Ethereum en tiempo real.
 * GestorPMB · Vanilla JS · Tailwind v4 · GSAP
 */
import gsap from 'gsap';
import { fetchDolares, getCasa, fetchCrypto } from '../services/MarketService.js';

const fmt = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);

const DOLAR_CARDS = [
  { casa: 'oficial',          label: 'Oficial',                color: 'slate',   desc: 'Cotización de referencia BNA' },
  { casa: 'blue',             label: 'Blue',                    color: 'emerald', desc: 'Mercado informal' },
  { casa: 'bolsa',            label: 'MEP (Bolsa)',             color: 'indigo',  desc: 'Dólar Bolsa' },
  { casa: 'contadoconliqui',  label: 'CCL',                     color: 'indigo',  desc: 'Contado con liquidación' },
  { casa: 'mayorista',        label: 'Mayorista',               color: 'slate',   desc: 'Referencia comercio exterior' },
  { casa: 'tarjeta',          label: 'Tarjeta',                 color: 'rose',    desc: 'Consumos en USD (impuestos incl.)' },
  { casa: 'cripto',           label: 'Cripto',                  color: 'amber',   desc: 'Para operar en exchanges' },
];

const colorMap = {
  slate:   { bg: 'bg-slate-500/10',   text: 'text-slate-300',   border: 'border-slate-500/20' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  indigo:  { bg: 'bg-indigo-500/10',  text: 'text-indigo-400',  border: 'border-indigo-500/20' },
  rose:    { bg: 'bg-rose-500/10',    text: 'text-rose-400',    border: 'border-rose-500/20' },
  amber:   { bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20' },
};

function dolarCard({ label, color, desc, compra, venta }) {
  const styles = colorMap[color];
  return `
    <div class="glass-card rounded-[2rem] p-6 border ${styles.border} bg-white/5 flex flex-col justify-between h-full">
      <div class="flex items-start justify-between mb-4">
        <div>
          <p class="text-sm font-black text-white">${label}</p>
          <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wide mt-0.5">${desc}</p>
        </div>
        <span class="px-2 py-1 rounded-lg text-[9px] font-black uppercase ${styles.bg} ${styles.text}">USD</span>
      </div>
      <div class="flex items-end justify-between">
        <div>
          <p class="text-[9px] text-slate-500 font-bold uppercase">Compra</p>
          <p class="text-lg font-black text-slate-300">$${fmt(compra)}</p>
        </div>
        <div class="text-right">
          <p class="text-[9px] text-slate-500 font-bold uppercase">Venta</p>
          <p class="text-2xl font-black ${styles.text}">$${fmt(venta)}</p>
        </div>
      </div>
    </div>`;
}

function cryptoCard(symbol, label, icon, color, data) {
  const styles = colorMap[color];
  return `
    <div class="glass-card rounded-[2rem] p-6 border ${styles.border} bg-white/5 flex flex-col justify-between h-full">
      <div class="flex items-start justify-between mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl ${styles.bg} flex items-center justify-center text-xl">${icon}</div>
          <div>
            <p class="text-sm font-black text-white">${label}</p>
            <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Promedio ${data?.sources || 0} exchanges</p>
          </div>
        </div>
      </div>
      ${data ? `
        <div class="flex items-end justify-between">
          <div>
            <p class="text-[9px] text-slate-500 font-bold uppercase">Compra</p>
            <p class="text-lg font-black text-slate-300">$${fmt(data.bid)}</p>
          </div>
          <div class="text-right">
            <p class="text-[9px] text-slate-500 font-bold uppercase">Venta</p>
            <p class="text-2xl font-black ${styles.text}">$${fmt(data.ask)}</p>
          </div>
        </div>` : `<p class="text-xs text-slate-600 font-bold">Sin datos disponibles</p>`}
    </div>`;
}

export const Market = {
  name: 'market',
  protected: true,
  render: () => `
    <div class="text-slate-200 pb-20" id="market-root">
      <div class="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-3xl font-black text-white tracking-tight">Cotizaciones y Mercado</h1>
          <p class="text-slate-500 text-sm mt-1">Valores en tiempo real del dólar y las principales criptomonedas</p>
        </div>
        <div class="flex items-center gap-3">
          <p id="market-last-update" class="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Sincronizando...</p>
          <button id="btn-refresh-market" class="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          </button>
        </div>
      </div>

      <h2 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">Dólar</h2>
      <div id="dolar-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-10">
        ${DOLAR_CARDS.map(() => `
          <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 h-[140px] flex items-center justify-center">
            <svg class="w-6 h-6 animate-spin text-slate-600" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
          </div>`).join('')}
      </div>

      <h2 class="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 pl-1">Criptomonedas</h2>
      <div id="crypto-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div class="glass-card rounded-[2rem] p-6 border border-white/5 bg-white/5 h-[140px] flex items-center justify-center">
          <svg class="w-6 h-6 animate-spin text-slate-600" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
        </div>
      </div>

      <div id="market-offline" class="hidden mt-8 p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex items-center gap-3">
        <span class="text-xl">⚠️</span>
        <p class="text-xs text-amber-400 font-bold">No pudimos conectar con las fuentes de cotización. Revisá tu conexión a internet — esta sección necesita datos en línea.</p>
      </div>
    </div>`,

  afterRender: () => {
    const dolarGrid  = document.getElementById('dolar-grid');
    const cryptoGrid = document.getElementById('crypto-grid');
    const updateEl   = document.getElementById('market-last-update');
    const offlineEl  = document.getElementById('market-offline');

    const load = async () => {
      offlineEl.classList.add('hidden');
      try {
        const dolares = await fetchDolares();
        dolarGrid.innerHTML = DOLAR_CARDS.map(cfg => {
          const c = getCasa(dolares, cfg.casa);
          return dolarCard({ ...cfg, compra: c?.compra || 0, venta: c?.venta || 0 });
        }).join('');
      } catch (err) {
        console.error('[Market] dolar error:', err);
        offlineEl.classList.remove('hidden');
      }

      try {
        const [btc, eth] = await Promise.all([
          fetchCrypto('btc').catch(() => null),
          fetchCrypto('eth').catch(() => null),
        ]);
        cryptoGrid.innerHTML =
          cryptoCard('BTC', 'Bitcoin', '₿', 'amber', btc) +
          cryptoCard('ETH', 'Ethereum', 'Ξ', 'indigo', eth);
      } catch (err) {
        console.error('[Market] crypto error:', err);
      }

      updateEl.textContent = `Actualizado ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      gsap.fromTo('#dolar-grid > div, #crypto-grid > div',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, stagger: 0.04, duration: 0.4, ease: 'power2.out' }
      );
    };

    document.getElementById('btn-refresh-market')?.addEventListener('click', () => {
      dolarGrid.innerHTML  = '<div class="col-span-full py-10 text-center text-slate-600 text-xs font-bold uppercase">Actualizando...</div>';
      load();
    });

    load();
  }
};
