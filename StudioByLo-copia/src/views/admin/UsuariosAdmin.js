import { avatarImg } from '../../avatar.js';
import { cleanEmail, findByEmail } from '../../email.js';
import { getAllUsers, db, auth, API_BASE } from '../../firebase.js';
import { update, remove, ref, set, push, onValue } from 'firebase/database';

export default async function UsuariosAdmin() {
  // --- PREPARACIÓN DE DATOS PARA LA INYECCIÓN ---
  // Esta función se define globalmente para que el 'onload' pueda despertarla
  window.initUsuariosLogic = () => {
    const tbody = document.getElementById('users-tbody');
    const counter = document.getElementById('user-count-val');
    const searchInput = document.getElementById('admin-users-search');

    if (!tbody) return;

    // Filtro de búsqueda: se vuelve a aplicar cada vez que la lista se actualiza en vivo,
    // así al editar a alguien la búsqueda no se borra.
    const norm = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const applySearch = () => {
      const words = norm(searchInput ? searchInput.value : '').split(/\s+/).filter(Boolean);
      document.querySelectorAll('.admin-user-row').forEach(row => {
        const hay = norm(row.innerText);
        row.style.display = words.every(w => hay.includes(w)) ? '' : 'none';
      });
    };

    // 1. Escuchador en Tiempo Real (Firebase). Se cierra el anterior si se vuelve a entrar a la vista.
    if (window.__usersUnsub) window.__usersUnsub();
    const usersRef = ref(db, 'users');
    window.__usersUnsub = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      const usersList = data ? Object.entries(data).map(([id, val]) => ({ ...val, uid: id })) : [];
      window.currentUsersList = usersList;

      // Actualizar Contador
      if (counter) counter.innerText = usersList.length;

      // Renderizar Filas
      tbody.innerHTML = usersList.map(u => `
        <tr class="admin-user-row">
          <td class="c-full c-nolabel" style="order:1;">
            <div style="display: flex; align-items: center; gap: 12px;">
              ${avatarImg(u.photoURL, '', 'style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid #fff; flex-shrink: 0;"')}
              <div style="min-width: 0;">
                <div style="font-size: 0.95rem; font-weight: 700;">${u.name} ${u.lastName || ''}</div>
                <div style="font-size: 0.75rem; color: #94a3b8; overflow-wrap: anywhere;">${u.email || ''}</div>
              </div>
            </div>
          </td>
          <td class="c-auto c-nolabel" style="order:3;"><div style="font-size: 0.9rem; font-weight: 600;"><i class="material-icons u-ico">phone</i>${u.phone || 'Sin teléfono'}</div></td>
          <td class="c-auto c-nolabel" style="order:2;">
            <span class="role-badge role-${(u.role || 'cliente').toLowerCase()}">
              ${u.role || 'cliente'}
            </span>
          </td>
          <td class="c-auto c-nolabel" style="order:4; font-size: 0.85rem; color: #64748b; font-weight: 600;"><i class="material-icons u-ico">cake</i>${u.birthdate || '-'}</td>
          <td class="c-end c-nolabel" style="order:5;">
            <div style="display: flex; gap: 8px;">
              <button class="btn-icon edit" onclick='window.openUserModal(${JSON.stringify(u)})'>
                <i class="material-icons">edit</i>
              </button>
              <button class="btn-icon delete" onclick="window.adminDeleteUser('${u.uid}', '${u.name}')">
                <i class="material-icons">delete</i>
              </button>
              ${u.phone ? `<a href="https://wa.me/${u.phone.replace(/\D/g, '')}" target="_blank" rel="noopener" class="btn-wa" title="Escribirle por WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.492L0 24l6.637-1.74a11.808 11.808 0 005.41 1.325h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>WhatsApp</a>` : ''}
            </div>
          </td>
        </tr>
      `).join('');
      applySearch();
    });

    // 2. Lógica del Buscador
    if (searchInput) searchInput.addEventListener('input', applySearch);
  };

  // --- CRUD (Funciones Globales para los Modales) ---
  window.openUserModal = (userData = null) => {
    const modal = document.getElementById('userModal');
    const form = document.getElementById('userForm');
    if (userData) {
      document.getElementById('modalTitle').innerText = 'Editar Usuario';
      form.userId.value = userData.uid;
      form.userName.value = userData.name || '';
      form.userLastName.value = userData.lastName || '';
      form.userPhone.value = userData.phone || '';
      form.userEmail.value = userData.email || '';
      form.userRole.value = userData.role || 'cliente';
      form.userBirthdate.value = userData.birthdate || '';
      // Una cuenta con acceso (inicia sesión) no puede cambiar de mail desde acá; una ficha manual sí
      const isManualRecord = userData.isManual === true || !/^[A-Za-z0-9]{28}$/.test(String(userData.uid || ''));
      form.userEmail.disabled = !isManualRecord;
      document.getElementById('userEmailHint').textContent = isManualRecord
        ? 'Ficha sin acceso: podés dejarlo vacío o cargar el mail real cuando la clienta lo tenga.'
        : 'Esta cuenta inicia sesión con este mail: para cambiarlo usá el botón de abajo.';
      document.getElementById('btnChangeEmail').style.display = isManualRecord ? 'none' : 'inline-flex';
      window.__emailChangeTarget = { uid: userData.uid, name: `${userData.name || ''} ${userData.lastName || ''}`.trim(), email: userData.email || '' };
    } else {
      document.getElementById('modalTitle').innerText = 'Nuevo Usuario';
      form.reset();
      // Limpieza explícita: un form.reset() puede no ganarle al autocompletado
      // del navegador, que suele rellenar estos campos con los datos guardados
      // de quien está logueado (la cuenta admin). Forzamos todo a blanco.
      form.userId.value = '';
      form.userName.value = '';
      form.userLastName.value = '';
      form.userPhone.value = '';
      form.userEmail.value = '';
      form.userRole.value = 'cliente';
      form.userBirthdate.value = '';
      form.userEmail.disabled = false;
      document.getElementById('userEmailHint').textContent = 'Opcional: si la clienta no tiene mail, dejalo vacío.';
      document.getElementById('btnChangeEmail').style.display = 'none';
    }
    modal.style.display = 'flex';
  };

  window.closeUserModal = () => document.getElementById('userModal').style.display = 'none';

  window.saveUser = async () => {
    const form = document.getElementById('userForm');
    const uid = form.userId.value;
    const data = {
      name: form.userName.value,
      lastName: form.userLastName.value,
      phone: form.userPhone.value,
      role: form.userRole.value,
      birthdate: form.userBirthdate.value,
      updatedAt: new Date().toISOString()
    };
    try {
      const emailValue = cleanEmail(form.userEmail.value);
      const existing = findByEmail(window.currentUsersList, emailValue, uid);
      if (uid) {
        if (!form.userEmail.disabled) {
          if (existing) {
            window.showPremiumAlert("Ya existe ese mail", `Ese mail ya pertenece a ${existing.name} ${existing.lastName || ''}. Si es la misma persona, hay que unificar las fichas.`, "error");
            return;
          }
          data.email = emailValue;
        }
        await update(ref(db, `users/${uid}`), data);
      } else {
        if (existing) {
          window.showPremiumAlert("Ya existe ese usuario", `Ya hay una cuenta registrada con ese email (${existing.name} ${existing.lastName || ''}). Usá el lápiz de editar en su fila en vez de crear una nueva.`, "error");
          return;
        }
        const newRef = push(ref(db, 'users'));
        await set(newRef, { ...data, email: emailValue, isManual: true, createdAt: new Date().toISOString() });
      }
      window.closeUserModal();
      window.showPremiumAlert("¡Éxito!", "Base de datos actualizada", "success");
    } catch (err) {
      window.showPremiumAlert("Error", "No se pudo guardar", "error");
    }
  };

  // --- CAMBIO DE MAIL DE ACCESO (lo hace el servidor; acá solo se pide y se muestra el resultado) ---
  window.openEmailChange = () => {
    const t = window.__emailChangeTarget; if (!t) return;
    document.getElementById('ecName').textContent = t.name || 'la clienta';
    document.getElementById('ecCurrent').textContent = t.email || '(sin mail)';
    document.getElementById('ecNew').value = '';
    document.getElementById('ecError').style.display = 'none';
    document.getElementById('ecSubmit').disabled = false;
    document.getElementById('emailChangeModal').style.display = 'flex';
    document.getElementById('ecNew').focus();
  };
  window.closeEmailChange = () => { document.getElementById('emailChangeModal').style.display = 'none'; };

  const ecErrors = {
    invalid_email: 'Revisá que el mail nuevo esté bien escrito.',
    same_email: 'Ese ya es el mail actual de la cuenta.',
    google_account: 'Esta cuenta inicia sesión con Google: el mail es su identidad y no se puede cambiar. Si perdió el acceso a ese Gmail, que cree una cuenta nueva y después unificamos las fichas para no perder su historial.',
    forbidden: 'Tu usuario no tiene permiso de administración para hacer este cambio.',
    unauthenticated: 'Se venció tu sesión. Volvé a iniciar sesión y probá de nuevo.',
    user_not_found: 'No se encontró la ficha de la clienta. Actualizá la página.',
    save_failed: 'No se pudo guardar el cambio y quedó todo como estaba. Probá de nuevo.'
  };
  window.submitEmailChange = async () => {
    const t = window.__emailChangeTarget; if (!t) return;
    const newEmail = cleanEmail(document.getElementById('ecNew').value);
    const errBox = document.getElementById('ecError');
    const showErr = (m) => { errBox.textContent = m; errBox.style.display = 'block'; };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(newEmail)) return showErr(ecErrors.invalid_email);
    const btn = document.getElementById('ecSubmit'); btn.disabled = true; btn.textContent = 'Cambiando…';
    try {
      const token = await auth.currentUser.getIdToken(true);
      const res = await fetch(API_BASE + '/admin/change-email', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ uid: t.uid, newEmail }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) {
        if (out.error === 'email_in_use') showErr(`Ese mail ya lo usa ${out.owner ? out.owner : 'otra persona'}. Si es la misma clienta, hay que unificar las fichas.`);
        else showErr(ecErrors[out.error] || 'No se pudo cambiar el mail. Probá de nuevo en un momento.');
        btn.disabled = false; btn.textContent = 'Cambiar mail';
        return;
      }
      window.closeEmailChange(); window.closeUserModal();
      window.showPremiumAlert('Mail actualizado', `${t.name || 'La clienta'} ahora inicia sesión con ${newEmail}. Mantiene su historial y su contraseña. Se cerraron sus sesiones abiertas y se avisó a ambos mails.`, 'success');
    } catch (e) {
      showErr('No pudimos conectarnos con el servidor. Revisá tu internet y probá de nuevo.');
      btn.disabled = false; btn.textContent = 'Cambiar mail';
    }
  };

  window.adminDeleteUser = (uid, name) => {
    window.showPremiumConfirm('Eliminar Usuario', `¿Estás segura de eliminar a ${name}? Esta acción no se puede deshacer.`, 'Eliminar', () => {
      remove(ref(db, `users/${uid}`));
    });
  };

  return `
    <style>
      header:not(.admin-topbar), footer { display: none !important; }
      .admin-users-wrapper { padding: 20px; animation: fadeIn 0.4s ease; max-width: 1200px; margin: 0 auto; }
      
      .header-actions {
        display: flex; justify-content: space-between; align-items: center;
        gap: 20px; margin-bottom: 30px; flex-wrap: wrap;
      }

      .search-container { flex: 1; position: relative; min-width: 280px; }
      .search-container input {
        width: 100%; padding: 14px 20px 14px 50px; border-radius: 20px;
        border: 1px solid #e2e8f0; background: rgba(255,255,255,0.9);
        font-weight: 600; outline: none; transition: 0.3s;
      }
      .search-container i { position: absolute; left: 18px; top: 15px; color: #94a3b8; }

      .user-counter {
        background: #fff; padding: 12px 20px; border-radius: 18px;
        font-weight: 800; color: #4f46e5; border: 1px solid #e2e8f0;
        box-shadow: 0 4px 15px rgba(0,0,0,0.03);
      }

      .btn-add {
        background: linear-gradient(90deg, #1e293b, #334155); color: #fff;
        padding: 14px 25px; border-radius: 20px; border: none;
        font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 10px; transition: 0.3s;
      }
      .btn-add:hover { transform: scale(1.05); }

      .users-table-card {
        background: rgba(255,255,255,0.7); backdrop-filter: blur(15px);
        border-radius: 30px; border: 1px solid rgba(255,255,255,0.4);
        overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.03);
      }
      table { width: 100%; border-collapse: collapse; }
      th { background: rgba(248,250,252,0.5); padding: 20px; text-align: left; color: #64748b; font-size: 0.75rem; text-transform: uppercase; }
      td { padding: 15px 20px; border-bottom: 1px solid #f1f5f9; }

      .role-badge { padding: 5px 12px; border-radius: 20px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; }
      .role-admin { background: #fee2e2; color: #ef4444; border: 1px solid #fecaca; }
      .role-empleado { background: #e0e7ff; color: #4f46e5; border: 1px solid #c7d2fe; }
      .role-cliente { background: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; }

      .btn-icon { background: none; border: none; cursor: pointer; padding: 5px; transition: 0.2s; }
      .btn-icon:hover { transform: scale(1.2); }
      .btn-icon.edit { color: #3b82f6; }
      .btn-icon.delete { color: #ef4444; }
      .btn-wa { display: inline-flex; align-items: center; gap: 6px; background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; padding: 8px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 800; text-decoration: none; white-space: nowrap; transition: 0.2s; }
      .btn-wa svg { width: 16px; height: 16px; fill: currentColor; }
      .btn-wa:hover { background: #bbf7d0; }

      /* Modal */
      .modal-overlay {
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(15,23,42,0.55); backdrop-filter: blur(12px);
        display: none; justify-content: center; align-items: center; z-index: 2000;
        padding: 20px; box-sizing: border-box;
      }
      .modal-content {
        background: #fff; border-radius: 32px; padding: 36px; width: 95%; max-width: 550px;
        max-height: 90vh; overflow-y: auto;
        box-shadow: 0 30px 70px rgba(0,0,0,0.25); animation: pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      @keyframes pop { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }

      .modal-title-row { display: flex; align-items: center; gap: 14px; margin-bottom: 26px; }
      .modal-title-icon { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: linear-gradient(135deg, #818cf8, #4f46e5); box-shadow: 0 6px 16px rgba(79,70,229,0.3); }
      .modal-title-icon i { color: #fff; font-size: 21px; }

      .modal-content input[type], .modal-content select {
        background: #f8fafc !important;
        border: 2px solid #eef1f6 !important;
        transition: all 0.2s;
        font-weight: 600;
      }
      .modal-content input[type]:hover, .modal-content select:hover { border-color: #e2e8f0 !important; }
      .modal-content input[type]:focus, .modal-content select:focus {
        outline: none;
        border-color: #4f46e5 !important;
        background: #fff !important;
        box-shadow: 0 0 0 4px rgba(79,70,229,0.1);
      }
      .btn-cancel-modal, .btn-save-modal { transition: all 0.2s; }
      .btn-cancel-modal:hover { background: #f8fafc !important; }
      .btn-save-modal:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(30,41,59,0.25); }

      .u-ico { display: none; font-size: 15px; vertical-align: -3px; margin-right: 4px; color: #94a3b8; }
      @media (max-width: 768px) {
        .u-ico { display: inline-block; }
        .search-container { min-width: 0; width: 100%; flex: none; }
        .user-counter { text-align: center; }
        .btn-add { justify-content: center; }
        .btn-icon { padding: 9px; background: #f8fafc; border-radius: 50%; display: inline-flex; }
        .header-actions { flex-direction: column-reverse; align-items: stretch; gap: 15px; }
        .users-table-card { border-radius: 20px; }
        .admin-users-wrapper { padding: 10px; }
        .modal-content { padding: 22px; border-radius: 24px; }
        .modal-content > form > div[style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
      }
    </style>

    <div class="admin-users-wrapper">
      <div class="header-actions">
        <div class="user-counter">
          Total Usuarios: <span id="user-count-val">...</span>
        </div>
        <div class="search-container">
          <i class="material-icons">search</i>
          <input type="text" id="admin-users-search" placeholder="Nombre, apellido o email...">
        </div>
        <button class="btn-add" onclick="window.openUserModal()">
          <i class="material-icons">person_add</i> Nuevo Usuario
        </button>
      </div>

      <div class="users-table-card">
        <div style="overflow-x: auto;">
          <table class="rt">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Teléfono</th>
                <th>Rol</th>
                <th>Cumpleaños</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="users-tbody">
              </tbody>
          </table>
        </div>
      </div>
    </div>

    <div id="emailChangeModal" class="modal-overlay" style="z-index:2100;" onclick="if(event.target == this) window.closeEmailChange()">
      <div class="modal-content" style="max-width:480px;" role="dialog" aria-modal="true" aria-labelledby="ecTitle">
        <div class="modal-title-row">
          <div class="modal-title-icon"><i class="material-icons">alternate_email</i></div>
          <h2 id="ecTitle" style="margin:0; font-weight:900; color:#1e293b; font-size:1.3rem;">Cambiar mail de acceso</h2>
        </div>
        <p style="margin:0 0 14px; color:#64748b; font-size:0.9rem; line-height:1.5;">Vas a cambiar el mail con el que <b id="ecName"></b> inicia sesión. Mantiene su <b>historial de turnos</b> y su <b>contraseña</b>.</p>
        <div style="background:#f8fafc; border-radius:12px; padding:10px 14px; margin-bottom:14px; font-size:0.85rem; color:#475569;">Mail actual: <b id="ecCurrent" style="overflow-wrap:anywhere;"></b></div>
        <label for="ecNew" style="font-size:0.75rem; font-weight:800; color:#64748b;">MAIL NUEVO</label>
        <input type="text" inputmode="email" id="ecNew" autocomplete="off" placeholder="nuevo@mail.com" style="width:100%; box-sizing:border-box; padding:12px; border-radius:12px; border:1px solid #e2e8f0; margin-top:6px; font-weight:600;" onkeydown="if(event.key==='Enter'){event.preventDefault();window.submitEmailChange()}">
        <div style="margin-top:14px; background:#fffbeb; border:1px solid #fde68a; color:#92400e; border-radius:12px; padding:10px 14px; font-size:0.8rem; line-height:1.5;">Desde ahora tendrá que usar el <b>mail nuevo</b> para iniciar sesión. Se cierran sus sesiones abiertas y se avisa al mail anterior y al nuevo.</div>
        <div id="ecError" role="alert" style="display:none; margin-top:12px; background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; border-radius:12px; padding:10px 14px; font-size:0.85rem; font-weight:600;"></div>
        <div style="margin-top:22px; display:flex; gap:12px;">
          <button type="button" onclick="window.closeEmailChange()" style="flex:1; padding:14px; border-radius:16px; border:1px solid #e2e8f0; background:#fff; font-weight:800; cursor:pointer;">Cancelar</button>
          <button type="button" id="ecSubmit" onclick="window.submitEmailChange()" style="flex:2; padding:14px; border-radius:16px; border:none; background:#1e293b; color:#fff; font-weight:800; cursor:pointer;">Cambiar mail</button>
        </div>
      </div>
    </div>

    <div id="userModal" class="modal-overlay" onclick="if(event.target == this) window.closeUserModal()">
      <div class="modal-content">
        <div class="modal-title-row">
          <div class="modal-title-icon"><i class="material-icons">person</i></div>
          <h2 id="modalTitle" style="margin: 0; font-weight: 900; color: #1e293b;">Gestionar Usuario</h2>
        </div>
        <form id="userForm" autocomplete="off" onsubmit="event.preventDefault(); window.saveUser();">
          <input type="hidden" name="userId">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <div style="display: flex; flex-direction: column; gap: 5px;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">Nombre</label>
              <input type="text" name="userName" required autocomplete="off" style="padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0;">
            </div>
            <div style="display: flex; flex-direction: column; gap: 5px;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">Apellido</label>
              <input type="text" name="userLastName" autocomplete="off" style="padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0;">
            </div>
            <div style="display: flex; flex-direction: column; gap: 5px; grid-column: span 2;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">Email</label>
              <input type="text" inputmode="email" name="userEmail" autocomplete="off" style="padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0;">
              <div id="userEmailHint" style="font-size: 0.72rem; color: #94a3b8; font-weight: 600;"></div>
              <button type="button" id="btnChangeEmail" onclick="window.openEmailChange()" style="display:none; align-self:flex-start; align-items:center; gap:6px; margin-top:4px; background:#eef2ff; color:#4f46e5; border:none; padding:8px 14px; border-radius:10px; font-weight:800; font-size:0.78rem; cursor:pointer;"><i class="material-icons" style="font-size:16px;">alternate_email</i> Cambiar mail de acceso</button>
            </div>
            <div style="display: flex; flex-direction: column; gap: 5px;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">Teléfono</label>
              <input type="tel" name="userPhone" autocomplete="off" style="padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0;">
            </div>
            <div style="display: flex; flex-direction: column; gap: 5px;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">Rol</label>
              <select name="userRole" style="padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0;">
                <option value="cliente">Cliente</option>
                <option value="empleado">Empleado</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div style="display: flex; flex-direction: column; gap: 5px; grid-column: span 2;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">Fecha de Nacimiento</label>
              <input type="date" name="userBirthdate" style="padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0;">
            </div>
          </div>
          <div style="margin-top: 35px; display: flex; gap: 12px;">
            <button type="button" class="btn-cancel-modal" onclick="window.closeUserModal()" style="flex: 1; padding: 15px; border-radius: 18px; border: 1px solid #e2e8f0; background: #fff; font-weight: 800; cursor: pointer;">Cancelar</button>
            <button type="submit" class="btn-save-modal" style="flex: 2; padding: 15px; border-radius: 18px; border: none; background: #1e293b; color: #fff; font-weight: 800; cursor: pointer;">Guardar Datos</button>
          </div>
        </form>
      </div>
    </div>

    <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" 
         style="display:none;" 
         onload='setTimeout(window.initUsuariosLogic, 100)'>
  `;
}