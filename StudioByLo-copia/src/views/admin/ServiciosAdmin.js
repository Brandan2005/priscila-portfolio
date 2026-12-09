import { serviceImg, DEFAULT_IMAGE } from '../../avatar.js';
import { getCategories, getServices, db, createCategory, updateCategory, deleteCategory, createAdminService, updateAdminService, deleteAdminService, getProfessionals } from '../../firebase.js';
import { ref, onValue } from 'firebase/database';
import { advanceInfo, advanceLabel, earliestDate } from '../../advance.js';

export default async function ServiciosAdmin() {
  
  // --- INICIALIZACIÓN MÁGICA ---
  window.initServiciosLogic = async () => {
    const categoriesList = ref(db, 'categories');
    const servicesList = ref(db, 'services');

    // Si se vuelve a entrar a la vista, se cierran los escuchadores anteriores (no se acumulan)
    if (window.__srvUnsubs) window.__srvUnsubs.forEach(u => u());

    // 1. Escuchador de Categorías con Filtro Anti-Duplicados
    const unsubCats = onValue(categoriesList, (snapshot) => {
      const rawCats = snapshot.val() ? Object.entries(snapshot.val()).map(([id, v]) => ({...v, id})) : [];
      
      // Limpieza de duplicados por nombre
      const seen = new Set();
      const uniqueCats = [];
      rawCats.forEach(c => {
        if (c.name && !seen.has(c.name.trim().toLowerCase())) {
          seen.add(c.name.trim().toLowerCase());
          uniqueCats.push(c);
        }
      });
      
      window.currentCats = uniqueCats;
      renderCategories(uniqueCats);
      updateCategoryDropdowns(uniqueCats);
      checkOrphanServices(); 
    });

    // 2. Escuchador de Servicios
    const unsubSrvs = onValue(servicesList, (snapshot) => {
      const srvs = snapshot.val() ? Object.entries(snapshot.val()).map(([id, v]) => ({...v, id})) : [];
      window.currentSrvs = srvs;
      renderServices(srvs);
      checkOrphanServices();
    });

    window.__srvUnsubs = [unsubCats, unsubSrvs];

    // Si se llegó desde la campanita ("Asignar servicios" a una profesional), se activa ese modo
    // (solo vale para esta visita: al volver a entrar más tarde no queda activado)
    const pending = window.__assignPending; window.__assignPending = null; window.__assignFor = null;
    getProfessionals().then(p => { window.__srvProfs = p; if (pending) window.startAssignMode(pending); }).catch(() => {});
  };

  // --- MODO "ASIGNAR SERVICIOS A UNA PROFESIONAL" ---
  // Muestra los servicios de las categorías de esa profesional, con una casilla para tildar los que hace.
  const assignProf = () => (window.__assignFor ? (window.__srvProfs || []).find(p => p.name === window.__assignFor) : null);
  const hasProf = (s, name) => (Array.isArray(s.professionals) ? s.professionals : []).some(n => String(n).trim().toLowerCase() === String(name).trim().toLowerCase());
  const renderAssignBanner = () => {
    const box = document.getElementById('assign-banner'); if (!box) return;
    const p = assignProf();
    if (!window.__assignFor || !p) { box.style.display = 'none'; box.innerHTML = ''; return; }
    const cats = (p.categoriesAssigned || []).filter(Boolean);
    const mine = (window.currentSrvs || []).filter(sv => hasProf(sv, p.name)).length;
    box.style.display = 'flex';
    box.innerHTML = `<i class="material-icons">person_add</i>
      <div style="flex:1;">Asignando servicios a <b>${p.name}</b>. Se muestran los servicios de sus categorías (${cats.join(', ') || 'ninguna'}): tildá los que hace. Ya tiene <b>${mine}</b>.</div>
      <button type="button" onclick="window.endAssignMode()">Terminar</button>`;
  };
  window.startAssignMode = (name) => {
    window.__assignFor = name;
    const go = () => {
      const catSel = document.getElementById('filter-srv-cat'); if (catSel) catSel.value = 'all';
      const q = document.getElementById('search-srv'); if (q) q.value = '';
      renderAssignBanner();
      if (window.currentSrvs) renderServices(window.currentSrvs);
      document.getElementById('assign-banner')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    if (window.__srvProfs) go(); else getProfessionals().then(p => { window.__srvProfs = p; go(); });
  };
  window.endAssignMode = () => { window.__assignFor = null; renderAssignBanner(); if (window.currentSrvs) renderServices(window.currentSrvs); };
  window.toggleAssignSrv = async (id, checked) => {
    const name = window.__assignFor; const sv = (window.currentSrvs || []).find(x => x.id === id); if (!name || !sv) return;
    const list = (Array.isArray(sv.professionals) ? sv.professionals : []).filter(n => String(n).trim().toLowerCase() !== name.trim().toLowerCase());
    if (checked) list.push(name);
    try { await updateAdminService(id, { professionals: list }); }
    catch (e) { window.showPremiumAlert?.('Error', 'No se pudo guardar. Probá de nuevo.', 'error'); if (window.currentSrvs) renderServices(window.currentSrvs); }
  };

  // Buscar o filtrar solo redibuja desde lo ya cargado: no vuelve a conectarse a la base ni toca lo que se escribe
  window.refreshServiciosFilters = () => {
    if (window.currentCats) renderCategories(window.currentCats);
    if (window.currentSrvs) renderServices(window.currentSrvs);
  };

  const updateCategoryDropdowns = (cats) => {
    const filterSelect = document.getElementById('filter-srv-cat');
    if (filterSelect) {
      const currentVal = filterSelect.value;
      filterSelect.innerHTML = `<option value="all">Todas las Categorías</option>` + cats.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
      filterSelect.value = currentVal || 'all';
    }
  };

  // --- LÓGICA DE CATEGORÍAS ---
  const renderCategories = (cats) => {
    const tbody = document.getElementById('cats-tbody');
    if(!tbody) return;
    const term = document.getElementById('search-cat')?.value.toLowerCase() || '';
    
    tbody.innerHTML = cats.filter(c => c.name.toLowerCase().includes(term)).map(c => `
      <tr class="admin-row ${c.visible === false ? 'row-hidden' : ''}">
        <td class="c-full c-nolabel" style="order:1;"><div style="font-weight: 800; color: #1e293b; font-size: 1.05rem;">${c.name}</div></td>
        <td class="c-auto" data-label="Visibilidad" style="order:2;">
          <button class="status-badge ${c.visible !== false ? 'status-visible' : 'status-off'}" onclick="window.toggleCatVisibility('${c.id}', ${c.visible !== false})">
            <i class="material-icons" style="font-size: 16px;">${c.visible !== false ? 'visibility' : 'visibility_off'}</i>
            ${c.visible !== false ? 'Visible' : 'Oculto'}
          </button>
        </td>
        <td class="c-auto" data-label="Sincronización" style="order:3;">
          <button class="btn-action sync" onclick='window.openSyncModal(${JSON.stringify(c)})' title="Configurar Sincronización">
            <i class="material-icons">sync_alt</i>
          </button>
        </td>
        <td class="c-auto c-end c-nolabel" style="order:4;">
          <div style="display: flex; gap: 10px;">
            <button class="btn-action edit" onclick='window.openCatModal(${JSON.stringify(c)})' title="Editar Nombre"><i class="material-icons">edit</i></button>
            <button class="btn-action delete" onclick="window.safeDeleteCat('${c.id}', '${c.name}')" title="Eliminar"><i class="material-icons">delete_outline</i></button>
          </div>
        </td>
      </tr>
    `).join('');
  };

  // --- MODAL DE CATEGORÍA (Crear / Editar) ---
  window.openCatModal = (data = null) => {
    const modal = document.getElementById('catModal');
    const form = document.getElementById('catForm');
    if (data) {
      document.getElementById('modalCatTitle').innerText = 'Editar Categoría';
      form.catId.value = data.id;
      form.catName.value = data.name;
      if(form.catIsNew) form.catIsNew.checked = data.isNew === true;
    } else {
      document.getElementById('modalCatTitle').innerText = 'Nueva Categoría';
      form.reset();
      form.catId.value = '';
      if(form.catIsNew) form.catIsNew.checked = false;
    }
    modal.style.display = 'flex';
  };

  window.saveCat = async () => {
    const form = document.getElementById('catForm');
    const id = form.catId.value;
    const name = form.catName.value;
    const isNew = form.catIsNew ? form.catIsNew.checked : false;
    try {
      if (id) await updateCategory(id, { name, isNew });
      else await createCategory({ name, isNew, visible: true, syncConfig: { shareAll: true, restrictedDays: false } });
      document.getElementById('catModal').style.display = 'none';
      window.showPremiumAlert("¡Éxito!", "Categoría guardada.", "success");
    } catch (e) { window.showPremiumAlert("Error", "No se pudo guardar.", "error"); }
  };

  // --- MODAL DE SINCRONIZACIÓN INTELIGENTE ---
  window.openSyncModal = (cat) => {
    const modal = document.getElementById('syncModal');
    document.getElementById('syncCatName').innerText = `Sincronización: ${cat.name}`;
    document.getElementById('syncCatId').value = cat.id;

    const conf = cat.syncConfig || { shareAll: true, restrictedDays: false, excludedCats: [], excludedDays: [] };
    
    // Toggles
    const toggleShare = document.getElementById('toggle-share');
    const toggleDays = document.getElementById('toggle-days');
    toggleShare.checked = conf.shareAll;
    toggleDays.checked = conf.restrictedDays;

    // Renderizar Chips de Categorías (Excluyendo la actual)
    const catsBox = document.getElementById('sync-cats-box');
    const otherCats = window.currentCats.filter(c => c.id !== cat.id);
    catsBox.innerHTML = otherCats.map(c => `
      <div class="selectable-chip ${conf.excludedCats?.includes(c.name) ? 'active' : ''}" onclick="this.classList.toggle('active')" data-val="${c.name}">${c.name}</div>
    `).join('');

    // Renderizar Chips de Días
    const daysBox = document.getElementById('sync-days-box');
    const allDays = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
    daysBox.innerHTML = allDays.map(d => `
      <div class="selectable-chip ${conf.excludedDays?.includes(d) ? 'active' : ''}" onclick="this.classList.toggle('active')" data-val="${d}">${d}</div>
    `).join('');

    window.refreshSyncUI();
    modal.style.display = 'flex';
  };

  window.refreshSyncUI = () => {
    const shareAll = document.getElementById('toggle-share').checked;
    const restrictDays = document.getElementById('toggle-days').checked;
    document.getElementById('sync-cats-container').style.display = shareAll ? 'none' : 'block';
    document.getElementById('sync-days-container').style.display = restrictDays ? 'block' : 'none';
  };

  window.saveSync = async () => {
    const id = document.getElementById('syncCatId').value;
    const shareAll = document.getElementById('toggle-share').checked;
    const restrictDays = document.getElementById('toggle-days').checked;
    
    const excludedCats = Array.from(document.getElementById('sync-cats-box').querySelectorAll('.active')).map(el => el.getAttribute('data-val'));
    const excludedDays = Array.from(document.getElementById('sync-days-box').querySelectorAll('.active')).map(el => el.getAttribute('data-val'));

    const syncConfig = { shareAll, restrictedDays: restrictDays, excludedCats: shareAll ? [] : excludedCats, excludedDays: restrictDays ? excludedDays : [] };
    
    await updateCategory(id, { syncConfig });
    document.getElementById('syncModal').style.display = 'none';
    window.showPremiumAlert("Configuración Guardada", "Reglas de agenda actualizadas.", "success");
  };

  // --- LÓGICA DE SERVICIOS ---
  const renderServices = (srvs) => {
    const tbody = document.getElementById('srvs-tbody');
    if(!tbody) return;
    const term = document.getElementById('search-srv')?.value.toLowerCase() || '';
    const catFilter = document.getElementById('filter-srv-cat')?.value || 'all';

    const assignP = assignProf();
    const assignCats = assignP ? (assignP.categoriesAssigned || []) : null;
    const filtered = srvs.filter(s => {
      const matchTerm = s.title.toLowerCase().includes(term);
      const matchCat = catFilter === 'all' || s.category === catFilter;
      const matchAssign = !assignCats || assignCats.includes(s.category);
      return matchTerm && matchCat && matchAssign;
    });
    if (assignP) renderAssignBanner();

    tbody.innerHTML = filtered.map(s => `
      <tr class="admin-row">
        <td class="c-full c-nolabel" style="order:1;">
          <div style="display: flex; align-items: center; gap: 15px;">
            ${assignP ? `<label class="assign-check" title="¿${assignP.name} hace este servicio?"><input type="checkbox" ${hasProf(s, assignP.name) ? 'checked' : ''} onchange="window.toggleAssignSrv('${s.id}', this.checked)"><span>${assignP.name}</span></label>` : ''}
            ${serviceImg(s.imageUrl, 'srv-mini-img')}
            <div>
              <div style="font-weight: 800; font-size: 0.95rem; color: #1e293b; display: flex; align-items: center; gap: 6px;">
                ${s.title}
                ${advanceInfo(s).restricted ? `<i class="material-icons" title="${advanceLabel(s)}" style="font-size: 18px; color: #64748b; flex-shrink: 0;">event_busy</i>` : ''}
                ${s.isNew ? '<i class="material-icons" title="Servicio destacado" style="font-size: 18px; color: #f59e0b; flex-shrink: 0;">star</i>' : ''}
              </div>
              <div class="srv-desc" style="font-size: 0.75rem; color: #64748b;">${s.description || 'Sin descripción'}</div>
            </div>
          </div>
        </td>
        <td class="c-auto c-nolabel" style="order:2;"><span class="cat-tag">${s.category || 'Sin Categoría'}</span></td>
        <td class="c-auto c-nolabel" style="order:3;">
          ${s.discount > 0 ? `
            <div style="display:flex; flex-direction:column; gap: 2px;">
              <span style="text-decoration: line-through; color: #94a3b8; font-size: 0.75rem; font-weight: 700;">$${Number(s.price).toLocaleString()}</span>
              <div style="display:flex; align-items:center; gap:6px;">
                <span style="font-weight: 900; color: #ef4444;">$${Math.round(Number(s.price) * (1 - s.discount / 100)).toLocaleString()}</span>
                <span class="discount-pill">-${s.discount}%</span>
              </div>
            </div>
          ` : `<div style="font-weight: 900; color: #10b981;">$${Number(s.price).toLocaleString()}</div>`}
        </td>
        <td class="c-auto c-nolabel" style="order:4;"><div style="font-size: 0.85rem; font-weight: 700; color: #64748b;"><i class="material-icons srv-ico">schedule</i>${s.duration}</div>
          ${s.profDurations && Object.keys(s.profDurations).length > 0 ? `<div title="${Object.entries(s.profDurations).map(([n, m]) => n + ': ' + m + ' min').join(' · ')}" style="margin-top:4px; display:inline-flex; align-items:center; gap:4px; background:#f5f3ff; color:#6d28d9; font-size:0.68rem; font-weight:800; padding:3px 8px; border-radius:8px;"><i class="material-icons" style="font-size:12px;">timer</i> ${Object.entries(s.profDurations).map(([n, m]) => n + ' ' + m + 'm').join(' · ')}</div>` : ''}</td>
        <td class="c-full c-nolabel srv-actions" style="order:5;">
          <div style="display: flex; gap: 10px;">
            <button class="btn-action edit" onclick='window.openSrvModal(${JSON.stringify(s)})'><i class="material-icons">edit</i></button>
            <button class="btn-action delete" onclick="window.adminDeleteService('${s.id}', '${s.title}')"><i class="material-icons">delete_outline</i></button>
          </div>
        </td>
      </tr>
    `).join('');
  };

  window.openSrvModal = async (data = null) => {
    const modal = document.getElementById('srvModal');
    const form = document.getElementById('srvForm');
    const imgPreview = document.getElementById('srv-img-preview');
    
    // Selectores limpios
    form.srvCat.innerHTML = `<option value="">Seleccionar Categoría</option>` + window.currentCats.map(c => `<option value="${c.name}">${c.name}</option>`).join('');

    const profs = await getProfessionals();
    // Almacenar en variable global para que autoFillStaff pueda acceder
    window.adminProfsList = profs;

    document.getElementById('srv-profs-grid').innerHTML = profs.map(p => `
      <label class="check-p">
        <input type="checkbox" name="srvProfs" onchange="window.pdOnChange()" value="${p.name}" ${data?.professionals?.includes(p.name) ? 'checked' : ''}>
        <span>${p.name}</span>
      </label>
    `).join('');

    if (data) {
      document.getElementById('modalSrvTitle').innerText = 'Editar Servicio';
      form.srvId.value = data.id;
      form.srvTitle.value = data.title;
      form.srvPrice.value = data.price;
      form.srvDuration.value = data.duration;
      window.loadProfDurations(data.profDurations);
      form.srvCat.value = data.category || '';
      form.srvImg.value = data.imageUrl || '';
      form.srvDesc.value = data.description || '';
      if(form.srvIsNew) form.srvIsNew.checked = data.isNew === true;
      // Los servicios existentes (sin el dato) siguen pudiéndose pedir el mismo día
      window.loadAdvanceUI(data);
      form.srvDiscountActive.checked = Number(data.discount) > 0;
      form.srvDiscountPercent.value = Number(data.discount) > 0 ? data.discount : '';
      imgPreview.src = data.imageUrl || DEFAULT_IMAGE;
      // Al editar: NO auto-rellenar (respetar los profesionales guardados en data)
      // Pero habilitar auto-rellenado si el usuario cambia la categoría manualmente
      form.srvCat.setAttribute('data-editing', 'true');
    } else {
      document.getElementById('modalSrvTitle').innerText = 'Nuevo Servicio';
      form.reset();
      window.loadProfDurations({});
      form.srvId.value = '';
      if(form.srvIsNew) form.srvIsNew.checked = false;
      window.loadAdvanceUI({});
      form.srvDiscountActive.checked = false;
      form.srvDiscountPercent.value = '';
      imgPreview.src = DEFAULT_IMAGE;
      form.srvCat.setAttribute('data-editing', 'false');
    }
    window.toggleDiscountUI();
    modal.style.display = 'flex';
  };

  // --- DESCUENTO: UI Y PREVIEW EN VIVO ---
  window.toggleDiscountUI = () => {
    const form = document.getElementById('srvForm');
    const active = form.srvDiscountActive.checked;
    document.getElementById('discount-fields').style.display = active ? 'block' : 'none';
    window.updateDiscountPreview();
  };

  window.updateDiscountPreview = () => {
    const form = document.getElementById('srvForm');
    const preview = document.getElementById('discount-preview');
    const price = Number(form.srvPrice.value) || 0;
    const pct = Number(form.srvDiscountPercent.value) || 0;

    if (!form.srvDiscountActive.checked || pct <= 0 || price <= 0) {
      preview.style.display = 'none';
      return;
    }
    const finalPrice = Math.round(price * (1 - pct / 100));
    document.getElementById('discount-preview-old').innerText = `$${price.toLocaleString('es-AR')}`;
    document.getElementById('discount-preview-new').innerText = `$${finalPrice.toLocaleString('es-AR')}`;
    document.getElementById('discount-preview-pct').innerText = `-${pct}%`;
    preview.style.display = 'flex';
  };

  // Auto-rellenado de checkboxes de profesionales al cambiar categoría
  window.autoFillStaff = (selectedCategory) => {
    if (!selectedCategory || !window.adminProfsList) return;

    const grid = document.getElementById('srv-profs-grid');
    if (!grid) return;

    const checkboxes = grid.querySelectorAll('.check-p input[type="checkbox"]');
    checkboxes.forEach(cb => {
      const profName = cb.value;
      const prof = window.adminProfsList.find(p => p.name === profName);
      if (prof && Array.isArray(prof.categoriesAssigned)) {
        cb.checked = prof.categoriesAssigned.includes(selectedCategory);
      } else {
        cb.checked = false;
      }
    });
  };

  // --- EXCEPCIONES DE DURACIÓN POR PROFESIONAL ---
  const pdAvailableProfs = () => {
    const checked = Array.from(document.querySelectorAll('#srvForm input[name="srvProfs"]:checked')).map(cb => cb.value);
    const all = (window.adminProfsList || []).map(p => p.name).filter(Boolean);
    return checked.length > 0 ? checked : all;
  };
  const pdRefresh = () => {
    const container = document.getElementById('srv-prof-durations');
    const rows = container.querySelectorAll('.pd-row');
    if (rows.length === 0) container.innerHTML = '<div class="pd-empty">Sin excepciones: todas las profesionales usan la duración general.</div>';
    const used = new Set(Array.from(rows).map(r => r.querySelector('select').value));
    document.getElementById('pd-add-btn').disabled = pdAvailableProfs().every(n => used.has(n));
  };
  window.addProfDurationRow = (prof = '', minutes = '') => {
    const container = document.getElementById('srv-prof-durations');
    container.querySelectorAll('.pd-empty').forEach(e => e.remove());
    const used = new Set(Array.from(container.querySelectorAll('.pd-row select')).map(sel => sel.value));
    const options = pdAvailableProfs().filter(n => n === prof || !used.has(n));
    if (prof && !options.includes(prof)) options.push(prof);
    if (options.length === 0) { pdRefresh(); return; }
    const chosen = prof || options[0];
    const div = document.createElement('div');
    div.className = 'pd-row';
    div.innerHTML = `
      <select aria-label="Profesional" onchange="window.pdOnChange()">${options.map(n => `<option value="${n.replace(/"/g, '&quot;')}" ${n === chosen ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <input type="number" min="5" step="5" placeholder="Minutos" aria-label="Duración en minutos" value="${minutes}">
      <span class="pd-unit">min</span>
      <button type="button" class="btn-action delete" aria-label="Quitar excepción" onclick="this.parentElement.remove(); window.pdOnChange()" style="width:35px; height:35px; flex-shrink:0;"><i class="material-icons" style="font-size:16px;">close</i></button>`;
    container.appendChild(div);
    pdRefresh();
  };
  window.pdOnChange = () => pdRefresh();
  window.loadProfDurations = (map) => {
    document.getElementById('srv-prof-durations').innerHTML = '';
    Object.entries(map || {}).forEach(([name, mins]) => window.addProfDurationRow(name, mins));
    pdRefresh();
  };
  const collectProfDurations = () => {
    const out = {};
    document.querySelectorAll('#srv-prof-durations .pd-row').forEach(row => {
      const name = row.querySelector('select').value;
      const mins = Math.round(Number(row.querySelector('input').value));
      if (name && mins > 0) out[name] = mins;
    });
    return out;
  };

  // --- ANTICIPACIÓN MÍNIMA PARA RESERVAR ---
  window.loadAdvanceUI = (data) => {
    const form = document.getElementById('srvForm');
    const info = advanceInfo(data);
    let mode = 'same';
    if (info.nextWeek) mode = 'nextweek';
    else if ([1, 2, 3, 7].includes(info.days)) mode = String(info.days);
    else if (info.days > 0) mode = 'custom';
    form.srvAdvance.value = mode;
    form.srvAdvanceCustom.value = mode === 'custom' ? info.days : '';
    window.updateAdvanceUI();
  };
  const readAdvance = () => {
    const form = document.getElementById('srvForm');
    const mode = form.srvAdvance.value;
    if (mode === 'nextweek') return { minAdvanceDays: 0, advanceFromNextWeek: true };
    if (mode === 'custom') return { minAdvanceDays: Math.min(60, Math.max(1, Math.floor(Number(form.srvAdvanceCustom.value) || 1))), advanceFromNextWeek: false };
    return { minAdvanceDays: mode === 'same' ? 0 : Number(mode), advanceFromNextWeek: false };
  };
  const collectAdvance = () => {
    const a = readAdvance();
    // allowSameDay se conserva derivado por compatibilidad con la versión anterior del interruptor
    return { ...a, allowSameDay: a.minAdvanceDays === 0 && !a.advanceFromNextWeek };
  };
  window.updateAdvanceUI = () => {
    const form = document.getElementById('srvForm');
    const a = readAdvance();
    document.getElementById('srv-advance-custom-wrap').style.display = form.srvAdvance.value === 'custom' ? 'block' : 'none';
    const txt = document.getElementById('srv-advance-example');
    if (!a.minAdvanceDays && !a.advanceFromNextWeek) {
      txt.textContent = 'Las clientas pueden reservar para hoy mismo.';
      return;
    }
    const first = earliestDate(a);
    const today = new Date().toLocaleDateString('es-AR', { weekday: 'long' });
    const label = first.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    txt.textContent = `Por ejemplo: hoy es ${today}, se podría reservar recién desde el ${label}.`;
  };

  window.saveService = async () => {
    const form = document.getElementById('srvForm');
    const id = form.srvId.value;
    const selectedProfs = Array.from(form.querySelectorAll('input[name="srvProfs"]:checked')).map(cb => cb.value);

    const discountActive = form.srvDiscountActive.checked;
    const discountPercent = Number(form.srvDiscountPercent.value) || 0;

    const data = {
      title: form.srvTitle.value, price: Number(form.srvPrice.value), duration: form.srvDuration.value,
      category: form.srvCat.value, imageUrl: form.srvImg.value, description: form.srvDesc.value, professionals: selectedProfs,
      isNew: form.srvIsNew ? form.srvIsNew.checked : false,
      ...collectAdvance(),
      discount: (discountActive && discountPercent > 0) ? discountPercent : 0,
      profDurations: Object.keys(collectProfDurations()).length > 0 ? collectProfDurations() : null
    };
    if (id) await updateAdminService(id, data);
    else await createAdminService(data);
    document.getElementById('srvModal').style.display = 'none';
    window.showPremiumAlert("¡Éxito!", "Servicio actualizado.", "success");
  };

  // --- BORRADOS Y ALERTAS ---
  window.toggleCatVisibility = (id, current) => updateCategory(id, { visible: !current });
  window.adminDeleteService = (id, title) => {
    window.showPremiumConfirm('Borrar Servicio', `¿Borrar definitivamente el servicio "${title}"?`, 'Borrar', async () => {
      await deleteAdminService(id);
    });
  };
  
  window.safeDeleteCat = (id, name) => {
    window.showPremiumAlert("⚠️ Acción Crítica", 
      `¿Deseas borrar "${name}"? Seleccioná el modo:<br><br>
       <button class="btn-del-opt" onclick="window.executeDeleteCat('${id}', false)">Borrar SOLO Categoría</button>
       <button class="btn-del-opt danger" onclick="window.executeDeleteCat('${id}', true)">Borrar Categoría y SUS SERVICIOS</button>`, 
      "info"
    );
  };
  window.executeDeleteCat = (id, deleteSrvs) => {
    window.showPremiumConfirm('Confirmación Final', '¿Estás 100% segura? Esta acción no se puede deshacer.', 'Sí, Borrar', async () => {
      if (deleteSrvs) {
        const catName = window.currentCats.find(c => c.id === id)?.name;
        const toDelete = window.currentSrvs.filter(s => s.category === catName);
        for (const s of toDelete) await deleteAdminService(s.id);
      }
      await deleteCategory(id);
      window.showPremiumAlert("¡Éxito!", "Borrado completado.", "success");
    });
  };

  const checkOrphanServices = () => {
    if (!window.currentSrvs || !window.currentCats) return;
    const alertBox = document.getElementById('orphan-alert');
    const orphans = window.currentSrvs.filter(s => !s.category || !window.currentCats.find(c => c.name === s.category) || !s.professionals || s.professionals.length === 0);
    if (orphans.length > 0) {
      alertBox.style.display = 'flex';
      alertBox.innerHTML = `<i class="material-icons">warning</i><div>Hay <b>${orphans.length}</b> servicios sin categoría válida o sin staff asignado. No se verán en la web.</div>`;
    } else { alertBox.style.display = 'none'; }
  };

  return `
    <style>
      header:not(.admin-topbar), footer { display: none !important; }
      .serv-admin-wrap { padding: 20px; animation: fadeIn 0.4s ease; max-width: 1400px; margin: 0 auto; font-family: 'Plus Jakarta Sans', sans-serif; }
      
      .spinner { width: 50px; height: 50px; border: 5px solid #f3f3f3; border-top: 5px solid #1e293b; border-radius: 50%; animation: spin 1s linear infinite; }
      @keyframes spin { 100% { transform: rotate(360deg); } }

      /* Acordeones */
      details { background: rgba(255,255,255,0.8); backdrop-filter: blur(15px); border-radius: 28px; border: 1px solid rgba(255,255,255,0.4); margin-bottom: 25px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.03); transition: 0.3s; }
      details[open] { box-shadow: 0 15px 40px rgba(0,0,0,0.08); }
      summary { padding: 25px 30px; font-weight: 900; font-size: 1.3rem; color: #1e293b; cursor: pointer; list-style: none; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f1f5f9; background: #fff; }
      summary::after { content: 'expand_more'; font-family: 'Material Icons'; font-size: 28px; transition: transform 0.3s; color: #4f46e5; }
      details[open] summary::after { transform: rotate(180deg); }
      .inner-content { padding: 30px; }

      .assign-banner { display: none; align-items: center; gap: 12px; background: #eef2ff; border: 1px solid #c7d2fe; color: #3730a3; padding: 14px 18px; border-radius: 18px; margin-bottom: 20px; font-weight: 600; font-size: .9rem; position: sticky; top: 8px; z-index: 5; }
      .assign-banner i { color: #4f46e5; }
      .assign-banner button { border: none; background: #4f46e5; color: #fff; padding: 9px 16px; border-radius: 12px; font-weight: 800; cursor: pointer; font-family: inherit; }
      .assign-check { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; font-size: .65rem; font-weight: 800; color: #4f46e5; cursor: pointer; min-width: 52px; }
      .assign-check input { width: 22px; height: 22px; accent-color: #4f46e5; cursor: pointer; }
      .search-bar-row { display: flex; gap: 15px; margin-bottom: 25px; flex-wrap: wrap; }
      .search-input { flex: 1; min-width: 250px; padding: 14px 20px; border-radius: 18px; border: 1px solid #e2e8f0; font-weight: 600; outline: none; transition: 0.3s; }
      .search-input:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.1); }
      
      #orphan-alert { background: #fff7ed; border: 1px solid #ffedd5; color: #c2410c; padding: 18px; border-radius: 20px; margin-bottom: 25px; display: none; align-items: center; gap: 15px; font-weight: 700; box-shadow: 0 4px 15px rgba(194, 65, 12, 0.1); }

      .glass-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
      table { width: 100%; border-collapse: collapse; min-width: 800px; }
      th { text-align: left; padding: 18px; color: #64748b; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1.2px; background: rgba(248,250,252,0.6); }
      td { padding: 18px; border-bottom: 1px solid #f1f5f9; }
      .row-hidden { opacity: 0.6; background: #fafafa; }
      
      .cat-tag { background: #e0e7ff; color: #4f46e5; padding: 6px 12px; border-radius: 12px; font-size: 0.75rem; font-weight: 800; border: 1px solid #c7d2fe; }
      .discount-pill { background: #fee2e2; color: #ef4444; padding: 2px 8px; border-radius: 8px; font-size: 0.65rem; font-weight: 900; border: 1px solid #fecaca; }
      .status-badge { display: inline-flex; align-items: center; gap: 6px; border: none; padding: 8px 15px; border-radius: 15px; font-weight: 800; font-size: 0.8rem; cursor: pointer; transition: 0.3s; }
      .status-visible { background: #dcfce7; color: #15803d; }
      .status-off { background: #f1f5f9; color: #64748b; }
      .tbl-loading { text-align: center; padding: 30px 10px; color: #94a3b8; font-weight: 700; }
      .mini-spin { width: 26px; height: 26px; margin: 0 auto 10px; border: 3px solid #e2e8f0; border-top-color: #4f46e5; border-radius: 50%; animation: spin 0.8s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .srv-desc { max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .srv-ico { display: none; }
      .srv-mini-img { width: 55px; height: 55px; border-radius: 15px; object-fit: cover; border: 2px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
      
      /* Botones de Acción Estilizados */
      .btn-action { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid #e2e8f0; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
      .btn-action.edit { color: #3b82f6; }
      .btn-action.sync { color: #8b5cf6; }
      .btn-action.delete { color: #ef4444; background: #fff5f5; border-color: #fecaca; }
      .btn-action:hover { transform: translateY(-3px) scale(1.05); box-shadow: 0 8px 20px rgba(0,0,0,0.08); }
      
      /* Modales */
      .modal-wrap { position: fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.55); backdrop-filter:blur(12px); display:none; justify-content:center; align-items:center; z-index:9000; padding: 20px; box-sizing: border-box; }
      .modal-inner { background:#fff; border-radius:32px; padding:36px; width:95%; max-width:700px; max-height: 90vh; overflow-y: auto; box-shadow: 0 30px 70px rgba(0,0,0,0.25); animation: popUp 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28); }
      .srv-img-big { width: 100%; height: 220px; object-fit: cover; border-radius: 24px; margin-bottom: 25px; border: 4px solid #f8fafc; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
      .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

      .modal-title-row { display: flex; align-items: center; gap: 14px; margin-bottom: 28px; }
      .modal-title-icon { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .modal-title-icon i { color: #fff; font-size: 21px; }
      .modal-title-icon.ic-indigo { background: linear-gradient(135deg, #818cf8, #4f46e5); box-shadow: 0 6px 16px rgba(79,70,229,0.3); }
      .modal-title-icon.ic-purple { background: linear-gradient(135deg, #c4b5fd, #8b5cf6); box-shadow: 0 6px 16px rgba(139,92,246,0.3); }
      .pd-card { background: #f5f3ff; border: 1px solid #ddd6fe; border-radius: 18px; padding: 16px 18px; }
      .pd-add { background: #eef2ff; color: #4f46e5; border: none; padding: 7px 14px; border-radius: 10px; font-weight: 800; font-size: 0.75rem; cursor: pointer; }
      .pd-add:disabled { opacity: 0.45; cursor: not-allowed; }
      .pd-row { display: flex; gap: 10px; align-items: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 8px 10px; margin-bottom: 8px; }
      .pd-row select { flex: 1.4; min-width: 0; padding: 10px; border-radius: 10px; border: 1px solid #e2e8f0; font-weight: 700; font-family: inherit; }
      .pd-row input { flex: 1; min-width: 0; padding: 10px; border-radius: 10px; border: 1px solid #e2e8f0; font-weight: 700; font-family: inherit; }
      .pd-unit { font-size: 0.8rem; font-weight: 800; color: #64748b; }
      .pd-empty { color: #94a3b8; font-size: 0.82rem; font-weight: 600; padding: 4px 0; }
      .modal-title-icon.ic-pink { background: linear-gradient(135deg, #f9a8d4, #ec4899); box-shadow: 0 6px 16px rgba(236,72,153,0.3); }

      /* Inputs con estilo unificado (pisa los estilos inline por prolijidad visual) */
      .modal-inner input[type], .modal-inner select, .modal-inner textarea {
        background: #f8fafc !important;
        border: 2px solid #eef1f6 !important;
        transition: all 0.2s;
      }
      .modal-inner input[type]:hover, .modal-inner select:hover, .modal-inner textarea:hover { border-color: #e2e8f0 !important; }
      .modal-inner input[type]:focus, .modal-inner select:focus, .modal-inner textarea:focus {
        outline: none;
        border-color: #4f46e5 !important;
        background: #fff !important;
        box-shadow: 0 0 0 4px rgba(79,70,229,0.1);
      }
      .btn-cancel-modal, .btn-save-modal { transition: all 0.2s; }
      .btn-cancel-modal:hover { background: #f8fafc !important; }
      .btn-save-modal:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(79,70,229,0.3); }
      
      /* Toggle Switches */
      .toggle-row { display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #f8fafc; border-radius: 18px; margin-bottom: 15px; }
      .switch { position: relative; display: inline-block; width: 50px; height: 28px; }
      .switch input { opacity: 0; width: 0; height: 0; }
      .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #cbd5e1; transition: .4s; border-radius: 34px; }
      .slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 4px; bottom: 4px; background-color: white; transition: .4s; border-radius: 50%; }
      input:checked + .slider { background-color: #10b981; }
      input:checked + .slider:before { transform: translateX(22px); }

      /* Chips de Selección */
      .chip-container { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
      .selectable-chip { padding: 8px 16px; border-radius: 20px; background: #f1f5f9; color: #64748b; font-weight: 800; font-size: 0.85rem; cursor: pointer; transition: 0.3s; border: 2px solid transparent; }
      .selectable-chip.active { background: #eef2ff; color: #4f46e5; border-color: #c7d2fe; box-shadow: 0 4px 10px rgba(79,70,229,0.1); }

      .btn-del-opt { display: block; width: 100%; padding: 15px; border-radius: 15px; border: 2px solid #e2e8f0; margin-top: 10px; font-weight: 800; cursor: pointer; background: #fff; transition: 0.3s; }
      .btn-del-opt:hover { background: #f8fafc; }
      .btn-del-opt.danger { background: #fff5f5; color: #ef4444; border-color: #fecaca; }
      .btn-del-opt.danger:hover { background: #fee2e2; }

      @keyframes popUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      @media (max-width: 768px) {
        .form-grid { grid-template-columns: 1fr; }
        .serv-admin-wrap { padding: 10px; }
        .serv-admin-wrap h1 { font-size: 1.5rem !important; margin-bottom: 20px !important; }
        summary { padding: 18px 20px; font-size: 1.05rem; }
        .inner-content { padding: 18px; }
        .modal-inner { padding: 22px; border-radius: 24px; }
        .search-bar-row button { width: 100%; justify-content: center; }
        #srv-profs-grid { grid-template-columns: 1fr 1fr !important; }
        .serv-admin-wrap .srv-desc { max-width: none; white-space: normal; overflow-wrap: anywhere; }
        .srv-ico { display: inline-block; font-size: 14px; vertical-align: -2px; margin-right: 3px; color: #94a3b8; }
        .srv-actions > div { justify-content: flex-end; }
        .search-bar-row > * { flex: 1 1 100% !important; min-width: 0 !important; }
        .search-bar-row button { padding: 14px 20px !important; }
      }
    </style>

    <div id="servicios-main-content" class="serv-admin-wrap">
      <h1 style="font-weight: 900; color: #1e293b; margin-bottom: 35px; font-size: 2.2rem; letter-spacing: -1px;">Estructura y Catálogo</h1>
      <div id="orphan-alert"></div>
      <div id="assign-banner" class="assign-banner" style="display:none;"></div>

      <details>
        <summary>1. Categorías Globales</summary>
        <div class="inner-content">
          <div class="search-bar-row">
            <input type="text" id="search-cat" class="search-input" placeholder="Buscar categoría..." oninput="window.refreshServiciosFilters()">
            <button style="background: #1e293b; color: #fff; padding: 0 30px; border-radius: 18px; font-weight: 800; border: none; cursor: pointer; display: flex; align-items: center; gap: 8px;" onclick="window.openCatModal()">
              <i class="material-icons">add_circle</i> Nueva Categoría
            </button>
          </div>
          <div class="glass-table-wrap">
            <table class="rt"><thead><tr><th>Nombre</th><th>Visibilidad</th><th>Sincronización</th><th>Acciones</th></tr></thead><tbody id="cats-tbody"><tr><td colspan="4" class="c-full c-nolabel"><div class="tbl-loading"><div class="mini-spin"></div>Cargando…</div></td></tr></tbody></table>
          </div>
        </div>
      </details>

      <details open>
        <summary>2. Catálogo de Servicios</summary>
        <div class="inner-content">
          <div class="search-bar-row">
            <input type="text" id="search-srv" class="search-input" placeholder="Buscar por título..." oninput="window.refreshServiciosFilters()">
            <select id="filter-srv-cat" class="search-input" onchange="window.refreshServiciosFilters()"><option value="all">Todas las Categorías</option></select>
            <button style="background: #4f46e5; color: #fff; padding: 0 30px; border-radius: 18px; font-weight: 800; border: none; cursor: pointer; display: flex; align-items: center; gap: 8px;" onclick="window.openSrvModal()">
              <i class="material-icons">add_shopping_cart</i> Nuevo Servicio
            </button>
          </div>
          <div class="glass-table-wrap">
            <table class="rt"><thead><tr><th>Servicio</th><th>Categoría</th><th>Precio</th><th>Duración</th><th>Acciones</th></tr></thead><tbody id="srvs-tbody"><tr><td colspan="5" class="c-full c-nolabel"><div class="tbl-loading"><div class="mini-spin"></div>Cargando servicios…</div></td></tr></tbody></table>
          </div>
        </div>
      </details>
    </div>

    <div id="catModal" class="modal-wrap" onclick="if(event.target == this) this.style.display='none'">
      <div class="modal-inner" style="max-width: 450px;">
        <div class="modal-title-row">
          <div class="modal-title-icon ic-indigo"><i class="material-icons">sell</i></div>
          <h2 id="modalCatTitle" style="margin: 0; font-weight: 900;">Categoría</h2>
        </div>
        <form id="catForm" onsubmit="event.preventDefault(); window.saveCat();">
          <input type="hidden" name="catId">
          <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">NOMBRE DE LA CATEGORÍA</label>
          <input type="text" name="catName" required style="width: 100%; padding: 15px; border-radius: 15px; border: 1px solid #e2e8f0; margin-top: 8px; font-weight: 700; box-sizing: border-box;">

          <div class="toggle-row" style="margin-top: 15px; background: #fff8f1; border: 1px solid #ffedd5;">
            <div>
              <div style="font-weight: 800; color: #c2410c;">Destacar como NUEVA Categoría</div>
              <div style="font-size: 0.8rem; color: #ea580c;">Agrega un indicador llamativo en el menú del cliente.</div>
            </div>
            <label class="switch"><input type="checkbox" name="catIsNew"><span class="slider"></span></label>
          </div>

          <div style="display: flex; gap: 10px; margin-top: 30px;">
            <button type="button" class="btn-cancel-modal" onclick="document.getElementById('catModal').style.display='none'" style="flex:1; padding:15px; border-radius:15px; border:1px solid #e2e8f0; background:#fff; font-weight:800; cursor:pointer;">Cancelar</button>
            <button type="submit" class="btn-save-modal" style="flex:2; padding:15px; border-radius:15px; border:none; background:#1e293b; color:#fff; font-weight:800; cursor:pointer;">Guardar</button>
          </div>
        </form>
      </div>
    </div>

    <div id="syncModal" class="modal-wrap" onclick="if(event.target == this) this.style.display='none'">
      <div class="modal-inner">
        <div class="modal-title-row">
          <div class="modal-title-icon ic-purple"><i class="material-icons">sync_alt</i></div>
          <h2 id="syncCatName" style="margin: 0; font-weight: 900;">Sincronización</h2>
        </div>
        <input type="hidden" id="syncCatId">
        
        <div class="toggle-row">
          <div>
            <div style="font-weight: 800; color: #1e293b;">¿Puede compartir horarios libremente?</div>
            <div style="font-size: 0.8rem; color: #64748b;">Si está activo, los clientes pueden sumar este servicio a cualquier otro.</div>
          </div>
          <label class="switch"><input type="checkbox" id="toggle-share" onchange="window.refreshSyncUI()"><span class="slider"></span></label>
        </div>
        
        <div id="sync-cats-container" style="margin-bottom: 25px; padding: 20px; background: #f8fafc; border-radius: 18px; border: 1px dashed #cbd5e1;">
          <label style="font-size: 0.8rem; font-weight: 800; color: #ef4444;">Seleccioná con qué categorías NO PUEDE compartir turno:</label>
          <div id="sync-cats-box" class="chip-container"></div>
        </div>

        <div class="toggle-row">
          <div><div style="font-weight: 800; color: #1e293b;">¿Existen restricciones de días?</div></div>
          <label class="switch"><input type="checkbox" id="toggle-days" onchange="window.refreshSyncUI()"><span class="slider"></span></label>
        </div>

        <div id="sync-days-container" style="margin-bottom: 25px; padding: 20px; background: #f8fafc; border-radius: 18px; border: 1px dashed #cbd5e1;">
          <label style="font-size: 0.8rem; font-weight: 800; color: #f59e0b;">Seleccioná en qué días APLICA LA RESTRICCIÓN:</label>
          <div id="sync-days-box" class="chip-container"></div>
        </div>

        <div style="display: flex; gap: 15px; margin-top: 30px;">
          <button class="btn-cancel-modal" onclick="document.getElementById('syncModal').style.display='none'" style="flex:1; padding:15px; border-radius:15px; border:1px solid #e2e8f0; background:#fff; font-weight:800; cursor:pointer;">Cerrar</button>
          <button class="btn-save-modal" onclick="window.saveSync()" style="flex:2; padding:15px; border-radius:15px; border:none; background:#8b5cf6; color:#fff; font-weight:800; cursor:pointer;">Guardar Reglas</button>
        </div>
      </div>
    </div>

    <div id="srvModal" class="modal-wrap" onclick="if(event.target == this) this.style.display='none'">
      <div class="modal-inner">
        <div class="modal-title-row">
          <div class="modal-title-icon ic-pink"><i class="material-icons">spa</i></div>
          <h2 id="modalSrvTitle" style="margin: 0; font-weight: 900;">Servicio</h2>
        </div>
        <img id="srv-img-preview" src="${DEFAULT_IMAGE}" class="srv-img-big" onerror="window.__avatarFallback(this, 'image')">
        <form id="srvForm" onsubmit="event.preventDefault(); window.saveService();">
          <input type="hidden" name="srvId">
          <div class="form-grid">
            <div style="grid-column: span 2;"><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">TÍTULO</label><input type="text" name="srvTitle" required style="width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box;"></div>
            <div><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">PRECIO ($)</label><input type="number" name="srvPrice" required oninput="window.updateDiscountPreview()" style="width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box;"></div>
            <div><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">DURACIÓN</label><input type="text" name="srvDuration" required placeholder="Ej: 1h" style="width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box;"></div>
            <div style="grid-column: span 2;"><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">CATEGORÍA</label><select name="srvCat" required onchange="window.autoFillStaff(this.value)" style="width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box;"><option value="">Seleccionar Categoría</option></select></div>
            <div style="grid-column: span 2;"><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">URL IMAGEN</label><input type="text" name="srvImg" oninput="document.getElementById('srv-img-preview').src = this.value" style="width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box;"></div>
            <div style="grid-column: span 2;"><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">DESCRIPCIÓN</label><textarea name="srvDesc" style="width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; height: 80px; font-weight: 600; box-sizing: border-box;"></textarea></div>
            <div style="grid-column: span 2;">
              <div class="toggle-row" style="background: #fff8f1; border: 1px solid #ffedd5; margin-bottom: 0;">
                <div>
                  <div style="font-weight: 800; color: #c2410c;">Destacar como NUEVO Servicio</div>
                  <div style="font-size: 0.8rem; color: #ea580c;">Mostrará un badge premium brillante en el catálogo para atraer atención.</div>
                </div>
                <label class="switch"><input type="checkbox" name="srvIsNew"><span class="slider"></span></label>
              </div>
            </div>
            <div style="grid-column: span 2;">
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 14px 16px;">
                <div style="font-weight: 800; color: #1e293b;">¿Con cuánta anticipación se puede reservar?</div>
                <div style="font-size: 0.8rem; color: #64748b; margin: 2px 0 10px;">Define desde qué fecha las clientas pueden elegir este servicio.</div>
                <select name="srvAdvance" onchange="window.updateAdvanceUI()" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box;">
                  <option value="same">Hoy mismo (sin límite)</option>
                  <option value="1">Desde mañana (1 día)</option>
                  <option value="2">Con 2 días de anticipación</option>
                  <option value="3">Con 3 días de anticipación</option>
                  <option value="7">Con 1 semana de anticipación</option>
                  <option value="nextweek">Recién desde la próxima semana (lunes)</option>
                  <option value="custom">Otra cantidad de días…</option>
                </select>
                <div id="srv-advance-custom-wrap" style="display:none; margin-top: 8px;">
                  <input type="number" name="srvAdvanceCustom" min="1" max="60" placeholder="Cantidad de días" oninput="window.updateAdvanceUI()" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box;">
                </div>
                <div id="srv-advance-example" style="font-size: 0.8rem; color: #4f46e5; font-weight: 700; margin-top: 8px;"></div>
              </div>
            </div>
            <div style="grid-column: span 2;">
              <div class="toggle-row" style="background: #fef2f2; border: 1px solid #fecaca; margin-bottom: ${'0'};" id="discount-toggle-row">
                <div>
                  <div style="font-weight: 800; color: #b91c1c;">Activar Descuento</div>
                  <div style="font-size: 0.8rem; color: #ef4444;">Muestra el precio tachado y el nuevo precio en el catálogo y en la reserva. Cada turno guarda si se reservó con descuento.</div>
                </div>
                <label class="switch"><input type="checkbox" name="srvDiscountActive" onchange="window.toggleDiscountUI()"><span class="slider"></span></label>
              </div>
              <div id="discount-fields" style="display:none; margin-top: 12px; background:#fff; border: 1px dashed #fecaca; border-radius: 16px; padding: 15px;">
                <label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">PORCENTAJE DE DESCUENTO (%)</label>
                <input type="number" name="srvDiscountPercent" min="1" max="90" placeholder="Ej: 50" oninput="window.updateDiscountPreview()" style="width: 100%; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; font-weight: 700; box-sizing: border-box; margin-top: 6px;">
                <div id="discount-preview" style="margin-top: 12px; display:none; align-items: center; gap: 10px;">
                  <span style="text-decoration: line-through; color: #94a3b8; font-weight: 700;" id="discount-preview-old"></span>
                  <span style="font-weight: 900; color: #ef4444; font-size: 1.1rem;" id="discount-preview-new"></span>
                  <span class="discount-pill" id="discount-preview-pct"></span>
                </div>
              </div>
            </div>
            <div style="grid-column: span 2;"><label style="font-size: 0.75rem; font-weight: 800; color: #64748b;">STAFF ASIGNADO</label><div id="srv-profs-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 10px;"></div></div>
            <div style="grid-column: span 2;" class="pd-card">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
                <div>
                  <div style="font-weight: 900; color: #4f46e5; display:flex; align-items:center; gap:8px;"><i class="material-icons" style="font-size:20px;">timer</i> Duración por profesional</div>
                  <div style="font-size: 0.8rem; color: #64748b; margin-top: 2px;">Si alguien tarda más o menos que la duración general, agregala acá como excepción. El resto usa la duración general.</div>
                </div>
                <button type="button" id="pd-add-btn" onclick="window.addProfDurationRow()" class="pd-add">+ Agregar excepción</button>
              </div>
              <div id="srv-prof-durations" style="margin-top: 12px;"></div>
            </div>
          </div>
          <div style="display: flex; gap: 15px; margin-top: 35px;">
            <button type="button" class="btn-cancel-modal" onclick="document.getElementById('srvModal').style.display='none'" style="flex: 1; padding: 16px; border-radius: 16px; border: 1px solid #e2e8f0; background: #fff; font-weight: 800; cursor:pointer;">Cancelar</button>
            <button type="submit" class="btn-save-modal" style="flex: 2; padding: 16px; border-radius: 16px; border: none; background: #4f46e5; color: #fff; font-weight: 800; cursor:pointer;">Guardar Servicio</button>
          </div>
        </form>
      </div>
    </div>

    <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" style="display:none;" onload="window.initServiciosLogic()">
  `;
}