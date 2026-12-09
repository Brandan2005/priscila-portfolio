// Capa visual común a todas las demos del portfolio:
//  - banner fijo "Demo de solo vista" + volver al portfolio + ver original
//  - selector de rol (entrar como cliente / empleado / admin sin login real)
//  - Pimbi: guía con preguntas en botones, guionadas (sin IA ni API key)
//  - corta cualquier escritura hacia servidores externos (la demo no envía nada)
import config from 'demo-config';
import { setRole, getRole, resetDemo, persist } from '../mock-firebase/core.js';

const demo = config.demo || {};
const PORTFOLIO_URL = demo.portfolioUrl || 'https://priscila-portfolio.web.app';

// ---------- 1. Nada sale del navegador ----------
(function guardNetwork() {
  if (typeof window === 'undefined' || window.__demoGuard) return;
  window.__demoGuard = true;
  // Las lecturas públicas (cotizaciones, provincias, diccionario) se permiten; cualquier escritura
  // hacia afuera, o cualquier llamada a los backends originales (reemplazados por demo.invalid), se simula.
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    const method = (init.method || (input && input.method) || 'GET').toUpperCase();
    const sameOrigin = url.origin === location.origin;
    if (!sameOrigin && (method !== 'GET' || url.hostname.endsWith('demo.invalid'))) {
      const body = (demo.fetchMock && demo.fetchMock(url, init)) || { ok: true, demo: true, message: 'Acción simulada: la demo no se conecta a servidores.' };
      return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    return origFetch(input, init);
  };
})();

// ---------- 1b. Entrar directo con ?rol=admin (links del README y capturas) ----------
(function roleFromUrl() {
  if (typeof location === 'undefined') return;
  const params = new URLSearchParams(location.search);
  if (!params.has('rol')) return;
  const wanted = params.get('rol');
  const r = (demo.roles || []).find((x) => String(x.role ?? 'visitante') === wanted);
  setRole(wanted === 'visitante' ? null : wanted);
  if (r && r.session) { try { for (const [k, v] of Object.entries(r.session)) v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} }
  params.delete('rol');
  const q = params.toString();
  history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
})();

