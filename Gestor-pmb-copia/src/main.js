import 'demo-ui';
/**
 * main.js
 * Application Entry Point
 * Refactored for Macro-Architecture
 */
import './style.css';
import { Router } from './router/Router.js';
import { initAuthListener } from './services/Firebase.js';
import { initErrorLogging } from './services/ErrorLog.js';

// Monitoreo de errores propio (sin servicios de terceros)
initErrorLogging();

// Initialize Router (Routes are managed internally in Router.js)
const router = new Router('app');

// Initialize Auth Listener
initAuthListener(router);

// Global Navigation Helper
window.navigateTo = (path) => router.navigateTo(path);

// Solo en desarrollo (Vite lo elimina del build de producción): permite simular
// una sesión desde la consola del navegador para probar pantallas protegidas.
if (import.meta.env.DEV) {
  import('./store/AppStore.js').then(({ store }) => { window.__pmb = { store, router }; });
}

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(reg => {
      console.log('SW Registered', reg);
    }).catch(err => {
      console.log('SW Registration failed', err);
    });
  });
}

console.log('GestorPMB Macro-Architecture Initialized');
