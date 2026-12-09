import 'demo-ui';
import './style.css';
import './xmas.js';
import { resizeImageDataUrl } from './avatar.js';
import { pricingFields } from './pricing.js';
import { advanceInfo, earliestDate, toDateStr, advanceLabel } from './advance.js';
import { updateUserProfile, getUserProfile, createAppointment, updateAppointmentStatus, auth, onAuthStateChanged, logoutUser, updateProfile, getAllAppointments, getBlockedSchedules, getProfessionals, getCategories, getServices } from './firebase.js';

// Unregister any active service worker (useful to clear old cached projects running on localhost)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    if (registrations.length > 0) {
      for (let registration of registrations) {
        registration.unregister();
      }
      if (!sessionStorage.getItem('sw_cleared_reload')) {
        sessionStorage.setItem('sw_cleared_reload', 'true');
        window.location.reload();
      }
    }
  });
}

window.showPremiumAlert = (title, message, type = 'warning') => {
  const existingAlert = document.getElementById('premium-custom-alert');
  if (existingAlert) existingAlert.remove();

  let iconHtml = '<i class="material-icons" style="font-size: 36px;">warning</i>';
  let iconBg = '#fff3cd';
  let iconColor = '#856404';

  if (type === 'error') {
    iconHtml = '<i class="material-icons" style="font-size: 36px;">error_outline</i>';
    iconBg = '#fadbd8';
    iconColor = '#e74c3c';
  } else if (type === 'success') {
    iconHtml = '<i class="material-icons" style="font-size: 36px;">check_circle_outline</i>';
    iconBg = '#d5f5e3';
    iconColor = '#27ae60';
  } else if (type === 'info') {
    iconHtml = '<i class="material-icons" style="font-size: 36px;">info_outline</i>';
    iconBg = '#d1ecf1';
    iconColor = '#0c5460';
  }

  const alertHtml = `
    <div id="premium-custom-alert" class="pa-overlay" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.5); z-index: 9999; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px);">
      <div class="pa-card" style="background: white; padding: 40px 30px; border-radius: 20px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 25px 50px rgba(0,0,0,0.15); animation: fadeUp 0.3s ease;">
        <div class="pa-icon" data-type="${type}" style="background: ${iconBg}; width: 70px; height: 70px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: ${iconColor};">
          ${iconHtml}
        </div>
        <h3 class="pa-title" style="margin-bottom: 12px; font-family: var(--font-primary, Arial, sans-serif); color: #2c3e50; font-weight: 700; font-size: 1.4rem;">${title}</h3>
        <p style="color: #555; margin-bottom: 30px; line-height: 1.6; font-size: 1.05rem;">${message}</p>
        <button class="pa-btn" onclick="document.getElementById('premium-custom-alert').remove()" style="background: #1a1a1a; color: white; border: none; padding: 15px 30px; border-radius: 50px; font-weight: 600; cursor: pointer; width: 100%; font-size: 1.1rem; transition: background 0.3s;">Entendido</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', alertHtml);
};

window.showPremiumConfirm = (title, message, confirmText, onConfirm, type = 'danger') => {
  const existingAlert = document.getElementById('premium-custom-alert');
  if (existingAlert) existingAlert.remove();

  const isDanger = type !== 'info';
  const iconHtml = isDanger
    ? '<i class="material-icons" style="font-size: 36px;">warning</i>'
    : '<i class="material-icons" style="font-size: 36px;">help_outline</i>';
  const iconBg = isDanger ? '#fadbd8' : '#d1ecf1';
  const iconColor = isDanger ? '#e74c3c' : '#0c5460';
  const confirmBg = isDanger ? '#dc2626' : '#1a1a1a';

  const confirmHtml = `
    <div id="premium-custom-alert" class="pa-overlay" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.5); z-index: 9999; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px);">
      <div class="pa-card" style="background: white; padding: 40px 30px; border-radius: 20px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 25px 50px rgba(0,0,0,0.15); animation: fadeUp 0.3s ease;">
        <div class="pa-icon" data-type="${isDanger ? 'confirm' : 'info'}" style="background: ${iconBg}; width: 70px; height: 70px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: ${iconColor};">
          ${iconHtml}
        </div>
        <h3 class="pa-title" style="margin-bottom: 12px; font-family: var(--font-primary, Arial, sans-serif); color: #2c3e50; font-weight: 700; font-size: 1.4rem;">${title}</h3>
        <p style="color: #555; margin-bottom: 30px; line-height: 1.6; font-size: 1.05rem;">${message}</p>
        <div style="display: flex; gap: 12px;">
          <button id="premium-confirm-cancel-btn" style="flex: 1; background: #f1f5f9; color: #475569; border: none; padding: 15px; border-radius: 50px; font-weight: 600; cursor: pointer; font-size: 1.05rem; transition: background 0.3s;">Cancelar</button>
          <button id="premium-confirm-ok-btn" class="pa-btn" style="flex: 1; background: ${confirmBg}; color: white; border: none; padding: 15px; border-radius: 50px; font-weight: 600; cursor: pointer; font-size: 1.05rem; transition: background 0.3s;">${confirmText || 'Confirmar'}</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', confirmHtml);
  document.getElementById('premium-confirm-cancel-btn').onclick = () => document.getElementById('premium-custom-alert').remove();
  document.getElementById('premium-confirm-ok-btn').onclick = () => {
    document.getElementById('premium-custom-alert').remove();
    onConfirm();
  };
};

// Aviso al entrar: si la clienta tiene un turno confirmado hoy, le recordamos con quién,
// qué servicio, a qué hora y cómo llegar (piso/departamento para tocar el timbre).
const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Turnos confirmados de hoy (todo el día, sin importar la hora). El home espera esta
// promesa para decidir si muestra el aviso de mudanza o solo el del turno.
async function getTodayAppointments(user) {
  const now = new Date();
  const todayStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  const { getUserAppointments } = await import('./firebase.js');
  const all = await getUserAppointments(user.uid);
  return all.filter(a => {
    if (a.date !== todayStr || !a.time) return false;
    if (a.status !== 'confirmado' && a.status !== 'confirmed') return false;
    return !(a.giftCardDetails || a.professional === 'Gift Card');
  }).sort((a, b) => a.time.localeCompare(b.time));
}

function showTodayAppointmentReminder(todays) {
  const hash = window.location.hash.replace('#', '');
  if (hash.startsWith('admin') || hash === 'empleado') return;
  if (!todays || todays.length === 0) return;

  const movingModal = document.getElementById('moving-modal');
  if (movingModal) movingModal.remove();

  const existing = document.getElementById('today-appt-reminder');
  if (existing) existing.remove();

  const items = todays.map(a => `
    <div style="text-align: left; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px; margin-bottom: 10px;">
      <div style="font-weight: 700; color: #1e293b; font-size: 1rem;">${escapeHtml(a.service)}</div>
      <div style="color: #475569; font-size: 0.92rem; margin-top: 4px;">
        <strong>${escapeHtml(a.time)} hs</strong> · con ${escapeHtml(a.professional)}
      </div>
    </div>`).join('');

  const html = `
    <div id="today-appt-reminder" style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 9999; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px); padding: 16px;">
      <div style="position: relative; background: white; padding: 36px 26px 28px; border-radius: 20px; max-width: 420px; width: 100%; max-height: 90vh; overflow-y: auto; text-align: center; box-shadow: 0 25px 50px rgba(0,0,0,0.15); animation: fadeUp 0.3s ease;">
        <button type="button" aria-label="Cerrar" onclick="document.getElementById('today-appt-reminder').remove()" style="position: absolute; top: 12px; right: 12px; width: 36px; height: 36px; border: none; background: #f1f5f9; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #475569;">
          <i class="material-icons" style="font-size: 20px;">close</i>
        </button>
        <div style="background: #d1ecf1; color: #0c5460; width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
          <i class="material-icons" style="font-size: 34px;">event_available</i>
        </div>
        <h3 style="margin: 0 0 6px; color: #2c3e50; font-weight: 700; font-size: 1.35rem;">¡Hoy tenés turno!</h3>
        <p style="color: #64748b; margin: 0 0 18px; font-size: 0.95rem;">Te esperamos en Studio By Lo.</p>
        ${items}
        <div style="text-align: left; background: #fff9f0; border: 1px solid #ffeeba; border-radius: 14px; padding: 14px 16px; margin: 16px 0 20px; display: flex; gap: 10px; align-items: flex-start;">
          <i class="material-icons" style="color: #856404; font-size: 22px; margin-top: 1px;">location_on</i>
          <div style="font-size: 0.92rem; color: #5c4a05; line-height: 1.5;">
            <strong>Av. Nazca 867</strong><br>
            <strong>Piso 2, Departamento A</strong> — tocá el timbre al llegar.
          </div>
        </div>
        <a href="https://www.google.com/maps/search/?api=1&query=Av.+Nazca+867,+C1406AJH+Cdad.+Aut%C3%B3noma+de+Buenos+Aires" target="_blank" rel="noopener" style="display: block; background: #1a1a1a; color: white; text-decoration: none; padding: 14px; border-radius: 50px; font-weight: 600; font-size: 1rem;">Cómo llegar</a>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

// Simple Hash Router
const routes = {
  'home': () => import('./views/home.js').then(m => m.default),
  'services': () => import('./views/services.js').then(m => m.default),
  'appointments': () => import('./views/appointments.js').then(m => m.default),
  'profile': () => import('./views/profile.js').then(m => m.default),
  'book': () => import('./views/book.js').then(m => m.default),
  'login': () => import('./views/login.js').then(m => m.default),
  'admin': () => import('./views/admin.js').then(m => m.default),
  'empleado': () => import('./views/empleado.js').then(m => m.default),
};

let currentUser = null;

// Servidor de pagos (Cloud Function). Si hace rato que nadie lo usa, tarda varios segundos en arrancar;
// con un ping liviano mientras la clienta elige turno, ya está listo cuando llega a pagar.
const PAYMENT_API = 'https://demo.invalid'; // demo: el pago con Mercado Pago está simulado
let lastWarmUp = 0;
function warmUpPaymentServer() {
  if (Date.now() - lastWarmUp < 60000) return;
  lastWarmUp = Date.now();
  fetch(PAYMENT_API + '/ping', { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
}

async function updateNavbarState(user) {
  const navProfileIcon = document.querySelector('.nav-profile-icon');
  const navLinks = document.querySelector('.nav-links');

  const existingAuthBtn = document.getElementById('auth-nav-btn');
  if (existingAuthBtn) existingAuthBtn.remove();

  if (user) {
    let photo = user.photoURL;
    let isAdmin = false;
    let isEmpleado = false;
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        if (profile.photoURL) photo = profile.photoURL;
        if (profile.role === 'admin') isAdmin = true;
        if (profile.role === 'empleado') isEmpleado = true;
      }
    } catch (e) { }

    const existingAdminBtn = document.getElementById('admin-nav-btn');
    if (existingAdminBtn) existingAdminBtn.remove();

    if (navProfileIcon) {
      navProfileIcon.style.display = 'block';
      const profileBtn = navProfileIcon.querySelector('.profile-btn');
      if (profileBtn) {
        if (photo) {
          profileBtn.innerHTML = `<img src="${photo}" alt="Profile avatar" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;" onerror="this.outerHTML='<i class=\\'material-icons\\'>person</i>'">`;
          profileBtn.style.padding = '0';
          profileBtn.style.overflow = 'hidden';
        } else {
          profileBtn.innerHTML = '<i class="material-icons">person</i>';
        }
      }
    }
    const logoutBtn = document.createElement('a');
    logoutBtn.id = 'auth-nav-btn';
    logoutBtn.href = '#';
    logoutBtn.className = 'btn-pill-auth';
    logoutBtn.style.marginLeft = '20px';
    logoutBtn.textContent = 'Cerrar Sesión';
    logoutBtn.onclick = async (e) => {
      e.preventDefault();
      await logoutUser();
      window.location.hash = '#home';
    };
    if (navLinks) {
      if (isAdmin) {
        const adminBtn = document.createElement('a');
        adminBtn.id = 'admin-nav-btn';
        adminBtn.href = '#admin';
        adminBtn.className = 'nav-link';
        adminBtn.style.color = '#dc3545';
        adminBtn.style.fontWeight = '700';
        adminBtn.style.marginRight = '16px';
        adminBtn.textContent = 'Panel Admin';
        navLinks.appendChild(adminBtn);
      }
      if (isEmpleado) {
        const empBtn = document.createElement('a');
        empBtn.id = 'empleado-nav-btn';
        empBtn.href = '#empleado';
        empBtn.className = 'nav-link';
        empBtn.style.color = '#3b82f6';
        empBtn.style.fontWeight = '700';
        empBtn.style.marginRight = '16px';
        empBtn.textContent = 'Panel Empleado';
        navLinks.appendChild(empBtn);
      }
      navLinks.appendChild(logoutBtn);
    }
  } else {
    const existingAdminBtn = document.getElementById('admin-nav-btn');
    if (existingAdminBtn) existingAdminBtn.remove();
    const existingEmpBtn = document.getElementById('empleado-nav-btn');
    if (existingEmpBtn) existingEmpBtn.remove();

    if (navProfileIcon) navProfileIcon.style.display = 'none';
    const loginBtn = document.createElement('a');
    loginBtn.id = 'auth-nav-btn';
    loginBtn.href = '#login';
    loginBtn.className = 'btn-pill-auth';
    loginBtn.style.marginLeft = '20px';
    loginBtn.textContent = 'Iniciar Sesión';
    if (navLinks) navLinks.appendChild(loginBtn);
  }
}

