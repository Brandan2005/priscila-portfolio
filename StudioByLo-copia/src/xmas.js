// Decoración de temporada: Navidad (1 de diciembre hasta las 12:00 del 26) y Año Nuevo (desde las 12:00 del 26 de diciembre hasta el 8 de enero).
// Se activa sola según la fecha (hora de Buenos Aires). En local (npm run dev) hay un panel para previsualizar
// cada diseño y probar los saludos de Nochebuena, Navidad y Año Nuevo.
//
// Para apagar todo el sistema de temporada en el sitio publicado: SEASONS_ENABLED = false.
import './xmas.css';

const SEASONS_ENABLED = true;
const KEY_MODE = 'studiobylo_season_mode'; // solo local: auto | xmas | newyear | off

// ------------------------------------------------------------------ fechas (Buenos Aires)
const baNow = () => {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date()).map(x => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
};
const dateKey = ({ y, m, d }) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
// Navidad: 1/12 00:00 hasta 26/12 12:00 · Año Nuevo: 26/12 12:00 hasta el 8/1 inclusive. Después, la página normal.
const NEWYEAR_LAST_DAY = 8; // último día de enero con diseño de Año Nuevo (una semana después del 1/1)
const autoSeason = ({ m, d, h }) => {
  if (m === 12) {
    if (d < 26) return 'xmas';
    if (d === 26) return h < 12 ? 'xmas' : 'newyear';
    return 'newyear';
  }
  if (m === 1 && d <= NEWYEAR_LAST_DAY) return 'newyear';
  return null;
};
// Saludos: 24/12 Nochebuena · 25/12 Navidad · 1/1 Año Nuevo (cada uno el mismo día)
const greetingFor = ({ m, d }) => (m === 12 && d === 24 ? 'nochebuena' : m === 12 && d === 25 ? 'navidad' : m === 1 && d === 1 ? 'newyear' : null);
const newYearNumber = ({ y, m }) => (m === 1 ? y : y + 1);

