import { avatarImg } from '../../avatar.js';
import { getProfessionals, updateProfessional, deleteProfessional, getCategories, db, createProfessional, resolveProfessionalColor, LEGACY_PROF_COLORS, PROF_COLOR_PALETTE, getAllAppointments, getAllUsers, getBlockedSchedules, getServices } from '../../firebase.js';
import { ref, onValue, update } from 'firebase/database';
import { reassignWarnings, weekdayName, waLink } from '../../reassign.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
import { blockedAgendaStyles, blockedAgendaMarkup, setupBlockedAgenda } from './BloqueosAgenda.js';

export default async function HorariosAdmin() {
  setupBlockedAgenda();
  
  // --- INICIALIZACIÓN ---
  window.initHorariosLogic = async () => {
    const tbody = document.getElementById('profs-tbody');
    if (!tbody) return;

    if (window.__profsUnsub) window.__profsUnsub();
    const profsRef = ref(db, 'professionals');
    window.__profsUnsub = onValue(profsRef, (snapshot) => {
      const data = snapshot.val();
      // Guardamos la lista en window para acceder por ID de forma segura
      window.currentProfsList = data ? Object.entries(data).map(([id, val]) => ({ ...val, id })) : [];
      renderProfsTable(window.currentProfsList);
      refreshOrphanCount();
    });
  };

  // Turnos próximos cuya profesional ya no existe (se muestran con un botón aparte para rescatarlos)
  const findOrphans = (allAppts) => {
    const valid = new Set((window.currentProfsList || []).map(p => p.name));
    const today = localToday();
    return allAppts
      .filter(a => a.date && a.date >= today && !/cancel/i.test(a.status || '') && a.professional !== 'Gift Card' && !valid.has(a.professional))
      .sort((a, b) => `${a.date}T${a.time || ''}`.localeCompare(`${b.date}T${b.time || ''}`));
  };
  const refreshOrphanCount = async () => {
    const btn = document.getElementById('btn-orphans');
    if (!btn) return;
    try {
      const n = findOrphans(await getAllAppointments()).length;
      btn.style.display = n ? 'inline-flex' : 'none';
      document.getElementById('orphan-count').textContent = n;
    } catch (e) { /* si falla la consulta, el botón simplemente no aparece */ }
  };

  // --- RENDERIZADO DE TABLA ---
  const renderProfsTable = (list) => {
    const tbody = document.getElementById('profs-tbody');
    if (!tbody) return;

    tbody.innerHTML = list.map(p => {
      const dias = p.schedule?.days || [];
      const isCustom = p.scheduleType === 'custom';
      const exceptions = p.schedule?.exceptions || [];
      const hasExceptions = Array.isArray(exceptions) ? exceptions.length > 0 : Object.keys(exceptions).length > 0;
      
      const specialDates = p.schedule?.specialDates;
      const hasSpecialDates = specialDates?.enabled && (Array.isArray(specialDates.dates) ? specialDates.dates.length > 0 : Object.keys(specialDates.dates || {}).length > 0);

      let horarioBadge = '';
      if (isCustom) {
        horarioBadge = `<div class="schedule-badge custom"><i class="material-icons" style="font-size:14px;">tune</i> Personalizado</div>`;
      } else {
        horarioBadge = `<div class="schedule-badge">${p.schedule?.start || '10:00'} - ${p.schedule?.end || '20:00'}</div>`;
        if (hasExceptions) horarioBadge += `<div style="font-size: 0.65rem; color: #f59e0b; font-weight: 800; margin-top: 4px;">+ Excepciones</div>`;
      }
      if (hasSpecialDates) horarioBadge += `<div style="font-size: 0.65rem; color: #8b5cf6; font-weight: 800; margin-top: 4px; display:flex; align-items:center; gap:3px;"><i class="material-icons" style="font-size:12px;">event_available</i> ${specialDates.mode === 'extra' ? `Días extra: ${(Array.isArray(specialDates.dates) ? specialDates.dates : Object.values(specialDates.dates || {})).length} fechas` : `Fechas especiales: ${specialDates.category || ''}`}</div>`;

      const profColor = resolveProfessionalColor(p, list);

      return `
        <tr class="admin-prof-row">
          <td class="c-grow c-nolabel" style="order:1;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div class="prof-avatar-wrap">
                ${avatarImg(p.photoURL, 'prof-avatar-img')}
                <span class="prof-color-dot" style="background:${profColor};" title="Color en agenda"></span>
              </div>
              <div style="font-weight: 800; color: #1e293b;">${p.name}</div>
            </div>
          </td>
          <td class="c-full" data-label="Horario" style="order:3;">${horarioBadge}</td>
          <td class="c-full" data-label="Días" style="order:4;">
            <div class="days-container">
              ${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map(d => `
                <span class="day-chip ${dias.includes(d) ? 'active' : ''}">${d.substring(0,2)}</span>
              `).join('')}
            </div>
          </td>
          <td class="c-full" data-label="Categorías" style="order:5;">
            <div class="cats-container">
              ${(p.categoriesAssigned || []).map(c => `<span class="cat-tag">${c}</span>`).join('')}
            </div>
          </td>
          <td class="c-auto c-end c-nolabel" style="order:2;">
            <div style="display: flex; gap: 8px;">
              <button class="btn-action edit" onclick="window.handleEditClick('${p.id}')">
                <i class="material-icons">edit</i>
              </button>
              <button class="btn-action" title="Ver y reasignar sus turnos próximos" onclick="window.openReassign('${p.id}', 'only')" style="color:#4f46e5; border:1px solid #c7d2fe;">
                <i class="material-icons">swap_horiz</i>
              </button>
              <button class="btn-action delete" onclick="window.adminDeleteProf('${p.id}', '${p.name}')">
                <i class="material-icons">delete_outline</i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  };

  // --- CONTROLADOR DE CLICK (CON FILTRO PARA MARIEL) ---
  window.handleEditClick = (id) => {
    const prof = window.currentProfsList.find(p => p.id === id);
    if (!prof) return;

    // Escudo de seguridad para Mariel
    if (prof.name.toLowerCase().includes('mariel')) {
      window.showPremiumAlert("Acceso Restringido", "Avisar al programador que ya tiene horarios personalizados Mariel.", "info");
      return;
    }

    window.openProfModal(prof);
  };

  // --- MANEJO DEL MODAL ---
  window.openProfModal = async (profData = null) => {
    const modal = document.getElementById('profModal');
    const form = document.getElementById('profForm');
    const catsContainer = document.getElementById('modal-cats-selector');
    
    // 1. Limpieza y Carga de Categorías (Sin duplicados)
    const allCategories = await getCategories();
    const uniqueCategories = [];
    const seen = new Set();
    allCategories.forEach(cat => {
      if (cat && cat.name && !seen.has(cat.name.trim().toLowerCase())) {
        seen.add(cat.name.trim().toLowerCase()); 
        uniqueCategories.push(cat);
      }
    });

    catsContainer.innerHTML = uniqueCategories.map(c => `
      <label class="check-item">
        <input type="checkbox" name="profCats" value="${c.name}" ${profData?.categoriesAssigned?.includes(c.name) ? 'checked' : ''}>
        <span class="check-box"><i class="material-icons">check</i></span>
        <span>${c.name}</span>
      </label>
    `).join('');

    // Limpiar Contenedores dinámicos
    document.getElementById('exceptions-container').innerHTML = '';
    document.getElementById('special-dates-container').innerHTML = '';

    // Poblar selector de categoría limitada con las categorías asignadas a esta persona
    const specialCatSelect = document.getElementById('specialDatesCategory');
    const assignedCats = profData?.categoriesAssigned?.length ? profData.categoriesAssigned : uniqueCategories.map(c => c.name);
    specialCatSelect.innerHTML = assignedCats.map(name => `<option value="${name}">${name}</option>`).join('');

    // Poblar chips de categorías a bloquear (todas menos la elegida arriba)
    const renderBlockedChips = (selectedCat, blockedList = []) => {
      const box = document.getElementById('special-blocked-cats-box');
      box.innerHTML = uniqueCategories.filter(c => c.name !== selectedCat).map(c => `
        <div class="selectable-chip ${blockedList.includes(c.name) ? 'active' : ''}" onclick="this.classList.toggle('active')" data-val="${c.name}">${c.name}</div>
      `).join('');
    };
    specialCatSelect.onchange = () => renderBlockedChips(specialCatSelect.value, []);

    if (profData) {
      document.getElementById('modalProfTitle').innerText = `Editar Staff: ${profData.name}`;
      form.profId.value = profData.id;
      form.profName.value = profData.name;
      form.profPhoto.value = profData.photoURL || '';

      // Cargar Datos Estándar
      form.profStart.value = profData.schedule?.start || '10:00';
      form.profEnd.value = profData.schedule?.end || '20:00';
      const dias = profData.schedule?.days || [];
      form.querySelectorAll('input[name="profDays"]').forEach(cb => { cb.checked = dias.includes(cb.value); });

      // Cargar Excepciones (Caso Lorena) de forma segura
      const excs = profData.schedule?.exceptions;
      if (excs) {
        Object.values(excs).forEach(exc => window.addExceptionRow(exc.day, exc.start, exc.end));
      }

      // Cargar Fechas Especiales (ej. Sofía / Depilación Láser)
      const sd = profData.schedule?.specialDates;
      document.getElementById('specialDatesToggle').checked = !!sd?.enabled;
      document.getElementById('specialDatesMode').value = sd?.mode || 'limited';
      if (sd?.category) specialCatSelect.value = sd.category;
      renderBlockedChips(specialCatSelect.value, sd?.blockedCategories || []);
      const sdDates = sd?.dates ? (Array.isArray(sd.dates) ? sd.dates : Object.values(sd.dates)) : [];
      sdDates.forEach(d => window.addSpecialDateRow(d.date, d.start, d.end));

    } else {
      document.getElementById('modalProfTitle').innerText = 'Nuevo Profesional';
      form.reset();
      form.profId.value = '';
      document.getElementById('specialDatesToggle').checked = false;
      document.getElementById('specialDatesMode').value = 'extra';
      renderBlockedChips(specialCatSelect.value, []);
    }

    // Color de agenda: respeta el color guardado/histórico o sugiere uno nuevo sin repetir con otro staff
    const otherProfs = (window.currentProfsList || []).filter(p => p.id !== profData?.id);
    const suggestedColor = resolveProfessionalColor(profData || {}, window.currentProfsList || []);
    window.onProfColorPick(suggestedColor);
    const usedByOthers = new Set(otherProfs.map(p => (p.color || LEGACY_PROF_COLORS[p.name] || '').toLowerCase()).filter(Boolean));
    document.getElementById('profColorSwatches').innerHTML = PROF_COLOR_PALETTE.map(c => `
      <button type="button" class="color-swatch-mini ${usedByOthers.has(c.toLowerCase()) ? 'is-taken' : ''}" style="background:${c};" title="${c}${usedByOthers.has(c.toLowerCase()) ? ' (en uso)' : ''}" onclick="window.onProfColorPick('${c}')"></button>
    `).join('');

    window.toggleSpecialDatesUI();
    modal.style.display = 'flex';
  };

  window.onProfColorPick = (val) => {
    const input = document.getElementById('profColorInput');
    if (input) input.value = val;
    const label = document.getElementById('profColorHex');
    if (label) label.textContent = val.toUpperCase();
  };

  // --- UI DINÁMICA: FECHAS ESPECIALES (categorías con disponibilidad limitada, ej. Láser) ---
  window.toggleSpecialDatesUI = () => {
    const active = document.getElementById('specialDatesToggle').checked;
    document.getElementById('special-dates-fields').style.display = active ? 'block' : 'none';
    const isLimited = document.getElementById('specialDatesMode').value === 'limited';
    document.getElementById('special-limited-fields').style.display = isLimited ? 'block' : 'none';
  };

  window.addSpecialDateRow = (date = '', start = '10:00', end = '20:00') => {
    const container = document.getElementById('special-dates-container');
    const div = document.createElement('div');
    div.className = 'exception-row special-date-row';
    div.innerHTML = `
      <input type="date" class="sd-date" value="${date}" style="flex:1.3;">
      <input type="time" class="sd-start" value="${start}" style="flex:1;">
      <input type="time" class="sd-end" value="${end}" style="flex:1;">
      <button type="button" class="btn-action delete" onclick="this.parentElement.remove()" style="width:35px; height:35px; flex-shrink:0;"><i class="material-icons" style="font-size:16px;">close</i></button>
    `;
    container.appendChild(div);
  };

  window.addExceptionRow = (day = '', start = '08:00', end = '20:00') => {
    const container = document.getElementById('exceptions-container');
    const div = document.createElement('div');
    div.className = 'exception-row';
    const options = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map(d => `<option value="${d}" ${d===day?'selected':''}>${d}</option>`).join('');
    div.innerHTML = `
      <select class="exc-day" style="flex:1;">${options}</select>
      <input type="time" class="exc-start" value="${start}" style="flex:1;">
      <input type="time" class="exc-end" value="${end}" style="flex:1;">
      <button type="button" class="btn-action delete" onclick="this.parentElement.remove()" style="width:35px; height:35px;"><i class="material-icons" style="font-size:16px;">close</i></button>
    `;
    container.appendChild(div);
  };

  // --- GUARDADO ---
  window.saveProf = async () => {
    const form = document.getElementById('profForm');
    const id = form.profId.value;

    const selectedCats = Array.from(form.querySelectorAll('input[name="profCats"]:checked')).map(cb => cb.value);
    const selectedDays = Array.from(form.querySelectorAll('input[name="profDays"]:checked')).map(cb => cb.value);

    let scheduleData = { days: selectedDays };
    scheduleData.start = form.profStart.value;
    scheduleData.end = form.profEnd.value;
    scheduleData.exceptions = Array.from(document.querySelectorAll('.exception-row:not(.special-date-row)')).map(row => ({
      day: row.querySelector('.exc-day').value,
      start: row.querySelector('.exc-start').value,
      end: row.querySelector('.exc-end').value
    }));

    // Fechas Especiales: categoría con disponibilidad limitada a fechas puntuales (ej. Láser)
    const specialActive = document.getElementById('specialDatesToggle').checked;
    scheduleData.specialDates = {
      enabled: specialActive,
      mode: document.getElementById('specialDatesMode').value,
      category: document.getElementById('specialDatesCategory').value || '',
      blockedCategories: Array.from(document.getElementById('special-blocked-cats-box').querySelectorAll('.active')).map(el => el.getAttribute('data-val')),
      dates: Array.from(document.querySelectorAll('.special-date-row')).map(row => ({
        date: row.querySelector('.sd-date').value,
        start: row.querySelector('.sd-start').value,
        end: row.querySelector('.sd-end').value
      })).filter(d => d.date)
    };

    const data = {
      name: form.profName.value,
      photoURL: form.profPhoto.value,
      color: form.profColor.value,
      scheduleType: 'standard',
      categoriesAssigned: selectedCats,
      schedule: scheduleData
    };

    try {
      if (id) await updateProfessional(id, data);
      else await createProfessional(data);
      document.getElementById('profModal').style.display = 'none';
      window.showPremiumAlert("¡Éxito!", "Staff actualizado correctamente.", "success");
    } catch (err) {
      window.showPremiumAlert("Error", "No se pudo guardar.", "error");
    }
  };

  // Al eliminar una profesional primero se revisan sus turnos próximos: si tiene, se ofrece reasignarlos
  window.adminDeleteProf = (id, name) => window.openReassign(id, 'delete');

  const plainDelete = (id, name) => {
    window.showPremiumConfirm('Eliminar Profesional', `¿Eliminar a ${name}? Esta acción no se puede deshacer.`, 'Eliminar', async () => {
      await deleteProfessional(id);
    });
  };

  // --- REASIGNAR TURNOS PRÓXIMOS (mode: 'delete' = antes de eliminar · 'only' = solo reasignar) ---
  window.openReassign = async (profId, mode) => {
    const isOrphans = mode === 'orphans';
    const prof = isOrphans ? null : (window.currentProfsList || []).find(p => p.id === profId);
    if (!isOrphans && !prof) return;
    const [allAppts, users, blocks, services] = await Promise.all([getAllAppointments(), getAllUsers(), getBlockedSchedules(), getServices()]);
    const today = localToday();
    const upcoming = isOrphans
      ? findOrphans(allAppts)
      : allAppts
        .filter(a => a.professional === prof.name && a.date && a.date >= today && !/cancel/i.test(a.status || ''))
        .sort((a, b) => `${a.date}T${a.time || ''}`.localeCompare(`${b.date}T${b.time || ''}`));

    if (!upcoming.length) {
      if (mode === 'delete') return plainDelete(profId, prof.name);
      if (isOrphans) return window.showPremiumAlert('Todo en orden', 'No hay turnos próximos sin profesional.', 'success');
      return window.showPremiumAlert('Sin turnos próximos', `${prof.name} no tiene turnos próximos para reasignar.`, 'info');
    }

    const usersMap = users.reduce((acc, u) => ({ ...acc, [u.uid]: u }), {});
    const others = (window.currentProfsList || []).filter(p => !prof || p.id !== profId);
    const rs = window.__rs = { prof, mode, others, allAppts, blocks, services, usersMap, rows: upcoming.map(a => ({ a, to: '' })) };

    // Sugerencia: la primera profesional de la categoría que no tenga ningún aviso para ese turno
    rs.rows.forEach(r => {
      const candidates = others.filter(p => (p.categoriesAssigned || []).includes(r.a.category));
      const pick = candidates.find(p => reassignWarnings({ appt: r.a, profObj: p, allAppts, pending: rsPending(r), blocks, services }).length === 0);
      if (pick) r.to = pick.name;
    });
    document.getElementById('rsEdit').style.display = 'block';
    document.getElementById('rsDone').style.display = 'none';
    rsRender();
    document.getElementById('reassignModal').style.display = 'flex';
  };

  const rsPending = (exceptRow) => window.__rs.rows.filter(r => r !== exceptRow && r.to).map(r => ({ id: r.a.id, date: r.a.date, time: r.a.time, service: r.a.service, professional: r.to }));
  const rsWarnings = (row) => {
    if (!row.to) return [];
    const profObj = window.__rs.others.find(p => p.name === row.to);
    if (!profObj) return [];
    const rs = window.__rs;
    return reassignWarnings({ appt: row.a, profObj, allAppts: rs.allAppts, pending: rsPending(row), blocks: rs.blocks, services: rs.services });
  };

  const rsRender = () => {
    const rs = window.__rs;
    const { prof } = rs;
    const n = rs.rows.length, plural = n === 1 ? '' : 's';
    document.getElementById('rsTitle').textContent = prof ? `Turnos próximos de ${prof.name}` : 'Turnos sin profesional';
    document.getElementById('rsIntro').textContent = !prof
      ? `Hay ${n} turno${plural} próximo${plural} con una profesional que ya no está en el sistema, por eso no se ven en las agendas. Elegí quién los atiende.`
      : rs.mode === 'delete'
      ? `${prof.name} tiene ${rs.rows.length} turno${rs.rows.length === 1 ? '' : 's'} próximo${rs.rows.length === 1 ? '' : 's'}. Si la eliminás sin reasignarlos, dejan de verse en las agendas. ¿A quién se los querés asignar?`
      : `${prof.name} tiene ${rs.rows.length} turno${rs.rows.length === 1 ? '' : 's'} próximo${rs.rows.length === 1 ? '' : 's'}. Elegí quién los atiende; se actualizan al confirmar.`;
    document.getElementById('rsAll').innerHTML = '<option value="">Elegir…</option>' + rs.others.map(p => `<option value="${esc(p.name)}">${esc(p.name)}</option>`).join('');
    document.getElementById('rsRows').innerHTML = rs.rows.map((r, i) => {
      const a = r.a, u = rs.usersMap[a.userId] || {};
      const [y, m, d] = a.date.split('-');
      return `
        <div class="rs-row">
          <div class="rs-top">
            <div class="rs-when"><span>${weekdayName(a.date).slice(0, 3)} ${d}/${m}</span> · ${esc(a.time)}</div>
            <select class="rs-sel" onchange="window.rsChange(${i}, this.value)">
              <option value="">Elegir profesional…</option>
              ${rs.others.map(p => `<option value="${esc(p.name)}" ${p.name === r.to ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
          </div>
          <div class="rs-what">${!rs.prof ? `<span class="rs-was">Antes: ${esc(a.professional || 'sin asignar')}</span> ` : ''}<b>${esc(a.service)}</b> · ${esc(u.name || 'Clienta')} ${esc(u.lastName || '')}${u.phone ? ` · ${esc(u.phone)}` : ''}</div>
          <div class="rs-warn" id="rs-warn-${i}"></div>
        </div>`;
    }).join('');
    rsRefreshWarnings();
  };

  const rsRefreshWarnings = () => {
    const rs = window.__rs;
    let withWarn = 0, missing = 0;
    rs.rows.forEach((r, i) => {
      const el = document.getElementById(`rs-warn-${i}`);
      if (!el) return;
      if (!r.to) { missing++; el.innerHTML = ''; return; }
      const w = rsWarnings(r);
      if (w.length) withWarn++;
      el.innerHTML = w.length ? w.map(t => `<div><i class="material-icons">warning_amber</i>${esc(t)}</div>`).join('') : '<div class="ok"><i class="material-icons">check_circle</i>Sin choques</div>';
    });
    document.getElementById('rsSummary').textContent = missing ? `${missing} turno${missing === 1 ? '' : 's'} sin profesional elegida.` : (withWarn ? `${withWarn} turno${withWarn === 1 ? '' : 's'} con avisos para revisar.` : 'Todos los turnos tienen profesional y sin choques.');
    document.getElementById('rsDeleteAnyway').style.display = rs.mode === 'delete' ? 'inline-flex' : 'none';
    document.getElementById('rsConfirmBtn').textContent = rs.mode === 'delete' ? `Reasignar y eliminar a ${rs.prof.name}` : 'Reasignar turnos';
    document.getElementById('rsAll').closest('.rs-bulk').style.display = rs.rows.length > 1 ? 'flex' : 'none';
  };

  window.rsChange = (i, val) => { window.__rs.rows[i].to = val; rsRefreshWarnings(); };
  window.rsAssignAll = (val) => {
    if (!val) return;
    window.__rs.rows.forEach(r => { r.to = val; });
    document.querySelectorAll('#rsRows .rs-sel').forEach(sel => { sel.value = val; });
    rsRefreshWarnings();
  };
  window.closeReassign = () => {
    document.getElementById('reassignModal').style.display = 'none';
    window.__rs = null;
    refreshOrphanCount();
  };

  // Pantalla final: un botón de WhatsApp por turno con el mensaje ya armado
  const rsMessage = (r, u) => {
    const a = r.a;
    const [, m, d] = a.date.split('-');
    const first = String(u.name || '').trim().split(/\s+/)[0] || '';
    const from = a.professional && a.professional !== 'SIN_ASIGNAR' ? ` (antes iba a ser con ${a.professional})` : '';
    return `Hola${first ? ' ' + first : ''}! Te escribimos de Studio By Lo. Te avisamos que tu turno de ${a.service} del ${weekdayName(a.date).toLowerCase()} ${d}/${m} a las ${a.time} ahora lo va a atender ${r.to}${from}. ¡Te esperamos! Si necesitás cambiarlo, respondenos por acá.`;
  };

  const rsShowDone = () => {
    const rs = window.__rs;
    const n = rs.rows.length, plural = n === 1 ? '' : 's';
    document.getElementById('rsTitle').textContent = 'Turnos reasignados';
    document.getElementById('rsIntro').textContent = `Se reasignaron ${n} turno${plural}${rs.mode === 'delete' ? ` y se eliminó a ${rs.prof.name}` : ''}. Avisales a las clientas del cambio de profesional:`;
    document.getElementById('rsEdit').style.display = 'none';
    document.getElementById('rsDone').style.display = 'block';
    document.getElementById('rsDoneRows').innerHTML = rs.rows.map((r, i) => {
      const a = r.a, u = rs.usersMap[a.userId] || {};
      const [, m, d] = a.date.split('-');
      const link = waLink(u.phone, rsMessage(r, u));
      return `
        <div class="rs-row">
          <div class="rs-top">
            <div class="rs-when"><span>${weekdayName(a.date).slice(0, 3)} ${d}/${m}</span> · ${esc(a.time)} → ${esc(r.to)}</div>
            ${link
              ? `<a class="rs-wa" id="rs-wa-${i}" href="${link}" target="_blank" rel="noopener" onclick="window.rsMarkSent(${i})"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.492L0 24l6.637-1.74a11.808 11.808 0 005.41 1.325h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg><span>Avisar por WhatsApp</span></a>`
              : `<span class="rs-nophone">Sin teléfono cargado</span>`}
          </div>
          <div class="rs-what"><b>${esc(a.service)}</b> · ${esc(u.name || 'Clienta')} ${esc(u.lastName || '')}${u.phone ? ` · ${esc(u.phone)}` : ''}</div>
        </div>`;
    }).join('');
  };

  window.rsMarkSent = (i) => {
    const el = document.getElementById(`rs-wa-${i}`);
    if (el) { el.classList.add('sent'); el.querySelector('span').textContent = 'Avisada ✓ (volver a abrir)'; }
  };

  const rsApply = async () => {
    const rs = window.__rs;
    const now = new Date().toISOString();
    const updates = {};
    rs.rows.forEach(r => {
      updates[`appointments/${r.a.id}/professional`] = r.to;
      updates[`appointments/${r.a.id}/reassignedFrom`] = r.a.professional || 'sin asignar';
      updates[`appointments/${r.a.id}/reassignedAt`] = now;
    });
    try {
      // Una sola escritura: o se reasignan todos los turnos o ninguno
      await update(ref(db), updates);
      if (rs.mode === 'delete') await deleteProfessional(rs.prof.id);
      rsShowDone();
      refreshOrphanCount();
    } catch (e) {
      window.showPremiumAlert('Error', 'No se pudieron reasignar los turnos. No se cambió nada; probá de nuevo.', 'error');
    }
  };

  window.rsConfirm = () => {
    const rs = window.__rs;
    const missing = rs.rows.filter(r => !r.to).length;
    if (missing) return window.showPremiumAlert('Faltan turnos', `Elegí una profesional para los ${missing} turno${missing === 1 ? '' : 's'} que faltan, o usá "Eliminar sin reasignar".`, 'warning');
    const withWarn = rs.rows.filter(r => rsWarnings(r).length).length;
    if (withWarn) {
      window.showPremiumConfirm('Hay avisos', `${withWarn} turno${withWarn === 1 ? '' : 's'} tiene${withWarn === 1 ? '' : 'n'} avisos (choque, día o horario fuera de turno). ¿Reasignar igual?`, 'Reasignar igual', rsApply, 'warning');
    } else {
      rsApply();
    }
  };

  window.rsDeleteAnyway = () => {
    const rs = window.__rs;
    window.showPremiumConfirm('Eliminar sin reasignar', `Los ${rs.rows.length} turnos de ${rs.prof.name} no se borran, pero quedan con una profesional que ya no existe y dejan de verse en las agendas. ¿Eliminar igual?`, 'Eliminar igual', async () => {
      await deleteProfessional(rs.prof.id);
      window.closeReassign();
    });
  };

  return `
    <style>
      header:not(.admin-topbar), footer { display: none !important; }
      .admin-horarios-wrapper { padding: 20px; animation: fadeIn 0.4s ease; max-width: 1200px; margin: 0 auto; font-family: 'Plus Jakarta Sans', sans-serif;}
      .top-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 35px; flex-wrap: wrap; gap: 15px; }
      .btn-add-prof { background: #1e293b; color: #fff; padding: 12px 25px; border-radius: 20px; border: none; font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 10px; }
      
      .glass-card-table { background: rgba(255,255,255,0.75); backdrop-filter: blur(15px); border-radius: 30px; border: 1px solid rgba(255,255,255,0.4); overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.03); }
      table { width: 100%; border-collapse: collapse; min-width: 850px; }
      th { text-align: left; padding: 22px; color: #64748b; font-size: 0.75rem; text-transform: uppercase; background: rgba(248,250,252,0.5); }
      td { padding: 18px 22px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
      
      .prof-avatar-img { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; border: 3px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
      .day-chip { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 900; border-radius: 10px; background: #f1f5f9; color: #94a3b8; margin-right: 4px; }
      .day-chip.active { background: #4f46e5; color: #fff; }
      .cat-tag { background: #eef2ff; color: #4f46e5; padding: 4px 10px; border-radius: 10px; font-size: 0.7rem; font-weight: 800; border: 1px solid #c7d2fe; display: inline-block; margin: 2px;}
      
      .schedule-badge { background: #f8fafc; color: #1e293b; padding: 6px 12px; border-radius: 12px; font-size: 0.85rem; font-weight: 800; border: 1px solid #e2e8f0; display: inline-flex; align-items: center; gap: 5px;}
      .schedule-badge.custom { background: #fef3c7; color: #d97706; border-color: #fde68a; }

      .btn-action { width: 38px; height: 38px; border-radius: 50%; border: none; background: #fff; cursor: pointer; transition: 0.2s; display:inline-flex; align-items:center; justify-content:center; box-shadow: 0 2px 5px rgba(0,0,0,0.05);}
      .btn-action.edit { color: #3b82f6; border: 1px solid #e2e8f0; }
      .btn-action.delete { color: #ef4444; border: 1px solid #fecaca; background: #fff5f5; }
      .btn-action:hover { transform: scale(1.1); box-shadow: 0 4px 10px rgba(0,0,0,0.1); }

      .modal-prof-overlay { position: fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.55); backdrop-filter:blur(12px); display:none; justify-content:center; align-items:center; z-index:3000; padding: 20px; box-sizing: border-box; }
      .modal-prof-content { background:#fff; border-radius:32px; padding:0; width:95%; max-width:650px; max-height: 90vh; overflow-y: auto; box-shadow: 0 30px 70px rgba(0,0,0,0.25); animation: modalPop 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28); }
      .modal-prof-header { padding: 30px 35px 22px; display: flex; align-items: center; gap: 14px; border-bottom: 1px solid #f1f5f9; position: sticky; top: 0; background: #fff; z-index: 2; border-radius: 32px 32px 0 0; }
      .modal-prof-header-icon { width: 46px; height: 46px; border-radius: 14px; background: linear-gradient(135deg, #818cf8, #4f46e5); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 6px 16px rgba(79,70,229,0.3); }
      .modal-prof-header-icon i { color: #fff; font-size: 22px; }
      .modal-prof-body { padding: 28px 35px 35px; }
      @keyframes modalPop { from { opacity: 0; transform: scale(0.96) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }

      .form-grid-p { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
      .check-group { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
      .check-item {
        position: relative; display: inline-flex; align-items: center; gap: 9px;
        padding: 9px 16px 9px 12px; border-radius: 14px; background: #f8fafc;
        border: 2px solid #eef1f6; font-size: 0.82rem; font-weight: 700; color: #64748b;
        cursor: pointer; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); user-select: none;
      }
      .check-item:hover { border-color: #c7d2fe; background: #f5f6ff; color: #4f46e5; transform: translateY(-1px); }
      .check-item input[type="checkbox"] { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
      .check-item .check-box {
        width: 18px; height: 18px; border-radius: 6px; border: 2px solid #cbd5e1; background: #fff;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .check-item .check-box i { font-size: 13px; color: #fff; opacity: 0; transform: scale(0.4); transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
      .check-item:has(input:checked) {
        background: linear-gradient(135deg, #818cf8, #4f46e5); border-color: #4f46e5; color: #fff;
        box-shadow: 0 8px 18px rgba(79,70,229,0.28); transform: translateY(-1px);
      }
      .check-item:has(input:checked) .check-box { background: rgba(255,255,255,0.22); border-color: rgba(255,255,255,0.65); }
      .check-item:has(input:checked) .check-box i { opacity: 1; transform: scale(1); }
      .check-item:active { transform: translateY(0) scale(0.98); }
      input, select { padding: 13px 15px; border-radius: 14px; border: 2px solid #eef1f6; background: #f8fafc; font-weight: 600; width: 100%; box-sizing: border-box; font-family: inherit; transition: all 0.2s; color: #1e293b; }
      input:hover, select:hover { border-color: #e2e8f0; }
      input:focus, select:focus { outline: none; border-color: #4f46e5; background: #fff; box-shadow: 0 0 0 4px rgba(79,70,229,0.1); }
      .mini-lbl { font-size: 0.7rem; font-weight: 900; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; display: block; }
      .color-picker-row { display: flex; align-items: center; gap: 14px; margin-top: 10px; }
      input[type="color"] {
        -webkit-appearance: none; appearance: none; width: 46px; height: 46px; flex-shrink: 0;
        border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 0 2px #e2e8f0, 0 4px 10px rgba(0,0,0,0.05);
        padding: 0; cursor: pointer; background: none; overflow: hidden; transition: box-shadow 0.2s;
      }
      input[type="color"]:hover { box-shadow: 0 0 0 2px #c7d2fe, 0 4px 10px rgba(0,0,0,0.08); }
      input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; border-radius: 50%; }
      input[type="color"]::-webkit-color-swatch { border: none; border-radius: 50%; }
      input[type="color"]::-moz-color-swatch { border: none; border-radius: 50%; }
      .color-hex-label { font-size: 0.8rem; font-weight: 800; color: #334155; letter-spacing: 0.4px; margin-bottom: 8px; font-family: 'SFMono-Regular', Consolas, monospace; }
      .color-swatches { display: flex; flex-wrap: wrap; gap: 7px; }
      .color-swatch-mini { width: 20px; height: 20px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1.5px #e2e8f0; cursor: pointer; padding: 0; transition: transform 0.15s, box-shadow 0.15s; }
      .color-swatch-mini:hover { transform: scale(1.2); box-shadow: 0 0 0 1.5px #4f46e5; }
      .color-swatch-mini.is-taken { opacity: 0.3; }
      .prof-avatar-wrap { position: relative; flex-shrink: 0; }
      .prof-color-dot { position: absolute; bottom: -2px; right: -2px; width: 14px; height: 14px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.2); }
      .exception-row { display: flex; gap: 10px; align-items: center; background: #f8fafc; padding: 10px; border-radius: 12px; margin-bottom: 10px; border: 1px solid #e2e8f0; }
      .btn-cancel-modal, .btn-save-modal { transition: all 0.2s; cursor: pointer; }
      .btn-cancel-modal:hover { background: #f8fafc !important; }
      .btn-save-modal:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(30, 41, 59, 0.25); }

      .special-dates-card { background: #f5f3ff; border: 1px solid #ddd6fe; border-radius: 20px; padding: 20px; }
      .toggle-row { display: flex; justify-content: space-between; align-items: center; gap: 15px; }
      .switch { position: relative; display: inline-block; width: 46px; height: 26px; flex-shrink: 0; }
      .switch input { opacity: 0; width: 0; height: 0; }
      .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #cbd5e1; transition: .3s; border-radius: 34px; }
      .slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 3px; bottom: 3px; background-color: white; transition: .3s; border-radius: 50%; }
      .switch input:checked + .slider { background-color: #4f46e5; }
      .switch input:checked + .slider:before { transform: translateX(20px); }
      .chip-container { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
      .selectable-chip { padding: 6px 14px; border-radius: 20px; background: #fff; color: #64748b; font-weight: 800; font-size: 0.8rem; cursor: pointer; transition: 0.2s; border: 2px solid #e2e8f0; }
      .selectable-chip.active { background: #fee2e2; color: #ef4444; border-color: #fecaca; }
      .special-date-row .sd-date, .special-date-row .sd-start, .special-date-row .sd-end { background: #fff; }

      .rs-row { border: 1px solid #e2e8f0; border-radius: 16px; padding: 12px 14px; margin-bottom: 10px; background: #fff; }
      .rs-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
      .rs-when { font-weight: 900; color: #1e293b; font-size: 0.95rem; }
      .rs-when span { text-transform: capitalize; }
      .rs-sel { width: auto; flex: 1 1 180px; max-width: 260px; padding: 9px 12px; border-radius: 12px; font-size: 0.85rem; }
      .rs-what { font-size: 0.82rem; color: #64748b; font-weight: 600; margin-top: 6px; overflow-wrap: anywhere; }
      .rs-warn { margin-top: 6px; font-size: 0.78rem; font-weight: 700; color: #b45309; }
      .rs-warn div { display: flex; align-items: flex-start; gap: 5px; margin-top: 2px; }
      .rs-warn i { font-size: 16px; flex-shrink: 0; }
      .rs-warn .ok { color: #15803d; }
      .rs-was { background: #fef3c7; color: #92400e; font-weight: 800; font-size: 0.72rem; padding: 2px 8px; border-radius: 8px; margin-right: 4px; white-space: nowrap; }
      .rs-wa { display: inline-flex; align-items: center; gap: 6px; background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; padding: 8px 14px; border-radius: 12px; font-size: 0.82rem; font-weight: 800; text-decoration: none; }
      .rs-wa svg { width: 16px; height: 16px; fill: currentColor; }
      .rs-wa:hover { background: #bbf7d0; }
      .rs-wa.sent { background: #f1f5f9; color: #64748b; border-color: #e2e8f0; }
      .rs-nophone { font-size: 0.78rem; color: #94a3b8; font-weight: 700; }
      .btn-orphans-badge { background: #fff; color: #b45309; border-radius: 999px; padding: 1px 8px; font-size: 0.75rem; font-weight: 900; margin-left: 4px; }
      .rs-bulk { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; background: #f5f3ff; border: 1px solid #ddd6fe; border-radius: 14px; padding: 10px 14px; margin: 14px 0; font-size: 0.85rem; font-weight: 800; color: #4f46e5; }
      .rs-bulk select { width: auto; flex: 1 1 160px; padding: 8px 12px; border-radius: 10px; }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @media (max-width: 768px) {
        .rs-sel { max-width: none; flex: 1 1 100%; }
        .form-grid-p { grid-template-columns: 1fr; }
        .admin-horarios-wrapper { padding: 10px; }
        .top-header { margin-bottom: 20px; }
        .btn-add-prof { width: 100%; justify-content: center; }
        .day-chip { width: 34px; height: 34px; }
        .admin-horarios-wrapper h1 { font-size: 1.5rem !important; }
        .modal-prof-content { border-radius: 24px; }
        .modal-prof-header { padding: 20px 20px 16px; border-radius: 24px 24px 0 0; }
        .modal-prof-body { padding: 18px 20px 24px; }
        .exception-row { flex-wrap: wrap; }
        .exception-row select, .exception-row input { flex: 1 1 100% !important; }
      }
      ${blockedAgendaStyles}
    </style>

    <div class="admin-horarios-wrapper">
      <div class="top-header">
        <h1 style="font-weight: 900; color: #1e293b; margin:0; font-size: 2rem;">Gestión de Staff</h1>
        <div class="top-actions">
          <button id="btn-orphans" class="btn-blocked" style="display:none; background:#fff7ed; color:#b45309; border-color:#fed7aa;" onclick="window.openReassign('', 'orphans')" title="Turnos próximos de profesionales que ya no están en el sistema">
            <i class="material-icons">report_problem</i> Turnos sin profesional <span id="orphan-count" class="btn-orphans-badge">0</span>
          </button>
          <button class="btn-blocked" onclick="window.openBlockedAgenda()">
            <i class="material-icons">event_busy</i> Agenda bloqueada
          </button>
          <button class="btn-add-prof" onclick="window.openProfModal()">
            <i class="material-icons">add_circle</i> Nuevo Profesional
          </button>
        </div>
      </div>
      <div class="glass-card-table">
        <div style="overflow-x: auto;">
          <table class="rt">
            <thead>
              <tr><th>Profesional</th><th>Horario Operativo</th><th>Días Asignados</th><th>Categorías</th><th>Acciones</th></tr>
            </thead>
            <tbody id="profs-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>

    <div id="reassignModal" class="modal-prof-overlay" onclick="if(event.target == this) window.closeReassign()">
      <div class="modal-prof-content" style="max-width: 720px;">
        <div class="modal-prof-header">
          <div class="modal-prof-header-icon"><i class="material-icons">swap_horiz</i></div>
          <div>
            <h2 id="rsTitle" style="margin:0; font-weight:900; color: #1e293b; font-size: 1.25rem;">Turnos próximos</h2>
            <div id="rsIntro" style="font-size: 0.8rem; color: #64748b; font-weight: 600; margin-top: 2px;"></div>
          </div>
        </div>
        <div class="modal-prof-body">
          <div id="rsDone" style="display:none;">
            <div id="rsDoneRows"></div>
            <button type="button" class="btn-save-modal" onclick="window.closeReassign()" style="margin-top: 8px; width:100%; padding:14px; border-radius:15px; border:none; background:#1e293b; color:#fff; font-weight:800;">Listo</button>
          </div>
          <div id="rsEdit">
          <div class="rs-bulk"><span>Asignar todos a:</span><select id="rsAll" onchange="window.rsAssignAll(this.value)"></select></div>
          <div id="rsRows"></div>
          <div id="rsSummary" style="font-size: 0.82rem; font-weight: 800; color: #64748b; margin: 12px 0;"></div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="btn-cancel-modal" onclick="window.closeReassign()" style="flex:1 1 100px; padding:14px; border-radius:15px; border:1px solid #e2e8f0; background:#fff; font-weight:800;">Cancelar</button>
            <button type="button" id="rsConfirmBtn" class="btn-save-modal" onclick="window.rsConfirm()" style="flex:2 1 200px; padding:14px; border-radius:15px; border:none; background:#1e293b; color:#fff; font-weight:800;">Reasignar</button>
          </div>
          <button type="button" id="rsDeleteAnyway" onclick="window.rsDeleteAnyway()" style="display:none; margin-top: 12px; width:100%; justify-content:center; padding:11px; border-radius:12px; border:1px solid #fecaca; background:#fff5f5; color:#b91c1c; font-weight:800; cursor:pointer;">Eliminar sin reasignar</button>
          </div>
        </div>
      </div>
    </div>

    <div id="profModal" class="modal-prof-overlay" onclick="if(event.target == this) this.style.display='none'">
      <div class="modal-prof-content">
        <div class="modal-prof-header">
          <div class="modal-prof-header-icon"><i class="material-icons">badge</i></div>
          <div>
            <h2 id="modalProfTitle" style="margin:0; font-weight:900; color: #1e293b; font-size: 1.25rem;">Profesional</h2>
            <div style="font-size: 0.8rem; color: #94a3b8; font-weight: 600;">Datos, horarios y fechas especiales</div>
          </div>
        </div>
        <form id="profForm" onsubmit="event.preventDefault(); window.saveProf();" class="modal-prof-body">
          <input type="hidden" name="profId">
          <div class="form-grid-p">
            <div style="grid-column: span 2;"><label class="mini-lbl">NOMBRE</label><input type="text" name="profName" required></div>
            <div style="grid-column: span 2;"><label class="mini-lbl">URL DE FOTO</label><input type="text" name="profPhoto"></div>
            <div style="grid-column: span 2;">
              <label class="mini-lbl">COLOR EN AGENDA</label>
              <div class="color-picker-row">
                <input type="color" name="profColor" id="profColorInput" value="#4f46e5" oninput="window.onProfColorPick(this.value)">
                <div style="flex:1;">
                  <div class="color-hex-label" id="profColorHex">#4F46E5</div>
                  <div class="color-swatches" id="profColorSwatches"></div>
                </div>
              </div>
            </div>
            <div style="grid-column: span 2;"><label class="mini-lbl">DÍAS LABORALES</label><div class="check-group">
              ${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map(d => `<label class="check-item"><input type="checkbox" name="profDays" value="${d}"><span class="check-box"><i class="material-icons">check</i></span><span>${d}</span></label>`).join('')}
            </div></div>
            <div style="grid-column: span 2;"><label class="mini-lbl">CATEGORÍAS</label><div id="modal-cats-selector" class="check-group"></div></div>
          </div>

          <hr style="border:none; border-top: 1px solid #e2e8f0; margin: 25px 0;">

          <label class="mini-lbl">HORARIO ESTÁNDAR</label>
          <div id="standard-schedule-block">
            <div class="form-grid-p">
              <div><label class="mini-lbl">ENTRADA</label><input type="time" name="profStart"></div>
              <div><label class="mini-lbl">SALIDA</label><input type="time" name="profEnd"></div>
            </div>
            <div style="margin-top: 20px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <label class="mini-lbl">Excepciones de horario por día</label>
                <button type="button" onclick="window.addExceptionRow()" style="background:#eef2ff; color:#4f46e5; border:none; padding:6px 12px; border-radius:10px; font-weight:800; font-size:0.75rem;">+ Agregar</button>
              </div>
              <div id="exceptions-container"></div>
            </div>
          </div>

          <hr style="border:none; border-top: 1px solid #e2e8f0; margin: 25px 0;">

          <div class="special-dates-card">
            <div class="toggle-row" style="margin-bottom: 0;">
              <div>
                <div style="font-weight: 900; color: #4f46e5; display:flex; align-items:center; gap:8px;"><i class="material-icons" style="font-size:20px;">event_available</i> Fechas Especiales</div>
                <div style="font-size: 0.8rem; color: #64748b; margin-top: 2px;">Fechas puntuales: días extra además de sus días fijos, o categorías que solo se atienden en ciertas fechas.</div>
              </div>
              <label class="switch"><input type="checkbox" id="specialDatesToggle" onchange="window.toggleSpecialDatesUI()"><span class="slider"></span></label>
            </div>

            <div id="special-dates-fields" style="display:none; margin-top: 20px;">
              <div>
                <label class="mini-lbl">¿CÓMO FUNCIONAN ESTAS FECHAS?</label>
                <select id="specialDatesMode" onchange="window.toggleSpecialDatesUI()">
                  <option value="extra">Días extra: además de sus días laborales, también trabaja en estas fechas</option>
                  <option value="limited">Categoría limitada: una categoría solo se atiende en estas fechas (ej. Láser, solo Sofía)</option>
                </select>
              </div>

              <div id="special-limited-fields" style="display:none; margin-top: 15px;">
                <div class="form-grid-p">
                  <div>
                    <label class="mini-lbl">CATEGORÍA CON FECHAS LIMITADAS</label>
                    <select id="specialDatesCategory"></select>
                  </div>
                </div>
                <div style="margin-top: 15px;">
                  <label class="mini-lbl">BLOQUEAR ESTAS CATEGORÍAS ESOS MISMOS DÍAS (opcional)</label>
                  <div id="special-blocked-cats-box" class="chip-container"></div>
                </div>
              </div>

              <div style="margin-top: 20px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                  <label class="mini-lbl">Fechas habilitadas</label>
                  <button type="button" onclick="window.addSpecialDateRow()" style="background:#eef2ff; color:#4f46e5; border:none; padding:6px 12px; border-radius:10px; font-weight:800; font-size:0.75rem;">+ Agregar Fecha</button>
                </div>
                <div id="special-dates-container"></div>
              </div>
            </div>
          </div>

          <div style="margin-top: 35px; display: flex; gap: 15px;">
            <button type="button" class="btn-cancel-modal" onclick="document.getElementById('profModal').style.display='none'" style="flex:1; padding:15px; border-radius:15px; border:1px solid #e2e8f0; background:#fff; font-weight:800;">Cancelar</button>
            <button type="submit" class="btn-save-modal" style="flex:2; padding:15px; border-radius:15px; border:none; background:#1e293b; color:#fff; font-weight:800;">Guardar Perfil</button>
          </div>
        </form>
      </div>
    </div>

    ${blockedAgendaMarkup}

    <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" style="display:none;" onload='setTimeout(window.initHorariosLogic, 100)'>
  `;
}