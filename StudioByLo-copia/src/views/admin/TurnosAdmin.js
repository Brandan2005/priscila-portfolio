import { avatarImg } from '../../avatar.js';
import { getAllUsers, db, getProfessionals, getServices, getCategories, getBlockedSlots, getBlockedSchedules, createAppointment } from '../../firebase.js';
import { ref, onValue, update, remove } from 'firebase/database';
import { discountInfo, pricingFields, money } from '../../pricing.js';
import { depositState, DEPOSIT_LABELS } from '../../deposit.js';
import { waLink, weekdayName } from '../../reassign.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const toMin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const parseDur = (d) => {
  if (!d) return 60;
  if (typeof d === 'number') return d > 0 ? d : 60;
  const c = String(d).toLowerCase();
  if (c.includes('h')) { const p = c.split('h'); return (parseFloat(p[0]) || 0) * 60 + (parseFloat(p[1]) || 0) || 60; }
  const n = parseInt(c, 10);
  return n > 0 ? n : 60;
};
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// Duración de un servicio para una profesional: excepción por profesional → duración del catálogo.
const durationFor = (srv, prof) => {
  if (!srv) return 60;
  if (/basic semipermanente/i.test(srv.title) && prof === 'Lorena') return 30;
  if (srv.profDurations && srv.profDurations[prof]) return Number(srv.profDurations[prof]);
  return parseDur(srv.duration);
};
const apptDuration = (a) => {
  const srv = (window.adminServices || []).find(x => x.title === a.service);
  return srv ? durationFor(srv, a.professional) : parseDur(a.durationMinutes || a.duration);
};

