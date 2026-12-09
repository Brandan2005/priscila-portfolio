// firebase/database (Realtime Database) simulado sobre un árbol JSON local.
import { getApp } from './app.js';
import { getState, notify, subscribe, clone, autoId } from './core.js';

const SENTINEL = '__rtdb_sentinel__';
const split = (p) => String(p || '').split('/').filter(Boolean);

export function getDatabase(app) { return { type: 'database-demo', app: app || getApp() }; }
export function connectDatabaseEmulator() {}
export function goOffline() {}
export function goOnline() {}

function makeRef(path) {
  const parts = split(path);
  const r = {
    _path: parts.join('/'),
    key: parts.length ? parts[parts.length - 1] : null,
    toString() { return 'demo://' + this._path; },
    toJSON() { return this.toString(); },
    isEqual(o) { return o && o._path === this._path; },
  };
  Object.defineProperty(r, 'parent', { get: () => (parts.length ? makeRef(parts.slice(0, -1).join('/')) : null) });
  Object.defineProperty(r, 'root', { get: () => makeRef('') });
  Object.defineProperty(r, 'ref', { get: () => r });
  return r;
}

export function ref(_db, path = '') { return makeRef(path); }
export function refFromURL(_db, url) { return makeRef(String(url).replace(/^.*?\.com\/?/, '')); }
export function child(parent, path) { return makeRef(`${parent._path}/${path}`); }

function readPath(path) {
  let node = getState().rtdb;
  for (const p of split(path)) {
    if (node == null || typeof node !== 'object') return null;
    node = node[p];
  }
  return node === undefined ? null : node;
}

function resolveValue(cur, v) {
  if (v && typeof v === 'object' && v[SENTINEL] === 'ts') return Date.now();
  if (v && typeof v === 'object' && v[SENTINEL] === 'inc') return (typeof cur === 'number' ? cur : 0) + v.by;
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const o = {};
    for (const [k, x] of Object.entries(v)) {
      const r = resolveValue(cur && typeof cur === 'object' ? cur[k] : undefined, x);
      if (r !== null && r !== undefined) o[k] = r;
    }
    return Object.keys(o).length ? o : null;
  }
  return v === undefined ? null : v;
}

function writePath(path, value) {
  const st = getState();
  const parts = split(path);
  if (!parts.length) { st.rtdb = resolveValue(st.rtdb, value) || {}; return; }
  let node = st.rtdb;
  for (let i = 0; i < parts.length - 1; i++) {
    if (node[parts[i]] == null || typeof node[parts[i]] !== 'object') node[parts[i]] = {};
    node = node[parts[i]];
  }
  const last = parts[parts.length - 1];
  const v = resolveValue(node[last], value);
  if (v === null) delete node[last]; else node[last] = v;
}

export async function set(r, value) { writePath(r._path, clone(value)); notify(); }
export async function update(r, values) {
  for (const [k, v] of Object.entries(values || {})) writePath(`${r._path}/${k}`, clone(v));
  notify();
}
export async function remove(r) { writePath(r._path, null); notify(); }
export async function setWithPriority(r, v) { return set(r, v); }

export function push(parent, value) {
  const key = '-' + Date.now().toString(36) + autoId(8);
  const r = makeRef(`${parent._path}/${key}`);
  const plain = makeRef(r._path); // sin .then, para no generar un thenable recursivo
  const p = value !== undefined ? set(r, value).then(() => plain) : Promise.resolve(plain);
  r.then = p.then.bind(p);
  r.catch = p.catch.bind(p);
  return r;
}

export function serverTimestamp() { return { [SENTINEL]: 'ts' }; }
export function increment(by) { return { [SENTINEL]: 'inc', by }; }

// ---------- Queries ----------
function qc(type, a, b) { return { type, a, b }; }
export const orderByChild = (p) => qc('orderByChild', p);
export const orderByKey = () => qc('orderByKey');
export const orderByValue = () => qc('orderByValue');
export const orderByPriority = () => qc('orderByKey');
export const equalTo = (v, k) => qc('equalTo', v, k);
export const startAt = (v, k) => qc('startAt', v, k);
export const startAfter = (v, k) => qc('startAfter', v, k);
export const endAt = (v, k) => qc('endAt', v, k);
export const endBefore = (v, k) => qc('endBefore', v, k);
export const limitToFirst = (n) => qc('limitToFirst', n);
export const limitToLast = (n) => qc('limitToLast', n);

export function query(r, ...constraints) {
  return { ...r, _path: r._path, key: r.key, ref: r, _q: [...(r._q || []), ...constraints] };
}

function getByPath(obj, p) {
  let n = obj;
  for (const s of split(p)) { if (n == null) return undefined; n = n[s]; }
  return n;
}

