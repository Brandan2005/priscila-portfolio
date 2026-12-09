import { getCurrentUser } from '../firebase.js';
import { initAdminAlerts } from './admin/AdminAlerts.js';

// Dynamic import of sub-views
const adminViews = {
  'admin/home': () => import('./admin/HomeAdmin.js').then(m => m.default),
  'admin/usuarios': () => import('./admin/UsuariosAdmin.js').then(m => m.default),
  'admin/horarios': () => import('./admin/HorariosAdmin.js').then(m => m.default),
  'admin/servicios': () => import('./admin/ServiciosAdmin.js').then(m => m.default),
  'admin/turnos': () => import('./admin/TurnosAdmin.js').then(m => m.default),
};

export default async function AdminLayout() {
  const hash = window.location.hash.replace('#', '') || 'admin/home';
  
  let currentViewRender = adminViews[hash];
  if (!currentViewRender) {
    currentViewRender = adminViews['admin/home'];
  }

  // Trigger sub-view rendering
  setTimeout(async () => {
    const contentArea = document.getElementById('admin-content-area');
    if (contentArea) {
      initAdminAlerts().catch(err => console.error('Error en las alertas del panel:', err));
      try {
        const renderFunc = await currentViewRender();
        contentArea.innerHTML = await renderFunc();
        // Dispatch event so sub-views can attach listeners
        document.dispatchEvent(new CustomEvent('admin-view-rendered', { detail: { view: hash } }));
        window.setupAdminModalScrollLock();
      } catch (error) {
        console.error("Error loading admin view:", error);
        contentArea.innerHTML = `<div style="padding: 20px; color: red;">Error cargando la vista de administración.</div>`;
      }
    }
  }, 0);

  // --- BLOQUEO DE SCROLL DE FONDO CON UN MODAL/FORMULARIO ABIERTO ---
  // Observa todos los overlays de modal de las subvistas y, mientras alguno
  // esté visible, congela el scroll del body (evita "deslizar atrás" en mobile).
  window.setupAdminModalScrollLock = () => {
    if (window.__adminModalObserver) window.__adminModalObserver.disconnect();

    const MODAL_SELECTOR = '.modal-prof-overlay, .modal-wrap, .modal-overlay';
    const refresh = () => {
      const anyOpen = Array.from(document.querySelectorAll(MODAL_SELECTOR))
        .some(m => getComputedStyle(m).display !== 'none');
      document.body.classList.toggle('admin-modal-scroll-lock', anyOpen);
      document.documentElement.classList.toggle('admin-modal-scroll-lock', anyOpen);
    };

    const observer = new MutationObserver(refresh);
    observer.observe(document.getElementById('admin-content-area'), { attributes: true, attributeFilter: ['style'], subtree: true });
    window.__adminModalObserver = observer;
    refresh();
  };

  return `
    <style>
      .admin-layout {
        display: flex;
        min-height: 100vh;
        background: #f8fafc;
        font-family: var(--font-primary, sans-serif);
      }
      .admin-sidebar {
        width: 260px;
        background: linear-gradient(180deg, #201c4e 0%, #1e293b 55%, #171e2b 100%);
        color: white;
        transition: all 0.3s ease;
        display: flex;
        flex-direction: column;
        z-index: 1000;
        box-shadow: 4px 0 30px rgba(15, 23, 42, 0.15);
      }
      .admin-sidebar.collapsed {
        width: 84px;
      }
      .admin-sidebar-header {
        padding: 22px 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid rgba(255,255,255,0.08);
      }
      .admin-logo-badge {
        width: 36px; height: 36px; border-radius: 12px; flex-shrink: 0;
        background: linear-gradient(135deg, #818cf8, #ec4899);
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 4px 14px rgba(236, 72, 153, 0.35);
      }
      .admin-logo-badge i { font-size: 19px; color: #fff; }
      .admin-logo-group { display: flex; align-items: center; gap: 12px; overflow: hidden; }
      .admin-logo-text {
        font-weight: 800;
        font-size: 1.1rem;
        letter-spacing: 0.3px;
        white-space: nowrap;
        transition: opacity 0.3s;
      }
      .admin-logo-sub { font-size: 0.65rem; color: #94a3b8; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 1px; }
      .admin-sidebar.collapsed .admin-logo-text, .admin-sidebar.collapsed .admin-logo-sub {
        opacity: 0;
        display: none;
      }
      .admin-toggle-btn {
        background: rgba(255,255,255,0.06);
        border: none;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 7px;
        border-radius: 10px;
        transition: background 0.2s;
        flex-shrink: 0;
      }
      .admin-toggle-btn:hover { background: rgba(255,255,255,0.14); }
      .admin-nav {
        flex: 1;
        padding: 18px 14px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .admin-nav-link {
        display: flex;
        align-items: center;
        padding: 12px 16px;
        border-radius: 14px;
        color: #94a3b8;
        text-decoration: none;
        transition: all 0.2s;
        white-space: nowrap;
        font-weight: 600;
      }
      .admin-nav-link:hover {
        background: rgba(255,255,255,0.06);
        color: #ffffff;
      }
      .admin-nav-link.active {
        background: linear-gradient(90deg, rgba(99,102,241,0.25), rgba(236,72,153,0.15));
        color: #ffffff;
        box-shadow: inset 0 0 0 1px rgba(129,140,248,0.35);
      }
      .admin-sidebar.collapsed .admin-nav-link {
        justify-content: center;
        padding: 14px 0;
      }
      .admin-nav-icon {
        margin-right: 14px;
        font-size: 20px;
      }
      .admin-sidebar.collapsed .admin-nav-icon {
        margin-right: 0;
      }
      .admin-nav-text {
        font-weight: 700;
        font-size: 0.9rem;
      }
      .admin-sidebar.collapsed .admin-nav-text {
        display: none;
      }
      .admin-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .admin-topbar {
        background: rgba(255,255,255,0.85);
        backdrop-filter: blur(10px);
        height: 64px;
        padding: 0 30px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        border-bottom: 1px solid #f1f5f9;
        box-shadow: 0 2px 10px rgba(0,0,0,0.02);
        z-index: 10;
      }
      #admin-content-area {
        flex: 1;
        padding: 30px;
        overflow-y: auto;
      }

      /* Con un modal/formulario abierto, se congela el scroll de fondo (mobile incluido) */
      body.admin-modal-scroll-lock, html.admin-modal-scroll-lock {
        overflow: hidden !important;
        touch-action: none;
        overscroll-behavior: none;
      }
      body.admin-modal-scroll-lock .admin-main {
        overflow: hidden;
      }

      .admin-mobile-toggle { display: none; }
      .admin-sidebar-backdrop { display: none; }

      /* --- RESPONSIVE (MOBILE / TABLET) --- */
      @media (max-width: 900px) {
        .admin-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          height: 100%;
          width: 260px;
          transform: translateX(-100%);
        }
        .admin-sidebar.mobile-open {
          transform: translateX(0);
          box-shadow: 0 0 40px rgba(0,0,0,0.3);
        }
        /* En mobile el collapse de escritorio no aplica: siempre full width al abrir */
        .admin-sidebar.collapsed { width: 260px; }
        .admin-sidebar.collapsed .admin-logo-text, .admin-sidebar.collapsed .admin-logo-sub { opacity: 1; display: block; }
        .admin-sidebar.collapsed .admin-nav-link { justify-content: flex-start; padding: 12px 16px; }
        .admin-sidebar.collapsed .admin-nav-text { display: block; }
        .admin-sidebar.collapsed .admin-nav-icon { margin-right: 15px; }

        .admin-sidebar-backdrop {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.5);
          z-index: 999;
        }
        .admin-sidebar-backdrop.active { display: block; }

        .admin-mobile-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          color: #1e293b;
          cursor: pointer;
          margin-right: auto;
          padding: 8px;
        }
        .admin-sidebar-header .admin-toggle-btn { display: none; }
        .admin-topbar { padding: 0 15px; justify-content: space-between; }
        .admin-topbar .admin-btn-primary span.btn-label { display: none; }
        .admin-topbar .admin-btn-primary { padding: 10px 14px; }

        #admin-content-area { padding: 15px; }
      }

      /* --- TABLAS → TARJETAS EN CELULAR ---
         Cualquier <table class="rt"> se convierte en una lista de tarjetas en pantallas chicas,
         así no hace falta deslizar de costado. Cada <td> usa una de estas clases:
         c-full (ocupa todo el ancho), c-auto (solo lo que mide), c-end (se pega a la derecha). */
      @media (max-width: 768px) {
        table.rt { min-width: 0 !important; width: 100%; display: block; }
        table.rt thead { display: none; }
        table.rt tbody { display: flex; flex-direction: column; gap: 12px; }
        table.rt tr {
          display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px;
          background: #fff; border: 1px solid #eef1f6; border-radius: 18px;
          padding: 14px; box-shadow: 0 4px 14px rgba(15,23,42,0.04);
        }
        table.rt td { display: block; padding: 0 !important; border: none !important; min-width: 0; }
        table.rt td.c-full { flex: 1 1 100%; }
        table.rt td.c-auto { flex: 0 1 auto; }
        table.rt td.c-grow { flex: 1 1 0; }
        table.rt td.c-end { margin-left: auto; }
        table.rt td[data-label]::before {
          content: attr(data-label); display: block; font-size: 0.62rem; font-weight: 800;
          color: #94a3b8; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 3px;
        }
        table.rt td.c-nolabel::before { display: none; }
        .glass-table-wrap, .table-container, .users-table-card > div, .glass-card-table > div { overflow-x: visible !important; }
        .glass-panel, .users-table-card, .glass-card-table { background: transparent !important; border: none !important; box-shadow: none !important; padding: 0 !important; backdrop-filter: none !important; }
      }

      /* Global Admin Styles */
      .admin-card {
        background: white;
        border-radius: 12px;
        padding: 24px;
        box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03);
        border: 1px solid #f1f5f9;
        margin-bottom: 24px;
      }
      .admin-title {
        font-size: 1.5rem;
        font-weight: 800;
        color: #0f172a;
        margin-bottom: 20px;
      }
      .admin-btn-primary {
        background: #3b82f6;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: background 0.2s;
      }
      .admin-btn-primary:hover { background: #2563eb; }
      
      .admin-btn-danger {
        background: #ef4444;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 6px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s;
      }
      .admin-btn-danger:hover { background: #dc2626; }

      .admin-table {
        width: 100%;
        border-collapse: collapse;
      }
      .admin-table th {
        text-align: left;
        padding: 12px 16px;
        background: #f8fafc;
        color: #64748b;
        font-weight: 700;
        font-size: 0.85rem;
        text-transform: uppercase;
        border-bottom: 2px solid #e2e8f0;
      }
      .admin-table td {
        padding: 16px;
        border-bottom: 1px solid #f1f5f9;
        color: #334155;
        font-size: 0.95rem;
      }
      .admin-input {
        width: 100%;
        padding: 10px 15px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font-family: inherit;
        font-size: 0.95rem;
        margin-bottom: 15px;
        outline: none;
        transition: border-color 0.2s;
      }
      .admin-input:focus { border-color: #3b82f6; }
    </style>
    
    <div class="admin-layout">
      <div class="admin-sidebar-backdrop" id="admin-sidebar-backdrop" onclick="document.getElementById('admin-sidebar').classList.remove('mobile-open'); this.classList.remove('active');"></div>
      <!-- Sidebar -->
      <aside class="admin-sidebar" id="admin-sidebar">
        <div class="admin-sidebar-header">
          <div class="admin-logo-group">
            <div class="admin-logo-badge"><i class="material-icons">auto_awesome</i></div>
            <div>
              <div class="admin-logo-text">Studio ByLo</div>
              <div class="admin-logo-sub">Panel Admin</div>
            </div>
          </div>
          <button class="admin-toggle-btn" onclick="document.getElementById('admin-sidebar').classList.toggle('collapsed')">
            <i class="material-icons">menu</i>
          </button>
        </div>
        <nav class="admin-nav" onclick="document.getElementById('admin-sidebar').classList.remove('mobile-open'); document.getElementById('admin-sidebar-backdrop').classList.remove('active');">
          <a href="#admin/home" class="admin-nav-link ${hash === 'admin/home' ? 'active' : ''}">
            <i class="material-icons admin-nav-icon">dashboard</i>
            <span class="admin-nav-text">Dashboard</span>
          </a>
          <a href="#admin/usuarios" class="admin-nav-link ${hash === 'admin/usuarios' ? 'active' : ''}">
            <i class="material-icons admin-nav-icon">group</i>
            <span class="admin-nav-text">Usuarios</span>
          </a>
          <a href="#admin/horarios" class="admin-nav-link ${hash === 'admin/horarios' ? 'active' : ''}">
            <i class="material-icons admin-nav-icon">schedule</i>
            <span class="admin-nav-text">Staff & Horarios</span>
          </a>
          <a href="#admin/servicios" class="admin-nav-link ${hash === 'admin/servicios' ? 'active' : ''}">
            <i class="material-icons admin-nav-icon">inventory_2</i>
            <span class="admin-nav-text">Catálogo</span>
          </a>
          <a href="#admin/turnos" class="admin-nav-link ${hash === 'admin/turnos' ? 'active' : ''}">
            <i class="material-icons admin-nav-icon">event_note</i>
            <span class="admin-nav-text">Agenda Global</span>
          </a>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="admin-main">
        <header class="admin-topbar">
          <button class="admin-mobile-toggle" onclick="document.getElementById('admin-sidebar').classList.add('mobile-open'); document.getElementById('admin-sidebar-backdrop').classList.add('active');">
            <i class="material-icons">menu</i>
          </button>
          <div id="admin-bell-slot"></div>
          <a href="#home" class="admin-btn-primary" style="background: #1e293b; text-decoration: none;">
            <i class="material-icons" style="font-size: 18px;">storefront</i> <span class="btn-label">Volver a Tienda</span>
          </a>
        </header>
        <div id="admin-content-area">
          <div style="text-align: center; padding: 40px; color: #94a3b8;">
            <i class="material-icons" style="font-size: 48px; animation: pulse 2s infinite;">hourglass_empty</i>
            <p>Cargando panel...</p>
          </div>
        </div>
      </main>
    </div>
  `;
}
