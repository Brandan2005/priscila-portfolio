/* Firebase se carga solo cuando hace falta. Esta configuración es pública por diseño:
   lo que protege los datos son las reglas de firestore.rules. */
import { getApp, getApps, initializeApp } from 'firebase/app'
import { browserPopupRedirectResolver, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore/lite'
import { Capacitor } from '@capacitor/core'

// Copia demo: sin configuración real. "firebase/*" apunta a un Firebase simulado local (ver vite.config.ts).
const config = { projectId: 'demo' }

export const native = Capacitor.isNativePlatform()
const emulator = import.meta.env.VITE_EMULATOR === '1'

let auth: Auth | undefined
let db: Firestore | undefined

export function getAuthClient(): Auth {
  if (auth) return auth
  const app = getApps().length ? getApp() : initializeApp(config)
  // En las apps nativas no se usa el resolver de ventanas: Google no entra por acá.
  auth = initializeAuth(app, { persistence: indexedDBLocalPersistence, ...(native ? {} : { popupRedirectResolver: browserPopupRedirectResolver }) })
  if (emulator) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  return auth
}

export function getDb(): Firestore {
  if (db) return db
  getAuthClient()
  db = getFirestore(getApp())
  if (emulator) connectFirestoreEmulator(db, '127.0.0.1', 8080)
  return db
}
