// firebase/firestore simulado. Documentos guardados en un mapa plano "coleccion/doc[/sub/doc]".
import { getApp } from './app.js';
import { getState, notify, subscribe, clone, autoId, normalize, Timestamp } from './core.js';

export { Timestamp };
const S = '__fs_sentinel__';
const segs = (p) => String(p || '').split('/').filter(Boolean);
const docs = () => getState().fs;

let fsInstance;
export function getFirestore(app) { return (fsInstance ||= { type: 'firestore-demo', app: app || getApp() }); }
export function initializeFirestore() { return getFirestore(); }
export function connectFirestoreEmulator() {}
export async function enableIndexedDbPersistence() {}
export async function enableMultiTabIndexedDbPersistence() {}
export function persistentLocalCache() { return {}; }
export function persistentMultipleTabManager() { return {}; }
export function persistentSingleTabManager() { return {}; }
export function memoryLocalCache() { return {}; }
export const CACHE_SIZE_UNLIMITED = -1;
export async function clearIndexedDbPersistence() {}
export async function terminate() {}
export async function waitForPendingWrites() {}
export async function disableNetwork() {}
export async function enableNetwork() {}
export function setLogLevel() {}

// ---------- Referencias ----------
function makeDocRef(path) {
  const p = segs(path);
  return {
    type: 'document', path: p.join('/'), id: p[p.length - 1], firestore: getFirestore(),
    get parent() { return makeColRef(p.slice(0, -1).join('/')); },
    withConverter(c) { return { ...this, _conv: c }; },
  };
}
function makeColRef(path) {
  const p = segs(path);
  return {
    type: 'collection', path: p.join('/'), id: p[p.length - 1], firestore: getFirestore(), _q: [],
    get parent() { return p.length > 1 ? makeDocRef(p.slice(0, -1).join('/')) : null; },
    withConverter(c) { return { ...this, _conv: c }; },
  };
}

function joinArgs(base, rest) {
  const pieces = [];
  if (base && typeof base === 'object' && base.path !== undefined) pieces.push(base.path);
  for (const r of rest) pieces.push(String(r));
  return pieces.join('/');
}

export function collection(base, ...rest) { return makeColRef(joinArgs(base, rest)); }
export function collectionGroup(_db, id) { return { type: 'collection', path: id, id, _group: true, _q: [] }; }
export function doc(base, ...rest) {
  if (base && base.type === 'collection' && rest.length === 0) return makeDocRef(`${base.path}/${autoId()}`);
  return makeDocRef(joinArgs(base, rest));
}

// ---------- Valores especiales ----------
export const serverTimestamp = () => ({ [S]: 'ts' });
export const increment = (n) => ({ [S]: 'inc', n });
export const arrayUnion = (...v) => ({ [S]: 'union', v });
export const arrayRemove = (...v) => ({ [S]: 'remove', v });
export const deleteField = () => ({ [S]: 'del' });
export const documentId = () => '__name__';
export class FieldPath { constructor(...f) { this._f = f.join('.'); } static documentId() { return '__name__'; } }
export class GeoPoint { constructor(lat, lng) { this.latitude = lat; this.longitude = lng; } }
export class Bytes { static fromBase64String(s) { return s; } }
export class FirestoreError extends Error {}

function applySentinel(cur, v) {
  if (v && typeof v === 'object' && v[S]) {
    switch (v[S]) {
      case 'ts': return Timestamp.now();
      case 'inc': return (typeof cur === 'number' ? cur : 0) + v.n;
      case 'union': { const a = Array.isArray(cur) ? [...cur] : []; for (const x of v.v) if (!a.some((y) => JSON.stringify(y) === JSON.stringify(x))) a.push(x); return a; }
      case 'remove': { const a = Array.isArray(cur) ? cur : []; return a.filter((y) => !v.v.some((x) => JSON.stringify(y) === JSON.stringify(x))); }
      case 'del': return undefined;
    }
  }
  return v;
}

