import { DEFAULT_AVATAR } from '../avatar.js';
import { cleanEmail, findByEmail } from '../email.js';
import {
  getAllAppointments,
  subscribeToAllAppointments,
  updateAppointmentStatus,
  getUserProfile,
  logoutUser,
  getAllUsers,
  updateClientPrivateInfo,
  createClientRecord,
  createAppointment,
  updateUserProfile,
  updateAppointmentNote,
  addBlockedSchedule,
  getBlockedSchedules,
  removeBlockedSchedule,
  getProfessionals,
  getServices,
  getCurrentUser,
  resolveProfessionalColor
} from '../firebase.js';

window.empPremiumConfirm = (title, message, confirmText, onConfirmCallback, type = 'danger') => {
  const existing = document.getElementById('emp-premium-modal');
  if (existing) existing.remove();
  const isDanger = type === 'danger';
  const btnBg = isDanger ? '#dc2626' : '#2563eb';
  const icon = isDanger ? 'warning' : 'help_outline';
  const iconColor = isDanger ? '#dc2626' : '#2563eb';
  const iconBg = isDanger ? '#fee2e2' : '#dbeafe';

  const html = `
    <div id="emp-premium-modal" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); z-index: 999999; display: flex; align-items: center; justify-content: center;">
      <div style="background: #fff; border-radius: 24px; padding: 30px; width: 90%; max-width: 350px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.15); animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
        <div style="width: 60px; height: 60px; background: ${iconBg}; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px;">
          <i class="material-icons" style="color: ${iconColor}; font-size: 32px;">${icon}</i>
        </div>
        <h3 style="margin-bottom: 10px; font-size: 1.3rem; font-weight: 700; color: #1e293b;">${title}</h3>
        <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 25px; line-height: 1.4;">${message}</p>
        <div style="display: flex; gap: 10px;">
          <button id="btn-emp-cancel" style="flex: 1; padding: 12px; border-radius: 14px; border: none; background: #f1f5f9; color: #475569; font-weight: 600; cursor: pointer;">Cancelar</button>
          <button id="btn-emp-confirm" style="flex: 1; padding: 12px; border-radius: 14px; border: none; background: ${btnBg}; color: #fff; font-weight: 600; cursor: pointer;">${confirmText}</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
  document.getElementById('btn-emp-cancel').onclick = () => document.getElementById('emp-premium-modal').remove();
  document.getElementById('btn-emp-confirm').onclick = () => {
    document.getElementById('emp-premium-modal').remove();
    onConfirmCallback();
  };
};

window.empPremiumAlert = (title, message, type = 'info') => {
  const existing = document.getElementById('emp-premium-modal');
  if (existing) existing.remove();
  const isError = type === 'error';
  const icon = isError ? 'error_outline' : 'check_circle';
  const iconColor = isError ? '#dc2626' : '#10b981';
  const iconBg = isError ? '#fee2e2' : '#d1fae5';

  const html = `
    <div id="emp-premium-modal" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); z-index: 999999; display: flex; align-items: center; justify-content: center;">
      <div style="background: #fff; border-radius: 24px; padding: 30px; width: 90%; max-width: 350px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.15); animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
        <div style="width: 60px; height: 60px; background: ${iconBg}; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px;">
          <i class="material-icons" style="color: ${iconColor}; font-size: 32px;">${icon}</i>
        </div>
        <h3 style="margin-bottom: 10px; font-size: 1.3rem; font-weight: 700; color: #1e293b;">${title}</h3>
        <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 25px; line-height: 1.4;">${message}</p>
        <button id="btn-emp-ok" style="width: 100%; padding: 12px; border-radius: 14px; border: none; background: #1e293b; color: #fff; font-weight: 600; cursor: pointer;">Entendido</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
  document.getElementById('btn-emp-ok').onclick = () => document.getElementById('emp-premium-modal').remove();
};

let allAppointments = [];
let activeAdminUnsubscribe = null;
let allUsers = [];
let blockedSlots = [];
let activeTab = 'turnos'; // turnos, calendario, clientes
let currentRange = 'today';
let currentProf = 'Todos';
let currentCalDate = new Date();
let crmSearchQuery = '';
let crmSort = 'az-name';

// Solo turnos confirmados del día de hoy (hora local), sin cancelados ni pendientes de pago
const countTodayConfirmed = () => allAppointments.filter(a => a.date === localTodayStr() && a.status === 'confirmado').length;
const refreshTodayCounter = () => {
  const el = document.getElementById('emp-today-count');
  if (el) el.textContent = countTodayConfirmed();
};
const localTodayStr = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
let VALID_PROFS = [];
let allProfessionals = [];
let allServices = [];

// --- State Management & Initialization --- //

async function loadDashboardData() {
  const [appts, users, blocks, profs, srvs] = await Promise.all([
    getAllAppointments(),
    getAllUsers(),
    getBlockedSchedules(),
    getProfessionals(),
    getServices()
  ]);

  allProfessionals = profs;
  allServices = srvs;
  VALID_PROFS = profs.map(p => p.name).filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));

  allAppointments = appts.map(a => ({
    ...a,
    status: (a.status === 'confirmado' || a.status === 'confirmed') ? 'confirmado'
      : (a.status === 'pending_pay' || a.status === 'pending') ? 'pendiente'
        : (a.status === 'cancelado' || a.status === 'cancelled') ? 'cancelado'
          : (a.status || 'pendiente')
  })).sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`));
  allUsers = users;
  blockedSlots = blocks;
}

// Subscribe exactly like client appointments to enable auto-refresh on MP webhook logic
function attachAdminLiveListener() {
  if (activeAdminUnsubscribe) {
    activeAdminUnsubscribe();
  }
  activeAdminUnsubscribe = subscribeToAllAppointments((appts) => {
    allAppointments = appts.map(a => ({
      ...a,
      status: (a.status === 'confirmado' || a.status === 'confirmed') ? 'confirmado'
        : (a.status === 'pending_pay' || a.status === 'pending') ? 'pendiente'
          : (a.status === 'cancelado' || a.status === 'cancelled') ? 'cancelado'
            : (a.status || 'pendiente')
    })).sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`));
    refreshTodayCounter();
    // Trigger lightweight visual update of whatever is active
    const appContainer = document.getElementById('app-content');
    if (appContainer && activeTab === 'turnos' && typeof renderDashboard === 'function') {
      renderDashboard(); // Safely hot-swap the DOM section
    }
  });
}

window.switchTab = async (tab) => {
  activeTab = tab;
  // Re-render the whole Empleado view to update the active nav highlight
  const appContainer = document.getElementById('app-content');
  if (appContainer) {
    appContainer.innerHTML = await EmpleadoView();
    // Dispatch view-rendered so listeners (like logout) are re-attached
    document.dispatchEvent(new CustomEvent('view-rendered', { detail: { view: 'empleado' } }));
  }
};

// Removed window.empLogout from here and moved to view-rendered listener for better reliability

// --- View Rendering --- //

export default async function EmpleadoView() {
  await loadDashboardData();
  attachAdminLiveListener(); // mount the real time listener when booting the dashboard

  const todayStr = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^\w/, c => c.toUpperCase());
  const todayApptsCount = countTodayConfirmed();

  return `
    <div class="emp-dashboard-premium">
      <div class="bg-mesh-soft"></div>

      <!-- Employee Header -->
      <header class="emp-header-glass">
        <div class="container header-flex">
          <div class="brand-area">
            <div class="brand-circle">S</div>
            <div>
              <span class="brand-subtitle">PANEL PROFESIONAL</span>
              <div class="brand-logo-container">
                 <img src="/images/logo.png" alt="StudioByLo" class="brand-logo-img">
              </div>
            </div>
          </div>
          <div class="header-right">
            <button onclick="window.openValidarGiftCard()" class="btn-pill-auth" style="background:#4f46e5 !important; margin-right:5px;">Validar Gift Card</button>
            <div class="current-date-pill">
               <i class="material-icons">today</i>
               <span>${todayStr}</span>
            </div>
            <div class="header-stats-pill">
               <strong id="emp-today-count">${todayApptsCount}</strong> turnos hoy
            </div>
            <button id="btn-emp-logout" class="emp-logout-pill">
              <i class="material-icons">logout</i>
            </button>
          </div>
        </div>
      </header>

      <div class="emp-main container">
        <!-- Navigation Tabs -->
        <nav class="emp-tabs-nav animate-fade">
          <button class="emp-tab-btn ${activeTab === 'turnos' ? 'active' : ''}" onclick="window.switchTab('turnos')">
            <i class="material-icons">list_alt</i> Turnos
          </button>
          <button class="emp-tab-btn ${activeTab === 'calendario' ? 'active' : ''}" onclick="window.switchTab('calendario')">
            <i class="material-icons">calendar_month</i> Calendario
          </button>
          <button class="emp-tab-btn ${activeTab === 'clientes' ? 'active' : ''}" onclick="window.switchTab('clientes')">
            <i class="material-icons">people</i> Clientes
          </button>
        </nav>

        <div id="active-section-container" class="animate-up">
           ${renderActiveSection()}
        </div>
      </div>

      <!-- Modals -->
      <div id="emp-modal" class="emp-modal-overlay">
        <div class="emp-modal-card">
          <div class="modal-header">
            <h2 id="modal-title">Detalle</h2>
            <button class="modal-close" onclick="window.closeEmpModal()"><i class="material-icons">close</i></button>
          </div>
          <div id="modal-content-body" class="modal-body"></div>
        </div>
      </div>
    </div>
  `;
}

