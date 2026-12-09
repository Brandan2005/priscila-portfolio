import { getUserProfile, getCurrentUser, updateUserProfile, updateProfile } from '../firebase.js';

export default async function ProfileView() {
  const user = getCurrentUser();
  if (!user) return `<div>Error: No user</div>`;
  
  const profile = await getUserProfile(user.uid) || { 
    name: user.displayName?.split(' ')[0] || '', 
    lastName: user.displayName?.split(' ').slice(1).join(' ') || '', 
    email: user.email || '', 
    phone: '', 
    birthdate: '' 
  };

  const isProfileIncomplete = !profile.phone || !profile.birthdate || !profile.name || !profile.lastName;

  return `
    <div class="container container-sm mt-4 mb-4 animate-up">
      <div class="profile-page-header text-center mb-4">
        <h1 class="profile-page-title">Mi Perfil</h1>
        <p class="profile-page-subtitle text-muted">Gestioná tu información personal y foto de perfil</p>
      </div>

      ${isProfileIncomplete ? `
      <div style="background-color: #fff3cd; color: #856404; border: 1px solid #ffeeba; padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: center; font-weight: 600; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        <i class="material-icons" style="vertical-align: middle; font-size: 24px; color: #d39e00;">warning</i>
        ¡Atención! Para poder realizar reservas, es obligatorio completar todos tus datos (Teléfono, Cumpleaños, etc.).
      </div>
      ` : ''}
      
      <div class="profile-card premium-glass">
        <div class="profile-avatar-section">
          <div class="avatar-wrapper">
            <img src="${profile.photoURL || user.photoURL || '/images/profile_avatar.png'}" id="avatar-preview" alt="Foto de perfil" class="profile-image" onerror="this.src='/images/profile_avatar.png';" />
            <div class="avatar-edit-icon" onclick="document.getElementById('avatar-input').click()">
              <i class="material-icons">photo_camera</i>
            </div>
          </div>
          <input type="file" id="avatar-input" style="display: none;" accept="image/*" />
        </div>

        <form class="profile-form">
          <div class="form-row">
            <label>Nombre</label>
            <div class="input-with-icon">
              <input type="text" id="profile-name" class="form-control-minimal" value="${profile.name}" placeholder="Tu nombre" />
              <i class="material-icons edit-icon">edit</i>
            </div>
          </div>

          <div class="form-row">
            <label>Apellido</label>
            <div class="input-with-icon">
              <input type="text" id="profile-lastName" class="form-control-minimal" value="${profile.lastName}" placeholder="Tu apellido" />
              <i class="material-icons edit-icon">edit</i>
            </div>
          </div>

          <div class="form-row">
            <label>Email</label>
            <div class="input-with-icon">
              <input type="email" id="profile-email" class="form-control-minimal" value="${profile.email}" placeholder="tu@email.com" />
              <i class="material-icons edit-icon">alternate_email</i>
            </div>
          </div>

          <div class="form-row">
            <label>Teléfono</label>
            <div class="input-with-icon">
              <input type="tel" id="profile-phone" class="form-control-minimal" value="${profile.phone}" placeholder="Cód. área + número" />
              <i class="material-icons edit-icon">phone_android</i>
            </div>
          </div>

          <div class="form-row">
            <label>Fecha de<br>cumpleaños</label>
            <div class="input-with-icon">
              <input type="date" id="profile-birthdate" class="form-control-minimal" value="${profile.birthdate}" />
            </div>
          </div>

          <div class="profile-actions mt-4">
             <button type="button" id="btn-save-profile" class="btn btn-primary btn-save-premium">
               <span>Guardar cambios</span>
               <i class="material-icons">auto_awesome</i>
             </button>
             <button type="button" class="btn btn-secondary btn-cancel-premium">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  `;
}