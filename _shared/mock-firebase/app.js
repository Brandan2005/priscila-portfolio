// firebase/app simulado
const apps = [];
export function initializeApp(options = {}, name = '[DEFAULT]') {
  const app = { name, options: { ...options }, automaticDataCollectionEnabled: false };
  apps.push(app);
  return app;
}
export function getApp() { return apps[0] || initializeApp(); }
export function getApps() { return apps; }
export async function deleteApp() {}
export const SDK_VERSION = 'demo';
export default { initializeApp, getApp, getApps };
