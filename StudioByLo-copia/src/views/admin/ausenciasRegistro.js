import { db, auth, getUserProfile } from '../../firebase.js';
import { ref, push, update } from 'firebase/database';
import { openSheet, closeSheet } from './ausenciasHelp.js';
import { workWindow, toMin, LOG_TYPE, DAY_NAMES } from '../../blockStats.js';

// Registro manual de llegadas tarde y faltas (solo administración). Se guarda en `attendance_log`, NO en
// `blocked_schedules`: no cierra la agenda ni impide reservas, solo deja constancia y alimenta Ausencias.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtH = (min) => { const m = Math.round(min); const h = Math.floor(m / 60), r = m % 60; return !m ? '0 h' : h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`; };
const hm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const TYPES = [
  ['late', 'Llegó tarde', 'alarm'],
  ['absent', 'Faltó sin avisar', 'person_off'],
  ['absent_notice', 'Faltó avisando', 'event_busy']
];

export function openRegistro({ professionals, list, today, preProf, from, onSaved }) {
  const profs = (professionals || []).filter(p => p && p.name && p.name !== 'Gift Card').sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const byName = Object.fromEntries(profs.map(p => [p.name, p]));

  const body = `
    <form id="reg-form" class="aus-form" novalidate>
      <label class="aus-f-lab" for="reg-prof">Profesional</label>
      <select id="reg-prof" class="aus-f"><option value="">Elegí una profesional…</option>${profs.map(p => `<option value="${esc(p.name)}"${p.name === preProf ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>

      <label class="aus-f-lab" for="reg-date">Fecha</label>
      <input id="reg-date" class="aus-f" type="date" max="${today}" value="${today}">

      <div class="aus-f-lab">¿Qué pasó?</div>
      <div class="aus-seg" role="radiogroup" aria-label="Tipo">
        ${TYPES.map(([v, l, ic], i) => `<label class="aus-seg-opt"><input type="radio" name="reg-type" value="${v}"${i === 0 ? ' checked' : ''}><span><i class="material-icons">${ic}</i>${l}</span></label>`).join('')}
      </div>

      <div class="aus-f-lab">Horario afectado</div>
      <div class="aus-seg three" role="radiogroup" aria-label="Horario">
        <label class="aus-seg-opt" data-scope="full"><input type="radio" name="reg-scope" value="full"><span>Todo el día</span></label>
        <label class="aus-seg-opt" data-scope="range"><input type="radio" name="reg-scope" value="range" checked><span>Un rango de horas</span></label>
        <label class="aus-seg-opt" data-scope="none"><input type="radio" name="reg-scope" value="none"><span>Sin especificar</span></label>
      </div>
      <div id="reg-range" class="aus-range">
        <div><label class="aus-f-lab" for="reg-from">Desde</label><input id="reg-from" class="aus-f" type="time"></div>
        <div><label class="aus-f-lab" for="reg-to">Hasta</label><input id="reg-to" class="aus-f" type="time"></div>
      </div>

      <label class="aus-f-lab" for="reg-note">Nota (opcional)</label>
      <input id="reg-note" class="aus-f" type="text" maxlength="200" placeholder="Ej: avisó que el colectivo no pasaba">

      <div id="reg-hint" class="aus-hint" aria-live="polite"></div>
      <div id="reg-err" class="aus-err" role="alert"></div>
    </form>`;

  const ov = openSheet({
    title: 'Registrar llegada tarde o falta', icon: 'edit_calendar', from, bodyHtml: body,
    footHtml: '<div class="aus-f-actions"><button type="button" class="aus-f-cancel">Cancelar</button><button type="button" class="aus-h-ok" id="reg-save">Guardar registro</button></div>',
    onMount: (root) => {
      const $ = (id) => root.querySelector('#' + id);
      const radio = (name) => (root.querySelector(`input[name="${name}"]:checked`) || {}).value;
      let fromAuto = true; // "Desde" se completa solo con el horario de entrada mientras no lo toquen

      const win = () => workWindow(byName[$('reg-prof').value], $('reg-date').value);

      const refresh = () => {
        const type = radio('reg-type');
        // Una llegada tarde no es "todo el día"; una falta no tiene "sin especificar".
        root.querySelector('[data-scope="full"]').style.display = type === 'late' ? 'none' : '';
        root.querySelector('[data-scope="none"]').style.display = type === 'late' ? '' : 'none';
        let scope = radio('reg-scope');
        if ((type === 'late' && scope === 'full') || (type !== 'late' && scope === 'none')) {
          scope = type === 'late' ? 'range' : 'full';
          root.querySelector(`input[name="reg-scope"][value="${scope}"]`).checked = true;
        }
        $('reg-range').style.display = scope === 'range' ? '' : 'none';
        const w = win();
        if (scope === 'range' && type === 'late' && fromAuto && w) $('reg-from').value = hm(w.s);
        hint(w, scope);
      };

      const hint = (w, scope) => {
        const prof = $('reg-prof').value, date = $('reg-date').value;
        const box = $('reg-hint');
        if (!prof || !date) { box.innerHTML = ''; return; }
        const lines = [];
        if (!w) {
          lines.push(`<b>${esc(prof)}</b> no trabaja los ${DAY_NAMES[new Date(date + 'T12:00:00').getDay()].toLowerCase()} según Staff &amp; Horarios: el registro se guarda, pero no suma tiempo perdido.`);
        } else {
          let lost = null;
          if (scope === 'full') lost = w.e - w.s;
          else if (scope === 'range' && $('reg-from').value && $('reg-to').value) lost = Math.max(0, Math.min(w.e, toMin($('reg-to').value)) - Math.max(w.s, toMin($('reg-from').value)));
          lines.push(`${esc(prof)} trabaja ese día de <b>${hm(w.s)}</b> a <b>${hm(w.e)}</b>.${lost !== null ? ` Se registrarán <b>${fmtH(lost)}</b> perdidas.` : ''}`);
        }
        const same = (list || []).filter(b => b.prof === prof && b.date === date && b.source !== 'registro' && !b.team);
        if (same.length) lines.push('Ya hay un bloqueo cargado ese día: el tiempo que se pise <b>no se cuenta dos veces</b>.');
        if (same.some(b => b.lateCandidate) && radio('reg-type') === 'late') lines.push('Había una “posible llegada tarde” ese día: pasará a <b>confirmada</b>.');
        box.innerHTML = lines.map(l => `<p>${l}</p>`).join('');
      };

      root.addEventListener('change', (e) => {
        if (e.target.id === 'reg-from') fromAuto = false;
        if (e.target.id === 'reg-prof' || e.target.id === 'reg-date') fromAuto = true;
        if (e.target.name === 'reg-type') {
          fromAuto = true;
          // Al cambiar el tipo, el horario vuelve a su valor lógico: llegada tarde = rango; falta = todo el día.
          root.querySelector(`input[name="reg-scope"][value="${e.target.value === 'late' ? 'range' : 'full'}"]`).checked = true;
        }
        refresh();
      });
      root.addEventListener('input', (e) => { if (e.target.id === 'reg-from' || e.target.id === 'reg-to') { if (e.target.id === 'reg-from') fromAuto = false; refresh(); } });
      root.querySelector('.aus-f-cancel').addEventListener('click', closeSheet);

      const fail = (msg) => { $('reg-err').textContent = msg; };
      $('reg-save').addEventListener('click', async () => {
        fail('');
        const prof = $('reg-prof').value, date = $('reg-date').value, type = radio('reg-type'), scope = radio('reg-scope');
        const from = $('reg-from').value, to = $('reg-to').value;
        if (!prof) return fail('Elegí la profesional.');
        if (!date) return fail('Elegí la fecha.');
        if (date > today) return fail('Solo se pueden registrar días que ya pasaron.');
        if (scope === 'range') {
          if (!from || !to) return fail('Completá desde qué hora y hasta qué hora.');
          if (toMin(to) <= toMin(from)) return fail('La hora “hasta” tiene que ser posterior a “desde”.');
        }
        const btn = $('reg-save'); btn.disabled = true; btn.textContent = 'Guardando…';
        try {
          const me = auth.currentUser; let myName = (me && me.displayName) || 'Administración';
          try { const pf = me ? await getUserProfile(me.uid) : null; if (pf && pf.name) myName = `${pf.name} ${pf.lastName || ''}`.trim(); } catch (e) { /* queda el nombre por defecto */ }
          const rec = {
            prof, date, type, isFullDay: scope === 'full', voided: false,
            createdAt: new Date().toISOString(), createdByUid: me ? me.uid : null, createdByName: myName, createdByRole: 'admin'
          };
          if (scope === 'range') { rec.startTime = from; rec.endTime = to; }
          const note = $('reg-note').value.trim();
          if (note) rec.note = note;
          const key = push(ref(db, 'attendance_log')).key;
          await update(ref(db), { [`attendance_log/${key}`]: rec });
          closeSheet();
          window.showPremiumAlert('Registro guardado', `${LOG_TYPE[type]}: ${prof}, ${date.split('-').reverse().join('/')}.`, 'success');
          if (onSaved) await onSaved();
        } catch (e) {
          btn.disabled = false; btn.textContent = 'Guardar registro';
          const denied = e && (e.code === 'PERMISSION_DENIED' || /permission/i.test(e.message || ''));
          fail(denied ? 'La base todavía no tiene permiso para guardar estos registros (falta publicar la regla de attendance_log).' : 'No se pudo guardar. Probá de nuevo.');
        }
      });
      refresh();
    }
  });
  const first = ov.querySelector('#reg-prof'); if (first && !preProf) first.focus();
}

// Anula un registro (no se borra: queda marcado y deja de contar).
export async function voidRegistro(id) {
  const me = auth.currentUser; let myName = (me && me.displayName) || 'Administración';
  try { const pf = me ? await getUserProfile(me.uid) : null; if (pf && pf.name) myName = `${pf.name} ${pf.lastName || ''}`.trim(); } catch (e) { /* queda el nombre por defecto */ }
  await update(ref(db, `attendance_log/${id}`), { voided: true, voidedAt: new Date().toISOString(), voidedByUid: me ? me.uid : null, voidedByName: myName });
}