function deepResolve(cur, v) {
  if (v && typeof v === 'object' && v[S]) return applySentinel(cur, v);
  if (v instanceof Timestamp || v instanceof Date) return normalize(v);
  if (Array.isArray(v)) return v.map((x) => deepResolve(undefined, x));
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) { const r = deepResolve(cur && cur[k], x); if (r !== undefined) o[k] = r; }
    return o;
  }
  return v;
}

function setField(obj, path, value) {
  const p = path.split('.');
  let n = obj;
  for (let i = 0; i < p.length - 1; i++) { if (n[p[i]] == null || typeof n[p[i]] !== 'object') n[p[i]] = {}; n = n[p[i]]; }
  const last = p[p.length - 1];
  const r = deepResolve(n[last], value);
  if (r === undefined) delete n[last]; else n[last] = r;
}
function getField(obj, path) {
  if (path === '__name__') return obj && obj.__id;
  let n = obj;
  for (const s of String(path).split('.')) { if (n == null) return undefined; n = n[s]; }
  return n;
}

function toPlain(ref, data) {
  if (ref && ref._conv && ref._conv.toFirestore) return ref._conv.toFirestore(data);
  return data;
}

// ---------- Escritura ----------
export async function setDoc(ref, data, options) {
  const d = docs();
  const plain = clone(normalize(toPlain(ref, data)));
  if (options && (options.merge || options.mergeFields)) {
    const cur = d[ref.path] ? clone(d[ref.path]) : {};
    for (const [k, v] of Object.entries(plain)) {
      if (v && typeof v === 'object' && !v[S] && !(v instanceof Timestamp) && !Array.isArray(v) && cur[k] && typeof cur[k] === 'object') {
        cur[k] = { ...cur[k], ...deepResolve(cur[k], v) };
      } else setField(cur, k.includes('.') ? k : k, v);
    }
    d[ref.path] = cur;
  } else {
    d[ref.path] = deepResolve(undefined, plain);
  }
  notify();
}
export async function addDoc(col, data) {
  const ref = makeDocRef(`${col.path}/${autoId()}`);
  ref._conv = col._conv;
  await setDoc(ref, data);
  return ref;
}
export async function updateDoc(ref, dataOrField, ...rest) {
  const d = docs();
  if (!d[ref.path]) { const e = new Error('No document to update (demo)'); e.code = 'not-found'; throw e; }
  let data = dataOrField;
  if (typeof dataOrField === 'string' || dataOrField instanceof FieldPath) {
    data = { [dataOrField._f || dataOrField]: rest[0] };
    for (let i = 1; i < rest.length; i += 2) data[rest[i]._f || rest[i]] = rest[i + 1];
  }
  const cur = clone(d[ref.path]);
  for (const [k, v] of Object.entries(clone(normalize(data)))) setField(cur, k, v);
  d[ref.path] = cur;
  notify();
}
export async function deleteDoc(ref) {
  const d = docs();
  delete d[ref.path];
  notify();
}

export function writeBatch() {
  const ops = [];
  const b = {
    set(r, data, o) { ops.push(() => setDoc(r, data, o)); return b; },
    update(r, ...a) { ops.push(() => updateDoc(r, ...a)); return b; },
    delete(r) { ops.push(() => deleteDoc(r)); return b; },
    async commit() { for (const op of ops) await op(); },
  };
  return b;
}
export async function runTransaction(_db, fn) {
  const tx = {
    get: (r) => getDoc(r),
    set(r, d, o) { setDoc(r, d, o); return tx; },
    update(r, ...a) { updateDoc(r, ...a); return tx; },
    delete(r) { deleteDoc(r); return tx; },
  };
  return fn(tx);
}

// ---------- Lectura ----------
function makeDocSnap(ref, raw) {
  const data = raw === undefined ? undefined : clone(raw);
  const snap = {
    id: ref.id, ref, exists: () => data !== undefined,
    metadata: { hasPendingWrites: false, fromCache: false },
    data(opts) {
      if (data === undefined) return undefined;
      if (ref._conv && ref._conv.fromFirestore) return ref._conv.fromFirestore(snap, opts);
      return clone(data);
    },
    get: (f) => getField(data, f._f || f),
  };
  return snap;
}