function renderActiveSection() {
  if (activeTab === 'turnos') return renderTurnosSection();
  if (activeTab === 'calendario') return renderCalendarioSection();
  if (activeTab === 'clientes') return renderClientesSection();
  return '';
}

// --- Section: Turnos (Appointments) --- //

function renderTurnosSection() {
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const filtered = allAppointments.filter(app => {
    if (currentProf !== 'Todos' && app.professional !== currentProf) return false;
    if (currentRange === 'today' && app.date !== todayStr) return false;
    if (currentRange === 'tomorrow' && app.date !== tomorrowStr) return false;
    if (currentRange === 'upcoming' && app.date < todayStr) return false;
    return true;
  });

  return `
    <div class="section-turnos">
      <div class="filters-bar">
        <div class="filter-group">
          <label>Profesional</label>
          <select onchange="window.setEmpFilter('prof', this.value)" class="emp-modern-select">
            <option value="Todos" ${currentProf === 'Todos' ? 'selected' : ''}>Todos los Profesionales</option>
            ${VALID_PROFS.map(p => `<option value="${p}" ${currentProf === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="filter-group">
          <label>Periodo</label>
          <select onchange="window.setEmpFilter('range', this.value)" class="emp-modern-select">
            <option value="today" ${currentRange === 'today' ? 'selected' : ''}>Hoy</option>
            <option value="tomorrow" ${currentRange === 'tomorrow' ? 'selected' : ''}>Mañana</option>
            <option value="upcoming" ${currentRange === 'upcoming' ? 'selected' : ''}>Próximos</option>
          </select>
        </div>
      </div>

      <div class="appointments-list">
        ${filtered.length === 0 ? '<div class="empty-state">No hay turnos para este periodo.</div>' :
      filtered.map(app => {
        const client = allUsers.find(u => u.uid === app.userId);
        return `
              <div class="crm-client-card ${app.status || 'pending'}">
                <div class="crm-info" onclick="window.openClientFicha('${app.userId}', '${app.id}')" style="cursor:pointer;">
                  <img src="${client?.photoURL || DEFAULT_AVATAR}" class="crm-avatar" referrerpolicy="no-referrer" onerror="window.__avatarFallback(this)" style="object-fit: cover; background: #f1f5f9; border: 1px solid #e2e8f0;">
                  <div class="crm-meta">
                    <h4>${client?.name || 'Cliente'} ${client?.lastName || ''} <span class="status-indicator-pill ${app.status || 'pending'}">${app.status || 'pendiente'}</span></h4>
                    <p><strong>${app.service}</strong> - ${app.time} hs (${app.date})</p>
                    <p><i class="material-icons" style="font-size:12px;">person</i> ${app.professional}</p>
                  </div>
                </div>
                <div class="crm-actions">
                  <button onclick="window.changeApptStatus('${app.id}', 'confirmed')" class="btn-action ok" title="Presente"><i class="material-icons">check_circle</i></button>
                  <button onclick="window.changeApptStatus('${app.id}', 'cancelado')" class="btn-action no" title="Cancelar"><i class="material-icons">cancel</i></button>
                </div>
              </div>
            `;
      }).join('')
    }
      </div>
    </div>
  `;
}

// --- Section: Calendario --- //

function renderCalendarioSection() {
  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const year = currentCalDate.getFullYear();
  const month = currentCalDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay(); // 0 es Domingo
  const hoyStr = new Date().toISOString().split('T')[0];

  const emptyDivs = Array.from({ length: firstDay }, () => `<div class="emp-calendar-day empty" style="background: transparent; box-shadow: none; border: none; pointer-events: none;"></div>`).join('');

  let html = `
    <style>
      .birthday-badge {
        position: absolute;
        top: 8px;
        right: 8px;
        font-size: 1.4rem;
        z-index: 2;
        pointer-events: none;
      }
      .unified-calendar-card {
        background: #ffffff;
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.05);
        padding: 25px;
        margin-top: 20px;
        width: 100%;
        box-sizing: border-box;
      }
      .month-nav {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 15px;
        margin-bottom: 15px;
      }
      .month-nav h2 {
        margin: 0;
        font-size: 1.4rem;
        color: #1e293b;
      }
      .calendar-action-row {
        display: flex;
        justify-content: center;
        margin-bottom: 20px;
      }
      .calendar-scroll-area {
        width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 5px 20px 5px; /* Da respiro a las sombras y al scrollbar */
      }
      .emp-calendar-grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        min-width: 700px; /* Ancho estricto para forzar el scroll perfecto en móvil */
        gap: 10px;
      }
      .cal-head {
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        font-size: 0.85rem;
        font-weight: 800;
        color: #334155;
        text-transform: uppercase;
        padding-bottom: 5px;
      }
      .emp-calendar-day {
        background: #ffffff;
        border-radius: 12px;
        min-height: 80px;
        padding: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.1);
        position: relative;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
        border: 1px solid #e2e8f0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        box-sizing: border-box;
      }
      .emp-calendar-day:hover:not(.empty) {
        transform: translateY(-3px);
        box-shadow: 0 8px 15px rgba(0,0,0,0.1);
      }
      .emp-calendar-day.hoy {
        background: #1e3a8a;
        color: #ffffff;
        border-color: #1e3a8a;
      }
      .emp-calendar-day.hoy .d-num {
        color: #ffffff;
        font-weight: 800;
      }
      .d-num {
        font-size: 1.1rem;
        font-weight: 700;
        color: #2c3e50;
      }
      .dots-container {
        display: flex;
        gap: 3px;
        flex-wrap: wrap;
        justify-content: flex-start;
      }
      .e-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }
      .e-dot.confirmed, .e-dot.confirmado { background-color: #22c55e; }
      .e-dot.pending, .e-dot.pendiente { background-color: #eab308; }
      .e-dot.cancelado { background-color: #ef4444; }
      .extra-dots-counter {
        font-size: 0.65rem;
        margin-top: -2px;
      }
      
      .calendar-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 15px;
        justify-content: center;
        margin-top: 25px;
        padding-top: 20px;
        font-size: 0.85rem;
        color: #64748b;
        border-top: 1px solid #f1f5f9;
      }
      .legend-item {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .blocked-icon {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 2rem;
        color: rgba(15, 23, 42, 0.1);
        pointer-events: none;
      }
      .emp-calendar-day.hoy .blocked-icon {
        color: rgba(255, 255, 255, 0.2);
      }
      
      @media (max-width: 600px) {
        .unified-calendar-card {
          padding: 15px;
          margin-top: 10px;
          width: 100%;
          box-sizing: border-box;
        }
      }
    </style>
    <div class="section-calendario">
      <div class="unified-calendar-card">
        <!-- Capa 1: Mes -->
        <div class="month-nav">
          <button onclick="window.changeMonth(-1)" class="cal-nav-btn"><i class="material-icons">chevron_left</i></button>
          <h2>${monthNames[month].toUpperCase()} ${year}</h2>
          <button onclick="window.changeMonth(1)" class="cal-nav-btn"><i class="material-icons">chevron_right</i></button>
        </div>
        
        <!-- Capa 2: Botón de Acción -->
        <div class="calendar-action-row">
          <button onclick="window.openBlockModal()" class="btn-pill-auth" style="background:#dc2626 !important; margin: 0;">Bloquear Horario</button>
        </div>
        <!-- Capa 3 y 4: Área Scrollable -->
        <div class="calendar-scroll-area">
          <div class="emp-calendar-grid">
            <div class="cal-head">DOM</div><div class="cal-head">LUN</div><div class="cal-head">MAR</div><div class="cal-head">MIÉ</div><div class="cal-head">JUE</div><div class="cal-head">VIE</div><div class="cal-head">SÁB</div>
            ${emptyDivs}
            ${Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayAppts = allAppointments.filter(a => a.date === dateStr);
    const isBlocked = blockedSlots.some(b => b.date === dateStr);

    // Lógica de cumpleaños (comparar MM-DD)
    const targetMMDD = dateStr.slice(5);
    const birthdaysToday = allUsers.filter(u => u.birthdate && u.birthdate.slice(5) === targetMMDD);

    const hoyClass = dateStr === hoyStr ? 'hoy' : '';

    return `
                <div class="emp-calendar-day ${isBlocked ? 'blocked' : ''} ${hoyClass}" onclick="window.openDayDetail('${dateStr}')">
                  <span class="d-num">${d}</span>
                  ${isBlocked ? '<i class="material-icons blocked-icon">block</i>' : ''}
                  ${birthdaysToday.length > 0 ? `<span class="birthday-badge" title="Cumpleaños: ${birthdaysToday.map(u => u.name).join(', ')}">🎂</span>` : ''}
                  <div class="dots-container">
                    ${dayAppts.slice(0, 4).map(a => `<div class="e-dot ${a.status || 'pending'}"></div>`).join('')}
                    ${dayAppts.length > 4 ? `<span class="extra-dots-counter" style="color: ${hoyClass ? '#e0e7ff' : '#94a3b8'};">+${dayAppts.length - 4}</span>` : ''}
                  </div>
                </div>
              `;
  }).join('')}
          </div>
        </div>
        
        <!-- Capa 5: Leyenda -->
        <div class="calendar-legend">
          <div class="legend-item"><div class="e-dot confirmed"></div> Turnos confirmados</div>
          <div class="legend-item"><div class="e-dot pending"></div> Turnos pendientes</div>
          <div class="legend-item"><div class="e-dot cancelado"></div> Turnos cancelados</div>
          <div class="legend-item"><span>🎂</span> Cumpleaños</div>
          <div class="legend-item"><i class="material-icons" style="font-size: 1.1rem; color: #94a3b8;">block</i> Ocupado</div>
        </div>
      </div>
    </div>
  `;
  return html;
}

// --- Section: Clientes (CRM) --- //

function renderClientesSection() {
  const filteredUsers = allUsers.filter(u => {
    const search = crmSearchQuery.toLowerCase();
    return (u.name?.toLowerCase().includes(search) ||
      u.lastName?.toLowerCase().includes(search) ||
      u.email?.toLowerCase().includes(search) ||
      (u.phone && String(u.phone).includes(search)));
  }).sort((a, b) => {
    if (crmSort === 'az-name') return (a.name || '').localeCompare(b.name || '');
    return (a.lastName || '').localeCompare(b.lastName || '');
  });

  return `
    <div class="section-clientes">
      <div class="crm-search-row">
        <div class="search-box-luxury" style="min-width: 300px; flex: 2; margin:0;">
          <i class="material-icons">search</i>
          <input type="text" id="crm-search-input" placeholder="Buscar por nombre, mail o cel..." value="${crmSearchQuery}" oninput="window.setCRMSearch(this.value)">
        </div>
        <select onchange="window.setCRMSort(this.value)" class="emp-modern-select" style="flex:1;">
          <option value="az-name" ${crmSort === 'az-name' ? 'selected' : ''}>Ordenar A-Z (Nombre)</option>
          <option value="az-lastname" ${crmSort === 'az-lastname' ? 'selected' : ''}>Ordenar A-Z (Apellido)</option>
        </select>
        <button onclick="window.openNewClientModal()" class="btn-pill-auth" style="white-space:nowrap;">Registrar Cliente</button>
      </div>

      <div id="crm-clients-list" class="clients-list">
        ${renderClientsList(filteredUsers)}
      </div>
    </div>
  `;
}

function renderClientsList(users) {
  return users.map(u => `
    <div class="crm-client-card animate-up">
      <div class="crm-info" onclick="window.openClientFicha('${u.uid}')" style="cursor:pointer;">
        <img src="${u.photoURL || DEFAULT_AVATAR}" class="crm-avatar" referrerpolicy="no-referrer" onerror="window.__avatarFallback(this)" style="object-fit: cover; background: #f1f5f9; border: 1px solid #e2e8f0;">
        <div class="crm-meta">
          <h4>${u.name || 'Sin Nombre'} ${u.lastName || ''}</h4>
          <p>${u.email || 'Sin Mail'} | ${u.phone || 'Sin Cel'}</p>
        </div>
      </div>
      <div class="crm-actions">
        <button onclick="window.openDirectBooking('${u.uid}')" class="btn-pill-auth" style="font-size:0.7rem; padding:8px 15px !important;">Sacar Turno</button>
      </div>
    </div>
  `).join('');
}

// --- Interaction Handlers --- //

window.setEmpFilter = (type, val) => {
  if (type === 'prof') currentProf = val;
  if (type === 'range') currentRange = val;
  renderDashboard();
};

window.changeMonth = (dir) => {
  currentCalDate.setMonth(currentCalDate.getMonth() + dir);
  renderDashboard();
};

window.setCRMSearch = (val) => {
  crmSearchQuery = val;
  const listContainer = document.getElementById('crm-clients-list');
  if (listContainer) {
    const search = val.toLowerCase();
    const filteredUsers = allUsers.filter(u => {
      return (u.name?.toLowerCase().includes(search) ||
        u.lastName?.toLowerCase().includes(search) ||
        u.email?.toLowerCase().includes(search) ||
        (u.phone && String(u.phone).includes(search)));
    }).sort((a, b) => {
      if (crmSort === 'az-name') return (a.name || '').localeCompare(b.name || '');
      return (a.lastName || '').localeCompare(b.lastName || '');
    });
    listContainer.innerHTML = renderClientsList(filteredUsers);
  }
};

window.setCRMSort = (val) => {
  crmSort = val;
  renderDashboard();
};

window.changeApptStatus = async (id, status) => {
  window.empPremiumConfirm('Cambiar Estado', `¿Marcar este turno como ${status}?`, 'Confirmar', async () => {
    const success = await updateAppointmentStatus(id, status);
    if (success) {
      const idx = allAppointments.findIndex(a => a.id === id);
      if (idx !== -1) allAppointments[idx].status = status;
      renderDashboard();
    }
  }, status === 'cancelado' ? 'danger' : 'info');
};

window.saveApptNote = async (apptId) => {
  const noteContent = document.getElementById(`note-${apptId}`).value;
  try {
    const success = await updateAppointmentNote(apptId, noteContent);
    if (success) {
      window.empPremiumAlert("Éxito", "Nota guardada correctamente.", "info");
      const idx = allAppointments.findIndex(a => a.id === apptId);
      if (idx !== -1) allAppointments[idx].employeeNotes = noteContent;
    } else {
      window.empPremiumAlert("Error", "Error al guardar la nota. Intente nuevamente.", "error");
    }
  } catch (error) {
    console.error("Error saving appointment note:", error);
    window.empPremiumAlert("Error", "Error crítico al guardar la nota.", "error");
  }
};

// --- Modals Logic --- //

window.closeEmpModal = () => {
  document.getElementById('emp-modal').classList.remove('active');
};

window.openClientFicha = async (userId, focusApptId = null) => {
  const modal = document.getElementById('emp-modal');
  const body = document.getElementById('modal-content-body');
  const title = document.getElementById('modal-title');
  const user = allUsers.find(u => u.uid === userId) || await getUserProfile(userId);

  title.textContent = "Ficha del Cliente";
  modal.classList.add('active');
  body.innerHTML = '<div class="spinner"></div>';

  const history = allAppointments
    .filter(a => a.userId === userId)
    .sort((a, b) => new Date(`${b.date} ${b.time}`) - new Date(`${a.date} ${a.time}`));
  const metadata = user.privateMetadata || {};

  body.innerHTML = `
    <div class="ficha-client-premium">
      <div class="ficha-tabs">
        <div class="ficha-tab active" onclick="window.switchFichaTab('info', '${userId}')">Información</div>
        <div class="ficha-tab" onclick="window.switchFichaTab('historial', '${userId}')">Historial</div>
        <div class="ficha-tab" onclick="window.switchFichaTab('pelo', '${userId}')">Pelos</div>
      </div>
      <div id="ficha-content">
        <!-- Default Tab: Info -->
        <div class="fiche-info-editor animate-fade">
          <div class="ficha-info-grid">
            <div class="info-item"><label>Nombre</label><input type="text" id="ficha-name" class="emp-modern-select" value="${user.name || ''}"></div>
            <div class="info-item"><label>Apellido</label><input type="text" id="ficha-lastname" class="emp-modern-select" value="${user.lastName || ''}"></div>
            <div class="info-item"><label>Email</label><input type="text" id="ficha-email" class="emp-modern-select" value="${user.email || ''}"></div>
            <div class="info-item"><label>Teléfono</label><input type="text" id="ficha-phone" class="emp-modern-select" value="${user.phone || ''}"></div>
            <div class="info-item"><label>Cumpleaños</label><input type="date" id="ficha-birthdate" class="emp-modern-select" value="${user.birthdate || ''}"></div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-top:20px;">
            <div class="info-item">
              <label>Alergias</label>
              <textarea id="private-allergies" class="emp-modern-select" style="width:100%; height:80px; margin-top:5px; padding:10px;">${metadata.allergies || ''}</textarea>
            </div>
            <div class="info-item">
              <label>Nota Importante</label>
              <textarea id="private-notes" class="emp-modern-select" style="width:100%; height:80px; margin-top:5px; padding:10px;">${metadata.notes || ''}</textarea>
            </div>
          </div>
          <button onclick="window.saveClientFullData('${userId}')" class="btn-pill-auth" style="margin-top:15px; width:100%; background:#1a1a1a !important;">Guardar Cambios de Ficha</button>
        </div>
      </div>
    </div>
  `;

  // Internal Switch function for Ficha tabs
  window.switchFichaTab = async (tab, userId) => {
    document.querySelectorAll('.ficha-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    const content = document.getElementById('ficha-content');

    // Re-fetch user data to ensure it's fresh for other tabs if info was edited
    const user = allUsers.find(u => u.uid === userId) || await getUserProfile(userId);
    const history = allAppointments
      .filter(a => a.userId === userId)
      .sort((a, b) => new Date(`${b.date} ${b.time}`) - new Date(`${a.date} ${a.time}`));
    const metadata = user.privateMetadata || {};

    if (tab === 'info') {
      content.innerHTML = `
        <div class="fiche-info-editor animate-fade">
          <div class="ficha-info-grid">
            <div class="info-item"><label>Nombre</label><input type="text" id="ficha-name" class="emp-modern-select" value="${user.name || ''}"></div>
            <div class="info-item"><label>Apellido</label><input type="text" id="ficha-lastname" class="emp-modern-select" value="${user.lastName || ''}"></div>
            <div class="info-item"><label>Email</label><input type="text" id="ficha-email" class="emp-modern-select" value="${user.email || ''}"></div>
            <div class="info-item"><label>Teléfono</label><input type="text" id="ficha-phone" class="emp-modern-select" value="${user.phone || ''}"></div>
            <div class="info-item"><label>Cumpleaños</label><input type="date" id="ficha-birthdate" class="emp-modern-select" value="${user.birthdate || ''}"></div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-top:20px;">
            <div class="info-item">
              <label>Alergias</label>
              <textarea id="private-allergies" class="emp-modern-select" style="width:100%; height:80px; margin-top:5px; padding:10px;">${metadata.allergies || ''}</textarea>
            </div>
            <div class="info-item">
              <label>Nota Importante</label>
              <textarea id="private-notes" class="emp-modern-select" style="width:100%; height:80px; margin-top:5px; padding:10px;">${metadata.notes || ''}</textarea>
            </div>
          </div>
          <button onclick="window.saveClientFullData('${userId}')" class="btn-pill-auth" style="margin-top:15px; width:100%; background:#1a1a1a !important;">Guardar Cambios de Ficha</button>
        </div>
      `;
    } else if (tab === 'historial') {
      content.innerHTML = `
        <div class="history-list" style="max-height: 400px; overflow-y: auto;">
          ${history.length === 0 ? '<p>No tiene turnos previos.</p>' :
          history.map(a => `
              <div class="crm-client-card" style="margin-bottom:15px; flex-direction:column; align-items:flex-start; background: #f8fafc; border: 1px solid #e2e8f0;">
                <div style="display:flex; justify-content:space-between; width:100%; margin-bottom:10px;">
                  <strong style="font-size:1rem; color:#1e293b;">${a.date} - ${a.time} hs</strong>
                  <span class="status-indicator-pill ${a.status}">${a.status}</span>
                </div>
                <p style="margin:0 0 12px 0; color:#475569; font-weight:500;">${a.service} (${a.professional})</p>
                <div style="width:100%;">
                  <textarea id="note-${a.id}" class="emp-modern-select" placeholder="Agregar nota de este turno..." style="width:100%; font-size:0.9rem; height:80px; padding:10px; margin-bottom:10px;">${a.employeeNotes || ''}</textarea>
                  <button onclick="window.saveApptNote('${a.id}')" class="btn-pill-auth" style="font-size:0.75rem; padding:5px 15px !important; margin-left:auto; display:block; background:#1e293b !important;">Guardar Nota</button>
                </div>
              </div>
            `).join('')
        }
        </div>
      `;
    } else if (tab === 'pelo') {
      const hair = metadata.hairData || {};
      content.innerHTML = `
        <div class="ficha-info-grid">
          <div class="info-item"><label>Tipo Cabello</label>
            <select id="hair-type" class="emp-modern-select"><option value="lacio" ${hair.type === 'lacio' ? 'selected' : ''}>Lacio</option><option value="ondulado" ${hair.type === 'ondulado' ? 'selected' : ''}>Ondulado</option><option value="rizado" ${hair.type === 'rizado' ? 'selected' : ''}>Rizado</option></select>
          </div>
          <div class="info-item"><label>Estado</label>
            <select id="hair-state" class="emp-modern-select"><option value="seco" ${hair.state === 'seco' ? 'selected' : ''}>Seco</option><option value="graso" ${hair.state === 'graso' ? 'selected' : ''}>Graso</option><option value="mixto" ${hair.state === 'mixto' ? 'selected' : ''}>Mixto</option><option value="dañado" ${hair.state === 'dañado' ? 'selected' : ''}>Dañado</option></select>
          </div>
          <div class="info-item"><label>Color Actual</label><input type="text" id="hair-color" class="emp-modern-select" value="${hair.color || ''}"></div>
          <div class="info-item"><label>Usa Calor?</label>
            <select id="hair-heat" class="emp-modern-select"><option value="si" ${hair.heat === 'si' ? 'selected' : ''}>Si</option><option value="no" ${hair.heat === 'no' ? 'selected' : ''}>No</option></select>
          </div>
        </div>
        <button onclick="window.saveHairData('${userId}')" class="btn-pill-auth" style="margin-top:20px; width:100%;">Actualizar Datos Capilares</button>
      `;
    }
  };
};

window.saveClientFullData = async (userId) => {
  const name = document.getElementById('ficha-name').value;
  const lastName = document.getElementById('ficha-lastname').value;
  const email = document.getElementById('ficha-email').value;
  const phone = document.getElementById('ficha-phone').value;
  const birthdate = document.getElementById('ficha-birthdate').value;
  const allergies = document.getElementById('private-allergies').value;
  const notes = document.getElementById('private-notes').value;

  if (!name || !email) return window.empPremiumAlert("Atención", "Nombre y Email son obligatorios.", "error");

  try {
    // 1. Update public profile
    await updateUserProfile(userId, { name, lastName, email, phone, birthdate });
    // 2. Update private metadata
    await updateClientPrivateInfo(userId, { allergies, notes });

    window.empPremiumAlert("Éxito", "Ficha actualizada con éxito.", "info");
    await loadDashboardData();
    renderDashboard();
  } catch (err) {
    console.error("Error updating client data:", err);
    window.empPremiumAlert("Error", "Hubo un error al guardar los cambios.", "error");
  }
};

window.openValidarGiftCard = () => {
  const modal = document.getElementById('emp-modal');
  const body = document.getElementById('modal-content-body');
  document.getElementById('modal-title').textContent = "Validación de Gift Card";
  modal.classList.add('active');
  body.innerHTML = `
    <div class="gift-card-validation">
      <p style="margin-bottom:15px; color:#666;">Ingresa el código alfanumérico para verificar su validez.</p>
      <div class="search-box-luxury" style="margin-bottom:20px;">
        <i class="material-icons">confirmation_number</i>
        <input type="text" id="gift-code-input" placeholder="Ej: GC-K3F9X2LP" style="text-transform:uppercase;">
      </div>
      <button onclick="window.processGiftCardValidation()" class="btn-pill-auth" style="width:100%; background:#4f46e5 !important; height:50px;">VERIFICAR CÓDIGO</button>
      <div id="gift-validation-result" style="margin-top:20px; text-align:center;"></div>
    </div>
  `;
};

window.processGiftCardValidation = async () => {
  const code = document.getElementById('gift-code-input').value.trim().toUpperCase();
  const resultDiv = document.getElementById('gift-validation-result');
  if (!code) return window.empPremiumAlert("Atención", "Ingresa un código.", "error");

  resultDiv.innerHTML = '<div class="spinner"></div>';
  const { getGiftCardByCode } = await import('../firebase.js');

  try {
    const card = await getGiftCardByCode(code);
    if (!card) {
      resultDiv.innerHTML = `
         <div class="status-indicator-pill cancelado" style="font-size:1.1rem; padding:12px 20px; width:100%; justify-content:center;">
           CÓDIGO INEXISTENTE
         </div>`;
    } else if (!card.isPaid) {
      resultDiv.innerHTML = `
         <div class="status-indicator-pill pending" style="font-size:1.1rem; padding:12px 20px; width:100%; justify-content:center; background:#fef9c3; color:#a16207;">
           PAGO PENDIENTE: esta Gift Card todavía no fue acreditada, no se puede canjear
         </div>`;
    } else if (card.isRedeemed) {
      resultDiv.innerHTML = `
         <div class="status-indicator-pill pending" style="font-size:1.1rem; padding:12px 20px; width:100%; justify-content:center; background:#fee2e2; color:#b91c1c;">
           GIFT CARD YA CANJEADA EL ${new Date(card.redeemedAt || Date.now()).toLocaleDateString()}
         </div>`;
    } else {
      // Gift Card Validity Check (30 days / 1 month)
      const createdAt = new Date(card.createdAt || Date.now());
      const now = new Date();
      const diffTime = Math.abs(now - createdAt);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 30) {
        resultDiv.innerHTML = `
           <div class="status-indicator-pill cancelado" style="font-size:1.1rem; padding:12px 20px; width:100%; justify-content:center; background:#fee2e2; color:#b91c1c;">
             GIFT CARD EXPIRADA (Vencimiento a los 30 días)
           </div>`;
        return;
      }

      resultDiv.innerHTML = `
         <div class="status-indicator-pill confirmed" style="font-size:1.1rem; padding:12px 20px; width:100%; justify-content:center; margin-bottom:15px;">
           GIFT CARD VÁLIDA
         </div>
         <div style="text-align:left; background:#f8fafc; padding:20px; border-radius:12px; border:1px solid #e2e8f0;">
           <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:15px;">
             <div><p style="margin:0; font-size:0.8rem; color:#64748b;">Monto</p><strong style="font-size:1.2rem; color:#1e293b;">$${card.amount}</strong></div>
             <div><p style="margin:0; font-size:0.8rem; color:#64748b;">De parte de</p><strong style="color:#1e293b;">${card.sender}</strong></div>
             <div><p style="margin:0; font-size:0.8rem; color:#64748b;">Para</p><strong style="color:#1e293b;">${card.recipient}</strong></div>
           </div>
           ${card.message ? `<p style="font-style:italic; border-top:1px solid #e2e8f0; padding-top:10px; color:#475569;">"${card.message}"</p>` : ''}
           <button onclick="window.markGiftCardUsed('${card.id}')" class="btn-pill-auth" style="width:100%; margin-top:20px; background:#10b981 !important; height:45px; font-weight:700;">MARCAR COMO CANJEADA</button>
         </div>
       `;
    }
  } catch (e) {
    console.error("Error en validación:", e);
    resultDiv.innerHTML = `<div class="status-indicator-pill cancelado">ERROR AL CONSULTAR</div>`;
  }
};

window.markGiftCardUsed = async (cardId) => {
  const { markGiftCardUsed } = await import('../firebase.js');
  window.empPremiumConfirm('¿Canjear Gift Card?', 'Confirmarás su uso y no podrá volver a utilizarse.', 'Canjear', async () => {
    const ok = await markGiftCardUsed(cardId);
    if (ok) {
      window.empPremiumAlert("Éxito", "Gift Card marcada como canjeada.", "info");
      window.processGiftCardValidation(); // refresh state in modal
    }
  }, 'info');
};

window.openDayDetail = (dateStr) => {
  const modal = document.getElementById('emp-modal');
  const body = document.getElementById('modal-content-body');
  const title = document.getElementById('modal-title');

  title.textContent = `Agenda: ${dateStr}`;
  modal.classList.add('active');

  const dayAppts = allAppointments.filter(a => a.date === dateStr && a.status !== 'cancelado');

  // --- Constants & Helpers ---
  const START_HOUR = 8;
  const END_HOUR = 20;
  const PIXELS_PER_MINUTE = 2;
  const HOUR_HEIGHT = 60 * PIXELS_PER_MINUTE;

  const PROF_COLORS = Object.fromEntries(
    allProfessionals.map(p => [p.name, resolveProfessionalColor(p, allProfessionals)])
  );
  PROF_COLORS['Default'] = '#334155';

  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const timeToMinutes = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + (m || 0);
  };

  const parseDuration = (dur, item) => {
    const currentProf = item?.professional || item?.selectedProf;
    const title = item?.title || item?.service;
    const categoryName = (item?.category || item?.service || '').toLowerCase();

    // 1. Búsqueda directa en el catálogo maestro por Título
    if (title) {
      const sourceService = allServices.find(s => s.title === title);
      if (sourceService) {
        // Turnos cargados a mano (su duración guardada salía de una lista vieja) y turnos de hoy en
        // adelante: si el servicio existe en el catálogo actual, manda la duración del catálogo.
        // Los turnos pasados conservan la duración con la que se guardaron.
        if (item?.isManual || (item?.date && item.date >= localTodayStr())) dur = null;
        if (title.toLowerCase().includes('basic semipermanente') && currentProf === 'Lorena') return 30;
        if (sourceService.profDurations && sourceService.profDurations[currentProf]) return sourceService.profDurations[currentProf];
        if (!dur && sourceService.duration) dur = sourceService.duration;
      }
    }

    // 2. Duración Dinámica guardada
    if (item?.profDurations && currentProf && item.profDurations[currentProf]) return item.profDurations[currentProf];

    // 3. Parseo de String
    if (dur) {
      const clean = String(dur).toLowerCase();
      if (clean.includes('h')) {
        const parts = clean.split('h');
        return (parseFloat(parts[0]) || 0) * 60 + (parseFloat(parts[1]) || 0);
      }
      const parsed = parseInt(clean);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }

    // 4. Fallback de emergencia
    const isLaser = categoryName.includes('láser') || categoryName.includes('laser') || currentProf === 'Sofía';
    return isLaser ? 30 : 60;
  };

  // --- Overlap Logic ---
  const sortedAppts = [...dayAppts].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
  const processedAppts = sortedAppts.map(a => {
    const start = timeToMinutes(a.time);
    const duration = parseDuration(a.duration || a.durationMinutes, a);
    return { ...a, start, end: start + duration, column: 0, totalCols: 1 };
  });

  let groups = [];
  processedAppts.forEach(appt => {
    let placed = false;
    for (let group of groups) {
      if (group.some(g => (appt.start < g.end && g.start < appt.end))) {
        group.push(appt);
        placed = true;
        break;
      }
    }
    if (!placed) groups.push([appt]);
  });

  groups.forEach(group => {
    let columns = [];
    group.forEach(appt => {
      let colIdx = 0;
      while (columns[colIdx] && columns[colIdx].some(c => (appt.start < c.end && c.start < appt.end))) {
        colIdx++;
      }
      if (!columns[colIdx]) columns[colIdx] = [];
      columns[colIdx].push(appt);
      appt.column = colIdx;
    });
    const maxCols = columns.length;
    group.forEach(appt => appt.totalCols = maxCols);
  });

  // --- HTML Sub-components ---
  const hourAxisHtml = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => {
    const h = START_HOUR + i;
    const label = `${String(h).padStart(2, '0')}:00`;
    const top = (h - START_HOUR) * HOUR_HEIGHT;
    return `<div class="axis-label-item" style="top: ${top - 8}px;">${label}</div>`;
  }).join('');

  const gridHtml = Array.from({ length: (END_HOUR - START_HOUR) * 2 + 1 }, (_, i) => {
    const isHalfHour = i % 2 !== 0;
    const top = (i * 30) * PIXELS_PER_MINUTE;
    return `<div class="grid-line ${isHalfHour ? 'half-hour' : ''}" style="top: ${top}px; ${isHalfHour ? 'border-top: 1px dashed rgba(0,0,0,0.05);' : ''}"></div>`;
  }).join('');

  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = dateStr === todayStr;
  let nowLineHtml = '';
  if (isToday) {
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const nowTop = (nowMins - START_HOUR * 60) * PIXELS_PER_MINUTE;
    if (nowTop >= 0 && nowTop <= (END_HOUR - START_HOUR) * HOUR_HEIGHT) {
      nowLineHtml = `<div class="calendar-now-marker" style="top: ${nowTop}px;"><span class="now-pill">Ahora</span></div>`;
    }
  }

  const cardsHtml = processedAppts.map(a => {
    const color = PROF_COLORS[a.professional] || PROF_COLORS['Default'];
    const top = (a.start - START_HOUR * 60) * PIXELS_PER_MINUTE;
    const height = Math.max(25, (a.end - a.start) * PIXELS_PER_MINUTE);
    const width = 100 / a.totalCols;
    const left = a.column * width;
    const apptUser = allUsers.find(u => u.uid === a.userId);
    const profilePic = (apptUser && apptUser.photoURL) ? apptUser.photoURL : null;
    const isPending = a.status === 'pendiente';
    const isShort = height <= 65;

    return `
      <div class="calendar-appt-card-premium ${isPending ? 'is-pending' : ''} ${isShort ? 'is-short' : ''}" 
           style="top: ${top}px; height: ${height}px; left: ${left}%; width: ${width}%; background-color: ${hexToRgba(color, 0.15)}; border-left: 5px solid ${color}; color: ${color};"
           onclick="window.openClientFicha('${a.userId}', '${a.id}')">
        <div class="card-glass-content">
          <div class="card-time-row">${a.time} - ${String(Math.floor(a.end / 60)).padStart(2, '0')}:${String(a.end % 60).padStart(2, '0')}</div>
          <div class="card-client-title meta-row">
            ${profilePic 
              ? `<img src="${profilePic}" alt="Avatar" onerror="this.outerHTML='<div class=avatar-placeholder><i class=material-icons style=font-size:16px>person</i></div>'">` 
              : `<div class="avatar-placeholder"><i class="material-icons" style="font-size: 16px;">person</i></div>`
            }
            <span>${apptUser ? `${apptUser.name || 'Cliente'} ${apptUser.lastName || ''}` : '-'}</span>
          </div>
          <div class="card-service-desc">${a.service || '-'}</div>
          ${a.category ? `<div class="card-category-tag">${a.category}</div>` : ''}
          <div class="card-meta-footer">
            <span class="prof-tag"><i class="material-icons" style="font-size:12px;">person</i> <span>${a.professional}</span></span>
            <div class="status-dot-wrap">
               <span class="status-text">${a.status.toUpperCase()}</span>
               <span class="status-dot-mini" style="background:${isPending ? '#f59e0b' : '#10b981'}"></span>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const legendHtml = Object.entries(PROF_COLORS).filter(([name]) => name !== 'Default').map(([name, color]) => `
    <div class="premium-legend-item">
      <span class="legend-color-bar" style="background-color: ${color};"></span>
      <span class="legend-text-name">${name}</span>
    </div>
  `).join('');

  // --- Birthdays Logic ---
  const targetMMDD = dateStr.slice(5);
  const birthdaysToday = allUsers.filter(u => u.birthdate && u.birthdate.slice(5) === targetMMDD);
  const birthdayBanner = birthdaysToday.length > 0
    ? `<div class="birthday-banner-premium animate-fade">
         <i class="material-icons">cake</i>
         <span>Cumpleaños de <strong>${birthdaysToday.map(u => `${u.name} ${u.lastName || ''}`).join(', ')}</strong></span>
       </div>`
    : '';

  body.innerHTML = `
    <style>
      /* --- Modal Root Fix --- */
      .emp-modal-card {
        max-width: 1050px !important;
        width: 90vw !important;
        height: 90vh !important;
        padding: 0 !important;
        display: flex;
        flex-direction: column;
        overflow: hidden !important; 
      }
      @media (max-width: 768px) {
        .emp-modal-card {
          width: 95vw !important;
          height: 95vh !important;
        }
      }

      /* --- Birthdays --- */
      .birthday-badge {
        position: absolute;
        top: 8px;
        right: 8px;
        font-size: 1.4rem;
        z-index: 2;
      }
      .birthday-banner-premium {
        background: rgba(253, 186, 116, 0.2);
        color: #9a3412;
        padding: 10px 15px;
        margin: 10px 15px 5px 15px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-size: 0.9rem;
        border: 1px solid rgba(253, 186, 116, 0.4);
        flex-shrink: 0;
      }
      .birthday-banner-premium i {
        font-size: 1.2rem;
      }

      /* --- Flex Height Inheritance Fix --- */
      #modal-content-body {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        padding: 0 !important;
      }

      .day-detail-layout {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        background: #fff;
        position: relative;
      }

      /* --- Sticky Header (Legend) --- */
      .calendar-sticky-header {
        position: sticky;
        top: 0;
        background: #fff;
        padding: 15px 20px;
        border-bottom: 1px solid #f1f5f9;
        z-index: 110;
      }
      .legend-container-vibrant {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .premium-legend-item {
        display: flex;
        align-items: center;
        gap: 6px;
        background: #f1f5f9;
        padding: 5px 12px;
        border-radius: 50px;
      }
      .legend-color-bar { width: 10px; height: 10px; border-radius: 50%; }
      .legend-text-name { font-size: 0.7rem; font-weight: 800; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px; }

      /* --- Main Scrollable Area --- */
      .timeline-scroll-area {
        flex: 1;
        min-height: 0; /* CRÍTICO para prevenir colapso en Flex Column */
        overflow-y: auto;
        position: relative;
        background: #fff;
        scrollbar-width: thin;
        scrollbar-color: #cbd5e1 #f8fafc;
      }
      .timeline-scroll-area::-webkit-scrollbar { width: 6px; }
      .timeline-scroll-area::-webkit-scrollbar-track { background: #f8fafc; }
      .timeline-scroll-area::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }

      /* --- Fixed Hour Axis (Left Column) --- */
      .hour-axis-fixed {
        position: absolute;
        left: 0;
        top: 0;
        width: 65px;
        height: 100%;
        background: #fff;
        border-right: 1px solid #e2e8f0;
        z-index: 30;
      }
      .axis-label-item {
        position: absolute;
        width: 100%;
        text-align: center;
        font-size: 0.75rem;
        font-weight: 800;
        color: #94a3b8;
      }

      /* --- Grid Lines (Full Width Background) --- */
      .grid-layer-vibrant {
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        height: ${(END_HOUR - START_HOUR + 1) * HOUR_HEIGHT}px;
        pointer-events: none;
        z-index: 5;
      }
      .grid-line {
        position: absolute;
        left: 0;
        width: 100%;
        height: 1px;
        border-bottom: 1px dashed #f1f5f9;
      }

      /* --- Appointments Content Area --- */
      .appts-content-layer {
        position: absolute;
        left: 65px; 
        right: 15px;
        top: 0;
        height: ${(END_HOUR - START_HOUR + 1) * HOUR_HEIGHT}px;
        z-index: 10;
      }

      .calendar-appt-card-premium {
        position: absolute;
        box-sizing: border-box;
        border-radius: 8px;
        cursor: pointer;
        transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s ease;
        overflow: hidden;
      }
      .calendar-appt-card-premium:hover {
        z-index: 60 !important;
        transform: translateY(-3px) scale(1.01);
        box-shadow: 0 10px 20px rgba(0,0,0,0.15);
      }
      .card-glass-content {
        padding: 8px 10px;
        height: 100%;
        display: flex;
        flex-direction: column;
        gap: 2px;
        box-sizing: border-box;
        overflow: hidden;
      }

      /* Hora: siempre en la cima, negrita, compacta */
      .card-time-row {
        font-size: 0.68rem;
        font-weight: 900;
        opacity: 0.85;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.2;
        flex-shrink: 0;
      }

      /* Cliente: máxima jerarquía visual */
      .meta-row {
        display: flex;
        align-items: center;
        min-width: 0;        /* permite que el flex child se achique */
        overflow: hidden;
      }
      .meta-row img {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        margin-right: 6px;
        border: 2px solid rgba(255,255,255,0.8);
        object-fit: cover;
        flex-shrink: 0;
      }
      .avatar-placeholder {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        margin-right: 6px;
        border: 2px solid rgba(255,255,255,0.6);
        background: rgba(255,255,255,0.3);
        color: currentColor;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .card-client-title {
        font-weight: 900;
        font-size: 0.83rem;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        flex: 1;            /* ocupa el espacio restante sin desbordar */
        min-width: 0;
      }

      /* Servicio: jerarquía media, permite 2 líneas en cards altas */
      .card-service-desc {
        font-size: 0.73rem;
        font-weight: 600;
        line-height: 1.3;
        opacity: 0.9;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      /* Categoría: etiqueta sutil, semi-transparente */
      .card-category-tag {
        display: inline-block;
        font-size: 0.62rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        opacity: 0.65;
        background: rgba(255,255,255,0.25);
        border-radius: 4px;
        padding: 1px 5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
        line-height: 1.4;
      }

      /* Footer: prof + estado */
      .card-meta-footer {
        margin-top: auto;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
        min-width: 0;
      }
      .prof-tag {
        display: flex;
        align-items: center;
        gap: 3px;
        font-weight: 800;
        font-size: 0.64rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .status-text { font-weight: 900; font-size: 0.64rem; white-space: nowrap; }
      .status-dot-wrap { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
      .status-dot-mini { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }

      /* MOBILE OPTIMIZATION */
      @media (max-width: 768px) {
        .hour-axis-fixed { width: 46px; }
        .appts-content-layer { left: 46px; }
        .axis-label-item { font-size: 0.6rem; }

        .card-glass-content {
          padding: 4px 6px;
          gap: 1px;
        }
        /* Hora: más pequeña pero legible */
        .card-time-row {
          font-size: 0.6rem;
        }
        /* Cliente: mantiene peso pero escala */
        .card-client-title {
          font-size: 0.72rem;
        }
        /* Servicio: solo 1 línea en mobile (espacio muy limitado) */
        .card-service-desc {
          font-size: 0.62rem;
          -webkit-line-clamp: 1;
          line-height: 1.2;
        }
        /* Categoría: ocultar en tarjetas más pequeñas de mobile, visible en cards altas */
        .card-category-tag {
          font-size: 0.55rem;
          padding: 0 4px;
        }
        /* Footer: solo dot, ocultar texto de estado y nombre de prof */
        .status-text { display: none; }
        .prof-tag span { display: none; }
        .prof-tag { font-size: 0.58rem; }

        .calendar-now-marker::after { left: 40px; }
        .now-pill { left: 1px; font-size: 0.5rem; padding: 1px 3px; }
      }

      .is-pending { border-left-style: dashed !important; }

      /* SHORT CARDS OPTIMIZATION (30 MIN SLOTS) */
      .calendar-appt-card-premium.is-short .card-glass-content {
        padding: 2px 8px !important;
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 6px !important;
        overflow: hidden;
      }
      .calendar-appt-card-premium.is-short .card-time-row {
        font-size: 0.65rem;
        font-weight: 900;
        white-space: nowrap;
        background: rgba(255,255,255,0.3);
        padding: 1px 4px;
        border-radius: 4px;
        margin: 0;
      }
      .calendar-appt-card-premium.is-short .card-client-title {
        font-size: 0.75rem;
        line-height: 1;
        margin: 0;
        white-space: nowrap;
      }
      .calendar-appt-card-premium.is-short .card-service-desc {
        font-size: 0.7rem;
        line-height: 1;
        margin: 0;
        white-space: nowrap;
        opacity: 0.8;
      }
      .calendar-appt-card-premium.is-short .card-meta-footer {
        margin: 0;
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .calendar-appt-card-premium.is-short .prof-tag {
        font-size: 0.6rem;
        padding: 1px 4px;
        background: rgba(0,0,0,0.05);
        border-radius: 4px;
      }
      .calendar-appt-card-premium.is-short .prof-tag i {
        display: none; /* Ocultamos icono para ganar espacio */
      }
      .calendar-appt-card-premium.is-short .status-text {
        display: none; /* Solo mostramos el dot en vista ultra-compacta */
      }
      .calendar-appt-card-premium.is-short .status-dot-mini {
        width: 6px;
        height: 6px;
      }
    </style>

    <div class="day-detail-layout animate-fade">
      <div class="calendar-sticky-header">
        <div class="legend-container-vibrant">
          ${legendHtml}
        </div>
      </div>

      ${birthdayBanner}
      
      <div class="timeline-scroll-area">
        <div class="hour-axis-fixed">
          ${hourAxisHtml}
        </div>
        <div class="grid-layer-vibrant">
          ${gridHtml}
        </div>
        <div class="appts-content-layer">
          ${nowLineHtml}
          ${cardsHtml}
        </div>
      </div>
    </div>
  `;

  setTimeout(() => {
    const container = body.querySelector('.timeline-scroll-area');
    if (container) {
      if (isToday) {
        const now = new Date();
        const scrollTarget = (now.getHours() * 60 + now.getMinutes() - START_HOUR * 60) * PIXELS_PER_MINUTE;
        container.scrollTop = scrollTarget - 100;
      } else {
        container.scrollTop = HOUR_HEIGHT;
      }
    }
  }, 100);
};

