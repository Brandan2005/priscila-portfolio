/**
 * Profile.js
 * User Profile Management
 * Incluye zona geográfica (provincia + barrio/localidad) — se usa para
 * mostrar precios de la comunidad cerca tuyo, nunca una dirección exacta.
 */
import { store } from '../store/AppStore.js';
import { db, storage } from '../services/Firebase.js';
import { ref, update } from 'firebase/database';
import { ref as sRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import gsap from 'gsap';
import { showAlert } from '../utils/dialogs.js';

const PROVINCIAS = [
  'Ciudad Autónoma de Buenos Aires', 'Buenos Aires', 'Catamarca', 'Chaco', 'Chubut',
  'Córdoba', 'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja',
  'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis',
  'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán',
];

// Los 48 barrios oficiales de CABA — para el resto del país el barrio/localidad se escribe libre
const BARRIOS_CABA = [
  'Agronomía','Almagro','Balvanera','Barracas','Belgrano','Boedo','Caballito','Chacarita',
  'Coghlan','Colegiales','Constitución','Flores','Floresta','La Boca','La Paternal','Liniers',
  'Mataderos','Monte Castro','Monserrat','Nueva Pompeya','Núñez','Palermo','Parque Avellaneda',
  'Parque Chacabuco','Parque Chas','Parque Patricios','Puerto Madero','Recoleta','Retiro',
  'Saavedra','San Cristóbal','San Nicolás','San Telmo','Vélez Sársfield','Versalles','Villa Crespo',
  'Villa del Parque','Villa Devoto','Villa General Mitre','Villa Lugano','Villa Luro','Villa Ortúzar',
  'Villa Pueyrredón','Villa Real','Villa Riachuelo','Villa Santa Rita','Villa Soldati','Villa Urquiza',
];

export const Profile = {
  name: 'profile',
  protected: true,
  render: () => {
    const { profile, user } = store.state;
    const photoURL = profile?.photoURL || user?.photoURL || 'https://via.placeholder.com/150';
    const isCaba = (profile?.provincia || '') === 'Ciudad Autónoma de Buenos Aires';

    return `
      <div class="min-h-screen bg-premium-dark text-white p-6 pt-24">
        <header class="max-w-2xl mx-auto mb-8 flex items-center justify-between">
          <button onclick="navigateTo('/dashboard')" class="p-2 glass-card rounded-xl">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 class="text-2xl font-bold">Mi Perfil</h1>
          <div class="w-10"></div>
        </header>

        <main class="max-w-2xl mx-auto space-y-8">
          <section class="glass-card p-8 rounded-[2rem] text-center">
            <div class="relative inline-block mb-6">
              <img id="profile-img" src="${photoURL}" class="w-32 h-32 rounded-full object-cover border-4 border-premium-accent/30 shadow-2xl" />
              <label for="photo-upload" class="absolute bottom-0 right-0 p-2 bg-premium-accent text-premium-dark rounded-full cursor-pointer hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </label>
              <input type="file" id="photo-upload" class="hidden" accept="image/*" />
            </div>

            <div class="space-y-4 text-left">
              <div>
                <label class="text-xs text-slate-500 uppercase font-bold ml-1">Correo Electrónico</label>
                <div class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400">
                  ${user?.email}
                </div>
              </div>

              <form id="profile-form" class="space-y-4">
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="text-xs text-slate-500 uppercase font-bold ml-1">Nombre</label>
                    <input type="text" name="firstName" value="${profile?.firstName || ''}" class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 focus:border-premium-accent outline-none transition-colors" placeholder="Tu nombre" />
                  </div>
                  <div>
                    <label class="text-xs text-slate-500 uppercase font-bold ml-1">Apellido</label>
                    <input type="text" name="lastName" value="${profile?.lastName || ''}" class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 focus:border-premium-accent outline-none transition-colors" placeholder="Tu apellido" />
                  </div>
                </div>

                <div class="pt-2 border-t border-white/5">
                  <p class="text-[10px] font-black text-premium-accent uppercase tracking-widest mt-4 mb-1">Zona</p>
                  <p class="text-[11px] text-slate-500 mb-3">Solo se usa para mostrarte (y mostrar a otros) precios de referencia de tu zona — nunca tu dirección exacta.</p>
                </div>
                <div>
                  <label class="text-xs text-slate-500 uppercase font-bold ml-1">Provincia</label>
                  <select name="provincia" id="profile-provincia" class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 focus:border-premium-accent outline-none transition-colors">
                    <option value="" class="bg-slate-900">Sin especificar</option>
                    ${PROVINCIAS.map(p => `<option value="${p}" class="bg-slate-900" ${profile?.provincia === p ? 'selected' : ''}>${p}</option>`).join('')}
                  </select>
                </div>
                <div id="profile-barrio-wrap">
                  <label class="text-xs text-slate-500 uppercase font-bold ml-1">Barrio / Localidad</label>
                  ${isCaba ? `
                    <select name="barrio" id="profile-barrio" class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 focus:border-premium-accent outline-none transition-colors">
                      <option value="" class="bg-slate-900">Sin especificar</option>
                      ${BARRIOS_CABA.map(b => `<option value="${b}" class="bg-slate-900" ${profile?.barrio === b ? 'selected' : ''}>${b}</option>`).join('')}
                    </select>` : `
                    <input type="text" name="barrio" id="profile-barrio" value="${profile?.barrio || ''}" maxlength="60" placeholder="Ej: Nueva Córdoba, Tigre, Guaymallén..." class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 focus:border-premium-accent outline-none transition-colors">`
                  }
                </div>

                <button type="submit" class="w-full py-4 rounded-2xl bg-premium-accent text-premium-dark font-bold text-lg hover:shadow-[0_0_20px_rgba(56,189,248,0.3)] transition-all">
                  Guardar Cambios
                </button>
              </form>
            </div>
          </section>
        </main>
      </div>
    `;
  },
  afterRender: () => {
    const form = document.getElementById('profile-form');
    const photoInput = document.getElementById('photo-upload');
    const provinciaSelect = document.getElementById('profile-provincia');

    // Switch barrio field between CABA dropdown and free-text as the province changes
    provinciaSelect?.addEventListener('change', () => {
      const wrap = document.getElementById('profile-barrio-wrap');
      const isCaba = provinciaSelect.value === 'Ciudad Autónoma de Buenos Aires';
      wrap.innerHTML = `
        <label class="text-xs text-slate-500 uppercase font-bold ml-1">Barrio / Localidad</label>
        ${isCaba ? `
          <select name="barrio" id="profile-barrio" class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 focus:border-premium-accent outline-none transition-colors">
            <option value="" class="bg-slate-900">Sin especificar</option>
            ${BARRIOS_CABA.map(b => `<option value="${b}" class="bg-slate-900">${b}</option>`).join('')}
          </select>` : `
          <input type="text" name="barrio" id="profile-barrio" maxlength="60" placeholder="Ej: Nueva Córdoba, Tigre, Guaymallén..." class="w-full p-4 rounded-2xl bg-white/5 border border-white/10 focus:border-premium-accent outline-none transition-colors">`
        }`;
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const updates = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        provincia: formData.get('provincia') || '',
        barrio: formData.get('barrio') || '',
        updatedAt: Date.now()
      };

      try {
        await update(ref(db, `users/${store.state.user.uid}/profile`), updates);
        showAlert('Perfil actualizado con éxito', 'success');
      } catch (err) {
        console.error(err);
        showAlert('Error al actualizar perfil', 'error');
      }
    });

    photoInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const fileRef = sRef(storage, `users/${store.state.user.uid}/profile-photo`);
      try {
        const snapshot = await uploadBytes(fileRef, file);
        const url = await getDownloadURL(snapshot.ref);

        await update(ref(db, `users/${store.state.user.uid}/profile`), { photoURL: url });
        document.getElementById('profile-img').src = url;
        showAlert('Foto actualizada', 'success');
      } catch (err) {
        console.error(err);
        showAlert('Error al subir foto', 'error');
      }
    });

    gsap.from('.glass-card', { opacity: 0, y: 20, duration: 0.6, ease: 'power2.out' });

    // Reactive re-render when Firebase pushes profile changes (e.g. other device)
    const onStoreUpdate = (e) => {
      if (e.detail?.node === 'profile') {
        // Re-render name fields without full page reload
        const p = store.state.profile || {};
        const firstName = document.querySelector('input[name="firstName"]');
        const lastName  = document.querySelector('input[name="lastName"]');
        if (firstName) firstName.value = p.firstName || '';
        if (lastName)  lastName.value  = p.lastName  || '';
      }
    };
    window.addEventListener('storeUpdated', onStoreUpdate);

    // Cleanup when Router swaps the view
    const vc = document.getElementById('view-container');
    if (vc) {
      new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.removedNodes.length) {
            window.removeEventListener('storeUpdated', onStoreUpdate);
          }
        }
      }).observe(vc.parentElement || document.body, { childList: true });
    }
  }
};