export async function getDoc(ref) { return makeDocSnap(ref, docs()[ref.path]); }
export const getDocFromServer = getDoc;
export const getDocFromCache = getDoc;

// Constraints
const C = (type, ...a) => ({ type, a });
export const where = (f, op, v) => C('where', f._f || f, op, v);
export const orderBy = (f, dir = 'asc') => C('orderBy', f._f || f, dir);
export const limit = (n) => C('limit', n);
export const limitToLast = (n) => C('limitToLast', n);
export const startAt = (...v) => C('startAt', ...v);
export const startAfter = (...v) => C('startAfter', ...v);
export const endAt = (...v) => C('endAt', ...v);
export const endBefore = (...v) => C('endBefore', ...v);
export const and = (...q) => C('and', ...q);
export const or = (...q) => C('or', ...q);

export function query(base, ...cs) { return { ...base, _q: [...(base._q || []), ...cs.filter(Boolean)] }; }

const cmpVal = (x, y) => {
  if (x instanceof Timestamp) x = x.toMillis();
  if (y instanceof Timestamp) y = y.toMillis();
  if (x instanceof Date) x = x.getTime();
  if (y instanceof Date) y = y.getTime();
  if (x === y) return 0;
  if (x === undefined || x === null) return -1;
  if (y === undefined || y === null) return 1;
  return x < y ? -1 : 1;
};
const eq = (a, b) => cmpVal(a, b) === 0 || JSON.stringify(a) === JSON.stringify(b);

function matchWhere(obj, [f, op, v]) {
  if (v && typeof v === 'object' && v.type === 'document') v = v.id;
  const x = getField(obj, f);
  switch (op) {
    case '==': return eq(x, v);
    case '!=': return x !== undefined && !eq(x, v);
    case '<': return x !== undefined && cmpVal(x, v) < 0;
    case '<=': return x !== undefined && cmpVal(x, v) <= 0;
    case '>': return x !== undefined && cmpVal(x, v) > 0;
    case '>=': return x !== undefined && cmpVal(x, v) >= 0;
    case 'in': return (v || []).some((y) => eq(x, y));
    case 'not-in': return x !== undefined && !(v || []).some((y) => eq(x, y));
    case 'array-contains': return Array.isArray(x) && x.some((y) => eq(y, v));
    case 'array-contains-any': return Array.isArray(x) && x.some((y) => (v || []).some((z) => eq(y, z)));
    default: return true;
  }
}
function matchC(obj, c) {
  if (c.type === 'where') return matchWhere(obj, c.a);
  if (c.type === 'and') return c.a.every((q) => matchC(obj, q));
  if (c.type === 'or') return c.a.some((q) => matchC(obj, q));
  return true;
}