// ---------- 2. Estilos ----------
const css = `
#pb-demo-banner{position:fixed;top:0;left:0;right:0;z-index:2147483000;height:34px;display:flex;align-items:center;gap:10px;padding:0 12px;
  background:linear-gradient(90deg,#1b1530,#2d2250);color:#f4efff;font:500 12.5px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25)}
#pb-demo-banner *{box-sizing:border-box}
#pb-demo-banner .pb-txt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pb-demo-banner .pb-txt b{color:#c9b8ff;font-weight:700}
#pb-demo-banner a,#pb-demo-banner button{all:unset;cursor:pointer;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;font:600 12px system-ui,sans-serif;white-space:nowrap}
#pb-demo-banner a:hover,#pb-demo-banner button:hover{background:rgba(255,255,255,.24)}
#pb-demo-banner .pb-role{background:#8b6cff}
#pb-demo-banner .pb-role:hover{background:#9d82ff}
html.pb-demo-on body{padding-top:34px !important}
@media (max-width:720px){#pb-demo-banner .pb-txt .pb-long{display:none}#pb-demo-banner{gap:6px;padding:0 8px}#pb-demo-banner a,#pb-demo-banner button{padding:5px 8px}}
@media (max-width:460px){#pb-demo-banner .pb-orig{display:none}}
#pb-role-menu{position:fixed;top:40px;right:10px;z-index:2147483001;background:#fff;color:#1b1530;border-radius:14px;box-shadow:0 12px 40px rgba(20,10,60,.3);padding:8px;min-width:250px;font:14px system-ui,sans-serif}
#pb-role-menu h4{margin:6px 10px 8px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#6b5fa0}
#pb-role-menu button{all:unset;display:block;box-sizing:border-box;width:100%;padding:10px 12px;border-radius:10px;cursor:pointer}
#pb-role-menu button:hover{background:#f1ecff}
#pb-role-menu button.on{background:#ece6ff;font-weight:700}
#pb-role-menu small{display:block;color:#7a7397;font-size:12px;margin-top:2px}
#pb-role-menu .pb-reset{color:#9b2c5a;font-size:13px;border-top:1px solid #eee;margin-top:6px;border-radius:0 0 10px 10px}
#pb-pimbi-btn{position:fixed;left:16px;bottom:16px;z-index:2147483000;width:64px;height:64px;border-radius:50%;border:0;cursor:pointer;padding:0;
  background:#fff7e6;box-shadow:0 8px 24px rgba(232,150,43,.45);transition:transform .2s}
#pb-pimbi-btn:hover{transform:scale(1.07) rotate(-4deg)}
#pb-pimbi-btn .pb-hint{position:absolute;left:72px;bottom:16px;background:#fff;color:#2d2250;font:600 12.5px system-ui,sans-serif;padding:7px 11px;border-radius:12px 12px 12px 3px;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.15);animation:pbfloat 2.6s ease-in-out infinite}
@keyframes pbfloat{50%{transform:translateY(-4px)}}
#pb-pimbi{position:fixed;left:16px;bottom:92px;z-index:2147483001;width:min(390px,calc(100vw - 32px));max-height:min(620px,calc(100vh - 140px));display:flex;flex-direction:column;
  background:#fbfaff;color:#1f1a33;border-radius:20px;box-shadow:0 20px 60px rgba(30,15,80,.35);overflow:hidden;font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#pb-pimbi *{box-sizing:border-box}
#pb-pimbi header{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(120deg,#5a3fd6,#8b6cff);color:#fff}
#pb-pimbi header b{display:block;font-size:15px}
#pb-pimbi header small{opacity:.85;font-size:12px}
#pb-pimbi header button{all:unset;cursor:pointer;margin-left:auto;font-size:20px;padding:2px 8px;border-radius:8px}
#pb-pimbi header button:hover{background:rgba(255,255,255,.2)}
#pb-pimbi .pb-tabs{display:flex;gap:6px;overflow-x:auto;padding:10px 12px 4px;scrollbar-width:thin}
#pb-pimbi .pb-tabs button{all:unset;cursor:pointer;flex:none;padding:6px 11px;border-radius:999px;background:#eee9ff;color:#4a3a99;font-weight:600;font-size:12.5px}
#pb-pimbi .pb-tabs button.on{background:#5a3fd6;color:#fff}
#pb-pimbi .pb-body{overflow-y:auto;padding:8px 12px 14px;flex:1}
#pb-pimbi .pb-msg{background:#fff;border:1px solid #ebe6fb;border-radius:14px 14px 14px 4px;padding:10px 12px;margin:8px 0;white-space:pre-line}
#pb-pimbi .pb-q{background:#5a3fd6;color:#fff;border-radius:14px 14px 4px 14px;padding:8px 12px;margin:8px 0 8px auto;width:fit-content;max-width:85%}
#pb-pimbi .pb-opts{display:flex;flex-direction:column;gap:6px;margin-top:6px}
#pb-pimbi .pb-opts button{all:unset;cursor:pointer;padding:9px 12px;border-radius:12px;background:#fff;border:1px solid #ddd5fb;color:#33296b;font-weight:500}
#pb-pimbi .pb-opts button:hover{background:#f1ecff;border-color:#b8a8f5}
#pb-pimbi .pb-go{all:unset;cursor:pointer;display:inline-block;margin-top:8px;padding:7px 12px;border-radius:999px;background:#18a874;color:#fff;font-weight:700;font-size:13px}
#pb-pimbi .pb-go:hover{background:#14935f}
@media (prefers-color-scheme:dark){#pb-pimbi{background:#1b1730;color:#ece8ff}#pb-pimbi .pb-msg{background:#262042;border-color:#3a3160}#pb-pimbi .pb-opts button{background:#262042;border-color:#3a3160;color:#dcd3ff}#pb-pimbi .pb-opts button:hover{background:#30285a}#pb-pimbi .pb-tabs button{background:#2c2550;color:#cfc4ff}#pb-role-menu{background:#1f1a33;color:#eee}#pb-role-menu button:hover,#pb-role-menu button.on{background:#2f2852}}
${demo.extraCss || ''}
`;

