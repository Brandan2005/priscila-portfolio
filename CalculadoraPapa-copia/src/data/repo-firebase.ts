import {
  collection,
  getCountFromServer,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Repo } from './repo'
import { migrarSettings, PIEZAS_INICIALES, SETTINGS_INICIALES } from './seed'
import type { Operario, Pieza, Registro, Settings, Version } from './types'

/** Firestore no acepta `undefined`: lo limpiamos antes de guardar. */
const limpio = <T extends object>(o: T): T => JSON.parse(JSON.stringify(o))

export async function crearRepoFirebase(): Promise<Repo> {
  const registros = collection(db, 'registros')
  const piezas = collection(db, 'piezas')
  const operarios = collection(db, 'operarios')
  const settingsRef = doc(db, 'config', 'settings')
  const versiones = collection(db, 'versiones')

  // Primera vez: carga el catálogo del Excel y la configuración
  try {
    const [cfg, ps] = await Promise.all([getDoc(settingsRef), getDocs(piezas)])
    if (!cfg.exists()) await setDoc(settingsRef, SETTINGS_INICIALES)
    else if ((cfg.data() as Settings).version !== SETTINGS_INICIALES.version) await setDoc(settingsRef, limpio(migrarSettings(cfg.data() as Settings)))
    if (ps.empty) {
      const b = writeBatch(db)
      PIEZAS_INICIALES.forEach((p) => b.set(doc(piezas, p.id), p))
      await b.commit()
    }
  } catch (e) {
    console.warn('No se pudo inicializar Firestore:', e)
  }

  // Escrituras en lotes de 450 (el límite de Firestore es 500 por lote)
  const lotes = async (ops: ((b: ReturnType<typeof writeBatch>) => void)[]) => {
    for (let i = 0; i < ops.length; i += 450) {
      const b = writeBatch(db)
      ops.slice(i, i + 450).forEach((op) => op(b))
      await b.commit()
    }
  }

  return {
    modo: 'firebase',
    subRegistros: (cb) =>
      onSnapshot(query(registros, orderBy('fecha', 'desc')), (s) => cb(s.docs.map((d) => d.data() as Registro))),
    guardarRegistro: (r) => setDoc(doc(registros, r.id), limpio(r)),
    guardarRegistros: (rs) => lotes(rs.map((r) => (b) => b.set(doc(registros, r.id), limpio(r)))),

    subPiezas: (cb) => onSnapshot(piezas, (s) => cb(s.docs.map((d) => d.data() as Pieza))),
    guardarPieza: (p) => setDoc(doc(piezas, p.id), limpio(p)),

    subOperarios: (cb) => onSnapshot(operarios, (s) => cb(s.docs.map((d) => d.data() as Operario))),
    guardarOperario: (o) => setDoc(doc(operarios, o.id), limpio(o)),
    guardarOperarios: (os) => lotes(os.map((o) => (b) => b.set(doc(operarios, o.id), limpio(o)))),

    subSettings: (cb) => onSnapshot(settingsRef, (s) => cb(migrarSettings(s.data() as Settings | undefined))),
    guardarSettings: (s) => setDoc(settingsRef, limpio(s)),

    // Sólo se crean documentos nuevos (las reglas no dejan modificarlos ni borrarlos)
    guardarVersiones: (vs) => lotes(vs.map((v) => (b) => b.set(doc(versiones, v.id), limpio(v)))),
    contarVersiones: async () => (await getCountFromServer(versiones)).data().count,
    leerVersiones: async (docId) =>
      (await getDocs(query(versiones, where('docId', '==', docId)))).docs.map((d) => d.data() as Version).sort((a, b) => b.guardado - a.guardado),
  }
}