export default async function TurnosAdmin() {
  
  // --- INICIALIZACIÓN ---
  window.initTurnosLogic = async () => {
    window.adminReady = false;

    // Filtros: se empieza limpio; la búsqueda y los filtros sobreviven a las actualizaciones en vivo
    window.turnosFilter = { term: '', period: 'all', status: 'all', prof: 'all', disc: 'all', dep: 'all' };
    window.turnosLimit = 100;

    // 1. Datos maestros: se piden todos a la vez (antes uno detrás del otro)
    const [profs, srvs, rawCats, users] = await Promise.all([getProfessionals(), getServices(), getCategories(), getAllUsers()]);
    window.adminProfs = profs;
    window.adminServices = srvs;

    // 2. Categorías sin duplicados
    const seen = new Set();
    window.adminUniqueCats = [];
    rawCats.forEach(c => {
      if (c.name && !seen.has(c.name.trim().toLowerCase())) {
        seen.add(c.name.trim().toLowerCase());
        window.adminUniqueCats.push(c);
      }
    });

    window.adminUsersMap = users.reduce((acc, u) => ({ ...acc, [u.uid]: u }), {});
    window.adminReady = true;

    // 3. Escuchador de Turnos (se cierra el anterior si se vuelve a entrar a la vista)
    if (window.__turnosUnsub) window.__turnosUnsub();
    const apptsRef = ref(db, 'appointments');
    window.__turnosUnsub = onValue(apptsRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([id, val]) => ({ ...val, id })) : [];
      
      // Ordenar por fecha (más recientes primero)
      list.sort((a, b) => new Date(`${b.date}T${b.time || '00:00'}`) - new Date(`${a.date}T${a.time || '00:00'}`));
      
      window.adminTurnosList = list;
      rebuildProfFilter();
      renderTurnosTable();
    });
  };

  const statusKey = (a) => {
    const st = String(a.status || 'pending').toLowerCase();
    if (st === 'confirmed' || st === 'confirmado') return 'confirmado';
    if (st.startsWith('cancel')) return 'cancelado';
    return 'pending';
  };

  // Lista visible según búsqueda + filtros (se recalcula cada vez que cambia algo, incluso en vivo)
  // Turno "fantasma": próximo y activo, pero con una profesional que ya no está en el sistema
  const isGhost = (a) => {
    if (!a.date || a.date < todayStr() || /cancel/i.test(a.status || '') || a.professional === 'Gift Card') return false;
    return !(window.adminProfs || []).some(p => p.name === a.professional);
  };

  // Filtro de profesional: las actuales + las que figuran en turnos pero ya no existen
  const rebuildProfFilter = () => {
    const sel = document.getElementById('fProf');
    if (!sel) return;
    const current = (window.adminProfs || []).map(p => p.name);
    const gone = [...new Set((window.adminTurnosList || []).map(a => a.professional))]
      .filter(n => n && n !== 'Gift Card' && n !== 'SIN_ASIGNAR' && !current.includes(n))
      .sort((a, b) => a.localeCompare(b, 'es'));
    sel.innerHTML = '<option value="all">Todas las profesionales</option>'
      + '<option value="__ghost">⚠ Próximos sin profesional vigente</option>'
      + current.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')
      + (gone.length ? `<optgroup label="Ya no están en el sistema">${gone.map(n => `<option value="${esc(n)}">${esc(n)} (ya no está)</option>`).join('')}</optgroup>` : '');
    sel.value = window.turnosFilter && window.turnosFilter.prof ? window.turnosFilter.prof : 'all';
    if (sel.value !== (window.turnosFilter && window.turnosFilter.prof)) sel.value = 'all';
  };

  // Mensaje para avisarle a la clienta que su profesional ya no está
  const ghostMessage = (a, u) => {
    const [, m, d] = a.date.split('-');
    const first = String(u.name || '').trim().split(/\s+/)[0] || '';
    return `Hola${first ? ' ' + first : ''}! Te escribimos de Studio By Lo por tu turno de ${a.service} del ${weekdayName(a.date).toLowerCase()} ${d}/${m} a las ${a.time}. Hubo un cambio en el equipo y ${a.professional || 'la profesional'} ya no atiende, así que queremos reacomodar tu turno. ¿Podés escribirnos para coordinar con quién lo hacemos o buscar otro horario? ¡Gracias!`;
  };

  const visibleTurnos = () => {
    const f = window.turnosFilter;
    const today = todayStr();
    const words = norm(f.term).split(/\s+/).filter(Boolean);
    const list = (window.adminTurnosList || []).filter(a => {
      if (f.period === 'hoy' && a.date !== today) return false;
      if (f.period === 'proximos' && !(a.date >= today)) return false;
      if (f.period === 'pasados' && !(a.date < today)) return false;
      if (f.status !== 'all' && statusKey(a) !== f.status) return false;
      if (f.prof === '__ghost') { if (!isGhost(a)) return false; }
      else if (f.prof !== 'all' && a.professional !== f.prof) return false;
      if (f.disc === 'con' && a.hasDiscount !== true) return false;
      if (f.disc === 'sin' && a.hasDiscount !== false) return false;
      if (f.dep !== 'all' && depositState(a) !== f.dep) return false;
      if (words.length) {
        const u = window.adminUsersMap[a.userId] || {};
        const [y, m, d] = String(a.date || '').split('-');
        const hay = norm([u.name, u.lastName, u.email, u.phone, a.service, a.category, a.professional, a.date, `${d}-${m}-${y}`, `${d}/${m}/${y}`, a.time, a.status].join(' '));
        if (!words.every(w => hay.includes(w))) return false;
      }
      return true;
    });
    // "Hoy" y "Próximos": lo más cercano primero
    if (f.period === 'hoy' || f.period === 'proximos') {
      list.sort((a, b) => `${a.date}T${a.time || '00:00'}`.localeCompare(`${b.date}T${b.time || '00:00'}`));
    }
    return list;
  };

  const depositBadge = (a) => {
    const st = depositState(a);
    if (st === 'na') return '';
    const icon = st === 'paid' ? 'check_circle' : st === 'pending' ? 'cancel' : 'help_outline';
    const tip = st === 'paid' ? 'Seña pagada. Tocá para marcarla como pendiente.' : 'Tocá para marcar la seña como pagada.';
    return `<div><button type="button" class="dep-badge dep-${st}" title="${tip}" onclick="window.toggleDeposit('${a.id}')"><i class="material-icons">${icon}</i>${DEPOSIT_LABELS[st]}</button></div>`;
  };

  // Marcar la seña como pagada / pendiente desde la lista
  window.toggleDeposit = (id) => {
    const a = (window.adminTurnosList || []).find(x => x.id === id);
    if (!a) return;
    const st = depositState(a);
    const makePaid = st !== 'paid';
    const who = window.adminUsersMap[a.userId]?.name || 'la clienta';
    window.showPremiumConfirm(
      makePaid ? 'Marcar seña como pagada' : 'Marcar seña como pendiente',
      makePaid ? `¿${esc(who)} ya pagó la seña de este turno?` : `¿Marcar que ${esc(who)} todavía NO pagó la seña de este turno?`,
      makePaid ? 'Sí, pagó' : 'Sí, pendiente',
      async () => {
        try {
          await update(ref(db, `appointments/${id}`), { depositPaid: makePaid, depositPaidAt: makePaid ? new Date().toISOString() : null, updatedAt: new Date().toISOString() });
        } catch (e) { window.showPremiumAlert('Error', 'No se pudo guardar la seña.', 'error'); }
      },
      makePaid ? 'info' : 'danger'
    );
  };

  const renderTurnosTable = () => {
    const tbody = document.getElementById('turnos-tbody');
    if (!tbody) return;

    const all = visibleTurnos();
    const list = all.slice(0, window.turnosLimit);
    const f = window.turnosFilter;

    // Aviso de turnos fantasma (de todos los turnos, sin importar los filtros)
    const ghostCount = (window.adminTurnosList || []).filter(isGhost).length;
    const banner = document.getElementById('ghost-banner');
    if (banner) {
      banner.style.display = ghostCount ? 'flex' : 'none';
      const gt = document.getElementById('ghost-banner-text');
      if (gt) gt.innerHTML = `<b>${ghostCount} turno${ghostCount === 1 ? '' : 's'} próximo${ghostCount === 1 ? '' : 's'}</b> ${ghostCount === 1 ? 'tiene' : 'tienen'} una profesional que ya no está en el sistema. Avisales a las clientas y reasignalos.`;
    }

    // Contador, botón "limpiar", chips activos y "ver más"
    const filtering = f.term.trim() || f.period !== 'all' || f.status !== 'all' || f.prof !== 'all' || f.disc !== 'all' || f.dep !== 'all';
    const countEl = document.getElementById('turnos-count');
    if (countEl) countEl.textContent = `${all.length} turno${all.length === 1 ? '' : 's'}${filtering ? ' encontrados' : ''}`;
    const clearEl = document.getElementById('turnos-clear');
    if (clearEl) clearEl.style.display = filtering ? 'inline-flex' : 'none';
    document.querySelectorAll('#periodChips .tchip').forEach(b => b.classList.toggle('active', b.dataset.p === f.period));
    const moreEl = document.getElementById('turnos-more');
    if (moreEl) {
      moreEl.style.display = all.length > list.length ? 'block' : 'none';
      moreEl.querySelector('button').textContent = `Ver más (${all.length - list.length} restantes)`;
    }

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="c-full c-nolabel"><div class="turnos-empty"><i class="material-icons">event_busy</i>No hay turnos con esa búsqueda o esos filtros.</div></td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(a => {
      const user = window.adminUsersMap[a.userId] || { name: 'Usuario', lastName: 'Invitado', photoURL: '' };
      
      const created = a.createdAt ? new Date(a.createdAt).toLocaleString('es-AR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) : '-';
      
      // Formateo Día-Mes-Año
      const [year, month, day] = (a.date || '---- -- --').split('-');
      const formattedDate = `${day}-${month}-${year}`;

      const statusClass = (a.status || 'pending').toLowerCase().replace(' ', '-');
      
      const ghost = isGhost(a);
      const waHref = ghost ? waLink(user.phone, ghostMessage(a, user)) : '';
      const alertCell = ghost
        ? `<div class="ghost-box"><div class="ghost-msg"><i class="material-icons">report_problem</i><span><b>${esc(a.professional || 'Sin profesional')}</b> ya no está en el sistema</span></div><div class="ghost-actions">${waHref ? `<a class="ghost-wa" href="${waHref}" target="_blank" rel="noopener" title="Escribirle a la clienta por WhatsApp"><i class="material-icons">chat</i>Avisar</a>` : '<span class="ghost-nophone">Sin teléfono</span>'}<button type="button" class="ghost-btn" onclick="window.openEditTurnoModal('${a.id}')"><i class="material-icons">swap_horiz</i>Reasignar</button></div></div>`
        : '';
      return `
        <tr class="admin-row${ghost ? ' row-ghost' : ''}">
          <td class="t-created c-auto c-nolabel" style="order:5;"><div class="small-info"><span class="only-m">Pedido el </span>${created}</div></td>
          <td class="t-client c-full c-nolabel" style="order:4;">
            <div class="client-cell">
              ${avatarImg(user.photoURL, 'mini-avatar')}
              <div style="min-width: 0;">
                <div style="font-weight: 800; font-size: 0.9rem;">${esc(user.name)} ${esc(user.lastName || '')}</div>
                <div style="font-size: 0.7rem; color: #94a3b8;">${esc(a.userId?.substring(0,8))}</div>
              </div>
            </div>
          </td>
          <td class="t-service c-full c-nolabel" style="order:3;">
            <div style="font-weight: 800; color: #1e293b;">${esc(a.service)}</div>
            <div class="cat-mini-tag">${esc(a.category || 'Sin Cat.')}</div>
            <div style="font-size: 0.75rem; color: #4f46e5; font-weight: 800; margin-top: 4px;">Prof: ${esc(a.professional)}</div>
            ${a.hasDiscount
              ? `<div class="disc-line"><span class="disc-old">${money(a.originalPrice)}</span><b>${money(a.finalPrice)}</b><span class="disc-pill">-${esc(a.discountPercent)}%</span></div>`
              : (a.finalPrice ? `<div class="price-line">${money(a.finalPrice)}</div>` : '')}
          </td>
          <td class="t-when c-auto c-nolabel" style="order:1;">
            <div class="date-badge"><i class="material-icons">event</i> ${formattedDate}</div>
            <div class="time-badge"><i class="material-icons">schedule</i> ${esc(a.time)}</div>
          </td>
          <td class="c-auto c-end c-nolabel" style="order:2;"><span class="status-pill pill-${statusClass}">${esc(a.status || 'Pendiente')}</span>${depositBadge(a)}</td>
          <td class="t-alert c-full c-nolabel" style="order:0;">${alertCell}</td>
          <td class="c-auto c-end c-nolabel" style="order:6;">
            <div style="display: flex; gap: 8px;">
              <button class="btn-action edit" title="Editar" onclick="window.openEditTurnoModal('${a.id}')"><i class="material-icons">edit</i></button>
              <button class="btn-action delete" title="Borrar" onclick="window.adminDeleteTurno('${a.id}')"><i class="material-icons">delete_outline</i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  };

  // --- BUSCADOR ---
  let searchTimer;
  window.filterTurnos = (e) => {
    const term = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { window.turnosFilter.term = term; window.turnosLimit = 100; renderTurnosTable(); }, 120);
  };
  window.setTurnosFilter = (key, val) => {
    window.turnosFilter[key] = val;
    window.turnosLimit = 100;
    renderTurnosTable();
  };
  window.clearTurnosFilters = () => {
    window.turnosFilter = { term: '', period: 'all', status: 'all', prof: 'all', disc: 'all', dep: 'all' };
    window.turnosLimit = 100;
    ['turnos-search', 'fStatus', 'fProf', 'fDisc', 'fDep'].forEach(id => { const el = document.getElementById(id); if (el) el.value = (id === 'turnos-search' ? '' : 'all'); });
    renderTurnosTable();
  };
  window.showMoreTurnos = () => { window.turnosLimit += 100; renderTurnosTable(); };

  // --- SELECTORES EN CASCADA ---
  window.updateServicesDropdown = (selectedCategory, preselectedService = '') => {
    const srvSelect = document.getElementById('editServiceSelect');
    if (!srvSelect) return;

    // Solo los servicios de la categoría elegida
    const filteredSrvs = window.adminServices.filter(s => s.category === selectedCategory);

    if (filteredSrvs.length === 0) {
      srvSelect.innerHTML = `<option value="">Sin servicios registrados...</option>`;
    } else {
      srvSelect.innerHTML = filteredSrvs.map(s =>
        `<option value="${esc(s.title)}" ${s.title === preselectedService ? 'selected' : ''}>${esc(s.title)}</option>`
      ).join('');
    }
  };

  // Profesionales: al agendar uno nuevo se muestran primero las que atienden esa categoría
  window.updateProfsDropdown = (category, selected = '', onlyAssigned = false) => {
    const sel = document.getElementById('editProfSelect');
    if (!sel) return;
    let profs = window.adminProfs;
    if (onlyAssigned) {
      const assigned = profs.filter(p => (p.categoriesAssigned || []).includes(category));
      if (assigned.length) profs = assigned;
    }
    const missing = selected && !profs.some(p => p.name === selected);
    sel.innerHTML = (missing ? `<option value="" selected>Elegir profesional… (antes: ${esc(selected)})</option>` : '')
      + profs.map(p => `<option value="${esc(p.name)}" ${p.name === selected ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
  };

  window.onTurnoCatChange = (cat) => {
    window.updateServicesDropdown(cat);
    if (!document.getElementById('editTurnoForm').apptId.value) window.updateProfsDropdown(cat, '', true);
    window.refreshTurnoDiscount(true);
  };

  // --- BUSCADOR DE CLIENTA (solo al agendar un turno nuevo) ---
  window.turnoClientSearch = (term) => {
    const box = document.getElementById('clientResults');
    const t = norm(term).trim();
    if (!t) { box.style.display = 'none'; return; }
    const found = Object.values(window.adminUsersMap || {})
      .filter(u => norm(`${u.name || ''} ${u.lastName || ''} ${u.email || ''} ${u.phone || ''}`).includes(t))
      .slice(0, 6);
    box.innerHTML = found.length ? found.map(u => `
      <button type="button" class="client-opt" onclick="window.turnoPickClient('${esc(u.uid)}')">
        ${avatarImg(u.photoURL, 'mini-avatar')}
        <span style="min-width:0; text-align:left;">
          <span class="co-name">${esc(u.name)} ${esc(u.lastName || '')}</span>
          <span class="co-sub">${esc(u.phone || u.email || '')}</span>
        </span>
      </button>`).join('')
      : `<div class="client-none">No encontramos a esa clienta. Primero creala en <a href="#admin/usuarios" onclick="document.getElementById('editTurnoModal').style.display='none'">Usuarios</a>.</div>`;
    box.style.display = 'block';
  };

  window.turnoPickClient = (uid) => {
    const u = (window.adminUsersMap || {})[uid];
    if (!u) return;
    const form = document.getElementById('editTurnoForm');
    form.clientId.value = uid;
    document.getElementById('clientResults').style.display = 'none';
    document.getElementById('clientSearchWrap').style.display = 'none';
    const chip = document.getElementById('clientChip');
    chip.innerHTML = `${avatarImg(u.photoURL, 'mini-avatar')}
      <span style="flex:1; min-width:0;"><span class="co-name">${esc(u.name)} ${esc(u.lastName || '')}</span><span class="co-sub">${esc(u.phone || u.email || '')}</span></span>
      <button type="button" class="chip-x" title="Cambiar clienta" onclick="window.turnoClearClient()"><i class="material-icons">close</i></button>`;
    chip.style.display = 'flex';
  };

  window.turnoClearClient = () => {
    const form = document.getElementById('editTurnoForm');
    form.clientId.value = '';
    form.clientSearch.value = '';
    document.getElementById('clientChip').style.display = 'none';
    document.getElementById('clientSearchWrap').style.display = 'block';
    form.clientSearch.focus();
  };

  const setModalMode = (isNew) => {
    document.getElementById('turnoModalTitle').textContent = isNew ? 'Nuevo turno' : 'Ajustar turno';
    document.getElementById('turnoSaveBtn').textContent = isNew ? 'Agendar turno' : 'Guardar cambios';
    document.getElementById('clientBlock').style.display = isNew ? 'block' : 'none';
    document.getElementById('editTurnoModal').scrollTop = 0;
  };

  // --- MODAL: NUEVO TURNO ---
  window.openNewTurnoModal = () => {
    if (!window.adminReady) return window.showPremiumAlert('Un segundito', 'Se están cargando los datos de la agenda. Probá de nuevo en un momento.', 'info');
    const modal = document.getElementById('editTurnoModal');
    const form = document.getElementById('editTurnoForm');
    window.__editingAppt = null;
    form.reset();
    form.apptId.value = '';
    window.turnoClearClient();
    document.getElementById('clientResults').style.display = 'none';

    form.editCat.innerHTML = window.adminUniqueCats.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');
    const firstCat = form.editCat.value;
    window.updateServicesDropdown(firstCat);
    window.updateProfsDropdown(firstCat, '', true);

    form.editDate.value = todayStr();
    form.editTime.value = '';
    form.editStatus.value = 'confirmado';
    form.querySelectorAll('input[name="editDeposit"]').forEach(r => { r.checked = false; });
    document.getElementById('depositReq').style.display = '';
    window.__discTouched = false;
    window.refreshTurnoDiscount(true);
    window.__discTouched = true; // un turno nuevo siempre guarda su precio
    setModalMode(true);
    modal.style.display = 'flex';
  };

  // --- MODAL: EDICIÓN ---
  window.openEditTurnoModal = (apptOrId) => {
    const appt = typeof apptOrId === 'string'
      ? (window.adminTurnosList || []).find(a => a.id === apptOrId)
      : apptOrId;
    if (!appt) return;
    if (!window.adminReady) return window.showPremiumAlert('Un segundito', 'Se están cargando los datos de la agenda. Probá de nuevo en un momento.', 'info');
    const modal = document.getElementById('editTurnoModal');
    const form = document.getElementById('editTurnoForm');
    window.__editingAppt = appt;

    window.updateProfsDropdown(appt.category, appt.professional, false);
    form.editCat.innerHTML = window.adminUniqueCats.map(c => `<option value="${esc(c.name)}" ${c.name === appt.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    window.updateServicesDropdown(appt.category, appt.service);

    form.apptId.value = appt.id;
    form.clientId.value = '';
    form.editDate.value = appt.date;
    form.editTime.value = appt.time;
    form.editStatus.value = appt.status || 'pending';
    { const st = depositState(appt); form.querySelectorAll('input[name="editDeposit"]').forEach(r => { r.checked = (st === 'paid' && r.value === 'paid') || (st === 'pending' && r.value === 'unpaid'); }); }
    document.getElementById('depositReq').style.display = 'none';

    window.__discTouched = false;
    window.refreshTurnoDiscount(false);
    form.discApply.checked = appt.hasDiscount === true;
    window.onDiscToggle(true);
    setModalMode(false);
    modal.style.display = 'flex';
  };

  // Busca choques con otros turnos de la misma profesional y con bloqueos de la agenda.
  const findConflicts = async ({ prof, date, time, dur, category, ignoreId }) => {
    const reqStart = toMin(time), reqEnd = reqStart + dur;
    const sameDay = (window.adminTurnosList || []).filter(a =>
      a.id !== ignoreId && a.professional === prof && a.date === date && a.status !== 'cancelado');
    const overlapping = sameDay.filter(a => {
      const st = toMin(a.time);
      return reqStart < st + apptDuration(a) && st < reqEnd;
    });
    const maxConcurrency = prof === 'Mariel' ? 2 : 1;
    const problems = [];
    if (overlapping.length >= maxConcurrency) {
      problems.push(...overlapping.map(a => `${prof} ya tiene "${a.service}" a las ${a.time}.`));
    }
    // Los bloqueos reales viven en blocked_schedules; blocked_slots es el listado viejo (se sigue leyendo por las dudas)
    const rawBlocks = [...(await getBlockedSchedules()), ...(await getBlockedSlots())]
      .map(b => ({ ...b, professional: b.professional === 'Todas' ? 'Todos' : b.professional, category: b.category || 'Todas', isFullDay: !!b.isFullDay || (!b.startTime && !b.endTime) }));
    const blocks = rawBlocks.filter(b => {
      if (b.date !== date) return false;
      if (!(b.professional === 'Todos' || b.professional === prof)) return false;
      if (!(b.category === 'Todas' || b.category === category)) return false;
      return b.isFullDay || (reqStart < toMin(b.endTime) && toMin(b.startTime) < reqEnd);
    });
    if (blocks.length) problems.push(blocks.some(b => b.isFullDay) ? 'Ese día está bloqueado en la agenda.' : 'El horario cae dentro de un bloqueo de la agenda.');
    return problems;
  };

  // --- DESCUENTO DEL TURNO (solo admin) ---
  const currentSrv = () => {
    const form = document.getElementById('editTurnoForm');
    const title = form.editService.value, cat = form.editCat.value;
    return window.adminServices.find(x => x.title === title && x.category === cat) || window.adminServices.find(x => x.title === title);
  };
  // Precio y % base: si el turno ya tenía una foto de precio y el servicio no cambió, se respeta; si no, el del catálogo de hoy.
  const baseForDiscount = (srv) => {
    const orig = window.__editingAppt;
    const sameService = orig && orig.service === (srv && srv.title);
    if (sameService && orig.originalPrice) {
      return { price: orig.originalPrice, discount: orig.discountPercent || (srv && srv.discount) || 0 };
    }
    return srv ? { price: srv.price, discount: srv.discount } : { price: 0, discount: 0 };
  };

  window.refreshTurnoDiscount = (reset = false) => {
    const form = document.getElementById('editTurnoForm');
    const block = document.getElementById('discountBlock');
    const srv = currentSrv();
    const info = discountInfo(baseForDiscount(srv));
    const orig = window.__editingAppt;
    const showBlock = info.hasDiscount || (orig && orig.hasDiscount);
    if (reset) window.__discTouched = true;
    block.classList.toggle('show', !!showBlock);
    block.style.display = showBlock ? 'flex' : 'none';
    if (!showBlock) { form.discApply.checked = false; return; }
    if (reset) form.discApply.checked = info.hasDiscount;
    window.onDiscToggle(true);
  };

  window.onDiscToggle = (silent = false) => {
    const form = document.getElementById('editTurnoForm');
    if (!silent) window.__discTouched = true;
    const info = discountInfo(baseForDiscount(currentSrv()));
    const text = document.getElementById('discountText');
    if (!info.hasDiscount) { text.textContent = 'Este servicio ya no tiene un descuento activo en el catálogo.'; return; }
    text.textContent = form.discApply.checked
      ? `Se cobra ${money(info.final)} en vez de ${money(info.price)} (-${info.pct}%, ahorra ${money(info.saving)}).`
      : `Precio completo ${money(info.price)}. El servicio tiene ${info.pct}% de descuento (${money(info.final)}) pero no se aplica a este turno.`;
  };

  window.saveTurnoEdit = async () => {
    const form = document.getElementById('editTurnoForm');
    const id = form.apptId.value;
    const isNew = !id;

    const date = form.editDate.value;
    const time = form.editTime.value;
    const professional = form.editProf.value;
    const service = form.editService.value;
    const category = form.editCat.value;
    const status = form.editStatus.value;
    const clientId = form.clientId.value;

    if (isNew && !clientId) return window.showPremiumAlert('Falta la clienta', 'Buscá y elegí a la clienta antes de agendar.', 'warning');
    if (!service) return window.showPremiumAlert('Falta el servicio', 'Elegí un servicio de la categoría.', 'warning');
    if (!professional) return window.showPremiumAlert('Falta la profesional', 'Elegí quién atiende el turno.', 'warning');
    if (!date || !time) return window.showPremiumAlert('Faltan datos', 'Completá la fecha y el horario.', 'warning');
    const depChoice = form.querySelector('input[name="editDeposit"]:checked');
    if (isNew && status !== 'cancelado' && !depChoice) return window.showPremiumAlert('Falta la seña', 'Marcá si la clienta pagó la seña o no.', 'warning');
    const depPatch = depChoice ? { depositPaid: depChoice.value === 'paid', depositPaidAt: depChoice.value === 'paid' ? new Date().toISOString() : null } : {};

    const srv = window.adminServices.find(s => s.title === service && s.category === category) || window.adminServices.find(s => s.title === service);
    const dur = durationFor(srv, professional);

    const persist = async () => {
      try {
        if (isNew) {
          const pricing = pricingFields(srv ? { price: srv.price, discount: srv.discount } : { price: 0, discount: 0 }, form.discApply.checked);
          const newId = await createAppointment({
            userId: clientId, service, category, professional, date, time, status,
            duration: dur, durationMinutes: dur, isManual: true, createdBy: 'admin',
            totalPrice: pricing.finalPrice, ...pricing, ...depPatch
          });
          if (!newId) throw new Error('create failed');
          document.getElementById('editTurnoModal').style.display = 'none';
          window.showPremiumAlert('¡Turno agendado!', `${service} · ${date.split('-').reverse().join('-')} a las ${time}.`, 'success');
        } else {
          const patch = { date, time, professional, service, category, status, updatedAt: new Date().toISOString() };
          // La seña solo se toca si cambió respecto de lo que ya tenía el turno
          const prevDep = depositState(window.__editingAppt || {});
          if (depChoice && ((depChoice.value === 'paid') !== (prevDep === 'paid') || prevDep === 'unknown')) Object.assign(patch, depPatch);
          // El descuento solo se toca si el admin lo cambió (o cambió el servicio); si no, se conserva lo guardado
          if (window.__discTouched && document.getElementById('discountBlock').style.display !== 'none') {
            Object.assign(patch, pricingFields(baseForDiscount(srv), form.discApply.checked));
            patch.totalPrice = patch.finalPrice;
          }
          await update(ref(db, `appointments/${id}`), patch);
          document.getElementById('editTurnoModal').style.display = 'none';
          window.showPremiumAlert('¡Éxito!', 'Turno actualizado correctamente.', 'success');
        }
      } catch (e) {
        window.showPremiumAlert('Error', isNew ? 'No se pudo agendar el turno.' : 'No se pudo guardar los cambios.', 'error');
      }
    };

    // Al editar solo se revisan choques si cambió algo que afecta el horario
    const orig = window.__editingAppt;
    const scheduleChanged = isNew || !orig || orig.date !== date || orig.time !== time || orig.professional !== professional || orig.service !== service;
    if (scheduleChanged && status !== 'cancelado') {
      const problems = await findConflicts({ prof: professional, date, time, dur, category, ignoreId: id });
      if (problems.length) {
        window.showPremiumConfirm('Ese horario está ocupado', `${problems.join(' ')} ¿Querés agendarlo igual?`, isNew ? 'Agendar igual' : 'Guardar igual', persist, 'warning');
        return;
      }
    }
    persist();
  };

  window.adminDeleteTurno = (id) => {
    window.showPremiumConfirm('Borrar Turno', '¿Borrar este turno definitivamente? Esta acción no se puede deshacer.', 'Borrar', async () => {
      await remove(ref(db, `appointments/${id}`));
    });
  };

  return `
    <style>
      header:not(.admin-topbar), footer { display: none !important; }
      .turnos-admin-wrap { padding: 20px; animation: fadeIn 0.4s ease; max-width: 1400px; margin: 0 auto; font-family: 'Plus Jakarta Sans', sans-serif; }
      
      .spinner { width: 45px; height: 45px; border: 5px solid #f3f3f3; border-top: 5px solid #4f46e5; border-radius: 50%; animation: spin 1s linear infinite; }
      @keyframes spin { 100% { transform: rotate(360deg); } }

      .glass-panel { background: rgba(255,255,255,0.75); backdrop-filter: blur(15px); border-radius: 30px; border: 1px solid rgba(255,255,255,0.4); padding: 25px; box-shadow: 0 10px 40px rgba(0,0,0,0.03); }
      
      .search-box { width: 100%; max-width: 350px; position: relative; }
      .search-box input { width: 100%; padding: 14px 20px 14px 50px; border-radius: 20px; border: 1px solid #e2e8f0; font-weight: 600; outline: none; font-family: inherit; box-sizing: border-box; }
      .search-box i { position: absolute; left: 18px; top: 14px; color: #94a3b8; }

      .table-container { overflow-x: auto; margin-top: 15px; }
      table { width: 100%; border-collapse: collapse; min-width: 1050px; }
      th { text-align: left; padding: 18px; color: #64748b; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 1.5px; background: rgba(248,250,252,0.5); }
      td { padding: 15px 18px; border-bottom: 1px solid #f1f5f9; }

      .client-cell { display: flex; align-items: center; gap: 12px; }
      .mini-avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.08); }
      
      .small-info { font-size: 0.75rem; color: #94a3b8; font-weight: 700; }
      .cat-mini-tag { display: inline-block; background: #e0e7ff; color: #4f46e5; padding: 2px 8px; border-radius: 6px; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; margin-top: 4px; }
      
      .date-badge, .time-badge { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; font-weight: 900; color: #1e293b; margin-bottom: 4px; }
      .date-badge i, .time-badge i { font-size: 16px; color: #4f46e5; }

      .status-pill { padding: 6px 12px; border-radius: 12px; font-size: 0.7rem; font-weight: 900; text-transform: uppercase; display: inline-block; }
      .pill-confirmado, .pill-confirmed { background: #dcfce7; color: #15803d; border: 1px solid #bcf0da; }
      .pill-cancelado { background: #fee2e2; color: #ef4444; border: 1px solid #fecaca; }
      .dep-badge { margin-top: 6px; border: 1px solid transparent; font-family: inherit; font-size: 0.68rem; font-weight: 900; padding: 4px 9px 4px 6px; border-radius: 10px; display: inline-flex; align-items: center; gap: 4px; cursor: pointer; white-space: nowrap; }
      .dep-badge i { font-size: 15px; }
      .dep-paid { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
      .dep-pending { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
      .dep-unknown { background: #f1f5f9; color: #64748b; border-color: #e2e8f0; }
      .dep-badge:hover { filter: brightness(.96); } .dep-badge:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 2px; }
      .dep-choice { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 6px; }
      .dep-choice label { position: relative; cursor: pointer; }
      .dep-choice input { position: absolute; opacity: 0; }
      .dep-choice span { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 13px; border-radius: 14px; border: 2px solid #e2e8f0; background: #fff; font-weight: 800; color: #64748b; }
      .dep-choice input[value="paid"]:checked + span { border-color: #10b981; background: #ecfdf5; color: #047857; }
      .dep-choice input[value="unpaid"]:checked + span { border-color: #ef4444; background: #fef2f2; color: #b91c1c; }
      .dep-choice input:focus-visible + span { outline: 3px solid #c7d2fe; outline-offset: 2px; }
      .pill-pending { background: #fef3c7; color: #d97706; border: 1px solid #fde68a; }

      .btn-action { width: 38px; height: 38px; border-radius: 50%; border: 1px solid #e2e8f0; background: #fff; cursor: pointer; transition: 0.3s; display: inline-flex; align-items: center; justify-content: center; }
      .btn-action.edit { color: #3b82f6; }
      .btn-action.delete { color: #ef4444; }
      .btn-action:hover { transform: translateY(-3px); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }

      .modal-wrap { position: fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.55); backdrop-filter:blur(10px); display:none; justify-content:center; align-items:center; z-index:9999; padding: 20px; box-sizing: border-box; }
      .modal-inner { background:#fff; border-radius:32px; padding:35px; width:95%; max-width:550px; max-height: 90vh; overflow-y: auto; box-shadow: 0 30px 70px rgba(0,0,0,0.25); animation: pop 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28); }
      .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }

      .modal-title-row { display: flex; align-items: center; gap: 14px; margin-bottom: 26px; }
      .modal-title-icon { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: linear-gradient(135deg, #818cf8, #4f46e5); box-shadow: 0 6px 16px rgba(79,70,229,0.3); }
      .modal-title-icon i { color: #fff; font-size: 21px; }

      input, select { padding: 13px; border-radius: 14px; border: 2px solid #eef1f6; background: #f8fafc; font-weight: 700; width: 100%; box-sizing: border-box; font-family: inherit; transition: all 0.2s; color: #1e293b; }
      input:hover, select:hover { border-color: #e2e8f0; }
      input:focus, select:focus { outline: none; border-color: #4f46e5; background: #fff; box-shadow: 0 0 0 4px rgba(79,70,229,0.1); }
      .btn-cancel-modal, .btn-save-modal { transition: all 0.2s; }
      .btn-cancel-modal:hover { background: #f8fafc !important; }
      .btn-save-modal:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(30,41,59,0.25); }
      @keyframes pop { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
      .only-m { display: none; }
      .row-ghost { background: #fffbf5; }
      .row-ghost td:first-child { box-shadow: inset 3px 0 0 #f59e0b; }
      .ghost-box { display: flex; flex-direction: column; gap: 8px; min-width: 150px; }
      .ghost-msg { display: flex; align-items: flex-start; gap: 6px; color: #b45309; font-size: 0.78rem; font-weight: 700; line-height: 1.3; }
      .ghost-msg i { font-size: 18px; flex-shrink: 0; }
      .ghost-actions { display: flex; gap: 6px; flex-wrap: wrap; }
      .ghost-wa, .ghost-btn { display: inline-flex; align-items: center; gap: 4px; padding: 6px 10px; border-radius: 10px; font-size: 0.75rem; font-weight: 800; text-decoration: none; cursor: pointer; font-family: inherit; }
      .ghost-wa { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
      .ghost-wa:hover { background: #bbf7d0; }
      .ghost-btn { background: #fff; color: #4f46e5; border: 1px solid #c7d2fe; }
      .ghost-btn:hover { background: #eef2ff; }
      .ghost-wa i, .ghost-btn i { font-size: 15px; }
      .ghost-nophone { font-size: 0.72rem; color: #94a3b8; font-weight: 700; align-self: center; }
      .ghost-banner { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; background: #fff7ed; border: 1px solid #fed7aa; color: #9a3412; border-radius: 18px; padding: 12px 16px; margin-bottom: 16px; font-size: 0.88rem; font-weight: 600; }
      .ghost-banner > i { color: #f59e0b; }
      .ghost-banner-actions { display: flex; gap: 8px; flex-wrap: wrap; }
      .ghost-banner-actions button, .ghost-banner-actions a { border: 1px solid #fdba74; background: #fff; color: #9a3412; font-family: inherit; font-weight: 800; font-size: 0.8rem; padding: 8px 14px; border-radius: 12px; cursor: pointer; text-decoration: none; }
      .ghost-banner-actions button:hover, .ghost-banner-actions a:hover { background: #ffedd5; }
      .mini-spin { width: 26px; height: 26px; margin: 0 auto 10px; border: 3px solid #e2e8f0; border-top-color: #4f46e5; border-radius: 50%; animation: spin 0.8s linear infinite; }
      .disc-line { display: flex; align-items: center; gap: 8px; margin-top: 6px; flex-wrap: wrap; }
      .disc-old { text-decoration: line-through; color: #94a3b8; font-size: 0.78rem; font-weight: 700; }
      .disc-line b { color: #ef4444; font-weight: 900; font-size: 0.9rem; }
      .disc-pill { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; font-size: 0.68rem; font-weight: 900; padding: 2px 8px; border-radius: 8px; }
      .price-line { margin-top: 6px; font-size: 0.82rem; font-weight: 800; color: #475569; }
      .disc-block { align-items: center; gap: 14px; padding: 14px 16px; border-radius: 18px; background: #fff1f2; border: 1px solid #fecdd3; }
      .disc-block[style*="display: block"], .disc-block.show { display: flex !important; }
      .disc-title { display: flex; align-items: center; gap: 6px; font-weight: 900; color: #b91c1c; font-size: 0.9rem; }
      .disc-title i { font-size: 18px; }
      .disc-text { font-size: 0.8rem; color: #ef4444; font-weight: 700; margin-top: 3px; }
      .switch { position: relative; display: inline-block; width: 46px; height: 26px; flex-shrink: 0; }
      .switch input { opacity: 0; width: 0; height: 0; }
      .slider { position: absolute; cursor: pointer; inset: 0; background-color: #cbd5e1; transition: .3s; border-radius: 34px; }
      .slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 3px; bottom: 3px; background-color: white; transition: .3s; border-radius: 50%; }
      .switch input:checked + .slider { background-color: #ef4444; }
      .switch input:checked + .slider:before { transform: translateX(20px); }
      .tfilters { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 18px; }
      .tchips { display: flex; flex-wrap: wrap; gap: 8px; }
      .tchip { border: 1px solid #e2e8f0; background: #fff; color: #64748b; font-family: inherit; font-weight: 800; font-size: 0.85rem; padding: 9px 16px; border-radius: 14px; cursor: pointer; transition: 0.2s; }
      .tchip:hover { border-color: #c7d2fe; color: #4f46e5; }
      .tchip.active { background: #1e293b; border-color: #1e293b; color: #fff; }
      .tselects { display: flex; gap: 10px; flex: 1; min-width: 0; flex-wrap: wrap; }
      .tselects select { flex: 1 1 180px; width: auto; padding: 10px 14px; border-radius: 14px; font-size: 0.85rem; }
      .tmeta { display: flex; align-items: center; gap: 12px; margin-left: auto; font-size: 0.8rem; font-weight: 800; color: #64748b; }
      #turnos-clear { display: none; align-items: center; border: none; background: #fee2e2; color: #b91c1c; font-family: inherit; font-weight: 800; font-size: 0.78rem; padding: 7px 12px; border-radius: 10px; cursor: pointer; }
      .btn-more { border: 1px solid #e2e8f0; background: #fff; color: #4f46e5; font-family: inherit; font-weight: 800; padding: 12px 22px; border-radius: 14px; cursor: pointer; }
      .turnos-empty { text-align: center; padding: 40px 10px; color: #94a3b8; font-weight: 700; }
      .turnos-empty i { display: block; font-size: 40px; margin-bottom: 8px; }
      .turnos-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; flex-wrap: wrap; gap: 15px; }
      .turnos-head-right { display: flex; align-items: center; gap: 12px; flex: 1; justify-content: flex-end; min-width: 0; flex-wrap: wrap; }
      .btn-new-turno { background: #1e293b; color: #fff; border: none; padding: 14px 22px; border-radius: 20px; font-weight: 800; font-family: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: 0.2s; white-space: nowrap; }
      .btn-new-turno:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(30,41,59,0.25); }
      .lbl { font-size: 0.75rem; font-weight: 800; color: #64748b; display: block; margin-bottom: 5px; }

      .client-chip { display: none; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 16px; background: #eef2ff; border: 2px solid #c7d2fe; }
      .co-name { display: block; font-weight: 800; color: #1e293b; font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .co-sub { display: block; font-size: 0.75rem; color: #64748b; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .chip-x { border: none; background: #fff; border-radius: 50%; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; color: #64748b; flex-shrink: 0; }
      .client-results { display: none; margin-top: 8px; border: 2px solid #eef1f6; border-radius: 16px; background: #fff; overflow: hidden; box-shadow: 0 10px 25px rgba(15,23,42,0.08); }
      .client-opt { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; border: none; border-bottom: 1px solid #f1f5f9; background: #fff; cursor: pointer; font-family: inherit; }
      .client-opt:last-child { border-bottom: none; }
      .client-opt:hover { background: #f5f6ff; }
      .client-none { padding: 14px; font-size: 0.85rem; color: #64748b; font-weight: 600; }
      .client-none a { color: #4f46e5; font-weight: 800; }

      @media (max-width: 768px) {
        .only-m { display: inline; }
        table.rt td.t-alert:empty { display: none; }
        .ghost-box { flex-direction: row; flex-wrap: wrap; align-items: center; justify-content: space-between; background: #fff7ed; border: 1px solid #fed7aa; border-radius: 14px; padding: 10px 12px; }
        .turnos-admin-wrap { padding: 4px; }
        .turnos-admin-wrap h1 { font-size: 1.5rem !important; }
        .turnos-head { margin-bottom: 16px; }
        .turnos-head-right { flex-direction: column; align-items: stretch; justify-content: flex-start; width: 100%; flex: none; }
        .search-box { max-width: 100%; }
        .btn-new-turno { width: 100%; padding: 15px; }
        .tfilters { gap: 10px; }
        .tselects { flex: 1 1 100%; }
        .tselects select { flex: 1 1 130px; }
        .tmeta { margin-left: 0; width: 100%; justify-content: space-between; }
        .t-when { display: flex !important; gap: 14px; flex-wrap: wrap; }
        .t-when .date-badge, .t-when .time-badge { margin-bottom: 0; font-size: 0.95rem; }
        .t-created .small-info { font-size: 0.7rem; }
        .modal-wrap { padding: 10px; align-items: flex-end; }
        .modal-inner { padding: 20px 18px; border-radius: 24px; width: 100%; max-height: 94vh; }
        .modal-title-row { margin-bottom: 16px; }
        .form-grid { gap: 12px; }
      }
    </style>

    <div id="turnos-main-content" class="turnos-admin-wrap">
      
      <div class="turnos-head">
        <h1 style="font-weight: 900; color: #1e293b; margin: 0; font-size: 2rem; letter-spacing: -1px;">Control de Agenda</h1>

        <div class="turnos-head-right">
          <div class="search-box">
            <i class="material-icons">search</i>
            <input type="text" id="turnos-search" placeholder="Buscar por clienta, servicio o fecha..." autocomplete="off" oninput="window.filterTurnos(event)">
          </div>
          <button type="button" class="btn-new-turno" onclick="window.openNewTurnoModal()">
            <i class="material-icons">add_circle</i> Nuevo turno
          </button>
        </div>
      </div>

      <div id="ghost-banner" class="ghost-banner" style="display:none;">
        <i class="material-icons">report_problem</i>
        <div id="ghost-banner-text" style="flex:1; min-width: 200px;"></div>
        <div class="ghost-banner-actions">
          <button type="button" onclick="window.setTurnosFilter('prof','__ghost'); document.getElementById('fProf').value='__ghost';">Ver solo esos</button>
          <a href="#admin/horarios">Reasignar en bloque</a>
        </div>
      </div>

      <div class="tfilters">
        <div class="tchips" id="periodChips">
          <button type="button" class="tchip active" data-p="all" onclick="window.setTurnosFilter('period','all')">Todos</button>
          <button type="button" class="tchip" data-p="hoy" onclick="window.setTurnosFilter('period','hoy')">Hoy</button>
          <button type="button" class="tchip" data-p="proximos" onclick="window.setTurnosFilter('period','proximos')">Próximos</button>
          <button type="button" class="tchip" data-p="pasados" onclick="window.setTurnosFilter('period','pasados')">Pasados</button>
        </div>
        <div class="tselects">
          <select id="fStatus" aria-label="Filtrar por estado" onchange="window.setTurnosFilter('status', this.value)">
            <option value="all">Todos los estados</option>
            <option value="confirmado">Confirmados</option>
            <option value="pending">Pendientes de pago</option>
            <option value="cancelado">Cancelados</option>
          </select>
          <select id="fProf" aria-label="Filtrar por profesional" onchange="window.setTurnosFilter('prof', this.value)"><option value="all">Todas las profesionales</option></select>
          <select id="fDisc" aria-label="Filtrar por descuento" onchange="window.setTurnosFilter('disc', this.value)">
            <option value="all">Con y sin descuento</option>
            <option value="con">Solo con descuento</option>
            <option value="sin">Solo sin descuento</option>
          </select>
          <select id="fDep" aria-label="Filtrar por seña" onchange="window.setTurnosFilter('dep', this.value)">
            <option value="all">Todas las señas</option>
            <option value="paid">Seña pagada</option>
            <option value="pending">Seña pendiente</option>
            <option value="unknown">Seña sin dato</option>
          </select>
        </div>
        <div class="tmeta"><span id="turnos-count"></span><button type="button" id="turnos-clear" onclick="window.clearTurnosFilters()">Limpiar filtros</button></div>
      </div>

      <div class="glass-panel">
        <div class="table-container">
          <table class="rt">
            <thead>
              <tr>
                <th>Solicitado</th>
                <th>Clienta</th>
                <th>Servicio / Categoría</th>
                <th>Día y Hora</th>
                <th>Estado</th>
                <th>Aviso</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="turnos-tbody"><tr><td colspan="6" class="c-full c-nolabel"><div class="turnos-empty"><div class="mini-spin"></div>Cargando turnos…</div></td></tr></tbody>
          </table>
        </div>
        <div id="turnos-more" style="display:none; text-align:center; margin-top:14px;"><button type="button" class="btn-more" onclick="window.showMoreTurnos()">Ver más</button></div>
      </div>
    </div>

    <div id="editTurnoModal" class="modal-wrap" onclick="if(event.target == this) this.style.display='none'">
      <div class="modal-inner">
        <div class="modal-title-row">
          <div class="modal-title-icon"><i class="material-icons">event_note</i></div>
          <h2 id="turnoModalTitle" style="margin:0; font-weight: 900; color: #1e293b;">Ajustar turno</h2>
        </div>
        <form id="editTurnoForm" onsubmit="event.preventDefault(); window.saveTurnoEdit();">
          <input type="hidden" name="apptId">
          <input type="hidden" name="clientId">
          <div class="form-grid">
            <div id="clientBlock" style="grid-column: span 2; display: none;">
              <label class="lbl">CLIENTA</label>
              <div id="clientChip" class="client-chip"></div>
              <div id="clientSearchWrap">
                <input type="text" name="clientSearch" placeholder="Buscar por nombre, teléfono o email..." autocomplete="off" oninput="window.turnoClientSearch(this.value)">
                <div id="clientResults" class="client-results"></div>
              </div>
            </div>

            <div><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">FECHA</label><input type="date" name="editDate" required></div>
            <div><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">HORARIO</label><input type="time" name="editTime" required></div>
            
            <div style="grid-column: span 2;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">CATEGORÍA</label>
              <select name="editCat" onchange="window.onTurnoCatChange(this.value)"></select>
            </div>

            <div style="grid-column: span 2;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">SERVICIO</label>
              <select name="editService" id="editServiceSelect" required onchange="window.refreshTurnoDiscount(true)"></select>
            </div>

            <div style="grid-column: span 2;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">PROFESIONAL</label>
              <select name="editProf" id="editProfSelect"></select>
            </div>
            
            <div id="discountBlock" class="disc-block" style="grid-column: span 2; display: none;">
              <div style="flex:1; min-width:0;">
                <div class="disc-title"><i class="material-icons">local_offer</i> Aplicar descuento</div>
                <div id="discountText" class="disc-text"></div>
              </div>
              <label class="switch"><input type="checkbox" name="discApply" onchange="window.onDiscToggle()"><span class="slider"></span></label>
            </div>

            <div id="depositBlock" style="grid-column: span 2;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">SEÑA <span id="depositReq" style="color:#ef4444;">*</span></label>
              <div class="dep-choice">
                <label><input type="radio" name="editDeposit" value="paid"><span><i class="material-icons">check_circle</i> Pagó la seña</span></label>
                <label><input type="radio" name="editDeposit" value="unpaid"><span><i class="material-icons">cancel</i> No pagó la seña</span></label>
              </div>
            </div>

            <div style="grid-column: span 2;">
              <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">ESTADO DE RESERVA</label>
              <select name="editStatus">
                <option value="confirmado">Confirmado</option>
                <option value="pending">Pendiente de Pago</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>
          <div style="display: flex; gap: 15px; margin-top: 30px;">
            <button type="button" class="btn-cancel-modal" onclick="document.getElementById('editTurnoModal').style.display='none'" style="flex:1; padding:15px; border-radius:15px; border:1px solid #e2e8f0; background:#fff; font-weight:800; cursor:pointer;">Cancelar</button>
            <button type="submit" id="turnoSaveBtn" class="btn-save-modal" style="flex:2; padding:15px; border-radius:15px; border:none; background:#1e293b; color:#fff; font-weight:800; cursor:pointer;">Guardar cambios</button>
          </div>
        </form>
      </div>
    </div>

    <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" style="display:none;" onload="window.initTurnosLogic()">
  `;
}