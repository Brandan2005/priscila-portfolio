import { subscribeToUserAppointments, getCurrentUser } from '../firebase.js';

let allUserAppointments = [];
let allUserGiftCards = [];
let apptCurrentPage = 1;
const apptItemsPerPage = 4;
let activeUnsubscribe = null;
let allPastAppointments = [];
let selectedLastVisitCategory = 'Todas';
const ALL_STORE_CATEGORIES = ['Todas', 'Uñas', 'Peluquería', 'Depilación Láser', 'Cosmetología', 'Cejas y Pestañas', 'Masajes', 'Terapias Holisticas', 'Depilación con cera', 'Sol pleno', 'Podología', 'PRP'];

window.toggleLVDropdown = (e) => {
   if(e) e.stopPropagation();
   const menu = document.getElementById('lv-dropdown-menu');
   const icon = document.getElementById('lv-dropdown-icon');
   if(menu) {
       menu.classList.toggle('show');
       if (icon) icon.textContent = menu.classList.contains('show') ? 'expand_less' : 'expand_more';
   }
};
window.setLVCategory = (cat, e) => {
   if(e) e.stopPropagation();
   selectedLastVisitCategory = cat;
   renderLastVisit();
};
document.addEventListener('click', (e) => {
   const drop = document.querySelector('.premium-custom-dropdown');
   if (drop && !drop.contains(e.target)) {
       const menu = document.getElementById('lv-dropdown-menu');
       const icon = document.getElementById('lv-dropdown-icon');
       if (menu && menu.classList.contains('show')) {
           menu.classList.remove('show');
           if (icon) icon.textContent = 'expand_more';
       }
   }
});

function processAppointments(rawList) {
  const now = new Date();
  const appointments = [];
  const giftCards = [];
  const pastAppts = [];

  const GC_PAID_STATUSES = ['confirmado', 'confirmed', 'approved', 'pagado'];
  rawList.forEach(app => {
    // 1. Separate Gift Cards (solo las que ya se acreditaron: una gift card sin pagar no es canjeable)
    if (app.giftCardDetails && (app.service || '').toLowerCase().includes('gift card')) {
      if (GC_PAID_STATUSES.includes(app.status)) giftCards.push(app);
      return;
    }

    // 2. Filter Appointments
    const isConf = app.status === 'confirmado' || app.status === 'confirmed';
    const isPend = app.status === 'pending' || app.status === 'pending_pay';
    
    if (!isConf && !isPend && app.status !== 'cancelado') return;

    // 15-Minute Logic for Pending
    if (isPend && app.createdAt) {
      const createdAtDate = new Date(app.createdAt);
      if (now.getTime() - createdAtDate.getTime() > 15 * 60 * 1000) {
        return; // Auto-hide expired pending payments
      }
    }

    if (!app.date) return;
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;
    
    if (app.date >= todayStr) {
      appointments.push(app);
    } else if (isConf && app.date && app.date < todayStr) {
      pastAppts.push(app);
    }
  });
  
  // Sort appointments by date/time
  appointments.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.time || '').localeCompare(b.time || '');
  });
  
  pastAppts.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return (b.time || '').localeCompare(a.time || '');
  });
  
  return { appointments, giftCards, pastAppts };
}

