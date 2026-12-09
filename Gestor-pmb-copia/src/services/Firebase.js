/**
 * Firebase.js
 * Firebase SDK initialization, Auth, and User Bootstrapping
 *
 * Flow for new users:
 *   1. signInWithPopup → get user object
 *   2. Check if /users/$uid exists in RTDB
 *   3. If NOT → create full base structure (profile, settings, balances, ...)
 *   4. Hydrate store.state with all user data via real-time listeners
 */
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  getDatabase,
  ref,
  get,
  set,
  onValue
} from 'firebase/database';
import { getStorage } from 'firebase/storage';
import { store } from '../store/AppStore.js';

// ── Firebase Config ────────────────────────────────────────────────────────────
// Copia demo: sin configuración real. "firebase/*" apunta a un Firebase simulado local (ver vite.config.js).
const firebaseConfig = {};

const app           = initializeApp(firebaseConfig);
const auth          = getAuth(app);
const db            = getDatabase(app);
const storage       = getStorage(app);
const googleProvider = new GoogleAuthProvider();

// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Splits a Google displayName ("Priscila Marchetti") into
 * { firstName: "Priscila", lastName: "Marchetti" }
 */
function parseName(displayName = '') {
  const parts = displayName.trim().split(' ');
  const firstName = parts[0] || '';
  const lastName  = parts.slice(1).join(' ') || '';
  return { firstName, lastName };
}

/**
 * Builds the default user structure for a brand-new account.
 * Must comply with database.rules.json validation.
 */
function buildNewUserStructure(user) {
  const { firstName, lastName } = parseName(user.displayName);

  return {
    profile: {
      firstName,
      lastName,
      email:     user.email,
      photoURL:  user.photoURL || '',
      createdAt: Date.now()
    },
    settings: {
      activeWidgets: [
        'w-dolar-tarjeta',
        'w-dolar-blue',
        'w-saldo-total',
        'w-ingreso-mensual',
        'w-gasto-mensual',
        'w-suscripciones-total'
      ],
      currencyPreference: 'ARS'
    },
    balances: {
      cash:  0,
      mp:    0,
      banks: 0,
      total: 0
    },
    transactions:   {},
    creditCards:    {},
    loans:          {},
    subscriptions:  {},
    savingsGoals:   {},
    supermarket:    { history: {} },
    investments:    {},
    budgets:        {},
    wishlist:       {}
  };
}

// ── Bootstrap: check/create DB structure for a user ────────────────────────────

/**
 * Checks if the user already has a record in RTDB.
 * - If NEW  → writes the full base structure, then hydrates store.
 * - If EXISTING → just hydrates store from existing data.
 */
async function bootstrapUser(user) {
  const userRootRef = ref(db, `users/${user.uid}`);

  try {
    const snapshot = await get(userRootRef);

    if (!snapshot.exists()) {
      // ── NEW USER: initialize with empty structure ──────────────────────────
      console.log('[Firebase] New user detected — initializing DB structure.');
      const structure = buildNewUserStructure(user);
      await set(userRootRef, structure);
      // Hydrate store immediately from what we just wrote
      hydrateStore(user, structure);
    } else {
      // ── EXISTING USER: hydrate from live data ──────────────────────────────
      console.log('[Firebase] Existing user — loading data.');
      hydrateStore(user, snapshot.val());
    }

    // Attach real-time listeners AFTER bootstrap so the store stays in sync
    attachRealtimeListeners(user.uid);

  } catch (err) {
    console.error('[Firebase] bootstrapUser error:', err);
    // Fallback: at minimum store the auth user so the app doesn't freeze
    store.state.user = user;
  }
}

/**
 * Immediately hydrates store.state from a data object
 * (either freshly written or read from snapshot).
 */
function hydrateStore(user, data = {}) {
  store.state.user     = user;
  store.state.profile  = data.profile  || {};
  store.state.settings = data.settings || { activeWidgets: [], currencyPreference: 'ARS' };
  store.state.balances = data.balances  || { cash: 0, mp: 0, banks: 0, total: 0 };

  // Optional collections — safe-default to empty objects
  store.state.transactions  = data.transactions  || {};
  store.state.creditCards   = data.creditCards   || {};
  store.state.loans         = data.loans         || {};
  store.state.subscriptions = data.subscriptions || {};
  store.state.savingsGoals  = data.savingsGoals  || {};
  store.state.supermarket   = data.supermarket   || { history: {} };
  store.state.investments   = data.investments   || {};
  store.state.budgets       = data.budgets       || {};
  store.state.wishlist      = data.wishlist      || {};

  console.log('[Firebase] Store hydrated for:', data.profile?.firstName || user.email);
}

/**
 * Attach persistent onValue listeners.
 * Every change in Firebase fires → store.state[node] update
 * → window.dispatchEvent('storeUpdated') → modules re-render reactively.
 */
function attachRealtimeListeners(uid) {
  const nodes = [
    'profile', 'settings', 'balances',
    'transactions', 'creditCards', 'loans',
    'subscriptions', 'savingsGoals', 'supermarket', 'investments',
    'budgets', 'wishlist'
  ];

  nodes.forEach(node => {
    onValue(ref(db, `users/${uid}/${node}`), snapshot => {
      const val = snapshot.val();
      if (val !== null) {
        store.state[node] = val;
        // Notify all subscribed modules (Dashboard, Profile, etc.)
        window.dispatchEvent(new CustomEvent('storeUpdated', {
          detail: { node, value: val }
        }));
      }
    });
  });
}

// ── Auth Listener (entry point called from main.js) ────────────────────────────

export const initAuthListener = (router) => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Bootstrap handles both new and existing users
      await bootstrapUser(user);

      // Navigate to dashboard only if currently on the landing page
      if (window.location.pathname === '/') {
        router.navigateTo('/dashboard');
      }
    } else {
      // Clear store on sign-out
      store.state.user         = null;
      store.state.profile      = null;
      store.state.settings     = null;
      store.state.balances     = { cash: 0, mp: 0, banks: 0, total: 0 };
      store.state.transactions = {};

      // Redirect to landing if on a protected route
      if (window.location.pathname !== '/') {
        router.navigateTo('/');
      }
    }
  });
};

// ── Auth Actions ───────────────────────────────────────────────────────────────

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    // bootstrapUser will be called automatically by onAuthStateChanged
    return result.user;
  } catch (error) {
    console.error('[Firebase] loginWithGoogle error:', error);
    throw error;
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('[Firebase] logout error:', error);
  }
};

// ── Exports ────────────────────────────────────────────────────────────────────
export { auth, db, storage };