function runQuery(q) {
  const d = docs();
  const target = segs(q.path);
  let rows = [];
  for (const [path, data] of Object.entries(d)) {
    const p = segs(path);
    if (q._group) { if (p.length % 2 === 0 && p[p.length - 2] === q.id) rows.push([path, data]); }
    else if (p.length === target.length + 1 && path.startsWith(q.path + '/')) rows.push([path, data]);
  }
  const cs = q._q || [];
  rows = rows.filter(([path, data]) => cs.every((c) => matchC({ ...data, __id: segs(path).pop() }, c)));
  const orders = cs.filter((c) => c.type === 'orderBy');
  if (orders.length) {
    rows.sort((A, B) => {
      for (const o of orders) {
        const [f, dir] = o.a;
        const r = cmpVal(getField({ ...A[1], __id: segs(A[0]).pop() }, f), getField({ ...B[1], __id: segs(B[0]).pop() }, f));
        if (r) return dir === 'desc' ? -r : r;
      }
      return 0;
    });
  }
  for (const c of cs) {
    if (['startAt', 'startAfter', 'endAt', 'endBefore'].includes(c.type) && orders.length) {
      let v = c.a[0];
      const f = orders[0].a[0];
      const desc = orders[0].a[1] === 'desc';
      if (v && typeof v === 'object' && typeof v.data === 'function') v = getField(v.data() || {}, f);
      rows = rows.filter(([, data]) => {
        let r = cmpVal(getField(data, f), v);
        if (desc) r = -r;
        if (c.type === 'startAt') return r >= 0;
        if (c.type === 'startAfter') return r > 0;
        if (c.type === 'endAt') return r <= 0;
        return r < 0;
      });
    }
  }
  const lim = cs.find((c) => c.type === 'limit');
  if (lim) rows = rows.slice(0, lim.a[0]);
  const ltl = cs.find((c) => c.type === 'limitToLast');
  if (ltl) rows = rows.slice(-ltl.a[0]);
  return rows;
}

function makeQuerySnap(q, prevIds) {
  const rows = runQuery(q);
  const list = rows.map(([path, data]) => { const r = makeDocRef(path); r._conv = q._conv; return makeDocSnap(r, data); });
  return {
    docs: list, size: list.length, empty: list.length === 0, query: q,
    metadata: { hasPendingWrites: false, fromCache: false },
    forEach: (cb) => list.forEach(cb),
    docChanges: () => list.map((d, i) => ({ type: prevIds && prevIds.has(d.id) ? 'modified' : 'added', doc: d, newIndex: i, oldIndex: -1 })),
  };
}

export async function getDocs(q) { return makeQuerySnap(q); }
export const getDocsFromServer = getDocs;
export const getDocsFromCache = getDocs;

export async function getCountFromServer(q) { const n = runQuery(q).length; return { data: () => ({ count: n }) }; }
export const getCount = getCountFromServer;
export async function getAggregateFromServer(q, spec) {
  const rows = runQuery(q);
  const out = {};
  for (const [k, s] of Object.entries(spec || {})) {
    if (s.kind === 'count') out[k] = rows.length;
    else if (s.kind === 'sum') out[k] = rows.reduce((a, [, d]) => a + (Number(getField(d, s.f)) || 0), 0);
    else if (s.kind === 'avg') out[k] = rows.length ? rows.reduce((a, [, d]) => a + (Number(getField(d, s.f)) || 0), 0) / rows.length : null;
  }
  return { data: () => out };
}
export const count = () => ({ kind: 'count' });
export const sum = (f) => ({ kind: 'sum', f });
export const average = (f) => ({ kind: 'avg', f });

export function onSnapshot(target, ...args) {
  let opts = {};
  if (args[0] && typeof args[0] === 'object' && !('next' in args[0]) && typeof args[0] !== 'function') opts = args.shift();
  let next = args[0], error = args[1];
  if (next && typeof next === 'object') { error = next.error; next = next.next; }
  let last = null;
  let prevIds = null;
  const run = () => {
    try {
      if (target.type === 'document' && !target._q) {
        const raw = docs()[target.path];
        const j = JSON.stringify(raw ?? null);
        if (j === last) return;
        last = j;
        next && next(makeDocSnap(target, raw));
      } else {
        const rows = runQuery(target);
        const j = JSON.stringify(rows);
        if (j === last) return;
        last = j;
        const snap = makeQuerySnap(target, prevIds);
        prevIds = new Set(snap.docs.map((d) => d.id));
        next && next(snap);
      }
    } catch (e) { error ? error(e) : console.error('[demo firestore]', e); }
  };
  queueMicrotask(run);
  return subscribe(run);
}
export function onSnapshotsInSync() { return () => {}; }
export function refEqual(a, b) { return a && b && a.path === b.path; }
export function queryEqual(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
export function snapshotEqual(a, b) { return a === b; }
export function loadBundle() {}
export function namedQuery() { return null; }
