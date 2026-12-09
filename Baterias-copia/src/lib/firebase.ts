import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, goOffline } from 'firebase/database';
import { getAuth } from 'firebase/auth';

// Read config from Vite environment variables (with fallback placeholders)
// Copia demo: sin configuración real. "firebase/*" apunta a un Firebase simulado local (ver vite.config.ts).
export const firebaseConfig = {
  apiKey: '',
  authDomain: 'demo.local',
  databaseURL: 'https://demo.local',
  projectId: 'demo-bluetti',
  storageBucket: 'demo.local',
  messagingSenderId: 'demo',
  appId: 'demo',
};

// Check if a real Firebase configuration is present
// Copia demo: siempre usa el Firebase simulado local.
export const isFirebaseConfigured: boolean = true;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);

// If Firebase credentials are placeholders, disable background websocket connections
if (!isFirebaseConfigured) {
  try {
    goOffline(db);
  } catch {
    // Ignore offline switch errors
  }
}

export default app;
