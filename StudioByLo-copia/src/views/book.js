import { getProfessionals, getServices } from '../firebase.js';
import { discountInfo, money } from '../pricing.js';
import { advanceLabel } from '../advance.js';

export default async function BookView() {
  const cart = window.cart || [];

  // Carga dinámica de profesionales activos desde la DB
  const activeProfs = await getProfessionals();
  const activeProfNames = activeProfs.map(p => p.name);

  // Duración y excepciones por profesional siempre desde el catálogo actual (el carrito puede
  // venir guardado de antes), para que la duración que se muestra al elegir profesional sea la real.
  const liveServices = await getServices();
  cart.forEach(item => {
    const live = liveServices.find(s => (item.id && s.id === item.id) || s.title === item.title);
    if (live) {
      item.duration = live.duration;
      item.profDurations = live.profDurations || null;
      if (live.price !== undefined) item.price = live.price;
      item.discount = Number(live.discount) || 0;
      item.allowSameDay = live.allowSameDay !== false;
      item.minAdvanceDays = live.minAdvanceDays;
      item.advanceFromNextWeek = live.advanceFromNextWeek === true;
      if (live.category) item.category = live.category;
    }
  });

  cart.forEach(item => {
    // JERARQUÍA DE PROFESIONAL:
    // 1. Si ya tiene uno seleccionado por el usuario, se valida que siga activo.
    // 2. Se cruza la CATEGORÍA del servicio con categoriesAssigned de los profesionales activos.
    //    Esto ignora el array estático item.professionals para reflejar la DB en tiempo real.
    // 3. Si no hay ninguno válido → SIN_ASIGNAR.

    // Re-validar selección previa: si el prof seleccionado ya no está activo, lo limpiamos
    if (item.selectedProf && item.selectedProf !== 'SIN_ASIGNAR' && !activeProfNames.includes(item.selectedProf)) {
      item.selectedProf = null;
    }

    if (!item.selectedProf) {
      // Filtrar estrictamente sobre el array 'professionals' del servicio específico
      const validProfs = Array.isArray(item.professionals) 
        ? item.professionals.filter(p => activeProfNames.includes(p)) 
        : [];

      if (validProfs.length > 0) {
        // Default inteligente: si es categoría "Uñas" y Lorena está disponible, preseleccionarla.
        // SOLO en la inicialización (cuando selectedProf es null/undefined), nunca sobreescribimos
        // una elección activa del usuario.
        if (item.category === 'Uñas' && validProfs.includes('Lorena')) {
          item.selectedProf = 'Lorena';
        } else {
          item.selectedProf = validProfs[0];
        }
      } else {
        // Ningún profesional asignado al servicio está activo
        item.selectedProf = 'SIN_ASIGNAR';
      }
    }
  });

  if (cart.length === 0 && !window.lastBookingSuccess) {
    return `
      <div class="container text-center mt-5 mb-5" style="padding: 60px 20px;">
        <i class="material-icons" style="font-size: 4rem; color: #ccc;">remove_shopping_cart</i>
        <h2 class="mt-3">Tu carrito está vacío</h2>
        <p class="text-muted">Aún no has seleccionado ningún servicio para tu turno.</p>
        <a href="#services" class="btn btn-primary mt-3">Ver Servicios</a>
      </div>
    `;
  }

  const getDisplayDuration = (item) => {
    const prof = item.selectedProf || 'Maritza';
    const cat = (item.category || '').toLowerCase();

    if (item.title && item.title.toLowerCase().includes('basic semipermanente') && prof === 'Lorena') {
      return '30m';
    }
    if (item.profDurations && item.profDurations[prof]) {
      const m = item.profDurations[prof];
      if (m === 60) return '1h';
      if (m > 60) return Math.floor(m/60) + 'h ' + (m%60 > 0 ? (m%60)+'m' : '');
      return m + 'm';
    }
    return item.duration || 'Estimado';
  };

  const cartHtml = cart.map((item, index) => {
    const isNailService = item.category?.toLowerCase().includes('uña') || item.title?.toLowerCase().includes('esculpidas') || item.title?.toLowerCase().includes('esmaltado');
    
    let profSelectHtml = '';

    if (item.selectedProf === 'SIN_ASIGNAR') {
      profSelectHtml = `
        <div class="premium-prof-select-wrapper needs-attention calm" style="opacity: 0.7; pointer-events: none; margin-top: 8px;">
          <i class="material-icons" style="font-size: 18px; color: #ef4444;">error_outline</i>
          <span class="premium-prof-label" style="color: #ef4444;">Atención:</span>
          <select class="premium-prof-select prof-select" disabled style="color: #ef4444;">
            <option>Sin profesionales asignados</option>
          </select>
        </div>
      `;
    } else {
      // Filtrado dinámico estrictamente usando el array professionals del servicio específico
      const filteredProfs = Array.isArray(item.professionals)
        ? item.professionals.filter(p => activeProfNames.includes(p))
        : [];

      if (filteredProfs.length > 1) {
        // Usamos item.selectedProf tal cual — ya fue asignado en la fase de inicialización
        // y respeta cualquier cambio posterior del usuario. NO sobreescribimos aquí.
        const defaultProf = item.selectedProf;

        profSelectHtml = `
          <div class="book-prof-alert-wrapper">
            <div class="premium-prof-select-wrapper needs-attention" id="prof-wrapper-${index}">
              <i class="material-icons" style="font-size: 18px;">person_outline</i>
              <span class="premium-prof-label">Atención:</span>
              <select class="premium-prof-select prof-select" data-cart-index="${index}">
                ${filteredProfs.map(p =>
                   `<option value="${p}" ${defaultProf === p ? 'selected' : ''}>${p}</option>`
                ).join('')}
              </select>
              <i class="material-icons" style="font-size: 16px; color: #94a3b8; margin-left: 4px;">expand_more</i>
            </div>
            <div class="book-prof-ux-alert" id="prof-alert-${index}">
              <i class="material-icons" style="font-size: 15px;">touch_app</i>
              <span>¡Elegí con quién atenderte!</span>
            </div>
          </div>
        `;
      } else if (filteredProfs.length === 1) {
        profSelectHtml = `
          <span class="meta-tag">
            <i class="material-icons">person</i>
            <span>Con ${filteredProfs[0]}</span>
          </span>
        `;
      } else {
        // Sin profesionales activos para este servicio específico
        profSelectHtml = `
          <div class="premium-prof-select-wrapper needs-attention calm" style="opacity: 0.7; pointer-events: none; margin-top: 8px;">
            <i class="material-icons" style="font-size: 18px; color: #ef4444;">error_outline</i>
            <span class="premium-prof-label" style="color: #ef4444;">Atención:</span>
            <select class="premium-prof-select prof-select" disabled style="color: #ef4444;">
              <option>Sin profesionales asignados</option>
            </select>
          </div>
        `;
      }
    }

    return `
    <div class="cart-item-premium animate-fade">
      <div class="cart-item-main">
        <div class="cart-item-info">
          <div class="cart-item-title-row">
            <strong class="cart-item-title">${item.title}</strong>
            <button type="button" class="btn-remove-item" onclick="window.removeFromCart(${index})" title="Eliminar">
              <i class="material-icons">delete_outline</i>
            </button>
          </div>
          <div class="cart-item-meta">
            <span class="meta-tag"><i class="material-icons">schedule</i> ${getDisplayDuration(item)}</span>
            <span class="meta-tag"><i class="material-icons">sell</i> ${item.category}</span>
            </div>
          ${advanceLabel(item) ? `<div class="cart-advance-note"><i class="material-icons">event_busy</i> ${advanceLabel(item)}</div>` : ''}
          ${profSelectHtml}
          ${isNailService ? `
            <div class="nail-notice animate-fade">
              <i class="material-icons text-warning">info</i>
              <span>Cualquier decoración se cobra por uña ($2.400) y se abona en el local.</span>
            </div>
          ` : ''}
        </div>
        ${(() => {
          const d = discountInfo(item);
          return d.hasDiscount ? `
            <div class="cart-item-price has-discount">
              <span class="cip-badge">-${d.pct}%</span>
              <span class="cip-old">${money(d.price)}</span>
              <span class="cip-new">${money(d.final)}</span>
              <span class="cip-save"><i class="material-icons">savings</i> Ahorrás ${money(d.saving)}</span>
            </div>` : `<div class="cart-item-price">${money(d.price)}</div>`;
        })()}
      </div>
    </div>
    `;
  }).join('');

  const total = cart.reduce((sum, i) => sum + discountInfo(i).final, 0);
  const totalSaving = cart.reduce((sum, i) => sum + discountInfo(i).saving, 0);
  const totalFormatted = money(total);
  const savingHtml = totalSaving > 0
    ? `<div class="total-saving"><i class="material-icons">celebration</i> ¡Con tus ofertas ahorrás <strong>${money(totalSaving)}</strong>!</div>`
    : '';

  const schedulableItems = cart.map((item, index) => {
    // Usamos el profesional ya calculado/seleccionado en el primer loop o por el usuario
    const prof = item.selectedProf || 'SIN_ASIGNAR';
    return { ...item, originalIndex: index, assignedProf: prof };
  }).filter(i => !(i.isGiftCard) && !(i.title||'').toLowerCase().includes('gift card'));

  const calendarSchedulesHtml = schedulableItems.map((item, stepIndex) => {
    return `
      <div class="book-step-content" id="book-step-${stepIndex + 2}" style="display: none;">
        <h3 class="mb-3 text-center" style="color: var(--color-primary);">Paso ${stepIndex + 2}: ${item.title}</h3>
        <p class="text-muted text-center mb-4" style="font-size: 0.9rem;">Seleccioná la fecha y hora exclusiva para este servicio.</p>
        
        <div class="prof-booking-card animate-up" style="border: 1px solid #eee; border-radius: 16px; padding: 20px; background: #fff; margin-bottom: 20px;">
          <div class="prof-card-header" style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
            <div class="prof-avatar-small" style="width: 45px; height: 45px; border-radius: 50%; background: var(--color-bg-light); display: flex; align-items: center; justify-content: center; color: var(--color-primary);"><i class="material-icons">person</i></div>
            <div class="prof-header-info">
              <h4 style="margin:0; font-size: 1.1rem;">Atención con: <strong>${item.assignedProf}</strong></h4>
              <p style="margin:0; font-size: 0.85rem; color: #666;">Servicio: ${item.title}</p>
            </div>
          </div>

          <div class="form-group mb-4">
            <label style="display: block; font-weight: 600; margin-bottom: 10px; color: #333;">Seleccioná Fecha</label>
            <div class="custom-calendar-container" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}">
              <div class="calendar-header">
                <button type="button" class="btn-icon calendar-prev" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}"><i class="material-icons">chevron_left</i></button>
                <div style="text-align: center;">
                  <h6 class="calendar-month-year" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}" style="margin-bottom: 5px;">-</h6>
                </div>
                <button type="button" class="btn-icon calendar-next" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}"><i class="material-icons">chevron_right</i></button>
              </div>
              <div class="calendar-grid-header">
                <span>Dom</span><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span>
              </div>
              <div class="calendar-grid-days" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}"></div>
            </div>
            <input type="hidden" class="form-control prof-date-input" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}" required />
          </div>

          <div class="form-group mb-2">
            <label style="display: block; font-weight: 600; margin-bottom: 10px; color: #333;">Horarios Disponibles</label>
            <div class="time-slots-grid prof-time-slots" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}">
              <!-- Dynamic slots driven by JS -->
            </div>
            <input type="hidden" class="form-control prof-time-input" data-cart-id="${item.originalIndex}" data-prof="${item.assignedProf}" required />
          </div>
        </div>

        <div class="profile-actions" style="display:flex; gap:16px; margin-top: 24px;">
           <button type="button" class="btn btn-secondary prev-step-btn" data-target="${stepIndex + 1}" style="flex:1; border-radius:12px; font-weight:600;">Atrás</button>
           <button type="button" class="btn-luxury-black next-step-btn-validate" data-target="${stepIndex + 3}" style="flex:1; height: 50px;">
             ${stepIndex === schedulableItems.length - 1 ? 'Siguiente: Resumen' : 'Siguiente Servicio'}
           </button>
        </div>
      </div>
    `;
  }).join('');

  const summaryProfHtml = schedulableItems.map(item => `
    <div class="summary-row" style="margin-top: 8px; padding-bottom: 8px; border-bottom: 1px dashed #eee;">
      <div style="font-weight:600; font-size: 0.95rem; color: var(--color-primary);">${item.title} <span style="color: #666;">(${discountInfo(item).hasDiscount ? `<s style="color:#94a3b8;">${money(item.price)}</s> <b style="color:#ef4444;">${money(discountInfo(item).final)}</b> · -${discountInfo(item).pct}%` : money(item.price)})</span></div>
      <div style="font-size: 0.85rem; color: #666;">Con ${item.assignedProf}</div>
      <div class="summary-value text-end" id="summary-datetime-cart-${item.originalIndex}" style="font-size: 0.95rem; font-weight: 600; margin-top: 5px;">-</div>
    </div>
  `).join('');

  return `
    <style>
      /* =============================================
         SELECT WRAPPER BASE
      ============================================= */
      .premium-prof-select-wrapper {
        display: inline-flex;
        align-items: center;
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 12px;
        padding: 6px 14px;
        transition: border-color 0.3s ease, box-shadow 0.3s ease, background 0.3s ease;
      }
      .premium-prof-select-wrapper:focus-within,
      .premium-prof-select-wrapper:hover {
        border-color: #cbd5e1;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
        background: #ffffff;
      }
      .premium-prof-select-wrapper i {
        color: #64748b;
        margin-right: 6px;
      }
      .premium-prof-label {
        font-size: 0.85rem;
        color: #64748b;
        font-weight: 500;
        margin-right: 6px;
      }
      .premium-prof-select {
        border: none;
        background: transparent;
        font-size: 0.95rem;
        font-weight: 700;
        color: #1e293b;
        font-family: var(--font-primary, sans-serif);
        outline: none;
        cursor: pointer;
        padding-right: 5px;
        appearance: none;
        -webkit-appearance: none;
      }

      /* =============================================
         GLOW PULSANTE (delicado, no agresivo)
      ============================================= */
      @keyframes glow-pulse {
        0%, 100% {
          box-shadow: 0 0 0 0 rgba(251, 146, 60, 0);
          border-color: #e2e8f0;
        }
        50% {
          box-shadow: 0 0 0 4px rgba(251, 146, 60, 0.18),
                      0 2px 12px rgba(251, 146, 60, 0.12);
          border-color: #fdba74;
        }
      }
      .premium-prof-select-wrapper.needs-attention {
        animation: glow-pulse 2.2s ease-in-out infinite;
      }
      .premium-prof-select-wrapper.needs-attention.calm {
        animation: none;
        border-color: #e2e8f0;
        box-shadow: none;
      }

      /* =============================================
         WRAPPER RESPONSIVE (desktop: fila | mobile: columna)
      ============================================= */
      .book-prof-alert-wrapper {
        display: flex;
        align-items: center;
        flex-wrap: nowrap;      /* desktop: mismo renglón */
        gap: 0;
        margin-top: 12px;
      }

      /* =============================================
         ALERTA PREMIUM BASE
      ============================================= */
      @keyframes float-x {
        0%, 100% { transform: translateX(0px);  }
        50%       { transform: translateX(5px);  }
      }
      @keyframes float-y {
        0%, 100% { transform: translateY(0px);  }
        50%       { transform: translateY(4px);  }
      }

      .book-prof-ux-alert {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        /* Degradado ámbar suave — elegante, no agresivo */
        background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
        color: #92400e;
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 0.01em;
        padding: 7px 14px 7px 16px;
        border-radius: 20px;
        border: 1.5px solid #fed7aa;
        cursor: default;
        white-space: nowrap;
        /* Sombra difuminada suave */
        box-shadow:
          0 10px 25px rgba(234, 88, 12, 0.12),
          0  2px  8px rgba(234, 88, 12, 0.08);
        /* Transiciones para el dismiss */
        transition: opacity 0.45s ease, transform 0.45s ease;
      }

      /* =============================================
         DESKTOP (≥ 768px): flecha apunta ← hacia el select
         Alerta a la derecha del select, flota en X
      ============================================= */
      @media (min-width: 768px) {
        .book-prof-alert-wrapper {
          flex-wrap: nowrap;
          align-items: center;
        }

        .book-prof-ux-alert {
          margin-left: 14px;
          animation: float-x 2.4s ease-in-out infinite;
        }

        /* Flecha ← apunta hacia el select (izquierda del globo) */
        .book-prof-ux-alert::before {
          content: '';
          position: absolute;
          left: -9px;
          top: 50%;
          transform: translateY(-50%);
          border-width: 7px 9px 7px 0;
          border-style: solid;
          border-color: transparent #fed7aa transparent transparent;
        }
        /* Capa interior de la flecha (relleno del gradiente) */
        .book-prof-ux-alert::after {
          content: '';
          position: absolute;
          left: -7px;
          top: 50%;
          transform: translateY(-50%);
          border-width: 6px 8px 6px 0;
          border-style: solid;
          border-color: transparent #fff7ed transparent transparent;
        }

        /* Dismiss en desktop: fade + slide derecha */
        .book-prof-ux-alert.hidden {
          opacity: 0;
          transform: translateX(8px);
          pointer-events: none;
          animation: none;
        }
      }

      /* =============================================
         MOBILE (< 768px): flecha apunta ↑ hacia el select
         Alerta debajo del select, flota en Y
      ============================================= */
      @media (max-width: 767px) {
        .book-prof-alert-wrapper {
          flex-wrap: wrap;          /* la alerta cae a la línea de abajo */
          align-items: flex-start;
          gap: 0;
        }

        .book-prof-ux-alert {
          margin-left: 0;
          margin-top: 10px;
          animation: float-y 2.4s ease-in-out infinite;
        }

        /* Flecha ↑ apunta hacia el select (arriba del globo) */
        .book-prof-ux-alert::before {
          content: '';
          position: absolute;
          top: -9px;
          left: 18px;
          transform: none;
          border-width: 0 7px 9px 7px;
          border-style: solid;
          border-color: transparent transparent #fed7aa transparent;
        }
        .book-prof-ux-alert::after {
          content: '';
          position: absolute;
          top: -7px;
          left: 19px;
          transform: none;
          border-width: 0 6px 8px 6px;
          border-style: solid;
          border-color: transparent transparent #fff7ed transparent;
        }

        /* Dismiss en mobile: fade + slide abajo */
        .book-prof-ux-alert.hidden {
          opacity: 0;
          transform: translateY(6px);
          pointer-events: none;
          animation: none;
        }
      }
    </style>

    <div class="container container-sm mt-4 mb-4">
      <h1 class="text-center profile-page-title">Reservar Turno</h1>
      
      <div class="book-card">
        
        <!-- Sequential dynamic Stepper -->
        <div class="book-stepper" style="overflow-x: auto; white-space: nowrap; padding-bottom: 10px; justify-content: flex-start; -webkit-overflow-scrolling: touch;">
          <div class="step active" id="step-indicator-1" style="display:inline-flex; align-items:center;">
            <div class="step-icon">1</div>
            <span>Servicios</span>
          </div>
          ${schedulableItems.map((_, i) => `
            <div class="step-divider" style="display:inline-block; width: 20px; min-width: 20px;"></div>
            <div class="step" id="step-indicator-${i + 2}" style="display:inline-flex; align-items:center;">
              <div class="step-icon">${i + 2}</div>
              <span>Turno ${i + 1}</span>
            </div>
          `).join('')}
          <div class="step-divider" style="display:inline-block; width: 20px; min-width: 20px;"></div>
          <div class="step" id="step-indicator-${schedulableItems.length + 2}" style="display:inline-flex; align-items:center;">
            <div class="step-icon">★</div>
            <span>Resumen</span>
          </div>
        </div>

        <hr class="profile-divider" style="margin-top: 10px;" />

        <form id="booking-form">
          <!-- Step 1: Resumen de Carrito -->
          <div class="book-step-content active" id="book-step-1">
            <h3 class="mb-3">Servicios Seleccionados</h3>
            
            <div class="mb-4" style="background: #fafafa; padding: 16px; border-radius: 12px; border: 1px solid #eee;">
               ${cartHtml}
               <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 16px; margin-top: 8px;">
                 <strong style="font-size: 1.1rem;">Total Estimado:</strong>
                 <strong style="font-size: 1.25rem; color: var(--color-primary);">${totalFormatted}</strong>
               </div>
               ${savingHtml}
            </div>

            ${cart.some(item => item.isGiftCard) ? `
              <div id="gift-card-details" class="mb-4 animate-up" style="background: #fff9f0; padding: 20px; border-radius: 16px; border: 1px solid #ffeeba;">
                <h4 style="color: #856404; margin-bottom: 15px;"><i class="material-icons" style="vertical-align: middle;">card_giftcard</i> Detalles de la Gift Card</h4>
                <div class="form-group">
                  <label>Para (Nombre de la persona):</label>
                  <input type="text" id="gc-recipient" class="form-control" placeholder="Ej: Maria Perez" />
                </div>
                <div class="form-group">
                  <label>De (Tu nombre):</label>
                  <input type="text" id="gc-sender" class="form-control" placeholder="Ej: Juan Garcia" />
                </div>
                <div class="form-group">
                  <label>Mensaje Personalizado (Opcional):</label>
                  <textarea id="gc-message" class="form-control" rows="3" placeholder="Escribe un mensaje para el regalo..."></textarea>
                </div>
                <div style="display:flex; align-items:flex-start; gap:8px; margin-top:15px; padding-top:15px; border-top:1px solid #ffeeba;">
                  <i class="material-icons" style="font-size:18px; color:#856404;">schedule</i>
                  <span style="font-size:0.85rem; color:#856404; line-height:1.4;">Esta Gift Card tiene una validez de <strong>30 días</strong> desde la fecha de compra para ser canjeada.</span>
                </div>
              </div>
            ` : ''}

            <div class="profile-actions" style="display:flex; justify-content:space-between; align-items:center;">
               <div style="display:flex; align-items:center; gap:15px;">
                 <a href="#services" class="btn-add-more"><i class="material-icons">add_circle_outline</i> Agregar más</a>
                 <button type="button" id="clear-cart-btn" class="btn-clear-minimal">Limpiar Carrito</button>
               </div>
               ${cart.length > 0 ? `<button type="button" class="btn-luxury-black next-step-btn" data-target="2" style="padding: 12px 45px !important; height: 50px;">Continuar <i class="material-icons" style="margin-left:8px;">arrow_forward</i></button>` : ''}
             </div>
          </div>

          <!-- Steps 2 to N: Agendamientos Individuales -->
          ${calendarSchedulesHtml}

          <!-- Last Step: Confirmar -->
          <div class="book-step-content" id="book-step-${schedulableItems.length + 2}" style="display: none;">
            <h3 class="mb-3">Resumen de Agendamiento</h3>
            
            <div class="booking-summary mb-4">
              <div style="margin-bottom: 12px; font-weight: 600; color: var(--color-text-dark); border-bottom: 2px solid #eee; padding-bottom: 8px;">Distribución de Turnos:</div>
              ${summaryProfHtml || '<div class="text-muted" style="font-style:italic;">Sólo Gift Cards (No requieren fecha)</div>'}

              <hr class="profile-divider" style="margin: 16px 0;" />
              <div class="summary-row">
                <span class="summary-label" style="font-size: 1.1rem; color: var(--color-text-dark);">Total a Pagar en Local</span>
                <span class="summary-value" style="font-size: 1.25rem; font-weight: 600; color: var(--color-primary);">${totalFormatted}</span>
              </div>
              ${savingHtml}
              <div class="terms-acceptance-banner">
                  <div class="checkbox-wrapper">
                    <input type="checkbox" id="terms-check" />
                  </div>
                  <div class="terms-text">
                    Leído y aceptado los <a href="#" id="view-terms-link">Términos y Condiciones</a> de Studio By Lo para garantizar un servicio de excelencia.
                  </div>
              </div>

            <div class="profile-actions" style="display:flex; gap:16px;">
               <button type="button" class="btn btn-secondary prev-step-btn" data-target="${schedulableItems.length + 1}" style="flex:1; border-radius:12px; font-weight:600;">Atrás</button>
               <button type="button" class="btn-luxury-black submit-booking-btn" style="flex:2; height: 55px; font-size: 1.1rem;">Confirmar Reserva y Pagar</button>
            </div>
          </div>

        </form>

        <!-- Success Message -->
        <div id="book-success" class="booking-success-view animate-fade" style="display: ${window.lastBookingSuccess ? 'block' : 'none'};">
          <div class="success-card-premium">
            <div class="success-icon-box">
              <i class="material-icons">check_circle</i>
            </div>
            <h2 class="premium-title">¡Reserva Confirmada!</h2>
            <p class="success-message">Tu turno ha sido agendado con éxito. Te enviamos un correo con los detalles.</p>
            
            ${window.lastGeneratedGC ? `
              <div class="gc-success-box animate-slide-up">
                <div class="gc-header">
                  <i class="material-icons">redeem</i>
                  <span>Tu Gift Card está lista</span>
                </div>
                <div class="gc-code-display">
                  <span class="gc-label">CÓDIGO ÚNICO:</span>
                  <div class="gc-code-row">
                    <strong id="gc-final-code">${window.lastGeneratedGC.code}</strong>
                    <button type="button" class="btn-copy-gc" onclick="window.copyGCCode('${window.lastGeneratedGC.code}')">
                      <i class="material-icons">content_copy</i>
                    </button>
                  </div>
                </div>
                <div class="gc-details-mini">
                  <p><strong>Para:</strong> ${window.lastGeneratedGC.recipient}</p>
                  <p><strong>De:</strong> ${window.lastGeneratedGC.sender}</p>
                </div>
                <p class="gc-instruction">Cualquier servicio que esté en la Gift Card queda 100% pago.</p>
              </div>
            ` : ''}

            <div class="success-actions" style="display: flex; flex-direction: column; gap: 12px; margin-top: 30px;">
              <a href="#appointments" class="btn-premium-auth">Ver mis Turnos</a>
              <a href="#home" class="btn-outline-premium" style="text-decoration:none; color:#1a1a1a; font-weight:600; padding:12px; border:1px solid #eee; border-radius:12px;">Volver al Inicio</a>
            </div>
          </div>
        </div>

      </div>

      <!-- Terms & Conditions Modal -->
      <div id="terms-modal" class="emp-modal-overlay">
        <div class="emp-modal-card">
          <div class="modal-header">
            <h2>Políticas de Reservas</h2>
            <button class="modal-close" id="close-terms-btn"><i class="material-icons">close</i></button>
          </div>
          <div class="modal-body">
            <div class="policy-group">
              
              <div class="policy-item">
                <div class="policy-icon-box"><i class="material-icons">account_balance_wallet</i></div>
                <div class="policy-content">
                  <h4>Reserva y Seña</h4>
                  <p>Las reservas se confirman únicamente con una seña de <strong>$8.000</strong>. Este monto se descuenta del total del servicio el día del turno.</p>
                </div>
              </div>

              <div class="policy-item">
                <div class="policy-icon-box"><i class="material-icons">event_busy</i></div>
                <div class="policy-content">
                  <h4>Cancelaciones</h4>
                  <p>Reprogramaciones con 48hs de anticipación mantienen la seña. Pasado ese tiempo, <strong>la seña se pierde sin excepción</strong>.</p>
                </div>
              </div>

              <div class="policy-item">
                <div class="policy-icon-box"><i class="material-icons">schedule</i></div>
                <div class="policy-content">
                  <h4>Puntualidad</h4>
                  <p>Se otorgan <strong>10 minutos</strong> de tolerancia. Exceder este tiempo puede significar la cancelación del turno y pérdida de la seña.</p>
                </div>
              </div>

              <div class="policy-item">
                <div class="policy-icon-box"><i class="material-icons">person_off</i></div>
                <div class="policy-content">
                  <h4>Sin acompañantes</h4>
                  <p>Por razones de espacio y seguridad, no está permitido asistir con acompañantes.</p>
                </div>
              </div>

              <div class="policy-item">
                <div class="policy-icon-box"><i class="material-icons">credit_card</i></div>
                <div class="policy-content">
                  <h4>Pagos presenciales</h4>
                  <p>Los saldos abonados en el local con tarjeta de crédito tendrán un recargo del <strong>20%</strong>. Los pagos en efectivo, débito o transferencia mantienen el valor de lista.</p>
                </div>
              </div>

              <div class="policy-item">
                <div class="policy-icon-box"><i class="material-icons">timer</i></div>
                <div class="policy-content">
                  <h4>Tiempo límite de reserva</h4>
                  <p>Una vez iniciado el proceso, disponés de <strong>15 minutos</strong> para concretar el pago de la seña. Finalizado este plazo, el turno se liberará automáticamente para otras personas.</p>
                </div>
              </div>

              <div class="policy-item">
                <div class="policy-icon-box"><i class="material-icons">done_all</i></div>
                <div class="policy-content">
                  <h4>Compromiso</h4>
                  <p>Al reservar, declaras haber leído y aceptado estas condiciones diseñadas para brindar el mejor servicio a todas nuestras clientas.</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.removeFromCart = (index) => {
  if (window.cart && window.cart[index]) {
    window.cart.splice(index, 1);
    localStorage.setItem('cart_items', JSON.stringify(window.cart));
    const appContainer = document.getElementById('app-content');
    if (appContainer) {
      import('./book.js').then(async m => {
        appContainer.innerHTML = await m.default();
        // Re-dispatch view-rendered
        document.dispatchEvent(new CustomEvent('view-rendered', { detail: { view: 'book' } }));
      });
    }
  }
};

window.copyGCCode = (code) => {
  navigator.clipboard.writeText(code).then(() => {
    window.showPremiumAlert('¡Copiado!', 'Código copiado al portapapeles', 'success');
  });
};