async function router() {
  let appContainer = document.getElementById('app-content');
  if (!appContainer) {
    const fallbackApp = document.getElementById('app');
    if (fallbackApp) {
      fallbackApp.id = 'app-content';
      appContainer = fallbackApp;
    }
  }

  if (!appContainer) {
    console.error("Fatal: El contenedor #app-content no existe en el DOM. readyState:", document.readyState);
    console.error("Document HTML outline:", document.body ? document.body.innerHTML : "No body element");
    return;
  }

  let hash = window.location.hash.replace('#', '') || 'home';

  // Rutas con parámetros: #reset?code=... es la pantalla de nueva contraseña (vive dentro de la vista de login)
  const qIdx = hash.indexOf('?');
  if (qIdx !== -1) {
    const params = new URLSearchParams(hash.slice(qIdx + 1));
    hash = hash.slice(0, qIdx);
    if (hash === 'reset') { window.__resetCode = params.get('code') || ''; hash = 'login'; }
  }

  // Intercept Admin Sub-routes
  let isRouteAdmin = false;
  if (hash.startsWith('admin/')) {
    isRouteAdmin = true;
    hash = 'admin';
  } else if (hash === 'admin') {
    isRouteAdmin = true;
    window.location.hash = '#admin/home';
    return;
  }

  if (!routes[hash] && !isRouteAdmin) {
    hash = 'home';
    window.location.hash = '#home';
  }

  // Auth Guard
  if ((hash === 'profile' || hash === 'appointments' || hash === 'book' || isRouteAdmin || hash === 'empleado') && !currentUser) {
    appContainer.innerHTML = `
      <div class="container text-center" style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 55vh; padding: 40px 20px;">
        <div style="background: linear-gradient(145deg, #ffffff 0%, #f3f6f9 100%); padding: 50px 40px; border-radius: 28px; box-shadow: 0 20px 40px rgba(0,0,0,0.06); max-width: 480px; width: 100%; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.8);">
          <div style="position: absolute; top: -50px; left: -50px; width: 150px; height: 150px; background: rgba(0, 150, 136, 0.08); border-radius: 50%; filter: blur(20px);"></div>
          <div style="position: absolute; bottom: -50px; right: -50px; width: 150px; height: 150px; background: rgba(33, 150, 243, 0.08); border-radius: 50%; filter: blur(20px);"></div>
          <div style="background: white; width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; box-shadow: 0 10px 25px rgba(0,0,0,0.08); position: relative; z-index: 1;">
              <i class="material-icons" style="font-size: 2.5rem; color: #555;">lock_outline</i>
          </div>
          <h2 class="mb-3" style="color: #2c3e50; font-family: var(--font-primary); font-weight: 700; font-size: 2.2rem; position: relative; z-index: 1;">Acceso Restringido</h2>
          <p class="text-muted mb-4" style="font-size: 1.05rem; line-height: 1.5; position: relative; z-index: 1;">Tenés que iniciar sesión para acceder a esta sección. Crea tu cuenta gratis o ingresa si ya eres cliente de StudioByLo.</p>
          <a href="#login" class="btn btn-primary" style="padding: 14px 35px; font-size: 1.1rem; border-radius: 50px; font-weight: 600; box-shadow: 0 8px 20px rgba(0,0,0,0.1); transition: all 0.3s relative; z-index: 1;">
              Ir a Iniciar Sesión
          </a>
        </div>
      </div>
    `;
    return;
  }

  if (currentUser && hash !== 'profile' && hash !== 'login' && hash !== 'empleado' && !isRouteAdmin) {
    try {
      const profileInfo = await getUserProfile(currentUser.uid);
      if (!profileInfo || !profileInfo.name || !profileInfo.lastName || !profileInfo.phone || !profileInfo.birthdate) {
        window.location.hash = '#profile';
        return;
      }
    } catch (e) { }
  }

  // Role Guard for Admin
  if (isRouteAdmin && currentUser) {
    try {
      const profileInfo = await getUserProfile(currentUser.uid);
      if (!profileInfo || profileInfo.role !== 'admin') {
        window.location.hash = '#home';
        return;
      }
    } catch (e) {
      window.location.hash = '#home';
      return;
    }
  }

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${hash}`) {
      link.classList.add('active');
    }
  });

  try {
    const viewRender = await routes[hash]();
    const html = await viewRender();
    appContainer.innerHTML = html;
    window.scrollTo(0, 0); // Scroll to top on every route change

    if (hash === 'empleado') document.body.classList.add('role-empleado');
    else document.body.classList.remove('role-empleado');

    if (isRouteAdmin) document.body.classList.add('page-admin');
    else {
      document.body.classList.remove('page-admin');
      if (window.__adminAlertsActive) import('./views/admin/AdminAlerts.js').then(m => m.stopAdminAlerts());
    }

    if (hash === 'login') document.body.classList.add('page-login');
    else document.body.classList.remove('page-login');

    document.dispatchEvent(new CustomEvent('view-rendered', { detail: { view: hash } }));
  } catch (error) {
    console.error("Error loading view:", error);
    appContainer.innerHTML = `
      <div class="container text-center" style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 55vh; padding: 40px 20px;">
        <div style="background: linear-gradient(145deg, #ffffff 0%, #fff5f5 100%); padding: 50px 40px; border-radius: 28px; box-shadow: 0 20px 40px rgba(220,53,69,0.08); max-width: 480px; width: 100%; position: relative; overflow: hidden; border: 1px solid rgba(220,53,69,0.1);">
          <div style="background: white; width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; box-shadow: 0 10px 25px rgba(220,53,69,0.1); position: relative; z-index: 1;">
              <i class="material-icons" style="font-size: 2.5rem; color: #dc3545;">cloud_off</i>
          </div>
          <h2 class="mb-3" style="color: #2c3e50; font-family: var(--font-primary); font-weight: 700; font-size: 2.2rem; position: relative; z-index: 1;">¡Ups! Algo salió mal</h2>
          <p class="text-muted mb-4" style="font-size: 1.05rem; line-height: 1.5; position: relative; z-index: 1;">Hubo un problema de conexión o al intentar cargar la sección. No te preocupes, suele solucionarse recargando la página.</p>
          <button onclick="window.location.reload()" class="btn btn-primary" style="padding: 14px 35px; font-size: 1.1rem; border-radius: 50px; font-weight: 600; box-shadow: 0 8px 20px rgba(0,0,0,0.1); border: none; cursor: pointer; transition: all 0.3s relative; z-index: 1;">
              Recargar Página
          </button>
        </div>
      </div>
    `;
  }
}



document.addEventListener('view-rendered', (e) => {
  if (e.detail.view === 'home') {
    const initInfiniteDragScroll = (containerSelector, speed = 1.2) => {
      const slider = document.querySelector(containerSelector);
      if (!slider) return;

      const track = slider.firstElementChild;
      if (!track) return;

      // Loop infinito: el track tiene que tener su contenido duplicado (original + copia).
      // Si el contenido se carga después (ej. equipo desde Firebase), se re-duplica solo.
      let dupBusy = false;
      const ensureDuplicated = () => {
        if (dupBusy || !track.children.length || track.dataset.loopDup === '1') return;
        dupBusy = true;
        Array.from(track.children).forEach(el => {
          const c = el.cloneNode(true);
          c.setAttribute('aria-hidden', 'true');
          track.appendChild(c);
        });
        track.dataset.loopDup = '1';
        track.dataset.loopCount = String(track.children.length);
        dupBusy = false;
      };
      ensureDuplicated();
      // Cuando el contenido se reemplaza (innerHTML = ''), se pierde la marca y se vuelve a duplicar
      new MutationObserver(() => {
        if (dupBusy) return;
        if (track.dataset.loopDup === '1' && String(track.children.length) === track.dataset.loopCount) return;
        delete track.dataset.loopDup;
        ensureDuplicated();
      }).observe(track, { childList: true });

      // Ancho de una vuelta completa = distancia entre el primer ítem original y su copia (incluye gaps/márgenes)
      const loopWidth = () => {
        const n = track.children.length / 2;
        if (!n || track.dataset.loopDup !== '1') return 0;
        return track.children[n].offsetLeft - track.children[0].offsetLeft;
      };
      const wrap = () => {
        const w = loopWidth();
        if (!w) return;
        if (slider.scrollLeft >= w) { slider.scrollLeft -= w; scrollLeft -= w; }
        else if (slider.scrollLeft <= 0) { slider.scrollLeft += w; scrollLeft += w; }
      };

      let isDown = false;
      let isHovered = false;
      let userScrolling = false; // durante el swipe y la inercia en celular
      let startX;
      let scrollLeft = 0;
      let animationId;
      let pos = slider.scrollLeft; // posición en float (los celulares redondean scrollLeft)

      const startAutoScroll = () => {
        cancelAnimationFrame(animationId);
        pos = slider.scrollLeft;
        const play = () => {
          if (!document.body.contains(slider)) return; // se salió del home
          if (!isDown && !isHovered && !userScrolling) {
            const w = loopWidth();
            pos += speed;
            if (w && pos >= w) pos -= w;
            slider.scrollLeft = pos;
          } else {
            pos = slider.scrollLeft; // pausado: sigue la posición que dejó el usuario
          }
          animationId = requestAnimationFrame(play);
        };
        play();
      };

      // Si el usuario arrastra/desliza hasta un extremo, salta a la copia equivalente (sin corte visible)
      slider.addEventListener('scroll', () => { if (isDown || isHovered || userScrolling) wrap(); }, { passive: true });

      // Eventos de Mouse (Desktop)
      slider.addEventListener('mousedown', (e) => { isDown = true; slider.classList.add('drag-active'); startX = e.pageX - slider.offsetLeft; scrollLeft = slider.scrollLeft; cancelAnimationFrame(animationId); });
      slider.addEventListener('mouseleave', () => { isDown = false; isHovered = false; slider.classList.remove('drag-active'); startAutoScroll(); });
      slider.addEventListener('mouseenter', () => { isHovered = true; cancelAnimationFrame(animationId); });
      slider.addEventListener('mouseup', () => { isDown = false; slider.classList.remove('drag-active'); if (!isHovered) startAutoScroll(); });
      slider.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
      });

      // Eventos Touch (Mobile)
      let touchTimer;
      slider.addEventListener('touchstart', () => { clearTimeout(touchTimer); userScrolling = true; }, { passive: true });
      slider.addEventListener('touchend', () => {
        clearTimeout(touchTimer);
        // espera a que termine la inercia del swipe y retoma el giro desde donde quedó
        touchTimer = setTimeout(() => { userScrolling = false; isDown = false; isHovered = false; wrap(); }, 1200);
      }, { passive: true });

      // Iniciar animación
      startAutoScroll();
    };

    // Inicializamos ambos carruseles con un poco más de velocidad (1.2)
    initInfiniteDragScroll('.profs-carousel-container', 1.2);
    initInfiniteDragScroll('.reviews-track-container', 1.2);

  } else if (e.detail.view === 'login') {
    window.switchAuthView = (viewName) => {
      document.querySelectorAll('.form-view').forEach(el => el.classList.remove('active'));
      document.getElementById('view-' + viewName).classList.add('active');
      document.querySelectorAll('.error-msg, .success-msg').forEach(el => el.style.display = 'none');
      if (viewName === 'forgot') {
        warmUpPaymentServer(); // el servidor puede estar "dormido": lo despertamos mientras escribe
        const fe = document.getElementById('forgot-email'); const le = document.getElementById('login-email');
        if (fe && !fe.value && le && le.value) fe.value = le.value.trim();
      }
    };

    const showError = (id, msg) => { const el = document.getElementById(id); if (el) { el.textContent = msg; el.style.display = 'block'; } };
    const showSuccess = (id, msg) => { const el = document.getElementById(id); if (el) { el.textContent = msg; el.style.display = 'block'; } };

    const handleGoogleAuth = async (btnId) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        const originalText = btn.innerHTML;
        btn.innerHTML = 'Conectando...';
        const { loginWithGoogle, getUserProfile } = await import('./firebase.js');
        const user = await loginWithGoogle();
        if (user) {
          const profile = await getUserProfile(user.uid);
          if (profile && profile.role === 'empleado') window.location.hash = '#empleado';
          else window.location.hash = '#services';
        } else {
          btn.disabled = false;
          btn.innerHTML = originalText;
        }
      });
    };

    handleGoogleAuth('btn-google-login');
    handleGoogleAuth('btn-google-register');

    const emailLoginBtn = document.getElementById('btn-email-login');
    if (emailLoginBtn) {
      emailLoginBtn.addEventListener('click', async () => {
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;
        if (!email || !pass) return showError('login-error', 'Por favor ingresa correo y contraseña.');
        emailLoginBtn.disabled = true; emailLoginBtn.textContent = 'Iniciando...';
        try {
          const { loginWithEmail, getUserProfile } = await import('./firebase.js');
          const user = await loginWithEmail(email, pass);
          if (user) {
            const profile = await getUserProfile(user.uid);
            if (profile && profile.role === 'empleado') window.location.hash = '#empleado';
            else window.location.hash = '#services';
          }
        } catch (error) {
          showError('login-error', 'Credenciales incorrectas o error en el inicio de sesión.');
          emailLoginBtn.disabled = false; emailLoginBtn.textContent = 'Iniciar Sesión';
        }
      });
    }

    const setupPasswordToggle = (iconId, inputId) => {
      const icon = document.getElementById(iconId);
      const input = document.getElementById(inputId);
      if (icon && input) {
        icon.addEventListener('click', () => {
          if (input.type === 'password') {
            input.type = 'text';
            icon.textContent = 'visibility';
          } else {
            input.type = 'password';
            icon.textContent = 'visibility_off';
          }
        });
      }
    };

    setupPasswordToggle('toggle-password', 'login-password');
    setupPasswordToggle('toggle-reg-password', 'reg-password');
    setupPasswordToggle('toggle-reg-confirm-password', 'reg-confirm-password');

    const emailRegBtn = document.getElementById('btn-email-register');
    if (emailRegBtn) {
      emailRegBtn.addEventListener('click', async () => {
        const name = document.getElementById('reg-name').value;
        const lastname = document.getElementById('reg-lastname').value;
        const phone = document.getElementById('reg-phone').value;
        const birthdate = document.getElementById('reg-birthdate').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-password').value;
        const passConfirm = document.getElementById('reg-confirm-password').value;

        if (!email || !pass || pass.length < 6) return showError('register-error', 'Verifica el correo y una contraseña de min. 6 caracteres.');
        if (pass !== passConfirm) return showError('register-error', 'Las contraseñas no coinciden.');
        if (!phone || !birthdate) return showError('register-error', 'El teléfono y la fecha de nacimiento son obligatorios.');

        emailRegBtn.disabled = true; emailRegBtn.textContent = 'Creando cuenta...';
        try {
          const { registerWithEmail } = await import('./firebase.js');
          await registerWithEmail(email, pass, name, lastname, phone, birthdate);
          window.location.hash = '#services';
        } catch (error) {
          if (error.code === 'auth/email-already-in-use') showError('register-error', 'Este correo ya está registrado. Por favor, ve a "Iniciar Sesión" para ingresar.');
          else showError('register-error', 'Error al crear la cuenta. Verifica los datos y vuelve a intentar.');
          emailRegBtn.disabled = false; emailRegBtn.textContent = 'Crear Cuenta';
        }
      });
    }

    // ---------------- Recuperar contraseña ----------------
    const isEmail = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
    const RESEND_SECONDS = 60;
    let cooldownTimer = null;

    const prefill = sessionStorage.getItem('prefillLoginEmail');
    if (prefill) { const le = document.getElementById('login-email'); if (le) le.value = prefill; sessionStorage.removeItem('prefillLoginEmail'); }

    const requestResetMail = async (email) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30000); // el servidor puede tardar si estaba dormido
      try {
        const res = await fetch(PAYMENT_API + '/password-reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }), signal: ctrl.signal });
        if (res.status === 429) { const err = new Error('rate'); err.code = 'rate'; throw err; }
        if (res.status === 400) { const err = new Error('invalid'); err.code = 'invalid'; throw err; }
        if (!res.ok) { const err = new Error('send'); err.code = 'send'; throw err; }
      } finally { clearTimeout(timer); }
    };

    const startCooldown = (until) => {
      const btn = document.getElementById('btn-resend');
      if (!btn) return;
      clearInterval(cooldownTimer);
      const tick = () => {
        const left = Math.ceil((until - Date.now()) / 1000);
        if (left <= 0) { clearInterval(cooldownTimer); btn.disabled = false; btn.textContent = 'Reenviar el mail'; return; }
        btn.disabled = true; btn.textContent = 'Reenviar en ' + left + ' s';
      };
      tick(); cooldownTimer = setInterval(tick, 1000);
    };

    const showSent = (email) => {
      document.getElementById('forgot-form').style.display = 'none';
      document.getElementById('forgot-sent').style.display = 'block';
      document.getElementById('forgot-sent-email').textContent = email;
      document.getElementById('forgot-error').style.display = 'none';
      startCooldown(Date.now() + RESEND_SECONDS * 1000);
    };

    const forgotErrorText = (err) => {
      if (err.code === 'rate') return 'Hiciste varios pedidos seguidos. Esperá un rato y volvé a intentar.';
      if (err.code === 'invalid') return 'Revisá que el mail esté bien escrito.';
      if (err.name === 'AbortError') return 'Tardó demasiado en responder. Probá de nuevo en un momento.';
      return 'No pudimos enviar el mail ahora. Probá de nuevo en unos minutos.';
    };

    const resetPassBtn = document.getElementById('btn-reset-password');
    const forgotInput = document.getElementById('forgot-email');
    if (resetPassBtn && forgotInput) {
      const submitForgot = async () => {
        const email = forgotInput.value.trim().toLowerCase();
        if (!isEmail(email)) return showError('forgot-error', 'Ingresá un mail válido, por ejemplo tu@email.com.');
        resetPassBtn.disabled = true; resetPassBtn.textContent = 'Enviando…';
        try {
          await requestResetMail(email);
          showSent(email);
        } catch (err) {
          showError('forgot-error', forgotErrorText(err));
        }
        resetPassBtn.disabled = false; resetPassBtn.textContent = 'Enviarme el link';
      };
      resetPassBtn.addEventListener('click', submitForgot);
      forgotInput.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') submitForgot(); });

      const resendBtn = document.getElementById('btn-resend');
      if (resendBtn) resendBtn.addEventListener('click', async () => {
        const email = document.getElementById('forgot-sent-email').textContent;
        resendBtn.disabled = true; resendBtn.textContent = 'Enviando…';
        try { await requestResetMail(email); startCooldown(Date.now() + RESEND_SECONDS * 1000); }
        catch (err) {
          document.getElementById('forgot-sent').style.display = 'none';
          document.getElementById('forgot-form').style.display = 'block';
          showError('forgot-error', forgotErrorText(err));
        }
      });
    }

    // Pantalla de nueva contraseña (link del mail: #reset?code=...)
    const resetCode = window.__resetCode;
    if (resetCode !== undefined && resetCode !== null && document.getElementById('view-reset')) {
      window.__resetCode = null;
      const show = (id, on) => { const el = document.getElementById(id); if (el) el.style.display = on ? 'block' : 'none'; };
      const invalid = (text) => {
        show('reset-loading', false); show('reset-form', false); show('reset-invalid', true);
        document.getElementById('reset-sub').textContent = 'No pudimos usar este link.';
        document.getElementById('reset-invalid-text').textContent = text;
      };
      window.switchAuthView('reset');
      document.getElementById('btn-new-link').addEventListener('click', () => { window.history.replaceState(null, '', '#login'); window.switchAuthView('forgot'); });

      document.querySelectorAll('.pw-wrap button[data-toggle]').forEach(btn => btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.toggle); const icon = btn.querySelector('i');
        const hidden = input.type === 'password'; input.type = hidden ? 'text' : 'password';
        icon.textContent = hidden ? 'visibility' : 'visibility_off';
        btn.setAttribute('aria-label', hidden ? 'Ocultar contraseña' : 'Mostrar contraseña');
      }));

      const p1 = document.getElementById('reset-pass'); const p2 = document.getElementById('reset-pass2'); const confirmBtn = document.getElementById('btn-confirm-reset');
      const setRule = (id, ok) => { const li = document.getElementById(id); li.classList.toggle('ok', ok); li.querySelector('i').textContent = ok ? 'check_circle' : 'radio_button_unchecked'; };
      const checkRules = () => {
        const lenOk = p1.value.length >= 8; const matchOk = p2.value.length > 0 && p1.value === p2.value;
        setRule('rule-len', lenOk); setRule('rule-match', matchOk); confirmBtn.disabled = !(lenOk && matchOk);
        return lenOk && matchOk;
      };
      p1.addEventListener('input', checkRules); p2.addEventListener('input', checkRules);

      let accountEmail = '';
      (async () => {
        if (!resetCode) return invalid('El link está incompleto. Pedí uno nuevo desde "¿Olvidaste tu contraseña?".');
        try {
          const { verifyResetCode } = await import('./firebase.js');
          accountEmail = await verifyResetCode(resetCode);
          document.getElementById('reset-email-label').textContent = accountEmail;
          document.getElementById('reset-sub').textContent = 'Elegí una contraseña que puedas recordar.';
          show('reset-loading', false); show('reset-form', true);
          p1.focus();
        } catch (err) {
          if (err.code === 'auth/expired-action-code') invalid('El link venció (dura 1 hora). Pedí uno nuevo y usalo apenas te llegue.');
          else if (err.code === 'auth/invalid-action-code') invalid('Este link ya se usó o no es válido. Si necesitás cambiar la contraseña otra vez, pedí uno nuevo.');
          else if (err.code === 'auth/network-request-failed') invalid('No pudimos conectarnos. Revisá tu internet y volvé a abrir el link.');
          else invalid('Pedí un link nuevo desde "¿Olvidaste tu contraseña?".');
        }
      })();

      confirmBtn.addEventListener('click', async () => {
        if (!checkRules()) return;
        confirmBtn.disabled = true; confirmBtn.textContent = 'Guardando…';
        try {
          const { confirmReset } = await import('./firebase.js');
          await confirmReset(resetCode, p1.value);
          sessionStorage.setItem('prefillLoginEmail', accountEmail);
          window.switchAuthView('reset-done');
        } catch (err) {
          confirmBtn.textContent = 'Guardar nueva contraseña'; confirmBtn.disabled = false;
          if (err.code === 'auth/expired-action-code' || err.code === 'auth/invalid-action-code') invalid('El link venció o ya se usó. Pedí uno nuevo.');
          else if (err.code === 'auth/weak-password' || err.code === 'auth/password-does-not-meet-requirements') showError('reset-error', 'Esa contraseña es muy fácil. Probá con una más larga, mezclando letras y números.');
          else if (err.code === 'auth/network-request-failed') showError('reset-error', 'No pudimos conectarnos. Revisá tu internet y probá de nuevo.');
          else showError('reset-error', 'No se pudo guardar la contraseña. Probá de nuevo.');
        }
      });
      document.getElementById('btn-reset-done').addEventListener('click', () => { window.location.hash = '#login'; });
    }

  } else if (e.detail.view === 'services') {
    const priceSlider = document.getElementById('price-slider');
    const priceLabel = document.getElementById('price-label');
    if (priceSlider && priceLabel) {
      priceSlider.addEventListener('input', (event) => {
        const value = parseInt(event.target.value);
        priceLabel.textContent = `$ ${value.toLocaleString('es-AR')}`;
      });
    }
  } else if (e.detail.view === 'profile') {
    const avatarInput = document.getElementById('avatar-input');
    const avatarPreview = document.getElementById('avatar-preview');

    if (avatarInput && avatarPreview) {
      avatarInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = async (e) => { avatarPreview.src = await resizeImageDataUrl(e.target.result); };
          reader.readAsDataURL(file);
        }
      });
    }

    const saveBtn = document.getElementById('btn-save-profile');
    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        const profileData = {
          name: document.getElementById('profile-name').value.trim(),
          lastName: document.getElementById('profile-lastName').value.trim(),
          email: document.getElementById('profile-email').value.trim(),
          phone: document.getElementById('profile-phone').value.trim(),
          birthdate: document.getElementById('profile-birthdate').value
        };

        if (!profileData.name || !profileData.lastName || !profileData.email || !profileData.phone || !profileData.birthdate) {
          window.showPremiumAlert("Faltan Datos", "Todos los campos (Nombre, Apellido, Email, Teléfono y Fecha de cumpleaños) son obligatorios.", "warning");
          return;
        }

        saveBtn.textContent = 'Guardando...';
        saveBtn.disabled = true;

        const avatarPreview = document.getElementById('avatar-preview');
        if (avatarPreview && avatarPreview.src.startsWith('data:image')) {
          profileData.photoURL = avatarPreview.src;
          try { await updateProfile(currentUser, { photoURL: avatarPreview.src }); } catch (err) { console.error(err); }
        } else if (avatarPreview && avatarPreview.src && !avatarPreview.src.includes('profile_avatar.png')) {
          profileData.photoURL = avatarPreview.src;
        }

        const success = await updateUserProfile(currentUser.uid, profileData);
        if (success) {
          saveBtn.textContent = '¡Guardado!';
          saveBtn.style.backgroundColor = '#28a745';
          setTimeout(() => {
            saveBtn.textContent = 'Guardar cambios';
            saveBtn.style.backgroundColor = '';
            saveBtn.disabled = false;
            window.location.hash = '#services';
          }, 2000);
        } else {
          saveBtn.textContent = 'Error';
          saveBtn.disabled = false;
        }
      });
    }

  } else if (e.detail.view === 'appointments') {
    const tabs = document.querySelectorAll('.tab-btn');
    if (tabs.length > 0) {
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
        });
      });
    }
  } else if (e.detail.view === 'book') {
    warmUpPaymentServer();
    let PROFESSIONAL_SCHEDULES = {};
    let dbCategories = [];
    let dbProfessionals = [];
    let dbServices = [];
    const dayMap = { 'Domingo': 0, 'Lunes': 1, 'Martes': 2, 'Miércoles': 3, 'Jueves': 4, 'Viernes': 5, 'Sábado': 6 };
    // Config de "Fechas Especiales" de Sofía (láser), cargada desde Firebase
    // en professionals/Sofía/schedule.specialDates vía el panel de Staff y Horarios.
    let sofiaSpecialDatesConfig = null;

    // resolveProf: retorna el prof tal como viene (la resolución real ya ocurre en book.js).
    // Si por algún motivo llega 'Cualquiera', intenta inferirlo del item en el carrito.
    const resolveProf = (prof, category) => {
      if (prof && prof !== 'Cualquiera' && prof !== 'SIN_ASIGNAR') return prof;
      // Para 'Cualquiera': buscar en el carrito el item con esa categoría y usar su selectedProf
      if (prof === 'Cualquiera' && window.cart) {
        const matchingItem = window.cart.find(item => item.category === category && item.selectedProf && item.selectedProf !== 'Cualquiera' && item.selectedProf !== 'SIN_ASIGNAR');
        if (matchingItem) return matchingItem.selectedProf;
      }
      return prof || 'SIN_ASIGNAR';
    };

    const profSelects = document.querySelectorAll('.prof-select');
    if (profSelects) {
      profSelects.forEach(select => {
        select.addEventListener('change', (ev) => {
          const idx = ev.target.getAttribute('data-cart-index');
          if (window.cart && window.cart[idx]) { window.cart[idx].selectedProf = ev.target.value; router(); }
        });
      });
    }

    // Auto-dismiss de la alerta "¡Elegí con quién atenderte!"
    // 5 segundos o al primer focus/change del select correspondiente.
    // Al desaparecer la alerta, también se detiene el glow del wrapper (.calm).
    document.querySelectorAll('.book-prof-ux-alert').forEach(alertEl => {
      const idx = alertEl.id.replace('prof-alert-', '');
      const selectEl  = document.querySelector(`.prof-select[data-cart-index="${idx}"]`);
      const wrapperEl = document.getElementById(`prof-wrapper-${idx}`);

      const dismiss = () => {
        clearTimeout(timer);
        alertEl.classList.add('hidden');
        if (wrapperEl) wrapperEl.classList.add('calm'); // detiene el glow
      };

      const timer = setTimeout(dismiss, 5000);

      if (selectEl) {
        selectEl.addEventListener('change', dismiss, { once: true });
        selectEl.addEventListener('focus',  dismiss, { once: true });
      }
    });


    const clearCartBtn = document.getElementById('clear-cart-btn');
    if (clearCartBtn) {
      clearCartBtn.addEventListener('click', () => {
        window.cart = []; localStorage.removeItem('cart_items'); router();
      });
    }

    const viewTermsLink = document.getElementById('view-terms-link');
    const termsModal = document.getElementById('terms-modal');
    const closeTermsBtn = document.getElementById('close-terms-btn');

    if (viewTermsLink && termsModal) viewTermsLink.addEventListener('click', (e) => { e.preventDefault(); termsModal.classList.add('active'); });
    if (closeTermsBtn && termsModal) closeTermsBtn.addEventListener('click', () => { termsModal.classList.remove('active'); });

    const nextBtns = document.querySelectorAll('.next-step-btn');
    const prevBtns = document.querySelectorAll('.prev-step-btn');
    const nextBtnsValidate = document.querySelectorAll('.next-step-btn-validate');
    const submitBtn = document.querySelector('.submit-booking-btn');

    function showStep(stepNum) {
      if (!stepNum) return; // Fail-safe
      document.querySelectorAll('.book-step-content').forEach(el => el.style.display = 'none');
      const targetContent = document.getElementById('book-step-' + stepNum);
      if (targetContent) targetContent.style.display = 'block';
      document.querySelectorAll('.book-stepper .step').forEach((el, index) => {
        if (index < stepNum) el.classList.add('active');
        else el.classList.remove('active');
      });
    }

    // Botones de avance simples
    if (nextBtns) {
      nextBtns.forEach(btn => {
        btn.addEventListener('click', (ev) => {
          warmUpPaymentServer();
          showStep(ev.currentTarget.getAttribute('data-target'));
        });
      });
    }

    // Botones de retroceso simples
    if (prevBtns) {
      prevBtns.forEach(btn => {
        btn.addEventListener('click', (ev) => {
          showStep(ev.currentTarget.getAttribute('data-target'));
        });
      });
    }

    // --- SISTEMA DE BLOQUES SECUENCIALES ---
    const getSlotsForRange = (startMins, durationMins) => {
      const blocksCount = Math.ceil(durationMins / 30);
      const slots = [];
      for (let i = 0; i < blocksCount; i++) {
        const currentMins = startMins + (i * 30);
        const h = Math.floor(currentMins / 60);
        const m = currentMins % 60;
        const hStr = h < 10 ? '0' + h : String(h);
        const mStr = m < 10 ? '0' + m : String(m);
        slots.push(hStr + ':' + mStr);
      }
      return slots;
    };

    if (nextBtnsValidate) {
      nextBtnsValidate.forEach(btn => {
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);

        newBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopImmediatePropagation();

          // --- BLOQUEO: Servicio sin profesional activo ---
          if (window.cart && window.cart.some(item => item.selectedProf === 'SIN_ASIGNAR')) {
            window.showPremiumAlert(
              "Servicio no disponible",
              "Uno de los servicios seleccionados no tiene un profesional activo asignado. Por favor, comunícate con el local.",
              "error"
            );
            return;
          }

          if (window.cart && window.cart.length > 1) {
            const cartCats = [...new Set(window.cart.map(c => c.category))];
            let conflict = null;
            for (const catName of cartCats) {
              const dbCat = dbCategories.find(c => c.name === catName);
              if (dbCat && dbCat.syncConfig && dbCat.syncConfig.shareAll === false) {
                const excluded = dbCat.syncConfig.excludedCats || [];
                const foundConflict = cartCats.find(c => excluded.includes(c));
                if (foundConflict) {
                  conflict = { source: catName, target: foundConflict };
                  break;
                }
              }
            }
            if (conflict) {
              window.showPremiumAlert("Incompatibilidad de Servicios", "Los servicios de " + conflict.source + " no pueden combinarse en el mismo turno con " + conflict.target + ". Por favor, reservalos por separado.", "error");
              return;
            }
          }

          const currentContent = ev.currentTarget.closest('.book-step-content');
          if (!currentContent) return;

          const dateInput = currentContent.querySelector('.prof-date-input');
          const timeSlot = currentContent.querySelector('.time-slot.selected');

          if (!dateInput || !dateInput.value || !timeSlot) {
            window.showPremiumAlert("Selección Incompleta", "Por favor, seleccioná una fecha y horario para continuar.", "warning");
            return;
          }

          const cartId = dateInput.getAttribute('data-cart-id');
          // prof viene del data-prof del HTML, que ya fue resuelto en book.js
          let prof = dateInput.getAttribute('data-prof');
          const dateStr = dateInput.value;
          const timeStr = timeSlot.textContent;
          const thisCartItem = (window.cart && window.cart[cartId]) ? window.cart[cartId] : null;

          // Usar el selectedProf del item del carrito (ya resuelto por book.js)
          if (thisCartItem && thisCartItem.selectedProf && thisCartItem.selectedProf !== 'Cualquiera') {
            prof = thisCartItem.selectedProf;
          }

          const thisStart = timeToMins(timeStr);
          let thisDuration = thisCartItem ? parseDuration(thisCartItem.duration, { ...thisCartItem, selectedProf: prof }) : 60;
          if (!thisDuration || thisDuration < 15) thisDuration = 60;

          const myCat = (thisCartItem && thisCartItem.category) ? thisCartItem.category.toLowerCase() : '';
          let maxConcurrency = (prof === 'Mariel' || myCat.includes('peluqu')) ? 2 : 1;

          if (prof === 'Mariel' && thisCartItem) {
            if (typeof getMarielRules === 'function') {
              const mRules = getMarielRules(thisCartItem.title);
              if (mRules) {
                maxConcurrency = mRules.maxConcurrency;
                if (mRules.forcedDuration) thisDuration = mRules.forcedDuration;
              }
            }
          }

          const mySlots = getSlotsForRange(thisStart, thisDuration);
          let hasCollision = false;

          if (prof === 'Mariel') {
            let concurrencyCount = 0;
            concurrencyCount += (allAppointments || []).filter(a => {
              if (a.professional !== prof || a.date !== dateStr || a.status === 'cancelado') return false;
              return a.time === timeStr;
            }).length;

            let cartConcurrency = 0;
            document.querySelectorAll('.prof-date-input').forEach(dInp => {
              const idx = dInp.getAttribute('data-cart-id');
              if (String(idx) === String(cartId)) return;
              const tInp = document.querySelector(`.prof-time-input[data-cart-id="${idx}"]`);
              if (!dInp.value || !tInp || !tInp.value) return;
              if (dInp.value !== dateStr) return;

              const item = window.cart[idx];
              if (!item) return;

              // Usar directamente el selectedProf del item (ya resuelto por book.js)
              const iProf = item.selectedProf || '';
              if (!iProf || iProf === 'SIN_ASIGNAR' || iProf !== prof) return;

              if (tInp.value === timeStr) cartConcurrency++;
            });
            concurrencyCount += cartConcurrency;

            if (concurrencyCount >= maxConcurrency) {
              hasCollision = true;
            }
          } else {
            for (const slot of mySlots) {
              let concurrencyCount = 0;

              concurrencyCount += (allAppointments || []).filter(a => {
                if (a.professional !== prof || a.date !== dateStr || a.status === 'cancelado') return false;
                const aStart = timeToMins(a.time);
                let aDur = parseDuration(a.duration || a.durationMinutes, { ...a, selectedProf: prof });
                if (!aDur || aDur <= 0) aDur = 60;
                const aSlots = getSlotsForRange(aStart, aDur);
                return aSlots.includes(slot);
              }).length;

              let cartConcurrency = 0;
              document.querySelectorAll('.prof-date-input').forEach(dInp => {
                const idx = dInp.getAttribute('data-cart-id');
                if (String(idx) === String(cartId)) return;
                const tInp = document.querySelector(`.prof-time-input[data-cart-id="${idx}"]`);
                if (!dInp.value || !tInp || !tInp.value) return;
                if (dInp.value !== dateStr) return;

                const item = window.cart[idx];
                if (!item) return;

                // Usar directamente el selectedProf del item (ya resuelto por book.js)
                const iProf = item.selectedProf || '';
                if (!iProf || iProf === 'SIN_ASIGNAR' || iProf !== prof) return;

                const oStart = timeToMins(tInp.value);
                let oDur = parseDuration(item.duration, { ...item, selectedProf: iProf });
                if (!oDur || oDur <= 0) oDur = 60;

                const oSlots = getSlotsForRange(oStart, oDur);
                if (oSlots.includes(slot)) cartConcurrency++;
              });
              concurrencyCount += cartConcurrency;

              if (concurrencyCount >= maxConcurrency) {
                hasCollision = true;
                break;
              }
            }
          }

          if (!hasCollision) {
            const dayBlocks = blockedLookup[dateStr] || [];
            hasCollision = dayBlocks.some(b => {
              if (b.professional !== 'Todos' && b.professional !== prof) return false;
              if (b.isFullDay) return true;
              const bStart = timeToMins(b.startTime);
              const bDur = timeToMins(b.endTime) - bStart;
              const bSlots = getSlotsForRange(bStart, bDur);
              return mySlots.some(s => bSlots.includes(s));
            });
          }

          if (!hasCollision) {
            const schedule = PROFESSIONAL_SCHEDULES[prof] || { days: [1, 2, 3, 4, 5, 6], slots: [] };
            let baseSlots = getDaySlots(schedule, dateStr);

            let shiftEnd = 20 * 60;

            if (baseSlots && baseSlots.length > 0) {
              shiftEnd = timeToMins(baseSlots[baseSlots.length - 1]) + 120;
            }

            const myEnd = thisStart + thisDuration;

            if (prof !== 'Mariel') {
              if (myEnd > shiftEnd) {
                hasCollision = true;
              }
            }
          }

          if (hasCollision) {
            const blocksNeeded = mySlots.length;
            window.showPremiumAlert("Bloques Insuficientes", "Tu servicio requiere " + blocksNeeded + " bloques consecutivos, pero no hay espacio suficiente. Por favor, elegí un horario con más disponibilidad.", "error");
            return;
          }

          const timeInput = currentContent.querySelector('.prof-time-input');
          if (timeInput) timeInput.value = timeStr;

          const summarySpan = document.getElementById('summary-datetime-cart-' + cartId);
          if (summarySpan) summarySpan.textContent = dateStr + ' a las ' + timeStr + ' hs';

          warmUpPaymentServer();
          showStep(ev.currentTarget.getAttribute('data-target'));
        });
      });
    }

    const calendars = document.querySelectorAll('.custom-calendar-container');
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    const isLastSaturdayOfMonth = (year, month, day) => {
      const d = new Date(year, month, day, 12, 0, 0);
      if (d.getDay() !== 6) return false;
      const nextWeek = new Date(year, month, day + 7, 12, 0, 0);
      return nextWeek.getMonth() !== month;
    };

    // --- FUENTE ÚNICA DE VERDAD PARA LOS "DÍAS DE LÁSER" ---
    // Si Sofía tiene configuradas Fechas Especiales desde el panel (Staff y Horarios),
    // se usan esas fechas exactas. Si todavía no se configuró nada, se mantiene el
    // comportamiento histórico (último sábado del mes + excepciones puntuales de 2026)
    // para no romper la agenda mientras se migra al panel.
    const resolveLaserDayInfo = (dateStr) => {
      const d = new Date(dateStr + "T12:00:00");
      const cfg = sofiaSpecialDatesConfig;

      if (cfg && cfg.enabled && Array.isArray(cfg.dates) && cfg.dates.length > 0) {
        const entry = cfg.dates.find(x => x.date === dateStr);
        return { isLaserDay: !!entry, start: entry?.start || null, end: entry?.end || null };
      }

      let isLaserDay = isLastSaturdayOfMonth(d.getFullYear(), d.getMonth(), d.getDate());
      if (d.getFullYear() === 2026) {
        if (d.getMonth() === 4) {
          if (d.getDate() === 23) isLaserDay = true;
          if (d.getDate() === 30) isLaserDay = false;
        }
        if (d.getMonth() === 8) {
          if (d.getDate() === 26) isLaserDay = true;
        }
        if (d.getMonth() === 9) {
          if (d.getDate() === 24) isLaserDay = true;
          if (d.getDate() === 31) isLaserDay = false;
        }
        if (d.getMonth() === 10) {
          if (d.getDate() === 28) isLaserDay = true;
        }
        if (d.getMonth() === 11) {
          if (d.getDate() === 19) isLaserDay = true;
          if (d.getDate() === 26) isLaserDay = false;
        }
      }
      return { isLaserDay, start: null, end: null };
    };

    let allAppointments = [];
    let blockedLookup = {};

    Promise.all([getAllAppointments(), getBlockedSchedules(), getProfessionals(), getCategories(), getServices()]).then(([appts, blocked, profs, cats, srvs]) => {
      dbCategories = cats;
      dbServices = srvs;
      dbProfessionals = profs;

      const generateSlots = (startStr, endStr) => {
        if (!startStr || !endStr) return [];
        const [sh, sm] = startStr.split(':').map(Number);
        const [eh, em] = endStr.split(':').map(Number);
        let startMins = sh * 60 + (sm || 0);
        const endMins = eh * 60 + (em || 0);
        const slots = [];
        while (startMins < endMins) {
          const h = Math.floor(startMins / 60);
          const m = startMins % 60;
          slots.push(String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'));
          startMins += 30;
        }
        return slots;
      };

      profs.forEach(p => {
        const profKey = p.name;
        const mappedDays = (p.schedule?.days || []).map(d => dayMap[d] ?? d);

        if (p.scheduleType === 'standard') {
          const standardSlots = generateSlots(p.schedule?.start || "10:00", p.schedule?.end || "20:00");
          const excs = p.schedule?.exceptions ? Object.values(p.schedule.exceptions) : [];

          PROFESSIONAL_SCHEDULES[profKey] = {
            days: mappedDays,
            slots: standardSlots,
            getSlots: excs.length > 0 ? (dayNum) => {
              const weekDaysMap = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
              const dayName = weekDaysMap[dayNum];
              const exc = excs.find(e => e.day === dayName);
              return exc ? generateSlots(exc.start, exc.end) : standardSlots;
            } : null
          };
        } else if (p.scheduleType === 'custom') {
          let extractedSlots = new Set();
          if (p.schedule?.customGroups) {
            Object.values(p.schedule.customGroups).forEach(g => {
              if (g.slots) g.slots.forEach(s => extractedSlots.add(s.trim()));
            });
          }
          PROFESSIONAL_SCHEDULES[profKey] = {
            days: mappedDays,
            slots: Array.from(extractedSlots).sort(),
            customGroups: p.schedule?.customGroups || []
          };
        } else {
          const defaultSlots = generateSlots("10:00", "20:00");
          PROFESSIONAL_SCHEDULES[profKey] = { days: mappedDays.length > 0 ? mappedDays : [1, 2, 3, 4, 5, 6], slots: defaultSlots };
        }

        // --- DÍAS EXTRA (cualquier profesional) ---
        // Fechas puntuales en las que trabaja además de sus días laborales fijos
        // (ej. Camila: martes y jueves + ciertos sábados). Cada fecha puede traer su horario.
        const extraCfg = p.schedule?.specialDates;
        if (extraCfg?.enabled && extraCfg.mode === 'extra') {
          const extraList = Array.isArray(extraCfg.dates) ? extraCfg.dates : Object.values(extraCfg.dates || {});
          const extraDates = {};
          extraList.forEach(x => {
            if (x?.date) extraDates[x.date] = { slots: generateSlots(x.start || "10:00", x.end || "20:00") };
          });
          PROFESSIONAL_SCHEDULES[profKey].extraDates = extraDates;
        }

        // --- OVERRIDE SOFÍA ---
        if (profKey === 'Sofía') {
          const sofiaCfg = p.schedule?.specialDates || null;
          sofiaSpecialDatesConfig = (sofiaCfg && sofiaCfg.mode === 'extra') ? null : sofiaCfg;

          PROFESSIONAL_SCHEDULES[profKey].isSpecial = true;
          PROFESSIONAL_SCHEDULES[profKey].check = (dateStr, category) => {
            const { isLaserDay } = resolveLaserDayInfo(dateStr);
            const cfg = sofiaSpecialDatesConfig;
            const catLow = (category || '').toLowerCase();

            const limitedCat = (cfg?.enabled && cfg.category ? cfg.category : 'Depilación Láser').toLowerCase();
            const blockedCats = (cfg?.enabled && Array.isArray(cfg.blockedCategories) && cfg.blockedCategories.length > 0)
              ? cfg.blockedCategories.map(c => c.toLowerCase())
              : ['sol pleno'];

            const isLaser = catLow.includes(limitedCat) || catLow.includes('láser') || catLow.includes('laser');
            const isBlockedOnLaserDays = blockedCats.some(c => catLow.includes(c));

            if (isLaser) return isLaserDay;
            if (isBlockedOnLaserDays) return !isLaserDay;
            return true;
          };
        }

        // --- OVERRIDE OLGA ---
        // Olga trabaja toda la semana, pero los sábados SOLO acepta ciertos servicios.
        if (profKey === 'Olga') {
          // Categorías permitidas en cualquier día (L-V)
          const OLGA_FULL_WEEK_CATS = ['Podología', 'Depilación con cera', 'Masajes', 'Reflexologia'];
          // El sábado (dayOfWeek === 6) aplica la misma lista completa
          const OLGA_SATURDAY_ONLY_CATS = ['Depilación con cera', 'Masajes', 'Podología', 'Reflexologia'];

          PROFESSIONAL_SCHEDULES[profKey].isSpecial = true;
          PROFESSIONAL_SCHEDULES[profKey].check = (dateStr, category) => {
            const d = new Date(dateStr + "T12:00:00");
            const isSaturday = d.getDay() === 6;
            const allowedCats = isSaturday ? OLGA_SATURDAY_ONLY_CATS : OLGA_FULL_WEEK_CATS;
            // Si la categoría del servicio no está en la lista permitida, bloquear el día
            if (category && !allowedCats.some(c => category.toLowerCase().includes(c.toLowerCase()))) {
              return false;
            }
            return true;
          };
        }

      }); // end profs.forEach

      if (!PROFESSIONAL_SCHEDULES['Gift Card']) {
        PROFESSIONAL_SCHEDULES['Gift Card'] = { days: [1, 2, 3, 4, 5, 6], slots: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"] };
      }

      const now = new Date();
      allAppointments = appts.filter(a => {
        if (a.status === 'cancelado') return false;
        if (a.status === 'pending_pay' && a.createdAt) {
          const createdAtDate = new Date(a.createdAt);
          if (now.getTime() - createdAtDate.getTime() > 15 * 60 * 1000) return false;
        }
        return true;
      });

      blockedLookup = {};
      (blocked || []).forEach(b => {
        const d = b.date;
        if (!blockedLookup[d]) blockedLookup[d] = [];
        blockedLookup[d].push(b);
      });

      calendars.forEach(container => {
        const prof = container.getAttribute('data-prof');
        const cartId = container.getAttribute('data-cart-id');
        let currentDate = new Date();

        renderCalendar(prof, cartId, currentDate, allAppointments, blockedLookup);

        const prevBtn = container.querySelector('.calendar-prev');
        const nextBtn = container.querySelector('.calendar-next');
        const findFastBtn = container.querySelector('.btn-find-fast');

        if (prevBtn) prevBtn.addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(prof, cartId, currentDate, allAppointments, blockedLookup); });
        if (nextBtn) nextBtn.addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(prof, cartId, currentDate, allAppointments, blockedLookup); });
        if (findFastBtn) findFastBtn.addEventListener('click', () => { findFastDate(prof, cartId, allAppointments, blockedLookup); });
      });
    });

    const timeToMins = (t) => {
      if (!t) return 0;
      const [h, m] = t.split(':').map(Number);
      return h * 60 + (m || 0);
    };

    const parseDuration = (dur, item) => {
      const currentProf = item?.professional || item?.selectedProf;
      const title = item?.title || item?.service;
      const categoryName = (item?.category || item?.service || '').toLowerCase();

      // Excepción de negocio explícita: se respeta siempre, sin importar la duración cargada.
      if (title && title.toLowerCase().includes('basic semipermanente') && currentProf === 'Lorena') return 30;

      // Duración propia de cada profesional (ej. Capping largo 2: Lorena 60, Daniela 90).
      // Tiene prioridad sobre la duración general del servicio.
      const sourceService = title ? dbServices.find(s => s.title === title) : null;
      if (sourceService?.profDurations && sourceService.profDurations[currentProf]) return sourceService.profDurations[currentProf];
      if (item?.profDurations && currentProf && item.profDurations[currentProf]) return item.profDurations[currentProf];

      // Turnos cargados a mano (su duración guardada salía de una lista vieja) y turnos de hoy en
      // adelante: si el servicio existe en el catálogo actual, manda la duración del catálogo.
      // Los turnos pasados conservan la duración con la que se guardaron.
      const todayLocal = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
      if (sourceService && (item?.isManual || (item?.date && item.date >= todayLocal))) dur = null;

      if (dur) {
        const clean = String(dur).toLowerCase();
        if (clean.includes('h')) {
          const parts = clean.split('h');
          const parsed = (parseFloat(parts[0]) || 0) * 60 + (parseFloat(parts[1]) || 0);
          if (parsed > 0) return parsed;
        } else {
          const parsed = parseInt(clean);
          if (!isNaN(parsed) && parsed > 0) return parsed;
        }
      }

      if (sourceService?.duration) {
        const clean = String(sourceService.duration).toLowerCase();
        if (clean.includes('h')) {
          const parts = clean.split('h');
          const parsed = (parseFloat(parts[0]) || 0) * 60 + (parseFloat(parts[1]) || 0);
          if (parsed > 0) return parsed;
        } else {
          const parsed = parseInt(clean);
          if (!isNaN(parsed) && parsed > 0) return parsed;
        }
      }

      const isLaser = categoryName.includes('láser') || categoryName.includes('laser') || currentProf === 'Sofía';
      return isLaser ? 30 : 60;
    };

    // Slots de un día concreto: si la fecha es un "día extra" del profesional, usa el
    // horario de esa fecha; si no, el horario normal (con sus excepciones por día de semana).
    const getDaySlots = (schedule, dateStr) => {
      const extra = schedule.extraDates && schedule.extraDates[dateStr];
      if (extra) return [...extra.slots];
      const dow = new Date(dateStr + "T12:00:00").getDay();
      return schedule.getSlots ? schedule.getSlots(dow) : [...schedule.slots];
    };

    // Categoría real del servicio (la del carrito o, si falta, la del catálogo en la base de datos).
    const resolveItemCategory = (item) => {
      if (item.category) return item.category;
      const live = dbServices.find(s => (item.id && s.id === item.id) || s.title === item.title);
      if (live && live.category) return live.category;
      return (item.isGiftCard || (item.title || '').toLowerCase().includes('gift card')) ? 'Gift Card' : '';
    };

    const getMarielRules = (serviceTitle) => {
      if (!serviceTitle) return null;
      const marielConfig = PROFESSIONAL_SCHEDULES['Mariel'];
      if (!marielConfig || !marielConfig.customGroups) return null;

      for (const group of marielConfig.customGroups) {
        if (group.services && group.services.includes(serviceTitle)) {
          return {
            maxConcurrency: group.maxConcurrency,
            forcedDuration: group.forcedDuration,
            slots: group.slots
          };
        }
      }
      return { maxConcurrency: 2, forcedDuration: null, slots: marielConfig.slots || ["10:30", "11:00", "12:00", "12:30", "13:30", "14:00", "15:00", "15:30", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"] };
    };

    // Helper: recarga los calendarios hermanos cuando se hace una elección
    window.reRenderSiblingCartItems = (currentCartId, dateStr, currentProfRaw, appts, blocked) => {
      document.querySelectorAll('.prof-date-input').forEach(otherDateInput => {
        const otherCartId = otherDateInput.getAttribute('data-cart-id');
        if (String(otherCartId) !== String(currentCartId)) {
          if (otherDateInput.value === dateStr) {
            const otherProfRaw = otherDateInput.getAttribute('data-prof');
            const thisCategory = window.cart[currentCartId]?.category || '';
            const otherCategory = window.cart[otherCartId]?.category || '';
            if (resolveProf(currentProfRaw, thisCategory) === resolveProf(otherProfRaw, otherCategory)) {
              renderTimeSlots(otherProfRaw, otherCartId, dateStr, appts, blocked);
            }
          }
        }
      });
    };

    // --- EL NUEVO BLOQUE RENDER TIME SLOTS CON ARREGLO DE SOLAPAMIENTO FINAL ---
    function renderTimeSlots(prof, cartId, dateStr, appts, blocked) {
      const slotsContainer = document.querySelector(`.prof-time-slots[data-cart-id="${cartId}"]`);
      if (!slotsContainer) return;
      slotsContainer.innerHTML = '';
      if (!dateStr) return;

      // Limpieza Condicional de UI (Solo borra la hora si el usuario cambió el día)
      const dateInput = document.querySelector(`.prof-date-input[data-cart-id="${cartId}"]`);
      const timeInput = document.querySelector(`.prof-time-input[data-cart-id="${cartId}"]`);
      const lastRenderedDate = dateInput ? dateInput.getAttribute('data-last-rendered-date') : null;

      if (lastRenderedDate !== dateStr) {
        if (timeInput) timeInput.value = '';
        const summarySpan = document.getElementById(`summary-datetime-cart-${cartId}`);
        if (summarySpan) summarySpan.textContent = '-';
        if (dateInput) dateInput.setAttribute('data-last-rendered-date', dateStr);
      }

      const thisCartItem = (window.cart && window.cart[cartId]) ? window.cart[cartId] : null;
      const thisCategory = thisCartItem ? thisCartItem.category : '';
      const realProf = resolveProf(prof, thisCategory);

      const schedule = PROFESSIONAL_SCHEDULES[realProf] || { days: [1, 2, 3, 4, 5, 6], slots: ["10:00", "11:00", "14:00", "15:00", "16:00", "17:00"] };
      let baseSlots = getDaySlots(schedule, dateStr);
      let activeSlots = [...baseSlots];

      const isLaser = (thisCategory || '').toLowerCase().includes('láser') || (thisCategory || '').toLowerCase().includes('laser');

      if (isLaser) {
        const defaultLaserSlots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];
        const { start: laserStart, end: laserEnd } = resolveLaserDayInfo(dateStr);

        if (laserStart && laserEnd) {
          const [sh, sm] = laserStart.split(':').map(Number);
          const [eh, em] = laserEnd.split(':').map(Number);
          let mins = sh * 60 + (sm || 0);
          const endMins = eh * 60 + (em || 0);
          const generated = [];
          while (mins < endMins) {
            generated.push(String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'));
            mins += 60;
          }
          activeSlots = generated.length > 0 ? generated : defaultLaserSlots;
        } else {
          activeSlots = defaultLaserSlots;
        }
        baseSlots = activeSlots;
      }

      let shiftEnd = 20 * 60;
      if (baseSlots && baseSlots.length > 0) {
        shiftEnd = timeToMins(baseSlots[baseSlots.length - 1]) + 120;
      }

      const checkItem = thisCartItem ? { ...thisCartItem, selectedProf: realProf } : null;
      let marielRules = null;

      if (realProf === 'Mariel' && checkItem) {
        marielRules = getMarielRules(checkItem.title);
        if (marielRules) {
          activeSlots = [...marielRules.slots];
        }
      } else if (activeSlots.length > 0) {
        const expandedSlots = [];
        activeSlots.forEach(slot => {
          expandedSlots.push(slot);
          const [h, m] = slot.split(':').map(Number);
          const nextMins = m + 30;
          const nextH = h + Math.floor(nextMins / 60);
          const nextM = nextMins % 60;
          const nextSlot = `${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`;
          if (!activeSlots.includes(nextSlot)) {
            expandedSlots.push(nextSlot);
          }
        });
        // Límite estricto: nunca mostrar un slot en las 20:00 o posterior
        activeSlots = expandedSlots.filter(s => s < '20:00').sort();
      }

      if (!document.getElementById('mariel-partial-style')) {
        const style = document.createElement('style');
        style.id = 'mariel-partial-style';
        style.textContent = `
           .time-slot.partial-booked {
               background-color: #fef08a !important;
               color: #854d0e !important;
               border-color: #eab308 !important;
           }
           .time-slot.partial-booked.selected {
               background-color: #1a1a1a !important;
               color: #ffffff !important;
               border-color: #1a1a1a !important;
           }
         `;
        document.head.appendChild(style);
      }

      activeSlots.forEach(time => {
        const thisStart = timeToMins(time);
        let thisDuration = checkItem ? parseDuration(checkItem.duration, checkItem) : 60;
        let maxConcurrency = (realProf === 'Mariel' || (thisCategory || '').toLowerCase().includes('peluqu')) ? 2 : 1;

        if (marielRules) {
          if (marielRules.forcedDuration) thisDuration = marielRules.forcedDuration;
          maxConcurrency = marielRules.maxConcurrency;
        }

        const thisEnd = thisStart + thisDuration;

        let isExceedingShift = thisEnd > shiftEnd;
        if (realProf === 'Mariel') {
          isExceedingShift = false;
        }

        const dbOverlapsCount = (appts || []).filter(a => {
          if (a.professional !== realProf || a.date !== dateStr || a.status === 'cancelado') return false;
          if (realProf === 'Mariel') return a.time === time;

          const aStart = timeToMins(a.time);
          const aDuration = parseDuration(a.duration || a.durationMinutes, { ...a, selectedProf: realProf });
          const aEnd = aStart + aDuration;
          return (thisStart < aEnd) && (aStart < thisEnd);
        }).length;

        const dayBlocks = blocked[dateStr] || [];
        const isBlockedByTime = dayBlocks.some(b => {
          const matchProf = (b.professional === 'Todos' || b.professional === realProf);
          const matchCat = (b.category === 'Todas' || !thisCategory || b.category === thisCategory);
          if (!matchProf || !matchCat) return false;
          if (b.isFullDay) return true;

          const blockStart = timeToMins(b.startTime);
          const blockEnd = timeToMins(b.endTime);
          return (thisStart < blockEnd) && (blockStart < thisEnd);
        });

        const { isLaserDay } = resolveLaserDayInfo(dateStr);
        const isLaserExclusion = isLaserDay && (thisCategory || '').toLowerCase().includes('cera');

        let cartOverlapsCount = 0;
        let isDirectlyPreSelected = false; // Nos avisa si este slot en particular es el que se eligió en el paso anterior

        document.querySelectorAll('.prof-date-input').forEach(otherDateInput => {
          const otherCartId = otherDateInput.getAttribute('data-cart-id');
          if (String(otherCartId) === String(cartId)) return; // Ignorar el paso actual

          const otherTimeInput = document.querySelector(`.prof-time-input[data-cart-id="${otherCartId}"]`);
          if (!otherDateInput.value || !otherTimeInput || !otherTimeInput.value) return;
          if (otherDateInput.value !== dateStr) return; // Debe coincidir la fecha

          // Usar el selectedProf del item del carrito (ya resuelto por book.js)
          const otherItem = window.cart[otherCartId];
          if (!otherItem) return;
          const resolvedOtherProf = otherItem.selectedProf || '';
          if (!resolvedOtherProf || resolvedOtherProf === 'SIN_ASIGNAR') return;

          if (resolvedOtherProf !== realProf) return; // Deben chocar con la misma persona

          const otherStart = timeToMins(otherTimeInput.value);
          let itemDur = parseDuration(otherItem.duration, { ...otherItem, selectedProf: resolvedOtherProf });
          if (!itemDur || itemDur <= 0) itemDur = 60;

          if (resolvedOtherProf === 'Mariel') {
            const mRules = getMarielRules(otherItem.title);
            if (mRules && mRules.forcedDuration) itemDur = mRules.forcedDuration;
          }

          const otherEnd = otherStart + itemDur;

          if (realProf === 'Mariel') {
            if (otherTimeInput.value === time) {
              cartOverlapsCount++;
              isDirectlyPreSelected = true;
            }
          } else {
            if ((thisStart < otherEnd) && (otherStart < thisEnd)) {
              cartOverlapsCount++;
            }
            // Si este bloque de 30 mins está contenido dentro del turno reservado en el otro paso
            if (thisStart >= otherStart && thisStart < otherEnd) {
              isDirectlyPreSelected = true;
            }
          }
        });

        const now = new Date();
        const currentLocalStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        const isToday = (dateStr === currentLocalStr);
        const currentMins = now.getHours() * 60 + now.getMinutes();
        const isPastTime = isToday && (thisStart < currentMins);

        const isCapacityFull = (dbOverlapsCount + cartOverlapsCount) >= maxConcurrency;

        // ¿El inicio de este bloque cae realmente dentro de un turno o bloqueo existente?
        // Si no, el bloque está libre aunque el servicio elegido no entre antes del siguiente turno.
        const startInsideBusy = isDirectlyPreSelected
          || (appts || []).some(a => {
            if (a.professional !== realProf || a.date !== dateStr || a.status === 'cancelado') return false;
            const aStart = timeToMins(a.time);
            const aEnd = aStart + parseDuration(a.duration || a.durationMinutes, { ...a, selectedProf: realProf });
            return thisStart >= aStart && thisStart < aEnd;
          })
          || dayBlocks.some(b => {
            const matchProf = (b.professional === 'Todos' || b.professional === realProf);
            const matchCat = (b.category === 'Todas' || !thisCategory || b.category === thisCategory);
            if (!matchProf || !matchCat) return false;
            if (b.isFullDay) return true;
            return thisStart >= timeToMins(b.startTime) && thisStart < timeToMins(b.endTime);
          });

        // Un bloque libre cuyo servicio no entra antes del próximo turno/bloqueo NO se marca como
        // ocupado: solo se muestran ocupados los bloques realmente tomados. Si la clienta lo elige,
        // el chequeo de bloques consecutivos del click le avisa que no entra.
        const doesNotFit = (isCapacityFull || isBlockedByTime) && !startInsideBusy && !isLaserExclusion
          && !isExceedingShift && !isPastTime && maxConcurrency === 1 && realProf !== 'Mariel';

        const slot = document.createElement('div');
        slot.setAttribute('data-time', time);

        if (!doesNotFit && (isCapacityFull || isBlockedByTime || isLaserExclusion || isExceedingShift || isPastTime)) {
          slot.className = 'time-slot taken disabled blocked-slot';
          slot.setAttribute('disabled', 'true');

          let reason = 'Ocupado';

          if (isPastTime) {
            reason = 'Fuera de horario';
          } else if (isDirectlyPreSelected && isCapacityFull) {
            reason = 'Seleccionado'; // El bloque que el usuario sí eligió antes
          } else if (cartOverlapsCount > 0 && isCapacityFull) {
            reason = 'Ocupado'; // El bloque que no entra por culpa matemática (ej: las 12:30)
          } else if (isLaserExclusion) {
            reason = 'Ocupado (Láser)';
          } else if (isBlockedByTime) {
            reason = 'Ocupado';
          } else if (isExceedingShift) {
            reason = 'Fuera horario';
          }

          slot.textContent = reason;

          // Estilo en rojo tachado solo para los seleccionados del carrito
          if (reason === 'Seleccionado') {
            slot.style.backgroundColor = '#fee2e2';
            slot.style.borderColor = '#ef4444';
            slot.style.color = '#b91c1c';
            slot.innerHTML = `<div class="d-flex flex-column align-items-center justify-content-center h-100" style="line-height: 1.2;">
                 <span style="font-size: 0.8rem; text-decoration: line-through;">${time}</span>
                 <span style="font-size: 0.6rem; font-weight: 800; text-transform: uppercase;">Seleccionado</span>
              </div>`;
          }

        } else {
          slot.className = 'time-slot';
          slot.textContent = time;

          // Restaurar visualmente si ya estaba seleccionado en ESTE paso
          if (timeInput && timeInput.value === time) {
            slot.classList.add('selected');
          }

          if (!isCapacityFull && maxConcurrency === 2 && (dbOverlapsCount + cartOverlapsCount) === 1) {
            slot.classList.add('partial-booked');
          }

          slot.addEventListener('click', () => {
            slotsContainer.querySelectorAll('.time-slot').forEach(s => {
              s.classList.remove('selected');
              s.style.backgroundColor = '';
              s.style.borderColor = '';
              s.style.color = '';
              s.style.transform = '';
            });

            if (realProf === 'Mariel') {
              slot.classList.add('selected');
              if (timeInput) timeInput.value = time;
              // Actualizar otras pantallas en tiempo real
              window.reRenderSiblingCartItems(cartId, dateStr, prof, appts, blocked);
            } else {
              const myDuration = thisDuration || 60;
              const mySlotsArr = getSlotsForRange(thisStart, myDuration);

              const slotElements = [];
              let isSequenceValid = true;

              mySlotsArr.forEach(expectedTime => {
                const sElem = slotsContainer.querySelector(`.time-slot[data-time="${expectedTime}"]`);
                if (!sElem || sElem.classList.contains('taken') || sElem.classList.contains('disabled')) {
                  isSequenceValid = false;
                }
                if (sElem) slotElements.push(sElem);
              });

              if (isSequenceValid) {
                slotElements.forEach(sElem => {
                  sElem.classList.add('selected');
                });
                if (timeInput) timeInput.value = time;
                // Actualizar otras pantallas en tiempo real
                window.reRenderSiblingCartItems(cartId, dateStr, prof, appts, blocked);
              } else {
                slotElements.forEach(sElem => {
                  sElem.style.backgroundColor = '#ffeef0';
                  sElem.style.borderColor = '#e74c3c';
                  sElem.style.color = '#e74c3c';
                  sElem.style.transform = 'scale(0.98)';

                  setTimeout(() => {
                    sElem.style.backgroundColor = '';
                    sElem.style.borderColor = '';
                    sElem.style.color = '';
                    sElem.style.transform = '';
                  }, 2500);
                });
                if (timeInput) timeInput.value = '';
                const endMins = thisStart + myDuration;
                const endLabel = String(Math.floor(endMins / 60)).padStart(2, '0') + ':' + String(endMins % 60).padStart(2, '0');
                window.showPremiumAlert("No entra en ese horario", "Este servicio dura " + myDuration + " min (" + mySlotsArr.length + " bloques) y si empieza a las " + time + " terminaría a las " + endLabel + ", pisando un turno o bloqueo. Elegí un horario anterior o con más espacio libre.", "warning");
              }
            }
          });
        }
        slotsContainer.appendChild(slot);
      });
    }
    // =====================================================================
    // REGLAS DE FECHAS POR SERVICIO
    // =====================================================================
    // Para agregar nuevas restricciones, simplemente sumá una entrada acá.
    //
    // Tipos de regla soportados:
    //   'exact_dates'  → solo se habilitan las fechas listadas en `dates` (formato 'YYYY-MM-DD')
    //   'weekdays_only' → solo se habilitan los días de la semana listados en `days`
    //                     (0=Dom, 1=Lun, 2=Mar, 3=Mié, 4=Jue, 5=Vie, 6=Sáb)
    //
    // CLAVE: el campo `service` debe coincidir exactamente con el `title` del servicio
    // en el carrito (sensible a mayúsculas). Si la dueña pide agregar fechas de
    // depilación, simplemente sumá el string 'YYYY-MM-DD' al array `dates`.
    // =====================================================================
    const SERVICE_DATE_RULES = [
      {
        service: 'Depilación Definitiva',
        type: 'exact_dates',
        dates: [
          '2026-07-25',   // 25 de Julio 2026
          '2026-08-29',   // 29 de Agosto 2026
          '2026-09-26',   // 26 de Septiembre 2026
          // → Agregar nuevas fechas aquí, formato 'YYYY-MM-DD'
        ]
      },
      {
        service: 'PRP',
        type: 'weekdays_only',
        days: [4]  // Solo Jueves (0=Dom, 1=Lun, ..., 4=Jue)
      }
    ];

    function renderCalendar(prof, cartId, dateObj, appts, blockedLookup) {
      const container = document.querySelector(`.custom-calendar-container[data-cart-id="${cartId}"]`);
      if (!container) return;

      const thisCartItem = (window.cart && window.cart[cartId]) ? window.cart[cartId] : null;
      const thisCategory = thisCartItem ? thisCartItem.category : '';
      const realProf = resolveProf(prof, thisCategory);

      const year = dateObj.getFullYear();
      const month = dateObj.getMonth();
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const monthYearLabel = container.querySelector('.calendar-month-year');
      monthYearLabel.textContent = `${monthNames[month]} ${year}`;

      const daysContainer = container.querySelector('.calendar-grid-days');
      daysContainer.innerHTML = '';

      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      for (let i = 0; i < firstDay; i++) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'calendar-day empty';
        daysContainer.appendChild(emptyDiv);
      }

      const hiddenInput = document.querySelector(`.prof-date-input[data-cart-id="${cartId}"]`);
      const selectedDate = hiddenInput ? hiddenInput.value : '';
      const schedule = PROFESSIONAL_SCHEDULES[realProf] || { days: [1, 2, 3, 4, 5, 6], slots: ["10:00", "11:00", "14:00", "15:00", "16:00", "17:00"] };

      for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        dayDiv.textContent = day;

        const cellDate = new Date(year, month, day);
        const dayOfWeek = cellDate.getDay();
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        let isDisabled = false;
        let dayClass = '';

        const dayBlocks = blockedLookup[dateStr] || [];
        const isFullDayBlocked = dayBlocks.some(b => {
          const matchProf = (b.professional === 'Todos' || b.professional === realProf);
          const matchCat = (b.category === 'Todas' || b.category === thisCategory);
          return matchProf && matchCat && b.isFullDay === true;
        });

        const { isLaserDay } = resolveLaserDayInfo(dateStr);
        const isLaserExclusion = isLaserDay && (thisCategory || '').toLowerCase().includes('cera');

        if (cellDate < today) {
          isDisabled = true;
        } else if (thisCartItem && advanceInfo(thisCartItem).restricted && cellDate < earliestDate(thisCartItem)) {
          // Servicio con anticipación mínima: los días anteriores a la fecha permitida quedan deshabilitados
          isDisabled = true;
        } else {
          // --- RESTRICCIONES POR SERVICIO (SERVICE_DATE_RULES) ---
          // Se resuelve el título del servicio del carrito para buscar su regla.
          const thisServiceTitle = thisCartItem ? (thisCartItem.title || '') : '';
          const serviceRule = SERVICE_DATE_RULES.find(r => r.service === thisServiceTitle);

          if (serviceRule) {
            if (serviceRule.type === 'exact_dates') {
              // Solo las fechas exactas de la lista están habilitadas
              if (!serviceRule.dates.includes(dateStr)) {
                isDisabled = true;
              }
            } else if (serviceRule.type === 'weekdays_only') {
              // Solo los días de semana permitidos están habilitados
              if (!serviceRule.days.includes(dayOfWeek)) {
                isDisabled = true;
              }
            }
          }
        }

        // Si ya fue deshabilitado por las reglas del servicio, no hace falta
        // evaluar el resto de lógica de horarios/bloqueos.
        if (!isDisabled) {
          const isExtraDate = !!(schedule.extraDates && schedule.extraDates[dateStr]);
          if (!schedule.days.includes(dayOfWeek) && !isExtraDate) {
            isDisabled = true;
          } else if (schedule.isSpecial && schedule.check && !schedule.check(dateStr, thisCategory)) {
            isDisabled = true;
          } else if (isFullDayBlocked || isLaserExclusion) {
            isDisabled = true;
            dayClass = isLaserExclusion ? 'calendar-laser' : 'calendar-red';
          } else {
            const activeSlots = getDaySlots(schedule, dateStr);
            const isLaserDayCheck = (thisCategory || '').toLowerCase().includes('laser') || (thisCategory || '').toLowerCase().includes('láser');

            const totalAvailableMinutes = isLaserDayCheck ? 720 : (activeSlots ? activeSlots.length * 60 : 0);

            const dayApptsList = appts.filter(a => a.professional === realProf && a.date === dateStr);
            const occupiedMinutes = dayApptsList.reduce((sum, a) => sum + parseDuration(a.duration || a.durationMinutes, a), 0);

            const freeMinutes = totalAvailableMinutes - occupiedMinutes;
            const thisCartDuration = thisCartItem ? parseDuration(thisCartItem.duration, thisCartItem) : 60;

            if (freeMinutes <= 0 || freeMinutes < thisCartDuration) {
              isDisabled = true;
              dayClass = 'calendar-red';
            } else if (freeMinutes <= (totalAvailableMinutes / 2)) {
              dayClass = 'calendar-yellow';
            } else {
              dayClass = 'calendar-green';
            }
          }
        }

        if (dayClass) dayDiv.classList.add(dayClass);

        if (isDisabled) {
          dayDiv.classList.add('disabled');
        } else {
          if (dateStr === selectedDate) dayDiv.classList.add('selected');

          dayDiv.addEventListener('click', () => {
            container.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
            dayDiv.classList.add('selected');
            if (hiddenInput) {
              hiddenInput.value = dateStr;
              document.querySelectorAll('.prof-date-input').forEach(other => {
                if (other.value && other.getAttribute('data-cart-id') !== String(cartId)) {
                  renderTimeSlots(other.getAttribute('data-prof'), other.getAttribute('data-cart-id'), other.value, appts, blockedLookup);
                }
              });
              renderTimeSlots(prof, cartId, dateStr, appts, blockedLookup);
            }
          });
        }
        daysContainer.appendChild(dayDiv);
      }
    }

    if (calendars) {
      calendars.forEach(c => {
        const prof = c.getAttribute('data-prof');
        const cartId = c.getAttribute('data-cart-id');
        const hiddenInput = document.querySelector(`.prof-date-input[data-cart-id="${cartId}"]`);
        if (hiddenInput && hiddenInput.value) {
          renderTimeSlots(prof, cartId, hiddenInput.value, allAppointments, blockedLookup);
        }
      });
    }

    const timeSlots = document.querySelectorAll('.time-slot');
    if (timeSlots) {
      timeSlots.forEach(slot => {
        slot.addEventListener('click', (e) => {
          const container = e.target.closest('.prof-time-slots');
          if (container) {
            container.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
          }
          slot.classList.add('selected');
        });
      });
    }

    const bookingForm = document.getElementById('booking-form');
    const successDoc = document.getElementById('book-success');

    if (submitBtn && bookingForm && successDoc) {
      submitBtn.addEventListener('click', async () => {
        const ORIGINAL_TEXT = 'Confirmar Reserva y Pagar';

        // Paso 1: Deshabilitar inmediatamente para prevenir doble clic
        submitBtn.disabled = true;
        submitBtn.textContent = 'Procesando pago...';

        // Ciclo de textos que transmite progreso mientras el cold-start de Cloud Run arranca
        const loadingMessages = [
          'Procesando pago...',
          'Conectando de forma segura...',
          'Generando link de cobro...',
          'Redirigiendo a Mercado Pago...'
        ];
        let msgIndex = 0;
        const rotateInterval = setInterval(() => {
          msgIndex = (msgIndex + 1) % loadingMessages.length;
          submitBtn.textContent = loadingMessages[msgIndex];
        }, 1800);

        // Helper para restablecer el botón en cualquier camino de error
        const resetBtn = () => {
          clearInterval(rotateInterval);
          submitBtn.textContent = ORIGINAL_TEXT;
          submitBtn.disabled = false;
        };

        const cartItems = window.cart || [];

        const termsCheck = document.getElementById('terms-check');
        if (termsCheck && !termsCheck.checked) {
          window.showPremiumAlert("Términos y Condiciones", "Debes aceptar los términos y condiciones para continuar.", "warning");
          resetBtn();
          return;
        }

        let gcDetails = null;
        if (cartItems.some(i => i.isGiftCard)) {
          const recipient = document.getElementById('gc-recipient')?.value;
          const sender = document.getElementById('gc-sender')?.value;
          const message = document.getElementById('gc-message')?.value;

          if (!recipient || !sender) {
            window.showPremiumAlert("Faltan Datos", "Por favor, completa los datos de la Gift Card (Para y De).", "warning");
            submitBtn.textContent = 'Confirmar Reserva y Pagar';
            submitBtn.disabled = false;
            return;
          }
          gcDetails = {
            recipient,
            sender,
            message: message || '',
            code: 'GC-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
            isRedeemed: false,
            price: cartItems.find(i => i.isGiftCard)?.price || 0
          };
          window.lastGeneratedGC = gcDetails;
        }

        // Todo servicio debe tener categoría real. Si falta, no se reserva (nunca se guarda "General").
        const itemWithoutCat = cartItems.find(i => !resolveItemCategory(i));
        if (itemWithoutCat) {
          window.showPremiumAlert("Servicio no disponible", "El servicio \"" + itemWithoutCat.title + "\" no tiene categoría asignada. Por favor, comunicate con el local.", "error");
          resetBtn();
          return;
        }

        // Servicios que no se pueden reservar para el mismo día (por si la clienta llegó a elegir hoy)
        const tooSoon = cartItems.find((item, i) => {
          if (!advanceInfo(item).restricted) return false;
          const dIn = document.querySelector(`.prof-date-input[data-cart-id="${i}"]`);
          return dIn && dIn.value && dIn.value < toDateStr(earliestDate(item));
        });
        if (tooSoon) {
          const first = earliestDate(tooSoon).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
          window.showPremiumAlert("Reserva con anticipación", "\"" + tooSoon.title + "\" se puede reservar a partir del " + first + ". Elegí otra fecha.", "warning");
          resetBtn();
          return;
        }

        const assignedIntervals = [];
        let hasOverlapError = false;

        for (let i = 0; i < cartItems.length; i++) {
          const item = cartItems[i];
          if (item.isGiftCard || (item.title || '').toLowerCase().includes('gift card')) continue;

          const dInput = document.querySelector(`.prof-date-input[data-cart-id="${i}"]`);
          const tInput = document.querySelector(`.prof-time-input[data-cart-id="${i}"]`);
          if (!dInput || !tInput || !dInput.value || !tInput.value) continue;

          // Usar directamente el selectedProf del item (ya resuelto por book.js)
          let itemProf = item.selectedProf || 'SIN_ASIGNAR';
          if (itemProf === 'SIN_ASIGNAR') continue; // No se puede reservar sin profesional

          const [h, m] = tInput.value.split(':').map(Number);
          const startMins = h * 60 + (m || 0);
          const duration = parseDuration(item.duration, { ...item, selectedProf: itemProf }) || 60;
          const endMins = startMins + duration;

          const overlap = assignedIntervals.some(a => {
            return a.prof === itemProf && a.date === dInput.value &&
              (startMins < a.end) && (endMins > a.start);
          });

          if (overlap) {
            hasOverlapError = true;
            break;
          }
          assignedIntervals.push({ prof: itemProf, date: dInput.value, start: startMins, end: endMins });
        }

        if (hasOverlapError) {
          window.showPremiumAlert("Superposición Confirmada", "Hay una superposición de horarios para el mismo profesional. Por favor, revisá tus turnos seleccionados en el resumen.", "error");
          resetBtn();
          return;
        }

        let totalToPay = 0;
        const pendingApptIds = [];
        const apptPromises = [];
        const mpItems = [];

        for (let i = 0; i < cartItems.length; i++) {
          const item = cartItems[i];

          if (item.isGiftCard || (item.title || '').toLowerCase().includes('gift card')) {
            totalToPay += Number(item.price);
            mpItems.push({
              title: item.title,
              unit_price: Number(item.price),
              quantity: 1
            });

            const appointmentData = {
              userId: currentUser.uid,
              category: resolveItemCategory(item),
              services: [{ id: item.id, title: item.title, price: item.price, duration: item.duration, category: item.category }],
              service: item.title,
              totalPrice: item.price,
              señaAmount: Number(item.price),
              professional: 'Gift Card',
              date: '',
              time: '',
              status: 'pending_pay',
              giftCardDetails: gcDetails,
              durationMinutes: parseDuration(item.duration, item),
              createdAt: new Date().toISOString()
            };
            apptPromises.push(createAppointment(appointmentData));
          } else {
            totalToPay += 8000;
            mpItems.push({
              title: `Seña: ${item.title}`,
              unit_price: 8000,
              quantity: 1
            });

            const dateInput = document.querySelector(`.prof-date-input[data-cart-id="${i}"]`);
            const timeInput = document.querySelector(`.prof-time-input[data-cart-id="${i}"]`);

            // Usar directamente el selectedProf del item (ya resuelto por book.js)
            const profFallback = item.selectedProf || 'SIN_ASIGNAR';
            const resolvedProf = dateInput ? dateInput.getAttribute('data-prof') : profFallback;

            // Foto del precio al reservar: original, % de descuento, precio final y ahorro (para estadísticas)
            const pricing = pricingFields(item);

            const appointmentData = {
              userId: currentUser.uid,
              category: resolveItemCategory(item),
              services: [{ id: item.id, title: item.title, price: item.price, finalPrice: pricing.finalPrice, duration: item.duration, category: item.category }],
              service: item.title,
              totalPrice: pricing.finalPrice,
              ...pricing,
              señaAmount: 8000,
              professional: resolvedProf,
              date: dateInput ? dateInput.value : '',
              time: timeInput ? timeInput.value : '',
              status: 'pending_pay',
              giftCardDetails: null,
              durationMinutes: parseDuration(item.duration, { ...item, selectedProf: resolvedProf }),
              createdAt: new Date().toISOString()
            };
            apptPromises.push(createAppointment(appointmentData));
          }
        }

        // Los turnos se guardan en paralelo (antes uno por uno) para llegar más rápido a Mercado Pago.
        (await Promise.all(apptPromises)).forEach(id => { if (id) pendingApptIds.push(id); });

        if (pendingApptIds.length === 0) {
          window.showPremiumAlert("Error de Solicitud", "Error creando la solicitud. Intenta nuevamente.", "error");
          resetBtn();
          return;
        }

        try {
          localStorage.setItem('last_pending_appts', JSON.stringify(pendingApptIds));
          const apptsStr = pendingApptIds.join(',');
          const prefData = await createMPPreference(mpItems, apptsStr);

          if (prefData && prefData.init_point) {
            // Éxito: limpiar el intervalo justo antes de redirigir
            clearInterval(rotateInterval);
            submitBtn.textContent = 'Redirigiendo a Mercado Pago...';
            window.location.href = prefData.init_point;
          } else {
            window.showPremiumAlert("Error de Red", "Error generando la preferencia de pago. Intenta nuevamente. Revisa la conexión.", "error");
            resetBtn();
          }
        } catch (error) {
          console.error('MP Error:', error);
          window.showPremiumAlert("Error de Pago", "Error crítico en el proceso de pago. Intenta de nuevo.", "error");
          resetBtn();
        }
      });

      async function createMPPreference(itemsArray, externalRef) {
        try {
          const response = await fetch(PAYMENT_API + '/create_preference', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ items: itemsArray, external_reference: externalRef }),
          });
          const data = await response.json();
          return data;
        } catch (error) {
          console.error("Error fetching preference from backend:", error);
          return null;
        }
      }
    }
  } else if (e.detail.view === 'admin') {
    const confirmBtns = document.querySelectorAll('.btn-confirm-appt');
    const cancelBtns = document.querySelectorAll('.btn-cancel-appt');

    confirmBtns.forEach(btn => {
      btn.addEventListener('click', async (ev) => {
        const id = ev.target.getAttribute('data-id');
        window.showPremiumConfirm('Confirmar Turno', '¿Marcar este turno como Confirmado?', 'Confirmar', async () => {
          const { updateAppointmentStatus } = await import('./firebase.js');
          const success = await updateAppointmentStatus(id, 'confirmed');
          if (success) window.location.reload();
        }, 'info');
      });
    });

    cancelBtns.forEach(btn => {
      btn.addEventListener('click', async (ev) => {
        const id = ev.target.getAttribute('data-id');
        window.showPremiumConfirm('Cancelar Turno', '¿Estás seguro de cancelar este turno?', 'Sí, Cancelar', async () => {
          const { updateAppointmentStatus } = await import('./firebase.js');
          const success = await updateAppointmentStatus(id, 'cancelado');
          if (success) window.location.reload();
        });
      });
    });

    const redeemBtns = document.querySelectorAll('.btn-redeem-gc');
    redeemBtns.forEach(btn => {
      btn.addEventListener('click', async (ev) => {
        const id = ev.target.getAttribute('data-id');
        window.showPremiumConfirm('Canjear Gift Card', '¿Confirmas el canje de esta Gift Card?', 'Canjear', async () => {
          const { redeemGiftCard } = await import('./firebase.js');
          const success = await redeemGiftCard(id);
          if (success) {
            window.showPremiumAlert("¡Éxito!", "Gift Card canjeada con éxito y aplicada al perfil.", "success");
            window.location.reload();
          }
        }, 'info');
      });
    });
  }
});

// --- App Initialization & Event Listeners ---
const initApp = async () => {
  // Links viejos de Firebase (?mode=resetPassword&oobCode=...) -> pantalla propia de nueva contraseña
  const q = new URLSearchParams(window.location.search);
  if (q.get('mode') === 'resetPassword' && q.get('oobCode')) {
    window.history.replaceState(null, '', window.location.pathname + '#reset?code=' + encodeURIComponent(q.get('oobCode')));
  }

  // Navigation event listeners
  window.addEventListener('hashchange', router);

  window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
      if (window.scrollY > 20) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    }
  });

  // Global scroll listener for header & scrollToTopBtn
  window.addEventListener('scroll', () => {
    const scrollBtn = document.getElementById('scrollToTopBtn');
    if (scrollBtn) {
      if (window.scrollY > 300) {
        scrollBtn.style.display = 'flex';
      } else {
        scrollBtn.style.display = 'none';
      }
    }

    const header = document.querySelector('.navbar');
    if (header) {
      if (window.scrollY > 50) {
        header.classList.add('nav-scrolled');
      } else {
        header.classList.remove('nav-scrolled');
      }
    }
  });

  // scrollToTopBtn click listener (without setTimeout)
  const scrollBtn = document.getElementById('scrollToTopBtn');
  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Payment load listener
  window.addEventListener('load', () => {
    const href = window.location.href;
    const isApproved = href.includes('collection_status=approved') || href.includes('status=approved');
    const isRejected = href.includes('collection_status=rejected') || href.includes('status=rejected') || href.includes('collection_status=null');

    if (isApproved || isRejected) {
      window.lastBookingStatus = isApproved ? 'approved' : 'rejected';
      window.cart = [];
      localStorage.removeItem('last_pending_appts');
      window.history.replaceState({}, document.title, window.location.pathname);
      if (isApproved) window.location.hash = '#appointments';
      else {
        window.showPremiumAlert("Error de Pago", "Hubo un problema con tu pago. Por favor intenta nuevamente.", "error");
        window.location.hash = '#book';
      }
    }
  });

  let initialAuthResolved = false;
  let reminderUid = null;

  // Firebase auth state listener
  onAuthStateChanged(auth, (user) => {
    currentUser = user;

    // Turnos de hoy del usuario: se consulta una vez por sesión de usuario y el home espera
    // el resultado (window.todayReminderPromise) antes de mostrar el aviso de mudanza.
    let newReminder = null;
    if (user && reminderUid !== user.uid) {
      reminderUid = user.uid;
      newReminder = getTodayAppointments(user).catch(err => { console.error('Error en aviso de turno de hoy:', err); return []; });
      window.todayReminderPromise = newReminder;
    } else if (!user) {
      reminderUid = null;
      window.todayReminderPromise = Promise.resolve([]);
    }

    if (typeof updateNavbarState === 'function') {
      updateNavbarState(user);
    }

    if (!initialAuthResolved) {
      initialAuthResolved = true;
      router();
    } else {
      const hash = window.location.hash.replace('#', '') || 'home';
      if (!user && (hash === 'profile' || hash === 'appointments' || hash === 'book' || hash === 'admin' || hash === 'empleado')) {
        router();
      }
    }

    if (newReminder) newReminder.then(showTodayAppointmentReminder);
  });
};

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}