// Pimbi: la mascota de PMB (misma que en pmbdesarrolloweb.com.ar)
const PIMBI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="64" height="64" aria-hidden="true"><path d="M60 26 C58 14 48 8 36 10 C38 22 46 28 60 26 Z" fill="#2FA37C"/><path d="M60 26 C62 16 70 10 82 12 C80 22 72 28 60 26 Z" fill="#46C296"/><circle cx="60" cy="70" r="44" fill="#E8962B"/><circle cx="60" cy="67" r="44" fill="#F7B844"/><circle cx="60" cy="67" r="35" fill="none" stroke="#FFD98A" stroke-width="3"/><ellipse cx="38" cy="78" rx="7" ry="4.5" fill="#F08A5D" opacity="0.55"/><ellipse cx="82" cy="78" rx="7" ry="4.5" fill="#F08A5D" opacity="0.55"/><circle cx="46" cy="62" r="6.5" fill="#17302A"/><circle cx="48.275" cy="59.725" r="2.21" fill="#fff"/><circle cx="74" cy="62" r="6.5" fill="#17302A"/><circle cx="76.275" cy="59.725" r="2.21" fill="#fff"/><path d="M47 79 Q60 92 73 79" stroke="#17302A" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

function el(tag, attrs = {}, html = '') {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
}

function goTo(target) {
  if (!target) return;
  if (target.role !== undefined) setRole(target.role);
  // algunas demos usan su propio "inicio de sesión" de prueba en sessionStorage
  if (target.session) { try { for (const [k, v] of Object.entries(target.session)) v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} }
  persist();
  const path = target.path || '/';
  if (target.hash !== undefined) { location.hash = target.hash; if (target.role !== undefined) setTimeout(() => location.reload(), 30); return; }
  if (location.pathname + location.hash === path && target.role === undefined) return;
  setTimeout(() => { location.href = path; }, 60);
}

function mount() {
  if (document.getElementById('pb-demo-banner')) return;
  document.head.appendChild(el('style', { id: 'pb-demo-style' }, css));
  document.documentElement.classList.add('pb-demo-on');

  // Banner
  const banner = el('div', { id: 'pb-demo-banner', role: 'note' });
  banner.innerHTML = `
    <a href="${PORTFOLIO_URL}" title="Volver al portfolio de Priscila Brandan">← <span class="pb-long">Volver al</span> portfolio</a>
    <span class="pb-txt"><b>Demo de solo vista</b><span class="pb-long"> · Diseñada y desarrollada por Priscila Brandan</span> · los datos son ficticios</span>
    ${demo.originalUrl ? `<a class="pb-orig" href="${demo.originalUrl}" target="_blank" rel="noopener">Ver original ↗</a>` : ''}
    ${demo.roles && demo.roles.length ? `<button class="pb-role" type="button">Entrar como… ▾</button>` : ''}`;
  document.body.prepend(banner);

  const roleBtn = banner.querySelector('.pb-role');
  if (roleBtn) {
    roleBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const open = document.getElementById('pb-role-menu');
      if (open) { open.remove(); return; }
      const cur = getRole();
      const menu = el('div', { id: 'pb-role-menu' });
      menu.innerHTML = `<h4>Recorré la demo como…</h4>` + demo.roles.map((r, i) =>
        `<button data-i="${i}" class="${(r.role ?? null) === cur ? 'on' : ''}">${r.label}<small>${r.desc || ''}</small></button>`).join('') +
        `<button class="pb-reset" data-reset="1">↺ Restaurar datos de ejemplo</button>`;
      menu.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.reset) { resetDemo(); persist(); setTimeout(() => location.reload(), 200); return; }
        const r = demo.roles[+b.dataset.i];
        menu.remove();
        goTo({ role: r.role ?? null, path: r.path, hash: r.hash, session: r.session });
      });
      document.body.appendChild(menu);
      setTimeout(() => document.addEventListener('click', function close(e) { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', close); } }), 0);
    });
  }

  if (demo.pimbi) mountPimbi();
}

