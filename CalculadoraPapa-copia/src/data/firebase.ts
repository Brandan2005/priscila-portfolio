import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// Copia demo: sin configuración real (este archivo no se usa en modo local).
const config = {}

export const app = initializeApp(config)
export const auth = getAuth(app)
/** Caché offline: si se corta internet en planta, se sigue cargando y se sincroniza al volver. */
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})
