// Núcleo del "Firebase simulado" de las demos del portfolio.
// No se conecta a ningún servicio: guarda todo en memoria + localStorage del navegador.
// Los datos iniciales son ficticios y los define cada demo en src/demo/config.js (alias "demo-config").
import config from 'demo-config';

const STORE_KEY = `demo:${config.appId}:v${config.version || 1}`;
const ROLE_KEY = `demo:${config.appId}:role`;

// ---------- Timestamp compatible con Firestore ----------
export class Timestamp {
  constructor(seconds, nanoseconds = 0) { this.seconds = seconds; this.nanoseconds = nanoseconds; }
  static now() { return Timestamp.fromMillis(Date.now()); }
  static fromDate(d) { return Timestamp.fromMillis(new Date(d).getTime()); }
  static fromMillis(ms) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); }
  toDate() { return new Date(this.toMillis()); }
  toMillis() { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); }
  valueOf() { return String(this.toMillis()).padStart(16, '0'); }
  isEqual(o) { return o instanceof Timestamp && o.toMillis() === this.toMillis(); }
  toJSON() { return { __ts: this.toMillis() }; }
  toString() { return this.toDate().toISOString(); }
}

function revive(_k, v) {
  if (v && typeof v === 'object' && '__ts' in v && Object.keys(v).length === 1) return Timestamp.fromMillis(v.__ts);
  return v;
}

export function normalize(v) {
  if (v instanceof Date) return Timestamp.fromDate(v);
  if (v instanceof Timestamp) return v;
  if (Array.isArray(v)) return v.map(normalize);
  if (v && typeof v === 'object' && !(v instanceof Blob)) {
    const o = {};
    for (const [k, x] of Object.entries(v)) if (x !== undefined) o[k] = normalize(x);
    return o;
  }
  return v;
}

export function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v), revive); }

// ---------- Estado ----------
function freshState() {
  return {
    rtdb: config.rtdb ? JSON.parse(JSON.stringify(config.rtdb())) : {},
    fs: normalize(config.firestore ? config.firestore() : {}),
    users: config.users || {},
  };
}

let state;
try {
  const raw = localStorage.getItem(STORE_KEY);
  state = raw ? JSON.parse(raw, revive) : null;
} catch { state = null; }
if (!state) state = freshState();

let saveTimer = null;
export function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* sin espacio: queda en memoria */ }
  }, 150);
}

export function resetDemo() {
  try { localStorage.removeItem(STORE_KEY); } catch {}
  state = freshState();
}

export function getState() { return state; }

// ---------- Listeners globales ----------
const listeners = new Set();
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
let notifyQueued = false;
export function notify() {
  persist();
  if (notifyQueued) return;
  notifyQueued = true;
  queueMicrotask(() => {
    notifyQueued = false;
    for (const fn of [...listeners]) { try { fn(); } catch (e) { console.error('[demo]', e); } }
  });
}

// ---------- Rol / usuario actual ----------
export function getRole() {
  try { return localStorage.getItem(ROLE_KEY); } catch { return null; }
}
export function setRole(role) {
  try { role ? localStorage.setItem(ROLE_KEY, role) : localStorage.removeItem(ROLE_KEY); } catch {}
}

export function autoId(len = 20) {
  const c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < len; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
}

export { config };

if (typeof window !== 'undefined') {
  window.__demo = { resetDemo: () => { resetDemo(); persist(); location.reload(); }, setRole, getRole, config };
}