window.openNewClientModal = () => {
  const modal = document.getElementById('emp-modal');
  const body = document.getElementById('modal-content-body');
  const title = document.getElementById('modal-title');
  title.textContent = "Registrar Nuevo Cliente";
  modal.classList.add('active');
  body.innerHTML = `
    <div class="new-client-form">
      <div class="info-item"><label>Nombre</label><input type="text" id="new-c-name" class="emp-modern-select"></div>
      <div class="info-item" style="margin-top:10px;"><label>Apellido</label><input type="text" id="new-c-last" class="emp-modern-select"></div>
      <div class="info-item" style="margin-top:10px;"><label>Email (opcional)</label><input type="text" inputmode="email" id="new-c-email" class="emp-modern-select" placeholder="Dejalo vacío si no tiene"></div>
      <div class="info-item" style="margin-top:10px;"><label>Teléfono</label><input type="text" id="new-c-phone" class="emp-modern-select"></div>
      <button onclick="window.processClientRegistration()" class="btn-pill-auth" style="margin-top:20px; width:100%;">Crear Cuenta Cliente</button>
    </div>
  `;
};

window.processClientRegistration = async () => {
  const name = document.getElementById('new-c-name').value;
  const lastName = document.getElementById('new-c-last').value;
  const email = document.getElementById('new-c-email').value;
  const phone = document.getElementById('new-c-phone').value;

  if (!name.trim()) return window.empPremiumAlert("Atención", "El nombre es obligatorio.", "error");

  const emailValue = cleanEmail(email);
  const existing = findByEmail(allUsers, emailValue);
  if (existing) return window.empPremiumAlert("Ya existe esa clienta", `Ese mail ya está cargado en ${existing.name} ${existing.lastName || ''}. Buscala en la lista de clientes y sacale el turno desde ahí.`, "error");

  const ok = await createClientRecord({ name, lastName, email: emailValue, phone });
  if (ok) {
    window.empPremiumAlert("Éxito", "Cliente registrado exitosamente.", "info");
    window.closeEmpModal();
    await loadDashboardData();
    renderDashboard();
  }
};

