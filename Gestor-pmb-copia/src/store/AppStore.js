/**
 * AppStore.js
 * Native state management using Proxy (Observer Pattern)
 */
class AppStore {
  constructor() {
    this.state = new Proxy({
      user:          null,
      profile:       null,
      settings:      { activeWidgets: [], currencyPreference: 'ARS' },
      balances:      { cash: 0, mp: 0, banks: 0, total: 0 },
      transactions:  {},
      creditCards:   {},
      loans:         {},
      subscriptions: {},
      savingsGoals:  {},
      supermarket:   { history: {} },
      investments:   {},
      budgets:       {},
      currentView:   'landing',
      isLoading:     true,
    }, {
      set: (target, key, value) => {
        target[key] = value;
        this.notify(key, value);
        return true;
      }
    });

    this.listeners = new Map();
  }

  /**
   * Subscribe to state changes
   * @param {string} key - The state key to watch
   * @param {Function} callback - Function to run on change
   */
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key).push(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.set(key, this.listeners.get(key).filter(cb => cb !== callback));
    };
  }

  /**
   * Notify all subscribers of a change
   */
  notify(key, value) {
    if (this.listeners.has(key)) {
      this.listeners.get(key).forEach(callback => callback(value));
    }
    // Global notification for any change
    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(callback => callback(key, value));
    }
  }

  /**
   * Update multiple state properties at once
   */
  setState(newState) {
    Object.entries(newState).forEach(([key, value]) => {
      this.state[key] = value;
    });
  }
}

export const store = new AppStore();