function applyQuery(val, q) {
  if (!q || !q.length || val == null || typeof val !== 'object') return { val, keys: val && typeof val === 'object' ? Object.keys(val) : [] };
  let entries = Object.entries(val);
  let sortFn = (e) => e[0];
  for (const c of q) {
    if (c.type === 'orderByChild') sortFn = (e) => getByPath(e[1], c.a);
    if (c.type === 'orderByValue') sortFn = (e) => e[1];
    if (c.type === 'orderByKey') sortFn = (e) => e[0];
  }
  const cmp = (x, y) => (x === y ? 0 : x == null ? -1 : y == null ? 1 : x < y ? -1 : 1);
  entries.sort((x, y) => cmp(sortFn(x), sortFn(y)) || cmp(x[0], y[0]));
  for (const c of q) {
    if (c.type === 'equalTo') entries = entries.filter((e) => sortFn(e) === c.a);
    if (c.type === 'startAt') entries = entries.filter((e) => cmp(sortFn(e), c.a) >= 0);
    if (c.type === 'startAfter') entries = entries.filter((e) => cmp(sortFn(e), c.a) > 0);
    if (c.type === 'endAt') entries = entries.filter((e) => cmp(sortFn(e), c.a) <= 0);
    if (c.type === 'endBefore') entries = entries.filter((e) => cmp(sortFn(e), c.a) < 0);
  }
  for (const c of q) {
    if (c.type === 'limitToFirst') entries = entries.slice(0, c.a);
    if (c.type === 'limitToLast') entries = entries.slice(-c.a);
  }
  return { val: entries.length ? Object.fromEntries(entries) : null, keys: entries.map((e) => e[0]) };
}

function makeSnap(r, rawVal, keys) {
  const val = rawVal === undefined ? null : clone(rawVal);
  const order = keys || (val && typeof val === 'object' ? Object.keys(val) : []);
  return {
    key: r.key,
    ref: makeRef(r._path),
    exists: () => val !== null && val !== undefined,
    val: () => clone(val),
    exportVal: () => clone(val),
    toJSON: () => clone(val),
    hasChildren: () => !!(val && typeof val === 'object' && Object.keys(val).length),
    hasChild: (p) => getByPath(val, p) !== undefined,
    numChildren: () => order.length,
    get size() { return order.length; },
    child: (p) => makeSnap(makeRef(`${r._path}/${p}`), getByPath(val, p) ?? null),
    forEach(cb) {
      for (const k of order) { if (cb(makeSnap(makeRef(`${r._path}/${k}`), val[k])) === true) return true; }
      return false;
    },
  };
}

function snapFor(r) {
  const { val, keys } = applyQuery(readPath(r._path), r._q);
  return makeSnap(r, val, keys);
}

export async function get(r) { return snapFor(r); }
export function getChild(r, p) { return get(child(r, p)); }

const subs = new WeakMap();
export function onValue(r, cb, errOrOpts, maybeOpts) {
  const opts = typeof errOrOpts === 'object' ? errOrOpts : maybeOpts;
  let last;
  const run = () => {
    const s = snapFor(r);
    const j = JSON.stringify(s.val());
    if (j === last) return;
    last = j;
    cb(s);
  };
  // Primera entrega con una pequeña demora, como la red real: algunas pantallas
  // se suscriben a los cambios recién después de montarse.
  setTimeout(run, 60);
  if (opts && opts.onlyOnce) return () => {};
  const unsub = subscribe(run);
  subs.set(unsub, [unsub]); // permite off(ref, 'value', unsubscribe)
  const list = subs.get(cb) || [];
  list.push(unsub); subs.set(cb, list);
  return unsub;
}

function childEvents(kind) {
  return (r, cb) => {
    let prev = null;
    const run = () => {
      const { val } = applyQuery(readPath(r._path), r._q);
      const cur = val && typeof val === 'object' ? val : {};
      for (const k of Object.keys(cur)) {
        const before = prev ? prev[k] : undefined;
        const s = makeSnap(makeRef(`${r._path}/${k}`), cur[k]);
        if (kind === 'added' && before === undefined) cb(s);
        if (kind === 'changed' && prev && before !== undefined && JSON.stringify(before) !== JSON.stringify(cur[k])) cb(s);
      }
      if (kind === 'removed' && prev) for (const k of Object.keys(prev)) if (!(k in cur)) cb(makeSnap(makeRef(`${r._path}/${k}`), prev[k]));
      prev = clone(cur);
    };
    queueMicrotask(run);
    return subscribe(run);
  };
}
export const onChildAdded = childEvents('added');
export const onChildChanged = childEvents('changed');
export const onChildRemoved = childEvents('removed');
export const onChildMoved = () => () => {};

export function off(_r, _type, cb) {
  if (cb && subs.get(cb)) { subs.get(cb).forEach((u) => u()); subs.delete(cb); }
}

export async function runTransaction(r, fn) {
  const cur = clone(readPath(r._path));
  const next = fn(cur);
  if (next === undefined) return { committed: false, snapshot: snapFor(r) };
  writePath(r._path, next);
  notify();
  return { committed: true, snapshot: snapFor(r) };
}

export function onDisconnect() { return { set: async () => {}, remove: async () => {}, update: async () => {}, cancel: async () => {} }; }
export function enableLogging() {}
export function keepSynced() {}