window.openBlockModal = () => {
  const modal = document.getElementById('emp-modal');
  const body = document.getElementById('modal-content-body');
  document.getElementById('modal-title').textContent = "Bloquear Horario/Día";
  modal.classList.add('active');

  // Get all unique categories for the 'Todos' fallback
  const allCategories = [...new Set(allServices.map(s => s.category).filter(Boolean))];

  body.innerHTML = `
    <div class="block-form animate-fade">
      <div class="info-item"><label>Fecha</label><input type="date" id="block-date" class="emp-modern-select"></div>
      
      <div class="info-item" style="margin-top:10px;"><label>Profesional</label>
        <select id="block-prof" class="emp-modern-select" onchange="window.onBlockProfChange(this.value)">
          <option value="Todos">Todos los profesionales (Salón Cerrado/Feriado)</option>
          ${VALID_PROFS.map(p => `<option value="${p}">${p}</option>`).join('')}
        </select>
      </div>

      <div class="info-item" style="margin-top:10px;"><label>Categoría</label>
        <select id="block-cat" class="emp-modern-select">
          <option value="Todas">Todas las categorías</option>
          ${allCategories.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </div>
      
      <div style="margin-top:15px; background:#f1f5f9; padding:15px; border-radius:12px;">
        <label style="display:flex; align-items:center; gap:10px; cursor:pointer; font-weight:600; margin-bottom:10px;">
          <input type="checkbox" id="block-is-full-day" checked onchange="window.toggleBlockTimeInputs(this.checked)">
          Bloquear todo el día
        </label>
        
        <div id="time-range-inputs" style="display:none; grid-template-columns:1fr 1fr; gap:10px;">
          <div class="info-item"><label>Hora Inicio</label>
            <select id="block-start" class="emp-modern-select">
              ${Array.from({ length: 13 }, (_, i) => 8 + i).map(h => `<option value="${h}:00">${h}:00 hs</option><option value="${h}:30">${h}:30 hs</option>`).join('')}
            </select>
          </div>
          <div class="info-item"><label>Hora Fin</label>
             <select id="block-end" class="emp-modern-select">
              ${Array.from({ length: 13 }, (_, i) => 9 + i).map(h => `<option value="${h}:00">${h}:00 hs</option><option value="${h}:30">${h}:30 hs</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="info-item" style="margin-top:15px;"><label>Motivo</label><input type="text" id="block-reason" class="emp-modern-select" placeholder="Feriado, viaje, capacitación, etc."></div>
      <button onclick="window.processBlockDay()" class="btn-pill-auth" style="margin-top:20px; width:100%; background:#dc2626 !important; height:50px; font-weight:700;">CONFIRMAR BLOQUEO</button>
      
      <div class="blocked-dates-list" style="margin-top:30px; border-top:1px solid #eee; padding-top:20px;">
        <h3>Bloqueos Activos</h3>
        ${blockedSlots.length === 0 ? '<p style="color:#999; font-size:0.9rem;">No hay bloqueos registrados.</p>' :
      blockedSlots.map(b => `
          <div class="blocked-pill" style="justify-content:space-between; padding:12px 15px;">
            <div class="date-info">
              <strong style="display:block; color:#1e293b;">${b.date} - ${b.professional}</strong>
              <span style="font-size:0.8rem; color:#64748b; font-weight:600;">
                ${b.category !== 'Todas' ? `[${b.category}] ` : ''}
                ${b.isFullDay ? 'Día Completo' : `${b.startTime} a ${b.endTime}`}
              </span>
              ${b.reason ? `<p style="margin:0; font-size:0.75rem; color:#94a3b8;">${b.reason}</p>` : ''}
            </div>
            <button onclick="window.delBlock('${b.id}')" class="btn-action no" style="width:30px; height:30px;"><i class="material-icons" style="font-size:18px;">delete</i></button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Initialize view state
  window.onBlockProfChange('Todos');
};

window.onBlockProfChange = (prof) => {
  const catSelect = document.getElementById('block-cat');
  if (!catSelect) return;

  if (prof === 'Todos') {
    catSelect.innerHTML = '<option value="Todas">Todas las categorías</option>';
    catSelect.value = 'Todas';
    catSelect.disabled = true;
    return;
  }

  // Filter categories for this specific professional
  const profCategories = [...new Set(
    allServices
      .filter(s => s.professionals && s.professionals.includes(prof))
      .map(s => s.category)
  )];

  let html = '<option value="Todas">Todas las categorías de ' + prof + '</option>';
  profCategories.forEach(c => {
    html += `<option value="${c}">${c}</option>`;
  });

  catSelect.innerHTML = html;
  catSelect.disabled = false;

  // Auto-selection logic
  if (profCategories.length === 1) {
    catSelect.value = profCategories[0];
    catSelect.disabled = true;
  }
};

window.toggleBlockTimeInputs = (isFullDay) => {
  const container = document.getElementById('time-range-inputs');
  if (container) container.style.display = isFullDay ? 'none' : 'grid';
};

window.processBlockDay = async () => {
  const date = document.getElementById('block-date').value;
  const professional = document.getElementById('block-prof').value;
  const category = document.getElementById('block-cat').value;
  const reason = document.getElementById('block-reason').value;
  const isFullDay = document.getElementById('block-is-full-day').checked;
  const startTime = document.getElementById('block-start').value;
  const endTime = document.getElementById('block-end').value;

  if (!date) return window.empPremiumAlert("Atención", "Seleccioná una fecha.", "error");

  const blockData = {
    date,
    professional,
    category,
    reason: reason || 'Bloqueo administrativo',
    isFullDay,
    startTime: isFullDay ? null : startTime,
    endTime: isFullDay ? null : endTime
  };

  // Quién lo hizo (para que la administración lo vea en la campanita de alertas)
  const me = getCurrentUser();
  const meUser = me ? allUsers.find(u => u.uid === me.uid) : null;
  blockData.createdByUid = me ? me.uid : null;
  blockData.createdByName = meUser ? `${meUser.name || ''} ${meUser.lastName || ''}`.trim() : (me && me.displayName) || 'Panel de empleadas';
  blockData.createdByRole = (meUser && meUser.role) || 'empleado';

  try {
    await addBlockedSchedule(blockData);
    window.empPremiumAlert("Éxito", "Bloqueo guardado exitosamente.", "info");
    window.closeEmpModal();
    await loadDashboardData();
    renderDashboard();
  } catch (e) {
    console.error(e);
    window.empPremiumAlert("Error", "Error al guardar el bloqueo.", "error");
  }
};

window.delBlock = async (id) => {
  window.empPremiumConfirm('¿Eliminar bloqueo?', 'Esta fecha volverá a estar disponible.', 'Eliminar', async () => {
    await removeBlockedSchedule(id);
    window.closeEmpModal();
    await loadDashboardData();
    renderDashboard();
  }, 'danger');
};

window.generateGiftCardCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'STLO-';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

window.openDirectBooking = async (userId) => {
  const user = allUsers.find(u => u.uid === userId);
  const modal = document.getElementById('emp-modal');
  const body = document.getElementById('modal-content-body');
  const title = document.getElementById('modal-title');

  title.textContent = "Agendar Turno para: " + (user ? user.name : 'Cliente');
  modal.classList.add('active');
  body.innerHTML = '<div class="spinner"></div>';

  const { getServices } = await import('../firebase.js');
  const services = await getServices();
  allServices = services;
  const categories = [...new Set(services.map(s => s.category))];

  body.innerHTML = `
    <div class="direct-booking-form">
      <p style="font-size:0.9rem; color:#666; margin-bottom:15px;">Seleccioná categoría, servicio, profesional y horario.</p>
      
      <div class="info-item"><label>Categoría</label>
        <select id="db-category" class="emp-modern-select" onchange="window.updateDBServiceList(this.value)">
          <option value="">Seleccionar Categoría</option>
          ${categories.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </div>

      <div class="info-item" style="margin-top:10px;"><label>Servicio</label>
        <select id="db-service" class="emp-modern-select">
          <option value="">Seleccionar Servicio</option>
        </select>
      </div>

      <div class="info-item" style="margin-top:10px;"><label>Profesional</label>
        <select id="db-prof" class="emp-modern-select">
          ${VALID_PROFS.map(p => `<option value="${p}">${p}</option>`).join('')}
        </select>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:10px;">
        <div class="info-item"><label>Fecha</label><input type="date" id="db-date" class="emp-modern-select"></div>
        <div class="info-item"><label>Hora</label><input type="time" id="db-time" class="emp-modern-select"></div>
      </div>

      <button onclick="window.processDirectBooking('${userId}')" class="btn-pill-auth" style="margin-top:20px; width:100%; background:#1a1a1a !important; height:50px; font-size:1rem;">AGENDAR TURNO</button>
    </div>
  `;

  // Helper to update services based on category
  window.updateDBServiceList = (cat) => {
    const srvSelect = document.getElementById('db-service');
    const filtered = services.filter(s => s.category === cat);
    srvSelect.innerHTML = `<option value="">Seleccionar Servicio</option>` +
      filtered.map(s => `<option value="${s.title}">${s.title} ($${s.price})</option>`).join('');
  };
};

window.processDirectBooking = async (userId) => {
  const service = document.getElementById('db-service').value;
  const professional = document.getElementById('db-prof').value;
  const date = document.getElementById('db-date').value;
  const time = document.getElementById('db-time').value;

  if (!service || !date || !time) return window.empPremiumAlert("Atención", "Completa todos los campos.", "error");

  const timeToMinutes = (t) => {
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + (m || 0);
  };
  const parseDurationFallback = (dur) => {
    if (!dur) return 60;
    const clean = String(dur).toLowerCase();
    if (clean.includes('h')) {
      const parts = clean.split('h');
      return (parseFloat(parts[0]) || 0) * 60 + (parseFloat(parts[1]) || 0);
    }
    const parsed = parseInt(clean);
    return (!isNaN(parsed) && parsed > 0) ? parsed : 60;
  };

  const selectedServiceObj = allServices.find(s => s.title === service);
  // La categoría sale del servicio del catálogo (base de datos) o, si no, de la categoría elegida en el formulario. Nunca se guarda "General".
  const appointmentCategory = (selectedServiceObj && selectedServiceObj.category) || document.getElementById('db-category')?.value;
  if (!appointmentCategory) return window.empPremiumAlert("Atención", "Elegí una categoría para el servicio.", "error");
  let requestedDuration = 60;
  if (selectedServiceObj) {
    if (selectedServiceObj.title.toLowerCase().includes('basic semipermanente') && professional === 'Lorena') {
      requestedDuration = 30;
    } else if (selectedServiceObj.profDurations && selectedServiceObj.profDurations[professional]) {
      requestedDuration = selectedServiceObj.profDurations[professional];
    } else {
      requestedDuration = parseDurationFallback(selectedServiceObj.duration);
    }
  }

  const reqStart = timeToMinutes(time);
  const reqEnd = reqStart + requestedDuration;

  // AVAILABILITY CHECK
  const maxConcurrency = (professional === 'Mariel') ? 2 : 1;
  const overlaps = allAppointments.filter(a => {
    if (a.professional !== professional || a.date !== date || a.status === 'cancelado') return false;

    let aDuration = 60;
    const srv = allServices.find(s => s.title === a.service);
    if (srv) {
      if (srv.title.toLowerCase().includes('basic semipermanente') && professional === 'Lorena') {
        aDuration = 30;
      } else if (srv.profDurations && srv.profDurations[professional]) {
        aDuration = srv.profDurations[professional];
      } else {
        aDuration = parseDurationFallback(srv.duration || a.durationMinutes);
      }
    } else {
      aDuration = parseDurationFallback(a.duration || a.durationMinutes);
    }

    const aStart = timeToMinutes(a.time);
    const aEnd = aStart + aDuration;
    return (reqStart < aEnd) && (aStart < reqEnd);
  }).length;
  const isTaken = overlaps >= maxConcurrency;

  // AVAILABILITY CHECK (Bloqueos Administrativos)
  const isBlocked = blockedSlots.some(b => {
    if (b.date !== date) return false;
    const matchProf = (b.professional === 'Todos' || b.professional === professional);
    const matchCat = (b.category === 'Todas' || b.category === appointmentCategory);
    if (!matchProf || !matchCat) return false;
    if (b.isFullDay) return true;

    const blockStart = timeToMinutes(b.startTime);
    const blockEnd = timeToMinutes(b.endTime);
    return (reqStart < blockEnd) && (blockStart < reqEnd);
  });

  if (isTaken || isBlocked) {
    return window.empPremiumAlert("Horario Inválido", "El tiempo estimado de este servicio supera el espacio disponible (choca con otro turno o con un bloqueo de la agenda). Por favor, seleccioná otro horario.", "error");
  }

  const apptData = {
    userId,
    service,
    category: appointmentCategory,
    duration: requestedDuration,
    professional,
    date,
    time,
    status: 'confirmado',
    createdAt: new Date().toISOString(),
    isManual: true
  };

  const id = await createAppointment(apptData);
  if (id) {
    window.empPremiumAlert("Éxito", "Turno agendado con éxito. Ahora aparecerá como ocupado.", "info");
    window.closeEmpModal();
    await loadDashboardData();
    renderDashboard();
  }
};

// --- Initialization --- //

document.addEventListener('view-rendered', async (e) => {
  if (e.detail.view !== 'empleado') return;

  const logoutBtn = document.getElementById('btn-emp-logout');
  if (logoutBtn) {
    logoutBtn.onclick = async () => {
      window.empPremiumConfirm('¿Cerrar sesión?', 'Saldrás del panel de empleado.', 'Cerrar sesión', async () => {
        await logoutUser();
        window.location.hash = '#home';
      }, 'danger');
    };
  }

  renderDashboard();
});

async function renderDashboard() {
  const container = document.getElementById('active-section-container');
  if (!container) return;
  container.innerHTML = renderActiveSection();
}
