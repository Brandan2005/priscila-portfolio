// firebase/storage simulado: los archivos quedan solo en memoria del navegador.
const files = new Map();
export function getStorage() { return { type: 'storage-demo' }; }
export function connectStorageEmulator() {}
export function ref(_s, path = '') { const p = typeof _s === 'object' && _s.fullPath !== undefined ? `${_s.fullPath}/${path}` : path; return { fullPath: p, name: p.split('/').pop(), bucket: 'demo', toString() { return 'demo://' + p; } }; }
export async function uploadBytes(r, blob) { files.set(r.fullPath, URL.createObjectURL(blob)); return { ref: r, metadata: { fullPath: r.fullPath } }; }
export async function uploadString(r, s, fmt) { files.set(r.fullPath, fmt === 'data_url' ? s : 'data:text/plain,' + encodeURIComponent(s)); return { ref: r, metadata: {} }; }
export function uploadBytesResumable(r, blob) {
  const p = uploadBytes(r, blob);
  const task = {
    snapshot: { ref: r, bytesTransferred: blob?.size || 1, totalBytes: blob?.size || 1, state: 'success' },
    on(_e, next, err, complete) { p.then(() => { next && next(task.snapshot); complete && complete(); }, err); return () => {}; },
    then: (...a) => p.then(() => task.snapshot).then(...a), catch: (f) => p.catch(f), cancel() {}, pause() {}, resume() {},
  };
  return task;
}
export async function getDownloadURL(r) { return files.get(r.fullPath) || 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#e9e4f5"/><text x="50%" y="50%" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#7a6aa8">Imagen demo</text></svg>'); }
export async function deleteObject(r) { files.delete(r.fullPath); }
export async function listAll() { return { items: [], prefixes: [] }; }
export async function list() { return { items: [], prefixes: [] }; }
export async function getMetadata(r) { return { fullPath: r.fullPath, size: 0 }; }
export async function updateMetadata() { return {}; }
export async function getBlob() { return new Blob(); }
