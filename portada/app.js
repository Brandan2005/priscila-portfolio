import { LINKS, FEATURED, PROJECTS, TECH, MOBILE, READY } from './data.js?v=2';

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/';
const SIMPLE = 'https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Tema claro / oscuro ----------
$('.theme').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('pf-theme', root.dataset.theme); } catch (e) { /* sin storage */ }
});

// ---------- Botones ----------
const ICONS = {
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3"/></svg>',
  web: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 0c3 3 3 17 0 20m0-20c-3 3-3 17 0 20M2 12h20"/></svg>',
  code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m8 6-6 6 6 6m8-12 6 6-6 6"/></svg>',
};
const btn = (href, label, icon, cls = '') => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener">${ICONS[icon] || ''}<span>${label}</span></a>`;
const links = btn(LINKS.linkedin, 'LinkedIn', 'linkedin', 'primary') + btn(LINKS.github, 'GitHub', 'github') + btn(LINKS.web, 'Web', 'web') + btn(LINKS.repo, 'Ver el código', 'code');
$('#hero-links').innerHTML = links;
$('#contact-links').innerHTML = links;

// ---------- Tecnologías: carrusel infinito ----------
function iconUrl([, src, path]) { return src === 'd' ? `${DEVICON}${path}.svg` : `${SIMPLE}${path}.svg`; }
function chip(item) {
  const [name, src, , color] = item;
  const style = src === 's' ? ` style="--mask:url('${iconUrl(item)}');--c:#${color}"` : '';
  const icon = src === 's' ? `<span class="mask"${style}></span>` : `<img src="${iconUrl(item)}" alt="" loading="lazy" width="28" height="28" onerror="this.remove()">`;
  return `<span class="chip">${icon}<span>${esc(name)}</span></span>`;
}
const rows = TECH.map((g) => `<span class="chip group">${esc(g.group)}</span>${g.items.map(chip).join('')}`).join('');
$('#marquee').innerHTML = `<div class="track"><div class="set">${rows}</div><div class="set" aria-hidden="true">${rows}</div></div>`;
$('#tech-list').innerHTML = TECH.map((g) => `<p><b>${esc(g.group)}:</b> ${g.items.map((i) => esc(i[0])).join(' · ')}</p>`).join('');

// ---------- Proyectos ----------
const tags = (s) => `<ul class="tags">${s.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
const demoBtn = (p, label = 'Entrar a la demo') => (p.demoLabel || READY.has(p.id))
  ? `<a class="btn primary" href="${p.demo}" ${p.demo.startsWith('./') ? '' : 'target="_blank" rel="noopener"'}>${esc(p.demoLabel || label)} →</a>`
  : '<span class="btn disabled" title="Esta demo todavía se está preparando">Demo en preparación</span>';

$('#featured').innerHTML = FEATURED.map((p, i) => `
  <article class="feat">
    <span class="num mono">0${i + 1}</span>
    <div class="feat-main">
      <div class="feat-head"><span class="rubro">${esc(p.rubro)}</span>${p.live ? '<span class="live">En uso</span>' : ''}</div>
      <h3>${esc(p.name)}</h3>
      <p class="pitch">${esc(p.pitch)}</p>
    </div>
    <div class="feat-side">
      <p class="problem"><b>El problema:</b> ${esc(p.problem)}</p>
      <ul class="bullets">${p.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
      ${tags(p.stack)}
      <div class="actions">
        ${demoBtn(p)}
        ${p.original ? `<a class="btn ghost" href="${p.original}" target="_blank" rel="noopener">Ver original ↗</a>` : ''}
        ${p.code ? `<a class="btn ghost" href="${p.code}" target="_blank" rel="noopener">Código</a>` : ''}
      </div>
    </div>
  </article>`).join('');

$('#grid').innerHTML = PROJECTS.map((p) => `
  <article class="card">
    <span class="rubro">${esc(p.rubro)}</span>
    <h3>${esc(p.name)}</h3>
    <p>${esc(p.solves)}</p>
    ${tags(p.stack)}
    <div class="actions">
      ${demoBtn(p)}
      ${p.code ? `<a class="btn ghost" href="${p.code}" target="_blank" rel="noopener">Código</a>` : ''}
    </div>
  </article>`).join('');

// ---------- Publicidad de Pimbi: botones de las tiendas ----------
const STORE_ICONS = {
  'App Store': '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-4.2zM14 5c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>',
  'Google Play': '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34a853" d="M3.6 2.3 13.4 12l-9.8 9.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1z"/><path fill="#fbbc04" d="m17 8.4-3.6 3.6 3.6 3.6 4-2.3c.9-.5.9-1.8 0-2.3z"/><path fill="#4285f4" d="M3.6 2.3c.3-.2.8-.2 1.2 0L17 8.4 13.4 12z"/><path fill="#ea4335" d="M13.4 12 17 15.6 4.8 21.7c-.4.2-.9.2-1.2 0z"/></svg>',
};
const pimbi = MOBILE[0];
$('#stores').innerHTML = pimbi.links.map(([l, h]) => `<a class="store" href="${h}" target="_blank" rel="noopener">${STORE_ICONS[l] || ''}<span><small>${l === 'App Store' ? 'Descargala en' : 'Disponible en'}</small>${esc(l)}</span></a>`).join('');

$('#stat-proj').dataset.to = `${FEATURED.length + PROJECTS.length}`;

// ---------- Animaciones ----------
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// PORTFOLIO letra por letra
const wm = document.querySelector('[data-split]');
if (wm) wm.innerHTML = [...wm.textContent].map((c, i) => `<span class="ch" style="animation-delay:${0.08 + i * 0.06}s">${c}</span>`).join('');

// Contadores
function countUp(el) {
  const to = +el.dataset.to || 0;
  if (reduce) { el.textContent = to; return; }
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// Aparición al hacer scroll (con un pequeño escalonado entre hermanos)
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const sibs = [...el.parentElement.children].filter((x) => x.matches('.reveal, .feat, .card'));
    el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 5) * 70}ms`;
    el.classList.add('in');
    el.querySelectorAll('.count').forEach(countUp);
    io.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal, .feat, .card').forEach((el) => io.observe(el));

// Barra de progreso de lectura
const bar = document.querySelector('.progress');
const onScroll = () => { const h = document.documentElement; bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; };
addEventListener('scroll', onScroll, { passive: true });
onScroll();
