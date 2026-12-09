/**
 * Sidebar.js
 * Off-Canvas Navigation — GestorPMB
 * - Always hidden by default (-translate-x-full)
 * - Slides in when hamburger is clicked, closes on X or backdrop
 * - Accordion uses scrollHeight to never clip items
 */
import { store } from '../store/AppStore.js';
import gsap from 'gsap';

const MENU_GROUPS = [
  {
    title: 'Inicio y Perfil',
    icon: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>`,
    items: [
      { name: 'Dashboard Principal', path: '/dashboard' },
      { name: 'Mi Perfil', path: '/profile' },
    ]
  },
  {
    title: 'Transacciones',
    icon: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
    items: [
      { name: 'Ingreso de Dinero',       path: '/transactions/income' },
      { name: 'Carga de Gastos',         path: '/transactions/expense' },
      { name: 'Historial de Movimientos',path: '/transactions/history' },
    ]
  },
  {
    title: 'Finanzas del Hogar',
    icon: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z"/><path stroke-width="2" d="M9 21V12h6v9"/></svg>`,
    items: [
      { name: 'Gastos de la Casa',    path: '/household/expenses' },
      { name: 'Comparador de Precios',path: '/household/prices' },
      { name: 'Lista de Deseos',      path: '/household/wishlist' },
      { name: 'Gastos Hormiga',       path: '/household/petty' },
    ]
  },
  {
    title: 'Deudas y Bancos',
    icon: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>`,
    items: [
      { name: 'Gestor de Préstamos',  path: '/finance/loans' },
      { name: 'Tarjetas de Crédito',  path: '/finance/cards' },
      { name: 'Billeteras y Cuentas', path: '/finance/accounts' },
      { name: 'Suscripciones y Fijos',path: '/finance/subscriptions' },
    ]
  },
  {
    title: 'Análisis y Proyección',
    icon: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`,
    items: [
      { name: 'Presupuestos Mensuales',  path: '/analysis/budget' },
      { name: 'Metas de Ahorro',         path: '/analysis/goals' },
      { name: 'Informes Anuales',        path: '/analysis/reports' },
    ]
  },
  {
    title: 'Herramientas y Datos',
    icon: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`,
    items: [
      { name: 'Cotizaciones y Mercado', path: '/tools/market' },
      { name: 'Calendario Financiero',  path: '/tools/calendar' },
    ]
  }
];

export const Sidebar = {
  render: () => {
    return `
      <!-- ── BACKDROP ── -->
      <div
        id="sidebar-backdrop"
        class="fixed inset-0 z-[90] hidden"
        style="background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);opacity:0"
      ></div>

      <!-- ── OFF-CANVAS SIDEBAR ── -->
      <aside
        id="sidebar-shell"
        class="fixed inset-y-0 left-0 z-[100] flex flex-col w-72 border-r border-white/10 shadow-2xl"
        style="background:rgba(8,8,18,0.98);backdrop-filter:blur(24px);transform:translateX(-100%);transition:transform 0.4s cubic-bezier(0.4,0,0.2,1)"
      >
        <!-- Sidebar Header -->
        <div class="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <div class="flex items-center gap-3">
            <img src="/favicon.svg" alt="GestorPMB" class="w-8 h-8 rounded-full">
            <span class="text-lg font-black tracking-tighter text-white">Gestor<span class="text-premium-accent">PMB</span></span>
          </div>
          <button id="btn-close-sidebar"
            class="flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            title="Cerrar menú">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <!-- Accordion Nav -->
        <nav class="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3"
          style="scrollbar-width:thin;scrollbar-color:rgba(255,255,255,0.08) transparent">
          ${MENU_GROUPS.map((group, idx) => `
            <div class="accordion-group mb-1">
              <button
                class="accordion-trigger w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-white/5 transition-colors group"
                data-idx="${idx}"
                aria-expanded="false"
              >
                <div class="flex items-center gap-3 text-slate-400 group-hover:text-white transition-colors">
                  ${group.icon}
                  <span class="text-sm font-semibold">${group.title}</span>
                </div>
                <svg class="accordion-chevron w-4 h-4 shrink-0 text-slate-600 group-hover:text-premium-accent transition-transform duration-300"
                  fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-width="2.5" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>

              <!-- max-height:0 → animado a scrollHeight para que NUNCA corte ítems -->
              <div class="accordion-content overflow-hidden" style="max-height:0">
                <div class="pt-1 pb-2 pl-10 pr-2 space-y-0.5">
                  ${group.items.map(item => `
                    <a href="${item.path}" data-link
                      class="sidebar-link block px-3 py-2.5 text-xs font-semibold text-slate-500 hover:text-premium-accent hover:bg-white/5 rounded-lg transition-all">
                      ${item.name}
                    </a>
                  `).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </nav>

        <!-- Footer -->
        <div class="px-3 py-4 border-t border-white/5">
          <p class="text-[10px] text-slate-600 font-bold uppercase tracking-widest text-center pb-3">GestorPMB v2.0</p>
        </div>
      </aside>
    `;
  },

  afterRender: () => {
    const sidebar  = document.getElementById('sidebar-shell');
    const backdrop = document.getElementById('sidebar-backdrop');

    // ── OPEN / CLOSE ────────────────────────────────────────────────────────
    const openSidebar = () => {
      backdrop.classList.remove('hidden');
      gsap.to(backdrop, { opacity: 1, duration: 0.25 });
      gsap.to(sidebar,  { x: 0,    duration: 0.4, ease: 'power3.out' });
    };

    const closeSidebar = () => {
      gsap.to(backdrop, { opacity: 0, duration: 0.25, onComplete: () => backdrop.classList.add('hidden') });
      gsap.to(sidebar,  { x: '-100%', duration: 0.35, ease: 'power3.in' });
    };

    // The hamburger is in the Topbar (rendered by Router shell), so we expose open/close globally
    window._openSidebar  = openSidebar;
    window._closeSidebar = closeSidebar;

    document.getElementById('btn-close-sidebar')?.addEventListener('click', closeSidebar);
    backdrop?.addEventListener('click', closeSidebar);

    // Close sidebar when a nav link is clicked
    document.querySelectorAll('.sidebar-link').forEach(link => {
      link.addEventListener('click', closeSidebar);
    });

    // ── ACCORDION ────────────────────────────────────────────────────────────
    document.querySelectorAll('.accordion-trigger').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const content = trigger.nextElementSibling;
        const chevron = trigger.querySelector('.accordion-chevron');
        const isOpen  = content.style.maxHeight !== '0px' && content.style.maxHeight !== '';

        // Close all
        document.querySelectorAll('.accordion-content').forEach(c => {
          gsap.to(c, { maxHeight: 0, duration: 0.3, ease: 'power2.inOut' });
        });
        document.querySelectorAll('.accordion-trigger').forEach(t => {
          t.querySelector('.accordion-chevron')?.classList.remove('rotate-180');
          t.setAttribute('aria-expanded', 'false');
        });

        // Open clicked one only if it was closed
        if (!isOpen) {
          const targetHeight = content.scrollHeight + 24; // +24 padding buffer
          gsap.fromTo(content,
            { maxHeight: 0 },
            { maxHeight: targetHeight, duration: 0.38, ease: 'power2.out' }
          );
          chevron?.classList.add('rotate-180');
          trigger.setAttribute('aria-expanded', 'true');

          // Stagger links in
          gsap.fromTo(content.querySelectorAll('.sidebar-link'),
            { opacity: 0, x: -6 },
            { opacity: 1, x: 0, stagger: 0.04, duration: 0.22, ease: 'power2.out', delay: 0.1 }
          );
        }
      });
    });

    // ── AUTO-HIGHLIGHT active route ──────────────────────────────────────────
    const currentPath = window.location.pathname;
    document.querySelectorAll('.sidebar-link').forEach(link => {
      if (link.getAttribute('href') === currentPath) {
        link.classList.add('text-premium-accent', 'bg-premium-accent/5');
        link.classList.remove('text-slate-500');
        // Auto-open parent accordion
        const content = link.closest('.accordion-content');
        const trigger = content?.previousElementSibling;
        if (content && trigger) {
          gsap.set(content, { maxHeight: content.scrollHeight + 24 });
          trigger.querySelector('.accordion-chevron')?.classList.add('rotate-180');
          trigger.setAttribute('aria-expanded', 'true');
        }
      }
    });
  }
};