export default async function AppointmentsView() {
  const user = getCurrentUser();
  if (!user) return `<div class="container mt-5">Error: No user authenticated</div>`;

  // Create empty initial container
  return `
    <style>
      .last-visit-pop {
         background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
         border-radius: 20px;
         padding: 22px;
         margin-bottom: 25px;
         display: flex;
         align-items: center;
         gap: 18px;
         box-shadow: 0 10px 30px rgba(0,0,0,0.04);
         border: 1px solid #f1f5f9;
         position: relative;
         overflow: hidden;
      }
      .last-visit-pop::before {
         content: '';
         position: absolute;
         top: 0; left: 0; width: 6px; height: 100%;
         background: var(--color-primary, #1e293b);
      }
      .lv-icon {
         width: 55px; height: 55px;
         border-radius: 50%;
         background: #f1f5f9;
         color: var(--color-primary, #1e293b);
         display: flex; align-items: center; justify-content: center;
         font-size: 26px;
         flex-shrink: 0;
      }
      .lv-content { flex: 1; }
      .lv-badge {
         font-size: 0.65rem; font-weight: 800; text-transform: uppercase;
         letter-spacing: 1px; color: #64748b; margin-bottom: 6px; display: block;
      }
      .lv-text {
         margin: 0 0 10px 0; font-size: 1rem; color: #1e293b; line-height: 1.4;
      }
      .lv-link {
         font-size: 0.85rem; font-weight: 700; color: var(--color-primary, #1e293b);
         text-decoration: none; display: inline-flex; align-items: center; gap: 4px;
         transition: opacity 0.2s;
      }
      .lv-link:hover { opacity: 0.7; }
      .premium-custom-dropdown {
         position: relative;
         width: 260px;
         margin-bottom: 15px;
         font-family: var(--font-primary, sans-serif);
         z-index: 50;
      }
      .dropdown-selected-display {
         background: #ffffff;
         border: 1px solid #cbd5e1;
         padding: 12px 18px;
         border-radius: 12px;
         display: flex;
         justify-content: space-between;
         align-items: center;
         cursor: pointer;
         font-size: 0.95rem;
         font-weight: 700;
         color: #1e293b;
         box-shadow: 0 4px 12px rgba(0,0,0,0.03);
         transition: all 0.2s;
      }
      .dropdown-selected-display:hover { border-color: #94a3b8; box-shadow: 0 6px 16px rgba(0,0,0,0.06); }
      .dropdown-options-list {
         position: absolute;
         top: calc(100% + 8px);
         left: 0;
         width: 100%;
         background: #ffffff;
         border: 1px solid #e2e8f0;
         border-radius: 16px;
         box-shadow: 0 20px 50px rgba(0,0,0,0.15);
         list-style: none;
         padding: 8px 0;
         margin: 0;
         max-height: 320px;
         overflow-y: auto;
         z-index: 9999;
         opacity: 0;
         visibility: hidden;
         transform: translateY(-15px);
         transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .dropdown-options-list.show { 
         opacity: 1; 
         visibility: visible; 
         transform: translateY(0); 
      }
      .dropdown-options-list li {
         padding: 12px 18px;
         font-size: 0.9rem;
         font-weight: 600;
         color: #475569;
         cursor: pointer;
         transition: background 0.2s;
      }
      .dropdown-options-list li:hover { background: #f8fafc; color: #1e293b; }
      .dropdown-options-list li.active { background: #f1f5f9; color: var(--color-primary, #1e293b); font-weight: 800; }
      .dropdown-options-list::-webkit-scrollbar { width: 5px; }
      .dropdown-options-list::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 5px; }
    </style>
    <div class="appointments-premium-container">
      <div class="background-mesh"></div>
      
      <header class="premium-view-header">
        <div class="container" style="text-align: center;">
          <div class="header-top animate-fade">
            <span class="tagline">GESTIÓN DE TURNOS</span>
            <h1 style="margin-bottom: 20px;">Mis Próximos Turnos</h1>
            
            <div class="appt-actions-bar animate-up">
              <button onclick="window.toggleGiftCards()" class="btn-premium-secondary" id="btn-gc-toggle">
                <i class="material-icons">card_giftcard</i>
                Mis Gift Cards <span id="gc-count-badge" class="badge-pill-small">0</span>
              </button>
              <a href="#services" class="btn-premium-action">
                <i class="material-icons">add_circle</i> Nueva Reserva
              </a>
            </div>
          </div>
        </div>
      </header>

      <main class="container">
        <div id="last-visit-container"></div>
        <!-- New Gift Cards Toggle Section (Hidden by default) -->
        <div id="gc-expandable-section" class="gc-drawer-hidden">
          <header class="premium-view-header compact" style="margin-bottom: 20px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <h2 style="font-size: 1.5rem; margin: 0; color: #1e293b;">Mis Gift Cards</h2>
              <button onclick="window.toggleGiftCards()" class="btn-close-icon"><i class="material-icons">close</i></button>
            </div>
          </header>
          <div id="gc-grid-container" class="giftcards-grid-premium">
            <!-- Populated via JS -->
          </div>
        </div>

        <div id="appt-grid-container" class="appointments-grid-premium">
           <div style="text-align: center; padding: 40px; color: #94a3b8;">Sincronizando con StudioByLo...</div>
        </div>
        <div id="appt-pagination" class="premium-pagination animate-up"></div>
      </main>
    </div>
  `;
}


