/**
 * Router.js
 * GestorPMB — SPA Router with Global App Shell
 * Shell = Topbar (fixed) + Off-Canvas Sidebar
 * Main content: always full-width, pt-20 to clear the Topbar
 */
import { store } from '../store/AppStore.js';
import { Sidebar } from '../components/Sidebar.js';
import { HelpWidget } from '../components/HelpWidget.js';
import { logout } from '../services/Firebase.js';
import gsap from 'gsap';

// ── Module imports ─────────────────────────────────────────────────────────────
import { LandingPage }   from '../modules/LandingPage.js';
import { Dashboard }     from '../modules/Dashboard.js';
import { Profile }       from '../modules/Profile.js';
import { History }       from '../modules/History.js';
import { Supermarket }   from '../modules/Supermarket.js';
import { Income }        from '../modules/Income.js';
import { Expense }       from '../modules/Expense.js';
import { HouseExpenses } from '../modules/HouseExpenses.js';
import { Wishlist }      from '../modules/Wishlist.js';
import { PettyExpenses } from '../modules/PettyExpenses.js';
import { Loans }         from '../modules/Loans.js';
import { CreditCards }   from '../modules/CreditCards.js';
import { Accounts }      from '../modules/Accounts.js';
import { Subscriptions } from '../modules/Subscriptions.js';
import { Budget }        from '../modules/Budget.js';
import { SavingsGoals }  from '../modules/SavingsGoals.js';
import { AnnualReports } from '../modules/AnnualReports.js';
import { Market }        from '../modules/Market.js';
import { Calendar }      from '../modules/Calendar.js';
import { AboutUs }         from '../modules/AboutUs.js';
import { PrivacyPolicy }   from '../modules/PrivacyPolicy.js';
import { TermsOfService }  from '../modules/TermsOfService.js';

// ── Route table ────────────────────────────────────────────────────────────────
const ROUTES = {
  '/':                       LandingPage,
  '/dashboard':              Dashboard,
  '/profile':                Profile,
  '/transactions/income':    Income,
  '/transactions/expense':   Expense,
  '/transactions/history':   History,
  '/household/expenses':     HouseExpenses,
  '/household/prices':       Supermarket,
  '/household/wishlist':     Wishlist,
  '/household/petty':        PettyExpenses,
  '/finance/loans':          Loans,
  '/finance/cards':          CreditCards,
  '/finance/accounts':       Accounts,
  '/finance/subscriptions':  Subscriptions,
  '/analysis/budget':        Budget,
  '/analysis/goals':         SavingsGoals,
  '/analysis/reports':       AnnualReports,
  '/tools/market':           Market,
  '/tools/calendar':         Calendar,
  '/nosotros':               AboutUs,
  '/privacidad':             PrivacyPolicy,
  '/terminos':               TermsOfService,
  '/404': {
    name: 'not-found',
    protected: false,
    render: () => `
      <div class="flex flex-col items-center justify-center min-h-screen gap-6 text-center px-6">
        <p class="text-9xl font-black text-premium-accent/20">404</p>
        <p class="text-2xl font-black text-white">Página no encontrada</p>
        <a href="/dashboard" data-link
          class="px-8 py-3 rounded-2xl bg-premium-accent text-premium-dark font-black hover:opacity-90 transition-opacity">
          Ir al Dashboard
        </a>
      </div>
    `
  }
};