// ------------------------------------------------------------------ ilustraciones
const svgVB = (vb, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'>${body}</svg>`)}")`;
const svg = (body) => svgVB('0 0 64 64', body);

const ART = {
  // Navidad
  cane: svg(`<g fill='none' stroke-linecap='round'><path d='M22 58V24C22 8 46 8 46 24' stroke='#e8dcd0' stroke-width='13'/><path d='M22 58V24C22 8 46 8 46 24' stroke='#fff' stroke-width='10'/><path d='M22 58V24C22 8 46 8 46 24' stroke='#d62839' stroke-width='10' stroke-dasharray='7 7'/></g>`),
  hat: svg(`<path d='M10 48C10 26 24 10 42 12C47 22 53 34 56 48Z' fill='#d62839'/><path d='M42 12C46 6 54 8 56 14' fill='none' stroke='#d62839' stroke-width='5' stroke-linecap='round'/><circle cx='56' cy='15' r='6.5' fill='#fff' stroke='#e8dcd0'/><rect x='6' y='44' width='54' height='12' rx='6' fill='#fff' stroke='#e8dcd0'/>`),
  sock: svg(`<path d='M22 6H42V34C42 38 54 42 54 53C54 60 48 62 43 62H28C21 62 20 56 22 50Z' fill='#d62839'/><rect x='20' y='3' width='24' height='10' rx='4' fill='#fff' stroke='#e8dcd0'/><path d='M44 52C50 52 52 56 50 60H43Z' fill='#fff'/><path d='M22 50L28 56L22 62Z' fill='#165b33'/>`),
  gift: svg(`<rect x='10' y='26' width='44' height='32' rx='4' fill='#d62839'/><rect x='8' y='20' width='48' height='12' rx='4' fill='#e63a4a'/><rect x='29' y='20' width='6' height='38' fill='#f4c542'/><path d='M32 20C22 4 8 12 18 20Z' fill='#f4c542'/><path d='M32 20C42 4 56 12 46 20Z' fill='#f4c542'/>`),
  flake: svg(`<g stroke='#7bb3e0' stroke-width='4' stroke-linecap='round' fill='none'><path d='M32 6V58M9.5 19L54.5 45M9.5 45L54.5 19'/><path d='M26 10L32 16L38 10M26 54L32 48L38 54'/></g>`),
  star: svg(`<polygon points='32,5 39,25 60,25 43,38 49,58 32,46 15,58 21,38 4,25 25,25' fill='#f4c542' stroke='#d9a521' stroke-width='2' stroke-linejoin='round'/>`),
  ball: svg(`<rect x='27' y='3' width='10' height='9' rx='2' fill='#c9a227'/><circle cx='32' cy='37' r='23' fill='#d62839'/><path d='M12 33C22 40 42 40 52 33' fill='none' stroke='#f4c542' stroke-width='3'/><ellipse cx='23' cy='27' rx='5' ry='8' fill='#fff' opacity='.3' transform='rotate(25 23 27)'/>`),
  tree: svg(`<path d='M32 4L46 24H38L52 42H12L26 24H18Z' fill='#165b33'/><rect x='28' y='42' width='8' height='12' fill='#7a4a21'/><circle cx='24' cy='36' r='2.6' fill='#d62839'/><circle cx='40' cy='34' r='2.6' fill='#f4c542'/><circle cx='32' cy='22' r='2.4' fill='#d62839'/>`),
  lolly: svg(`<rect x='30' y='38' width='4' height='24' rx='2' fill='#e8dcd0'/><circle cx='32' cy='26' r='19' fill='#fff' stroke='#e8dcd0' stroke-width='2'/><path d='M32 26m0-3a3 3 0 1 1-3 3a6 6 0 1 1 6 6a9.5 9.5 0 1 1-9.5-9.5a13 13 0 1 1 13 13' fill='none' stroke='#d62839' stroke-width='4' stroke-linecap='round'/>`),
  ginger: svg(`<g fill='#b9743c' stroke='#8f5528' stroke-width='1.6' stroke-linejoin='round'><circle cx='32' cy='13' r='9'/><path d='M20 26H44L58 32C60 35 58 39 55 39L44 36L48 56C48 59 45 61 42 60L32 52L22 60C19 61 16 59 16 56L20 36L9 39C6 39 4 35 6 32Z'/></g><circle cx='28.5' cy='12' r='1.6' fill='#2b2b2b'/><circle cx='35.5' cy='12' r='1.6' fill='#2b2b2b'/><path d='M27.5 16Q32 20 36.5 16' fill='none' stroke='#fff' stroke-width='1.8' stroke-linecap='round'/><circle cx='32' cy='30' r='2.3' fill='#d62839'/><circle cx='32' cy='38' r='2.3' fill='#2e9e5b'/><path d='M8 33L14 33M50 33L56 33' stroke='#fff' stroke-width='2' stroke-linecap='round'/>`),
  bell: svg(`<path d='M32 10C22 10 17 19 17 30V40L11 48H53L47 40V30C47 19 42 10 32 10Z' fill='#e0b030' stroke='#b98a14' stroke-width='2' stroke-linejoin='round'/><circle cx='32' cy='52' r='5' fill='#b98a14'/><circle cx='32' cy='8' r='3.2' fill='#b98a14'/><path d='M23 16L32 4L41 16L32 12Z' fill='#d62839'/>`),
  holly: svg(`<path d='M32 36C22 26 8 30 10 42C18 52 30 48 32 36Z' fill='#2e7d46' stroke='#165b33' stroke-width='1.5'/><path d='M32 36C42 26 56 30 54 42C46 52 34 48 32 36Z' fill='#2e7d46' stroke='#165b33' stroke-width='1.5'/><circle cx='28' cy='38' r='5' fill='#d62839'/><circle cx='36' cy='38' r='5' fill='#c8202f'/><circle cx='32' cy='31' r='5' fill='#e63a4a'/>`),
  bow: svg(`<path d='M32 30C20 14 4 16 6 28C8 40 24 38 32 30Z' fill='#d62839'/><path d='M32 30C44 14 60 16 58 28C56 40 40 38 32 30Z' fill='#d62839'/><path d='M30 34L18 58L28 54L32 62L36 54L46 58L34 34Z' fill='#b81d2c'/><circle cx='32' cy='30' r='6' fill='#a5161f'/>`),
  mistle: svgVB('0 0 120 80', `<g fill='none' stroke='#2f6b3a' stroke-width='3' stroke-linecap='round'><path d='M60 12C48 34 28 46 6 50'/><path d='M60 12C72 34 92 46 114 50'/><path d='M54 30C46 44 36 56 24 66'/><path d='M66 30C74 44 84 56 96 66'/></g><g fill='#3b8a4c' stroke='#2f6b3a' stroke-width='1.2'><ellipse cx='20' cy='48' rx='14' ry='6' transform='rotate(-25 20 48)'/><ellipse cx='38' cy='40' rx='14' ry='6' transform='rotate(-35 38 40)'/><ellipse cx='100' cy='48' rx='14' ry='6' transform='rotate(25 100 48)'/><ellipse cx='82' cy='40' rx='14' ry='6' transform='rotate(35 82 40)'/><ellipse cx='28' cy='64' rx='12' ry='5.5' transform='rotate(-50 28 64)'/><ellipse cx='92' cy='64' rx='12' ry='5.5' transform='rotate(50 92 64)'/></g><g fill='#fff' stroke='#d8d3c8' stroke-width='1.2'><circle cx='44' cy='52' r='4.6'/><circle cx='52' cy='57' r='4.6'/><circle cx='76' cy='52' r='4.6'/><circle cx='68' cy='57' r='4.6'/><circle cx='60' cy='46' r='4.6'/></g><path d='M60 12L42 3V22Z' fill='#d62839'/><path d='M60 12L78 3V22Z' fill='#d62839'/><circle cx='60' cy='12' r='5.5' fill='#a5161f'/>`),
  // Año Nuevo (dorado y plateado)
  gstar: svg(`<polygon points='32,5 39,25 60,25 43,38 49,58 32,46 15,58 21,38 4,25 25,25' fill='#e6c04a' stroke='#b8891a' stroke-width='2' stroke-linejoin='round'/>`),
  sstar: svg(`<polygon points='32,5 39,25 60,25 43,38 49,58 32,46 15,58 21,38 4,25 25,25' fill='#dfe3e8' stroke='#9aa2ad' stroke-width='2' stroke-linejoin='round'/>`),
  spark: svg(`<path d='M32 4C34 22 42 30 60 32C42 34 34 42 32 60C30 42 22 34 4 32C22 30 30 22 32 4Z' fill='#f1d36b' stroke='#c9a227' stroke-width='1.5' stroke-linejoin='round'/>`),
  conf1: svg(`<rect x='20' y='8' width='10' height='48' rx='3' fill='#e6c04a' transform='rotate(25 32 32)'/>`),
  conf2: svg(`<rect x='20' y='8' width='10' height='48' rx='3' fill='#c9ced6' transform='rotate(-30 32 32)'/>`),
  conf3: svg(`<circle cx='32' cy='32' r='16' fill='#f1d36b'/>`),
  conf4: svg(`<circle cx='32' cy='32' r='16' fill='#dfe3e8' stroke='#b6bcc6'/>`),
  glass: svg(`<path d='M22 6H42L40 32C40 40 36 44 32 44C28 44 24 40 24 32Z' fill='#f6e7a8' stroke='#c9a227' stroke-width='2'/><path d='M23.5 18H40.5L39.6 30H24.4Z' fill='#f1d36b' opacity='.8'/><rect x='30' y='44' width='4' height='12' fill='#c9a227'/><rect x='22' y='56' width='20' height='4' rx='2' fill='#c9a227'/><circle cx='30' cy='22' r='1.6' fill='#fff'/><circle cx='35' cy='27' r='1.3' fill='#fff'/>`),
  balloon: svg(`<ellipse cx='32' cy='26' rx='17' ry='21' fill='#e6c04a' stroke='#b8891a' stroke-width='2'/><ellipse cx='25' cy='17' rx='4' ry='7' fill='#fff' opacity='.4' transform='rotate(20 25 17)'/><path d='M29 46L35 46L32 51Z' fill='#b8891a'/><path d='M32 51C26 56 38 58 32 63' fill='none' stroke='#9aa2ad' stroke-width='1.6'/>`),
  party: svg(`<path d='M12 54L32 8L52 54Z' fill='#e6c04a' stroke='#b8891a' stroke-width='2' stroke-linejoin='round'/><path d='M18 40L46 40M24 26L40 26' stroke='#fff' stroke-width='4' opacity='.75'/><circle cx='32' cy='7' r='6' fill='#dfe3e8' stroke='#9aa2ad'/>`),
};
Object.entries(ART).forEach(([k, v]) => document.documentElement.style.setProperty(`--x-${k}`, v));

// Lo que cae en cada temporada
const FALL = {
  xmas: ['flake', 'cane', 'lolly', 'flake', 'hat', 'ginger', 'star', 'sock', 'gift', 'bell', 'flake', 'ball', 'holly', 'tree'],
  newyear: ['gstar', 'conf1', 'sstar', 'conf3', 'spark', 'conf2', 'glass', 'conf4', 'balloon', 'gstar', 'conf1', 'spark', 'conf2', 'sstar'],
};

// ------------------------------------------------------------------ personajes de Navidad (SVG en línea para animarlos)
const SANTA = `<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M18 62C18 104 40 126 60 126C80 126 102 104 102 62Z" fill="#fff" stroke="#e5e5e5"/><ellipse cx="60" cy="58" rx="34" ry="30" fill="#f7c9a6"/><path d="M22 46C24 14 52 4 74 8C90 14 96 30 98 46Z" fill="#d62839"/><path d="M74 8C86 2 98 10 96 22" fill="none" stroke="#d62839" stroke-width="8" stroke-linecap="round"/><circle cx="97" cy="24" r="9" fill="#fff" stroke="#e5e5e5"/><rect x="16" y="40" width="88" height="16" rx="8" fill="#fff" stroke="#e5e5e5"/><circle cx="48" cy="66" r="3.6" fill="#2b2b2b"/><circle cx="72" cy="66" r="3.6" fill="#2b2b2b"/><circle cx="40" cy="76" r="6" fill="#f29a9a" opacity=".7"/><circle cx="80" cy="76" r="6" fill="#f29a9a" opacity=".7"/><circle cx="60" cy="74" r="6" fill="#f0a58a"/><path d="M60 82C48 76 34 84 38 94C46 96 56 92 60 86C64 92 74 96 82 94C86 84 72 76 60 82Z" fill="#fff" stroke="#e5e5e5"/><g class="xm-wave"><rect x="96" y="76" width="14" height="34" rx="7" fill="#d62839"/><circle cx="103" cy="72" r="9" fill="#fff" stroke="#e5e5e5"/></g></svg>`;
const ELF = `<svg viewBox="0 0 110 124" aria-hidden="true"><path d="M20 70L4 54L26 60Z" fill="#f7c9a6"/><path d="M90 70L106 54L84 60Z" fill="#f7c9a6"/><ellipse cx="55" cy="70" rx="33" ry="31" fill="#f7c9a6"/><path d="M20 58C22 34 40 16 62 8C70 5 80 6 86 14C74 14 70 26 90 58Z" fill="#2e9e5b"/><circle cx="86" cy="14" r="6" fill="#e0b030" stroke="#b98a14"/><rect x="18" y="52" width="74" height="12" rx="6" fill="#d62839"/><circle cx="44" cy="72" r="3.4" fill="#2b2b2b"/><circle cx="66" cy="72" r="3.4" fill="#2b2b2b"/><circle cx="37" cy="82" r="5.5" fill="#f29a9a" opacity=".7"/><circle cx="73" cy="82" r="5.5" fill="#f29a9a" opacity=".7"/><path d="M45 85Q55 95 65 85" fill="none" stroke="#7a3b2e" stroke-width="2.6" stroke-linecap="round"/><path d="M22 106L33 120L44 106L55 120L66 106L77 120L88 106V124H22Z" fill="#d62839"/><ellipse cx="55" cy="126" rx="40" ry="14" fill="#2e9e5b"/></svg>`;
const SLEIGH = `<svg viewBox="0 0 360 110" aria-hidden="true"><defs><g id="xm-rd"><ellipse cx="30" cy="54" rx="21" ry="11" fill="#8a5a33"/><path d="M46 48L58 36L68 40L64 52Z" fill="#8a5a33"/><circle cx="68" cy="36" r="8.5" fill="#8a5a33"/><circle cx="75.5" cy="38.5" r="3.4" fill="#d62839"/><circle cx="70" cy="34" r="1.4" fill="#2b2b2b"/><path d="M63 30L59 17M59 17L52 19M59 17L61 10M70 29L71 15M71 15L77 16M71 15L69 9" stroke="#6b4426" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M16 62L11 82M24 64L22 84M38 64L43 82M46 62L53 80" stroke="#6b4426" stroke-width="3.6" stroke-linecap="round"/></g></defs><path d="M96 58L190 50M90 66L130 64" stroke="#7a5a3a" stroke-width="2" fill="none"/><use href="#xm-rd" x="240" y="-4"/><use href="#xm-rd" x="170" y="2"/><path d="M14 56H88C92 72 84 86 66 86H30C18 86 12 70 14 56Z" fill="#d62839"/><path d="M8 94H96C106 94 106 84 96 84" stroke="#e0b030" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M22 88V94M70 88V94" stroke="#e0b030" stroke-width="3"/><circle cx="26" cy="44" r="15" fill="#2e7d46"/><path d="M20 30Q26 22 34 30" fill="#2e7d46"/><circle cx="62" cy="38" r="11" fill="#f7c9a6"/><path d="M50 36C50 22 62 20 70 24C76 28 76 34 74 38Z" fill="#d62839"/><circle cx="76" cy="26" r="5" fill="#fff"/><path d="M52 44C52 56 62 60 72 52C70 46 66 44 52 44Z" fill="#fff"/><path d="M52 62H72V74H52Z" fill="#d62839"/></svg>`;
const TREE = `<svg viewBox="0 0 120 156" aria-hidden="true"><polygon points="60,6 66,22 84,22 70,32 76,50 60,40 44,50 50,32 36,22 54,22" fill="#f4c542" stroke="#d9a521" stroke-width="1.5" class="xm-twinkle"/><path d="M60 30L86 66H72L98 102H22L48 66H34Z" fill="#1f7a45"/><path d="M60 62L96 112H24Z" fill="#165b33"/><path d="M60 92L108 146H12Z" fill="#1f7a45"/><path d="M28 132C48 120 74 120 96 134" fill="none" stroke="#f4c542" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/><rect x="52" y="140" width="16" height="14" fill="#7a4a21"/><g><circle class="xm-l xm-l0" cx="52" cy="62" r="4" fill="#d62839"/><circle class="xm-l xm-l1" cx="72" cy="80" r="4" fill="#f4c542"/><circle class="xm-l xm-l2" cx="44" cy="96" r="4" fill="#3b82f6"/><circle class="xm-l xm-l3" cx="78" cy="112" r="4" fill="#d62839"/><circle class="xm-l xm-l0" cx="40" cy="124" r="4" fill="#f4c542"/><circle class="xm-l xm-l1" cx="60" cy="108" r="4" fill="#fff"/><circle class="xm-l xm-l2" cx="90" cy="132" r="4" fill="#3b82f6"/><circle class="xm-l xm-l3" cx="64" cy="48" r="3.4" fill="#f4c542"/></g><rect x="8" y="136" width="22" height="18" rx="2" fill="#d62839"/><rect x="16" y="136" width="5" height="18" fill="#f4c542"/><rect x="92" y="140" width="20" height="14" rx="2" fill="#2e9e5b"/><rect x="99" y="140" width="5" height="14" fill="#fff"/></svg>`;

// ------------------------------------------------------------------ estado
let mode = 'auto'; // auto | xmas | newyear | off  (en producción siempre "auto")
let season = null; // xmas | newyear | null
const IS_DEV = import.meta.env.DEV;

const readMode = () => {
  if (!IS_DEV) return 'auto';
  try { return localStorage.getItem(KEY_MODE) || 'xmas'; } catch (e) { return 'xmas'; }
};
const writeMode = (m) => { try { localStorage.setItem(KEY_MODE, m); } catch (e) { /* ignorar */ } };
const resolveSeason = () => {
  if (!SEASONS_ENABLED) return null;
  if (mode === 'off') return null;
  if (mode === 'xmas' || mode === 'newyear') return mode;
  return autoSeason(baNow());
};

// ------------------------------------------------------------------ pantalla actual
// Para no tapar precios ni formularios: la lluvia completa y los personajes solo van en Inicio,
// una lluvia muy suave en Servicios, y nada en reserva, turnos, perfil e ingreso.
const routeName = () => (location.hash || '#home').replace(/^#/, '').split(/[/?]/)[0] || 'home';
const setRoute = () => { document.body.dataset.xmRoute = routeName(); };

// ------------------------------------------------------------------ cosas que caen (pocas: que se note sin recargar)
function buildFall() {
  const layer = document.getElementById('xmas-fall');
  if (!layer) return;
  const small = window.innerWidth < 700;
  const kinds = FALL[season] || [];
  const route = routeName();
  const count = route === 'home' ? (small ? 6 : 11) : route === 'services' ? (small ? 3 : 5) : 0;
  layer.innerHTML = Array.from({ length: count }, (_, i) => {
    const type = kinds[i % kinds.length];
    const flake = type === 'flake';
    const size = flake ? 14 + Math.random() * 14 : 24 + Math.random() * 14;
    const dur = 14 + Math.random() * 12;
    const delay = -Math.random() * dur;
    const x = 3 + Math.random() * 94;
    const sway = 3.5 + Math.random() * 3;
    const r0 = -30 + Math.random() * 20, r1 = 10 + Math.random() * 30;
    return `<span class="xf" style="--x:${x.toFixed(1)}%;--s:${size.toFixed(0)}px;--d:${dur.toFixed(1)}s;--delay:${delay.toFixed(1)}s;--sw:${sway.toFixed(1)}s;--r0:${r0.toFixed(0)}deg;--r1:${r1.toFixed(0)}deg;"><i style="background-image:var(--x-${type})"></i></span>`;
  }).join('');
}

// ------------------------------------------------------------------ decoración fija de Navidad
function buildDecor() {
  if (document.getElementById('xmas-decor')) return;
  const wrap = document.createElement('div');
  wrap.id = 'xmas-decor';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <div class="xm-sleigh"><div class="xm-sleigh-bob">${SLEIGH}</div></div>
    <div class="xm-santa"><div class="xm-santa-in">${SANTA}</div></div>
    <div class="xm-elf"><div class="xm-elf-in">${ELF}</div></div>
    <div class="xm-tree">${TREE}</div>
    <div class="xm-sprig xm-sprig-l"></div><div class="xm-sprig xm-sprig-r"></div>`;
  document.body.appendChild(wrap);
}

// ------------------------------------------------------------------ fuegos artificiales (Año Nuevo)
let fwTimer = null;
function fireworkAt(x, y) {
  const colors = ['#f1d36b', '#e6c04a', '#dfe3e8', '#ffffff', '#c9ced6'];
  const box = document.createElement('div');
  box.className = 'fw';
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  const n = 16;
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const a = (360 / n) * i;
    return `<i style="--a:${a}deg;--c:${colors[i % colors.length]};--dist:${46 + Math.random() * 30}px"></i>`;
  }).join('');
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1600);
}
function startFireworks() {
  stopFireworks();
  const tick = () => {
    if (season === 'newyear' && !document.hidden && !document.body.classList.contains('page-admin') && !document.body.classList.contains('role-empleado')) {
      fireworkAt(window.innerWidth * (0.12 + Math.random() * 0.76), window.innerHeight * (0.14 + Math.random() * 0.3));
    }
    fwTimer = setTimeout(tick, 5500 + Math.random() * 4500);
  };
  fwTimer = setTimeout(tick, 1500);
}
function stopFireworks() { clearTimeout(fwTimer); fwTimer = null; }

// ------------------------------------------------------------------ aplicar temporada
function applySeason() {
  season = resolveSeason();
  document.body.classList.toggle('xmas', season === 'xmas');
  document.body.classList.toggle('newyear', season === 'newyear');
  const year = newYearNumber(baNow());
  document.documentElement.style.setProperty('--ny-year', `"${year}"`);
  if (season) {
    buildFall();
    if (season === 'xmas') buildDecor();
  } else {
    const layer = document.getElementById('xmas-fall');
    if (layer) layer.innerHTML = '';
  }
  if (season === 'newyear') startFireworks(); else stopFireworks();
  syncDevPanel();
}

// ------------------------------------------------------------------ saludos (Nochebuena, Navidad, Año Nuevo)
const GREETINGS = {
  nochebuena: { theme: 'xmas', title: '¡Feliz Nochebuena!', text: 'Esta noche brindamos por quienes nos acompañan durante todo el año. Que la paz y el cariño llenen tu mesa. Con amor, el equipo de Studio By Lo.', btn: '¡Igualmente!' },
  navidad: { theme: 'xmas', title: '¡Feliz Navidad!', text: 'Gracias por elegirnos este año. Que la magia de estas fiestas te traiga alegría, salud y mucho brillo. Con cariño, el equipo de Studio By Lo.', btn: '¡Feliz Navidad!' },
  newyear: { theme: 'newyear', title: '¡Feliz Año Nuevo!', text: (y) => `Que ${y} llegue con salud, tranquilidad y mucho brillo. Gracias por ser parte de Studio By Lo.`, btn: '¡Brindemos!' },
};

function confettiBurst(box) {
  const kinds = ['conf1', 'conf2', 'conf3', 'conf4', 'gstar', 'sstar', 'spark'];
  const xmas = box.classList.contains('gr-xmas');
  const xk = ['star', 'flake', 'ball', 'gift', 'holly', 'bell'];
  const list = xmas ? xk : kinds;
  box.insertAdjacentHTML('beforeend', `<div class="gr-confetti">${Array.from({ length: 26 }, (_, i) => {
    const t = list[i % list.length];
    return `<i style="left:${(Math.random() * 100).toFixed(1)}%;--d:${(2.6 + Math.random() * 2.4).toFixed(1)}s;--delay:${(Math.random() * 1.2).toFixed(2)}s;--s:${(14 + Math.random() * 14).toFixed(0)}px;--r:${(Math.random() * 360).toFixed(0)}deg;background-image:var(--x-${t})"></i>`;
  }).join('')}</div>`);
}

function showGreeting(key, { force = false } = {}) {
  const g = GREETINGS[key];
  if (!g) return;
  if (document.body.classList.contains('page-admin') || document.body.classList.contains('role-empleado')) return;
  if (!force && routeName() === 'book') return; // no se interrumpe una reserva en curso
  const day = dateKey(baNow());
  const storeKey = `studiobylo_greet_${key}_${day}`;
  if (!force) {
    try { if (localStorage.getItem(storeKey)) return; } catch (e) { /* sin almacenamiento: se muestra */ }
  }
  try { localStorage.setItem(storeKey, '1'); } catch (e) { /* ignorar */ }
  const prev = document.getElementById('xmas-greeting');
  if (prev) prev.remove();
  const text = typeof g.text === 'function' ? g.text(newYearNumber(baNow())) : g.text;
  const el = document.createElement('div');
  el.id = 'xmas-greeting';
  el.className = `gr-${g.theme}`;
  el.innerHTML = `
    <div class="gr-card" role="dialog" aria-modal="true" aria-label="${g.title}">
      <div class="gr-badge ${key === 'newyear' ? 'gr-ny' : key === 'nochebuena' ? 'gr-nb' : 'gr-nv'}"></div>
      <h2>${g.title}</h2>
      <p>${text}</p>
      <div class="gr-brand">Studio By Lo</div>
      <button type="button" class="gr-btn">${g.btn}</button>
    </div>`;
  document.body.appendChild(el);
  confettiBurst(el);
  if (key === 'newyear') { fireworkAt(window.innerWidth * 0.25, window.innerHeight * 0.25); setTimeout(() => fireworkAt(window.innerWidth * 0.75, window.innerHeight * 0.3), 500); }
  const close = () => el.remove();
  el.querySelector('.gr-btn').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
}

// ------------------------------------------------------------------ panel de vista previa (solo en local)
function buildDevPanel() {
  const p = document.createElement('div');
  p.id = 'xmas-dev';
  p.innerHTML = `
    <button type="button" class="xd-tab" aria-expanded="false"><i style="background-image:var(--x-tree)"></i><span class="xd-label"></span></button>
    <div class="xd-menu">
      <div class="xd-title">Vista previa de temporada</div>
      <button type="button" data-mode="xmas">Navidad</button>
      <button type="button" data-mode="newyear">Año Nuevo</button>
      <button type="button" data-mode="auto">Automático (por fecha)</button>
      <button type="button" data-mode="off">Apagado</button>
      <div class="xd-title">Probar saludos</div>
      <button type="button" data-greet="nochebuena">Nochebuena</button>
      <button type="button" data-greet="navidad">Navidad</button>
      <button type="button" data-greet="newyear">Año Nuevo</button>
    </div>`;
  p.querySelector('.xd-tab').onclick = () => {
    const open = p.classList.toggle('open');
    p.querySelector('.xd-tab').setAttribute('aria-expanded', String(open));
  };
  p.querySelectorAll('[data-mode]').forEach((b) => {
    b.onclick = () => { mode = b.dataset.mode; writeMode(mode); applySeason(); };
  });
  p.querySelectorAll('[data-greet]').forEach((b) => {
    b.onclick = () => {
      const key = b.dataset.greet;
      mode = key === 'newyear' ? 'newyear' : 'xmas';
      writeMode(mode);
      applySeason();
      showGreeting(key, { force: true });
      p.classList.remove('open');
    };
  });
  document.body.appendChild(p);
}
function syncDevPanel() {
  const p = document.getElementById('xmas-dev');
  if (!p) return;
  const names = { xmas: 'Navidad', newyear: 'Año Nuevo', auto: 'Automático', off: 'Apagado' };
  p.querySelector('.xd-label').textContent = `${names[mode]}${mode === 'auto' ? ` · ${season ? names[season] : 'sin temporada'}` : ''}`;
  p.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
}

// ------------------------------------------------------------------ cambios de fecha con la página abierta
// Cada minuto se revisa la fecha: a las 00:00 saluda sin recargar y a las 12:00 del 26/12 pasa de Navidad a Año Nuevo.
let lastDay = '';
function tick() {
  const now = baNow();
  const today = dateKey(now);
  if (mode === 'auto' && autoSeason(now) !== season) applySeason();
  if (today !== lastDay) {
    lastDay = today;
    if (mode === 'auto') showGreeting(greetingFor(now));
  }
}
function startClock() {
  lastDay = dateKey(baNow());
  setInterval(tick, 60 * 1000);
}

function init() {
  const fall = document.createElement('div');
  fall.id = 'xmas-fall';
  fall.setAttribute('aria-hidden', 'true');
  document.body.append(fall);

  mode = readMode();
  setRoute();
  if (IS_DEV) buildDevPanel();
  applySeason();
  window.addEventListener('hashchange', () => { setRoute(); if (season) buildFall(); });

  // Saludo del día (una vez por día en cada navegador), solo si la temporada es automática
  if (mode === 'auto') setTimeout(() => showGreeting(greetingFor(baNow())), 1200);
  startClock();

  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => { if (season) buildFall(); }, 200);
  });
}

if (document.body) init();
else document.addEventListener('DOMContentLoaded', init);
