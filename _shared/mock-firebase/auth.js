// firebase/auth simulado: no hay contraseñas ni cuentas reales.
// El "usuario actual" sale del rol elegido en el selector de la demo (Cliente / Empleado / Admin).
import { getRole, setRole, config, autoId } from './core.js';
import { getApp } from './app.js';

const listeners = new Set();
function buildUser(role) {
  if (!role) return null;
  const u = (config.users || {})[role];
  if (!u) return null;
  const claims = { role, admin: role === 'admin', ...(u.claims || {}) };
  return {
    uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL || null,
    phoneNumber: null, emailVerified: true, isAnonymous: false,
    providerData: [{ providerId: 'password', email: u.email }],
    metadata: { creationTime: new Date(2026, 0, 2).toUTCString(), lastSignInTime: new Date().toUTCString() },
    getIdToken: async () => 'demo-token',
    getIdTokenResult: async () => ({ token: 'demo-token', claims }),
    reload: async () => {},
    delete: async () => {},
    toJSON() { return { uid: this.uid, email: this.email }; },
  };
}

const auth = {
  get currentUser() { return buildUser(getRole()); },
  languageCode: 'es', settings: {}, name: '[DEFAULT]',
  get app() { return getApp(); },
  onAuthStateChanged: (cb) => onAuthStateChanged(auth, cb),
  signOut: () => signOut(auth),
  authStateReady: async () => {},
  useDeviceLanguage() {},
};

function emit() { const u = auth.currentUser; for (const cb of [...listeners]) { try { cb(u); } catch (e) { console.error(e); } } }

export function getAuth() { return auth; }
export function initializeAuth() { return auth; }
export function connectAuthEmulator() {}
export async function setPersistence() {}
export const browserLocalPersistence = {}, browserSessionPersistence = {}, inMemoryPersistence = {}, indexedDBLocalPersistence = {};
export const browserPopupRedirectResolver = {};

export function onAuthStateChanged(_a, cb) {
  const fn = typeof cb === 'function' ? cb : cb && cb.next;
  listeners.add(fn);
  setTimeout(() => fn(auth.currentUser), 0);
  return () => listeners.delete(fn);
}
export const onIdTokenChanged = onAuthStateChanged;
export function beforeAuthStateChanged() { return () => {}; }

function roleForEmail(email) {
  const users = config.users || {};
  const found = Object.entries(users).find(([, u]) => u.email && email && u.email.toLowerCase() === String(email).toLowerCase());
  return found ? found[0] : (config.defaultLoginRole || 'cliente');
}
function login(role) {
  setRole(role);
  emit();
  return { user: auth.currentUser, providerId: 'password', operationType: 'signIn' };
}
export async function signInWithEmailAndPassword(_a, email) { return login(roleForEmail(email)); }
export async function createUserWithEmailAndPassword(_a, email) { return login(config.defaultLoginRole || 'cliente'); }
export async function signInWithPopup() { return login(config.defaultLoginRole || 'cliente'); }
export async function signInWithRedirect() { login(config.defaultLoginRole || 'cliente'); }
export async function getRedirectResult() { return null; }
export async function signInAnonymously() { return login(config.defaultLoginRole || 'cliente'); }
export async function signInWithCustomToken() { return login(config.defaultLoginRole || 'cliente'); }
export async function signInWithCredential() { return login(config.defaultLoginRole || 'cliente'); }
export async function signOut() { setRole(null); emit(); }
export async function updateProfile() {}
export async function updateEmail() {}
export async function updatePassword() {}
export async function sendPasswordResetEmail() {}
export async function sendEmailVerification() {}
export async function verifyPasswordResetCode() { return (config.users?.cliente?.email) || 'demo@ejemplo.com'; }
export async function confirmPasswordReset() {}
export async function applyActionCode() {}
export async function checkActionCode() { return { data: {} }; }
export async function reauthenticateWithCredential() { return { user: auth.currentUser }; }
export async function reauthenticateWithPopup() { return { user: auth.currentUser }; }
export async function linkWithCredential() { return { user: auth.currentUser }; }
export async function linkWithPopup() { return { user: auth.currentUser }; }
export async function unlink() { return auth.currentUser; }
export async function deleteUser() { await signOut(); }
export async function fetchSignInMethodsForEmail() { return ['password']; }
export function isSignInWithEmailLink() { return false; }
export async function sendSignInLinkToEmail() {}
export async function signInWithEmailLink() { return login('cliente'); }
export function getAdditionalUserInfo() { return { isNewUser: false }; }
export class GoogleAuthProvider { constructor() { this.providerId = 'google.com'; } addScope() { return this; } setCustomParameters() { return this; } static credential() { return {}; } static credentialFromResult() { return {}; } static credentialFromError() { return null; } }
export class FacebookAuthProvider extends GoogleAuthProvider {}
export class GithubAuthProvider extends GoogleAuthProvider {}
export class OAuthProvider extends GoogleAuthProvider {}
export class EmailAuthProvider { static credential() { return {}; } }
export class RecaptchaVerifier { constructor() {} render() { return Promise.resolve(0); } clear() {} verify() { return Promise.resolve('demo'); } }
export async function signInWithPhoneNumber() { return { confirm: async () => login('cliente') }; }
export const AuthErrorCodes = {};
export { autoId as _demoId };
