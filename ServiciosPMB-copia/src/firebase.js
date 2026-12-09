// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
// Copia demo: sin configuración real. "firebase/*" apunta a un Firebase simulado local (ver vite.config.js).
const firebaseConfig = {};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Exportamos la base de datos para poder usarla en otros componentes
export const db = getDatabase(app);
export { analytics };