function mountPimbi() {
  const cats = demo.pimbi.categories || [];
  const btn = el('button', { id: 'pb-pimbi-btn', type: 'button', 'aria-label': 'Abrir a Pimbi, la guía de la demo' }, PIMBI_SVG);
  let seenHint = false;
  try { seenHint = sessionStorage.getItem('pb-pimbi-seen') === '1'; } catch {}
  if (!seenHint) btn.appendChild(el('span', { class: 'pb-hint' }, '¡Hola! Soy Pimbi, ¿te muestro la demo?'));
  document.body.appendChild(btn);

  let panel = null;
  let tab = 0;
  function render(historyHtml = '') {
    const c = cats[tab];
    panel.querySelector('.pb-tabs').innerHTML = cats.map((x, i) => `<button data-t="${i}" class="${i === tab ? 'on' : ''}">${x.name}</button>`).join('');
    const body = panel.querySelector('.pb-body');
    body.innerHTML = (historyHtml || `<div class="pb-msg">${c.intro || 'Elegí una pregunta 👇'}</div>`) +
      `<div class="pb-opts">${c.questions.map((q, i) => `<button data-q="${i}">${q.q}</button>`).join('')}</div>`;
    body.scrollTop = 0;
  }
  function answer(i) {
    const q = cats[tab].questions[i];
    const go = q.go ? `<br><button class="pb-go" data-go="${i}">${q.go.label || 'Llevame ahí'} →</button>` : '';
    render(`<div class="pb-q">${q.q}</div><div class="pb-msg">${q.a}${go}</div>`);
    panel.querySelector('.pb-body').scrollTop = 0;
  }
  btn.addEventListener('click', () => {
    try { sessionStorage.setItem('pb-pimbi-seen', '1'); } catch {}
    const hint = btn.querySelector('.pb-hint'); if (hint) hint.remove();
    if (panel) { panel.remove(); panel = null; return; }
    panel = el('section', { id: 'pb-pimbi', 'aria-label': 'Pimbi, guía de la demo' });
    panel.innerHTML = `<header><span style="width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;overflow:hidden">${PIMBI_SVG.replace('width="64" height="64"', 'width="40" height="40"')}</span>
      <span><b>Pimbi</b><small>${demo.pimbi.subtitle || 'Te cuento cómo está hecha esta página'}</small></span><button type="button" aria-label="Cerrar">×</button></header>
      <div class="pb-tabs"></div><div class="pb-body"></div>`;
    panel.querySelector('header button').onclick = () => { panel.remove(); panel = null; };
    panel.addEventListener('click', (e) => {
      const t = e.target.closest('[data-t]'); if (t) { tab = +t.dataset.t; render(); return; }
      const q = e.target.closest('[data-q]'); if (q) { answer(+q.dataset.q); return; }
      const g = e.target.closest('[data-go]'); if (g) { goTo(cats[tab].questions[+g.dataset.go].go); }
    });
    document.body.appendChild(panel);
    render();
  });
}

if (typeof document !== 'undefined') {
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  // algunas apps reemplazan el body al montar: volvemos a colocar la capa si desaparece
  setInterval(() => { if (!document.getElementById('pb-demo-banner') && document.body) mount(); }, 1500);
}

export default {};