// Logic to render the grid and pagination
function renderApptGrid() {
  const grid = document.getElementById('appt-grid-container');
  const pag = document.getElementById('appt-pagination');
  if (!grid) return;

  if (allUserAppointments.length === 0) {
    grid.innerHTML = `
      <div class="appointments-empty-premium animate-up">
        <div class="empty-illustration">
          <i class="material-icons">event_busy</i>
          <div class="empty-circles"></div>
        </div>
        <h3>No tenés turnos próximos</h3>
        <p>Parece que no tenés reservas para hoy o fechas futuras. ¡Reservá tu lugar ahora!</p>
        <a href="#services" class="btn-premium-action">Ver Servicios</a>
      </div>`;
    pag.innerHTML = '';
    return;
  }

  const totalPages = Math.ceil(allUserAppointments.length / apptItemsPerPage);
  const start = (apptCurrentPage - 1) * apptItemsPerPage;
  const paginated = allUserAppointments.slice(start, start + apptItemsPerPage);

  grid.innerHTML = paginated.map(app => {
    const statusInfo = {
      pending: { label: 'PENDIENTE DE PAGO', sub: 'Esperando pago', class: 'status-pending-pill', icon: 'hourglass_empty', color: '#facc15' },
      pending_pay: { label: 'PENDIENTE DE PAGO', sub: 'Esperando pago', class: 'status-pending-pill', icon: 'hourglass_empty', color: '#facc15' },
      confirmado: { label: 'CONFIRMADO', sub: '¡Te esperamos!', class: 'status-confirmed-pill', icon: 'check_circle', color: '#10b981' },
      confirmed: { label: 'CONFIRMADO', sub: '¡Te esperamos!', class: 'status-confirmed-pill', icon: 'check_circle', color: '#10b981' },
      cancelado: { label: 'CANCELADO', sub: 'Fuera de agenda', class: 'status-cancelled-pill', icon: 'cancel', color: '#ef4444' }
    };
    
    const status = statusInfo[app.status] || statusInfo.pending;
    
    let displayDate = "Fecha no disponible";
    let dayNum = "--";
    let monthShort = "---";
    
    try {
      if (app.date) {
        const parts = app.date.split('-');
        const dateObj = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
        if (!isNaN(dateObj.getTime())) {
          const formatted = dateObj.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
          displayDate = formatted.charAt(0).toUpperCase() + formatted.slice(1);
          dayNum = parts[2] || "--";
          monthShort = dateObj.toLocaleString('es-AR', { month: 'short' }).toUpperCase().replace('.', '');
        }
      }
    } catch (e) {}

    return `
      <div class="appt-premium-card ${app.status === 'confirmed' || app.status === 'confirmado' ? 'is-confirmed' : ''} animate-up">
        <div class="card-glass-glow" style="background: radial-gradient(circle at 50% -20%, ${status.color}22 0%, transparent 70%);"></div>
        <div class="appt-card-header">
          <div class="appt-status-badge ${status.class}">
            <div class="pulse-icon"><i class="material-icons">${status.icon}</i></div>
            <div class="status-texts">
              <span class="status-main">${status.label}</span>
              <span class="status-sub">${status.sub}</span>
            </div>
          </div>
          <div class="appt-price-tag">
            ${app.hasDiscount ? `<span class="appt-old-price">${Number(app.originalPrice).toLocaleString('es-AR')}</span>` : ''}
            <span class="currency">$</span>
            <span class="amount">${app.totalPrice?.toLocaleString('es-AR') || '0'}</span>
            ${app.hasDiscount ? `<span class="appt-disc-pill">-${app.discountPercent}%</span>` : ''}
          </div>
        </div>
        <div class="appt-card-body">
          <div class="appt-info-main">
            <div class="calendar-leaf">
              <div class="leaf-header">${monthShort}</div>
              <div class="leaf-body">${dayNum}</div>
            </div>
            <div class="appt-details-text">
              <h4 class="service-name">${app.service || 'Servicio'}</h4>
              <div class="meta-pills">
                <span class="meta-pill"><i class="material-icons">person</i> ${app.professional || 'Personal'}</span>
                <span class="meta-pill"><i class="material-icons">schedule</i> ${app.time === 'Hoy' ? 'No requiere' : (app.time || '--:--') + ' hs'}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="appt-card-footer">
          <div class="full-date-label"><i class="material-icons">event</i> ${displayDate}</div>
          <div class="action-row">
            ${app.status !== 'cancelado' ? `<button class="btn-icon-text danger" onclick="alert('Consulta con administración para cancelar.')"><i class="material-icons">cancel</i></button>` : ''}
            <button class="btn-icon-text info" onclick="alert('Detalles: ${app.service}')"><i class="material-icons">visibility</i></button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  renderApptPagination(totalPages);
}

function renderLastVisit() {
  const container = document.getElementById('last-visit-container');
  if (!container) return;

  let targetAppt = null;
  const hasHistory = allPastAppointments && allPastAppointments.length > 0;

  if (hasHistory) {
     if (selectedLastVisitCategory === 'Todas') {
        targetAppt = allPastAppointments[0];
     } else {
        const sel = selectedLastVisitCategory.toLowerCase();
        
        const filtered = allPastAppointments.filter(a => {
           const cat = (a.category || '').toLowerCase();
           const srv = (a.service || '').toLowerCase();
           
           // A. Coincidencia directa por categoría (para turnos nuevos)
           if (cat === sel) return true;
           
           // B. Coincidencia por palabras clave (para turnos viejos sin categoría)
           if (sel === 'uñas' && (srv.includes('capping') || srv.includes('semi') || srv.includes('esculpid') || srv.includes('manos') || srv.includes('jely'))) return true;
           if (sel === 'masajes' && (srv.includes('masaje') || srv.includes('reduc') || srv.includes('drenaje') || srv.includes('descon') || srv.includes('vacum'))) return true;
           if (sel === 'peluquería' && (srv.includes('corte') || srv.includes('lavado') || srv.includes('color') || srv.includes('mech') || srv.includes('balayage') || srv.includes('alisado'))) return true;
           if (sel === 'sol pleno' && (srv.includes('sol pleno') || srv.includes('cuerpo completo') || srv.includes('rostro'))) return true;
           if (sel === 'cejas y pestañas' && (srv.includes('ceja') || srv.includes('pestaña') || srv.includes('lifting') || srv.includes('volumen'))) return true;
           if (sel === 'cosmetología' && (srv.includes('facial') || srv.includes('limpieza') || srv.includes('dermapen') || srv.includes('acné') || srv.includes('peeling'))) return true;
           if (sel === 'depilación láser' && (srv.includes('láser') || srv.includes('laser'))) return true;
           
           return false;
        });
        if (filtered.length > 0) targetAppt = filtered[0];
     }
  }

  let innerContent = '';

  if (targetAppt) {
    const visitDate = new Date(targetAppt.date + "T12:00:00");
    const now = new Date();
    const diffTime = Math.abs(now - visitDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let timeAgo = `hace ${diffDays} días`;
    if (diffDays === 0) timeAgo = 'hoy mismo';
    else if (diffDays === 1) timeAgo = 'ayer';
    else if (diffDays > 30) {
      const months = Math.floor(diffDays / 30);
      timeAgo = `hace ${months} mes${months > 1 ? 'es' : ''}`;
    }

    const cat = targetAppt.category || '';
    const title = targetAppt.service || 'tu turno';
    const prof = targetAppt.professional || 'nuestro staff';

    let icon = 'auto_awesome';
    if (cat.toLowerCase().includes('uña')) icon = 'back_hand';
    else if (cat.toLowerCase().includes('peluqu')) icon = 'content_cut';
    else if (cat.toLowerCase().includes('masaje') || cat.toLowerCase().includes('holistic')) icon = 'spa';
    else if (cat.toLowerCase().includes('laser') || cat.toLowerCase().includes('láser')) icon = 'flare';

    innerContent = `
      <div class="lv-icon"><i class="material-icons">${icon}</i></div>
      <div class="lv-content">
        <span class="lv-badge">Recuerdo de tu última visita</span>
        <p class="lv-text">Disfrutaste de <strong>${title}</strong> con ${prof}, ${timeAgo}.</p>
        <a href="#services" class="lv-link">¿Volvemos a agendar? <i class="material-icons" style="font-size: 16px;">arrow_forward</i></a>
      </div>
    `;
  } else {
    innerContent = `
      <div class="lv-icon" style="background: #f8fafc; color: #94a3b8;"><i class="material-icons">search_off</i></div>
      <div class="lv-content">
        <span class="lv-badge" style="color: #94a3b8;">Sin visitas registradas</span>
        <p class="lv-text" style="color: #64748b;">Todavía no te realizaste servicios de <strong>${selectedLastVisitCategory}</strong>.</p>
        <a href="#services" class="lv-link">¡Animate a probarlo ahora! <i class="material-icons" style="font-size: 16px;">arrow_forward</i></a>
      </div>
    `;
  }

  const dropdownHtml = `
    <div class="premium-custom-dropdown" onclick="window.toggleLVDropdown(event)">
       <div class="dropdown-selected-display">
          <span class="ds-text">${selectedLastVisitCategory}</span>
          <i class="material-icons" id="lv-dropdown-icon">expand_more</i>
       </div>
       <ul class="dropdown-options-list" id="lv-dropdown-menu">
         ${ALL_STORE_CATEGORIES.map(c => `
           <li class="${selectedLastVisitCategory === c ? 'active' : ''}" onclick="window.setLVCategory('${c}', event)">${c}</li>
         `).join('')}
       </ul>
    </div>
  `;

  container.innerHTML = `
    <div class="last-visit-wrapper animate-up" style="margin-bottom: 25px; position: relative; z-index: 100;">
      <div style="margin-bottom: 10px; font-size: 0.85rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Filtrar Historial:</div>
      ${dropdownHtml}
      <div class="last-visit-pop" style="margin-bottom: 0;">
        ${innerContent}
      </div>
    </div>
  `;
}

function renderGiftCardsGrid() {
  const container = document.getElementById('gc-grid-container');
  if (!container) return;

  const gcBadge = document.getElementById('gc-count-badge');
  if (gcBadge) gcBadge.textContent = allUserGiftCards.length;

  if (allUserGiftCards.length === 0) {
    container.innerHTML = `
      <div class="appointments-empty-premium animate-fade" style="padding: 30px; box-shadow: none; border: 1px dashed #e2e8f0; text-align: center;">
        <p style="margin: 0; color: #64748b; font-size: 1rem;">Aún no tenés Gift Cards compradas.</p>
      </div>`;
    return;
  }

  container.innerHTML = allUserGiftCards.map(app => {
    const createdAt = app.createdAt ? new Date(app.createdAt) : null;
    const expiresAt = createdAt ? new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000) : null;
    const isExpired = expiresAt ? (new Date() > expiresAt) : false;
    const daysLeft = expiresAt ? Math.ceil((expiresAt - new Date()) / (1000 * 60 * 60 * 24)) : null;

    let statusLabel = 'DISPONIBLE';
    let statusBg = '#fef9c3';
    let statusColor = '#a16207';
    if (app.giftCardDetails.isRedeemed) {
      statusLabel = 'CANJEADA';
      statusBg = '#dcfce7';
      statusColor = '#166534';
    } else if (isExpired) {
      statusLabel = 'EXPIRADA';
      statusBg = '#fee2e2';
      statusColor = '#b91c1c';
    }

    return `
    <div class="gc-premium-card animate-up">
      <div style="position: absolute; top: -20px; right: -20px; width: 100px; height: 100px; background: radial-gradient(circle, #fef08a 0%, transparent 70%); opacity: 0.5;"></div>
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <i class="material-icons" style="font-size: 32px; color: #ca8a04;">redeem</i>
          <h3 style="margin: 0; font-size: 1.4rem; font-weight: 700; color: #1e293b;">GIFT CARD</h3>
        </div>
        <span class="gc-status-badge" style="background: ${statusBg}; color: ${statusColor};">
          ${statusLabel}
        </span>
      </div>

      <div style="background: rgba(255,255,255,0.8); border-radius: 12px; padding: 20px; margin-bottom: 20px; text-align: center; border: 1px dashed #fde047; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
        <p style="margin: 0; font-size: 0.8rem; color: #713f12; text-transform: uppercase; letter-spacing: 2px; font-weight: 600;">Código de Canje</p>
        <div style="font-family: 'Outfit', sans-serif; font-size: 1.8rem; font-weight: 800; color: #000; letter-spacing: 4px; margin-top: 10px;">
          ${app.giftCardDetails.code}
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px; font-size: 0.95rem; color: #475569;">
        <div style="display: flex; gap: 10px;"><strong style="color: #1e293b; min-width: 50px;">De:</strong> <span>${app.giftCardDetails.sender || 'StudioByLo'}</span></div>
        <div style="display: flex; gap: 10px;"><strong style="color: #1e293b; min-width: 50px;">Para:</strong> <span>${app.giftCardDetails.recipient}</span></div>
        ${app.giftCardDetails.message ? `<div style="display: flex; gap: 10px; margin-top: 10px; padding-top: 10px; border-top: 1px solid #f1f5f9;"><strong style="color: #1e293b; min-width: 50px;">Nota:</strong> <span style="font-style: italic; color: #64748b;">"${app.giftCardDetails.message}"</span></div>` : ''}
      </div>

      <div style="margin-top: 25px; text-align: center; border-top: 1px solid #fef08a; padding-top: 15px;">
        ${!app.giftCardDetails.isRedeemed && expiresAt ? `
          <p style="margin: 0 0 6px; font-size: 0.85rem; font-weight: 700; color: ${isExpired ? '#b91c1c' : (daysLeft <= 5 ? '#b45309' : '#713f12')};">
            ${isExpired ? `Venció el ${expiresAt.toLocaleDateString('es-AR')}` : `Válida hasta el ${expiresAt.toLocaleDateString('es-AR')} (${daysLeft} día${daysLeft === 1 ? '' : 's'} restante${daysLeft === 1 ? '' : 's'})`}
          </p>
        ` : ''}
        <p style="margin: 0; font-size: 0.85rem; color: ${app.giftCardDetails.isRedeemed ? '#166534' : '#94a3b8'}; font-weight: 500;">
          ${app.giftCardDetails.isRedeemed ? 'Esta tarjeta ya ha sido utilizada.' : (isExpired ? 'Esta Gift Card venció y ya no puede canjearse.' : 'Presentá este código en recepción para canjear.')}
        </p>
      </div>
    </div>
  `;
  }).join('');
}

function renderApptPagination(totalPages) {
  const container = document.getElementById('appt-pagination');
  if (!container || totalPages <= 1) {
    if (container) container.innerHTML = '';
    return;
  }

  let html = `
    <button class="page-btn nav-btn ${apptCurrentPage === 1 ? 'disabled' : ''}" 
            onclick="${apptCurrentPage > 1 ? `window.setApptPage(${apptCurrentPage - 1})` : ''}">
      <i class="material-icons">chevron_left</i>
    </button>
  `;

  const maxVisiblePages = 5;
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="page-btn ${i === apptCurrentPage ? 'active' : ''}" onclick="window.setApptPage(${i})">${i}</button>`;
    }
  } else {
    // Logic for ellipses like the image 1 2 ... 11
    if (apptCurrentPage <= 3) {
      for (let i = 1; i <= 4; i++) {
        html += `<button class="page-btn ${i === apptCurrentPage ? 'active' : ''}" onclick="window.setApptPage(${i})">${i}</button>`;
      }
      html += `<span class="page-dots">...</span>`;
      html += `<button class="page-btn" onclick="window.setApptPage(${totalPages})">${totalPages}</button>`;
    } else if (apptCurrentPage >= totalPages - 2) {
      html += `<button class="page-btn" onclick="window.setApptPage(1)">1</button>`;
      html += `<span class="page-dots">...</span>`;
      for (let i = totalPages - 3; i <= totalPages; i++) {
        html += `<button class="page-btn ${i === apptCurrentPage ? 'active' : ''}" onclick="window.setApptPage(${i})">${i}</button>`;
      }
    } else {
      html += `<button class="page-btn" onclick="window.setApptPage(1)">1</button>`;
      html += `<span class="page-dots">...</span>`;
      html += `<button class="page-btn active" onclick="window.setApptPage(${apptCurrentPage})">${apptCurrentPage}</button>`;
      html += `<span class="page-dots">...</span>`;
      html += `<button class="page-btn" onclick="window.setApptPage(${totalPages})">${totalPages}</button>`;
    }
  }

  html += `
    <button class="page-btn nav-btn ${apptCurrentPage === totalPages ? 'disabled' : ''}" 
            onclick="${apptCurrentPage < totalPages ? `window.setApptPage(${apptCurrentPage + 1})` : ''}">
      <i class="material-icons">chevron_right</i>
    </button>
  `;

  container.innerHTML = html;
}

// Global hook for page changes
window.setApptPage = (p) => {
  apptCurrentPage = p;
  renderApptGrid();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.toggleGiftCards = () => {
  const drawer = document.getElementById('gc-expandable-section');
  if (drawer) drawer.classList.toggle('gc-drawer-open');
};

// Event listener to trigger real-time DB mounting after view is injected
document.addEventListener('view-rendered', (e) => {
  // If we leave the view, shut down real-time listener to save memory
  if (e.detail.view !== 'appointments' && activeUnsubscribe) {
    activeUnsubscribe();
    activeUnsubscribe = null;
  }

  if (e.detail.view === 'appointments') {
    apptCurrentPage = 1;
    const user = getCurrentUser();
    if (!user) return;
    
    if (activeUnsubscribe) activeUnsubscribe();
    
    // Attach real-time listener exactly here
    activeUnsubscribe = subscribeToUserAppointments(user.uid, (appointments) => {
      // Array is mapped and maintained globally immediately before re-rendering visually    
      const processed = processAppointments(appointments);
      allUserAppointments = processed.appointments;
      allUserGiftCards = processed.giftCards;
      allPastAppointments = processed.pastAppts;

      renderLastVisit();
      renderApptGrid();
      renderGiftCardsGrid();
    });
  }
});
