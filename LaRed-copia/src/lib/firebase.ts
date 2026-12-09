// src/lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Copia demo: sin configuración real. "firebase/*" apunta a un Firebase simulado local (ver vite.config.ts).
export const firebaseConfig = {};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics only if supported (not in SSR/Node)
isSupported().then((yes) => {
  if (yes) getAnalytics(app);
});

export default app;