// ── Topbar HTML (injected once as part of the shell) ───────────────────────────
function renderTopbar() {
  const profile     = store.state?.profile || {};
  const userAuth    = store.state?.user || {};
  const displayName =
    profile.firstName ||
    userAuth.displayName?.split(' ')[0] ||
    userAuth.email?.split('@')[0] ||
    'Usuario';
  const initial = displayName.charAt(0).toUpperCase();

  return `
    <header
      id="app-topbar"
      class="fixed top-0 left-0 right-0 z-[80] flex items-center justify-between px-6 py-4 border-b border-white/5"
      style="background:rgba(8,8,18,0.95);backdrop-filter:blur(20px)"
    >
      <!-- LEFT: Hamburger + Branding -->
      <div class="flex items-center gap-4">
        <button
          id="btn-hamburger-topbar"
          class="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
          title="Abrir menú"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
          </svg>
        </button>

        <div class="flex items-center gap-3">
          <img src="/favicon.svg" alt="GestorPMB" class="w-8 h-8 rounded-full shadow-lg shadow-premium-accent/20">
          <span class="text-base font-black tracking-tighter text-white hidden sm:block">
            GestorPMB <span class="text-slate-500 font-medium">|</span>
            <span class="text-premium-accent capitalize"> ${displayName}</span>
          </span>
        </div>
      </div>

      <!-- RIGHT: User avatar + Config + Logout -->
      <div class="flex items-center gap-3">
        <!-- Avatar (mobile only) -->
        <div class="sm:hidden w-8 h-8 rounded-xl bg-premium-accent/10 border border-premium-accent/20 flex items-center justify-center font-black text-premium-accent text-sm">
          ${initial}
        </div>

        <!-- Config button — triggers widget modal in Dashboard, otherwise no-op -->
        <button
          id="btn-topbar-config"
          class="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
          title="Configuración de widgets"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
            <path stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
        </button>

        <!-- Logout -->
        <button
          id="btn-topbar-logout"
          class="flex items-center justify-center w-10 h-10 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 transition-colors"
          title="Cerrar sesión"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
        </button>
      </div>
    </header>
  `;
}

function bindTopbar() {
  document.getElementById('btn-hamburger-topbar')?.addEventListener('click', () => {
    window._openSidebar?.();
  });

  document.getElementById('btn-topbar-logout')?.addEventListener('click', logout);

  // Config button delegates to Dashboard's modal if it exists
  document.getElementById('btn-topbar-config')?.addEventListener('click', () => {
    const modal = document.getElementById('modal-config');
    if (modal) modal.classList.remove('hidden');
  });
}

// ── Router class ───────────────────────────────────────────────────────────────
export class Router {
  constructor(containerId = 'app') {
    this.container   = document.getElementById(containerId);
    this._shellBuilt = false;
    this.init();
  }

  init() {
    window.addEventListener('popstate', () => this.handleRoute());
    document.addEventListener('click', e => {
      const link = e.target.closest('[data-link]');
      if (link) {
        e.preventDefault();
        this.navigateTo(link.getAttribute('href'));
      }
    });
    this.handleRoute();
  }

  navigateTo(url) {
    history.pushState(null, null, url);
    this.handleRoute();
    window.scrollTo(0, 0);
  }

  async handleRoute() {
    const path  = window.location.pathname;
    const route = ROUTES[path] || ROUTES['/404'];

    // Auth guard
    if (route.protected && !store.state?.user) return this.navigateTo('/');
    if (!route.protected && store.state?.user && path === '/') return this.navigateTo('/dashboard');

    store.state.currentView = route.name;

    route.protected ? this._renderWithShell(route) : this._renderPublic(route);
  }

  /**
   * Protected pages:
   * Shell (Topbar + Sidebar) is built once; only #view-container is swapped.
   * Layout: w-full, pt-20 to clear the 72px Topbar.
   */
  async _renderWithShell(route) {
    if (!this._shellBuilt) {
      this.container.innerHTML = `
        ${renderTopbar()}
        ${Sidebar.render()}
        <div id="main-content" class="w-full pt-20 min-h-screen bg-premium-dark">
          <div id="view-container" class="max-w-7xl mx-auto px-6 py-8" style="opacity:0"></div>
        </div>
        ${HelpWidget.render()}
      `;
      Sidebar.afterRender();
      bindTopbar();
      HelpWidget.afterRender();
      this._shellBuilt = true;
    }
    await this._injectView(route);
  }

  /** Public pages — no shell */
  async _renderPublic(route) {
    this._shellBuilt = false;
    this.container.innerHTML = '<div id="view-container" style="opacity:0"></div>';
    await this._injectView(route);
  }

  async _injectView(route) {
    const vc = document.getElementById('view-container');
    if (!vc) return;

    gsap.to(vc, {
      opacity: 0, duration: 0.15, onComplete: async () => {
        try {
          const html = await route.render();
          vc.innerHTML = typeof html === 'string' ? html : '';
          if (typeof html !== 'string') vc.appendChild(html);
          if (route.afterRender) route.afterRender();
          gsap.to(vc, { opacity: 1, duration: 0.35, ease: 'power2.out' });
        } catch (err) {
          console.error('[Router]', err);
          vc.innerHTML = `<div class="p-20 text-center text-rose-400 font-bold">Error: ${err.message}</div>`;
          gsap.to(vc, { opacity: 1, duration: 0.2 });
        }
      }
    });
  }
}
