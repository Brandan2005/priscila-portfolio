// Explicaciones de la pestaña Ausencias: de dónde sale cada dato y con qué lógica se deduce.
// Cada bloque: what = qué muestra, src = de dónde sale, how = cómo se deduce, ex = ejemplo, warn = límites a tener en cuenta.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

const SECTION = {
  what: ['Qué muestra', 'visibility'], src: ['De dónde sale', 'storage'], how: ['Cómo se deduce', 'psychology'],
  ex: ['Ejemplo', 'lightbulb'], why: ['Por qué', 'help_outline'], warn: ['Ojo con esto', 'warning_amber']
};

export const HELP = {
  general: {
    title: 'Cómo leer esta pantalla', icon: 'help_outline',
    blocks: [
      { t: 'what', p: 'Un panorama de cuánto tiempo de agenda se perdió por bloqueos: quién, cuándo, en qué horarios y con qué aviso.' },
      { t: 'src', p: 'Todo sale de los **bloqueos de agenda** que cargan la administración o las empleadas (Agenda Global → bloquear). No hay un registro de asistencia ni de llegadas: este tablero **lee esos bloqueos y deduce**.' },
      { t: 'how', items: ['Solo cuenta lo que **ya pasó**. Lo programado a futuro se ve en el calendario como “prog.”.', 'El tiempo se mide **dentro del horario real** de cada profesional ese día (el de Staff & Horarios).', 'Si bloquea todo el equipo es un **cierre del salón**, y no cuenta contra nadie.'] },
      { t: 'warn', p: 'Si alguien llega tarde o falta y **nadie bloquea la agenda, no aparece acá**. Por eso hablamos de “posibles” y no de hechos confirmados.' },
      { t: 'how', title: 'Filtros', p: 'Esta pestaña usa solo sus dos filtros (período y profesional). Los de arriba del dashboard no se aplican acá.' }
    ]
  },
  time: {
    title: 'Tiempo perdido', icon: 'hourglass_bottom',
    blocks: [
      { t: 'what', p: 'La suma de horas de agenda bloqueadas de las profesionales en el período elegido.' },
      { t: 'src', p: 'De los bloqueos de agenda y del horario de cada profesional en Staff & Horarios (días de trabajo, horario y excepciones por día).' },
      { t: 'how', items: ['Un bloqueo de **todo el día** suma lo que esa persona trabaja ese día (no 24 horas).', 'Un bloqueo por **rango de horas** suma solo la parte que cae dentro de su horario.', 'Si dos bloqueos se pisan, el tiempo se cuenta **una sola vez**.'] },
      { t: 'ex', p: 'Daniela trabaja los jueves de 10 a 20. Bloquea todo el jueves: son **10 h perdidas**.' },
      { t: 'warn', p: 'No suman: los cierres del salón, los días que la persona no trabaja y los bloqueos fuera de su horario. La flecha compara con el período anterior de igual duración, y solo aparece si ese período ya tenía bloqueos cargados.' }
    ]
  },
  days: {
    title: 'Días completos perdidos', icon: 'event_busy',
    blocks: [
      { t: 'what', p: 'Cuántas veces una profesional perdió **todo su día**.' },
      { t: 'src', p: 'De los bloqueos marcados como “Todo el día” y de las **faltas registradas** por administración.' },
      { t: 'how', p: 'Se cuenta solo si ese día la persona **trabaja** y no fue un cierre del salón. Si el día completo estaba cerrado para todas, no se cuenta como falta de nadie.' },
      { t: 'warn', p: 'Incluye ausencias justificadas (enfermedad, examen, casamiento…), porque el sistema no distingue el motivo. El motivo se ve en el detalle.' }
    ]
  },
  register: {
    title: 'Registrar llegadas tarde y faltas', icon: 'edit_calendar',
    blocks: [
      { t: 'what', p: 'Permite que la administración deje **constancia** de una llegada tarde o de una falta, con la hora real, para que se sume a los números con certeza.' },
      { t: 'src', p: 'Lo que se carga con el botón **“Registrar llegada tarde o falta”** (solo administración). Se guarda aparte de los bloqueos: **no cierra la agenda** ni impide que las clientas reserven.' },
      { t: 'how', items: ['**Llegó tarde:** se anota el rango en que no estuvo (por defecto desde su hora de entrada). Se puede dejar **sin especificar**.', '**Faltó sin avisar / avisando:** todo el día o un rango de horas.', 'El tiempo perdido se mide dentro del horario real de la profesional, igual que los bloqueos.', 'Si ya había un bloqueo que cubría ese tiempo, **no se cuenta dos veces**. Y una “posible llegada tarde” de ese día pasa a **confirmada**.'] },
      { t: 'warn', p: 'Si se carga algo por error, se puede **anular**: deja de contar, pero queda guardado como anulado. Solo se pueden registrar días que ya pasaron.' }
    ]
  },
  late: {
    title: 'Posible llegada tarde', icon: 'schedule',
    blocks: [
      { t: 'what', p: 'Bloqueos que **parecen** una llegada tarde. No es un dato confirmado: nadie registra “llegó tarde”.' },
      { t: 'how', title: 'Se marca cuando se cumplen estas condiciones', items: ['El bloqueo es por **rango de horas** (no todo el día).', 'Arranca en el **horario de entrada** de esa profesional ese día (con 15 minutos de margen).', 'Se cargó **el mismo día o el día anterior**, o el motivo dice “tarde” o “llega”.'] },
      { t: 'why', title: 'Por qué esa lógica', p: 'Cuando alguien avisa que llega tarde, lo habitual es bloquearle la mañana sobre la hora. Un bloqueo cargado con muchos días de anticipación suele ser planificado (un trámite, un turno médico).' },
      { t: 'ex', p: 'Paula entra a las 10. El martes se carga, ese mismo día, un bloqueo de 8:00 a 15:00 que dice “Paula llega 15hs”. Entra a las 10 y queda bloqueada hasta las 15: **posible llegada tarde, 5 h**.' },
      { t: 'warn', items: ['Puede ser otra cosa (un trámite a la mañana) y puede haber llegadas tarde que **nadie bloqueó**: esas no aparecen.', 'Por eso dice “posible”: sirve para ver tendencias, no para acusar.', 'Si administración la **registra**, pasa a “llegada tarde registrada” y deja de ser solo posible.'] }
    ]
  },
  closures: {
    title: 'Cierres del salón', icon: 'storefront',
    blocks: [
      { t: 'what', p: 'Días en que el salón no atendió (feriados, cierres) o quedó cerrado en parte.' },
      { t: 'how', items: ['Un bloqueo para **“Todo el equipo”** es un cierre.', 'También lo es un día en que **todas las que trabajan** (mínimo 2) están bloqueadas todo el día.', 'Si en un día de cierre completo hay otros bloqueos sueltos, se toman como parte del cierre.'] },
      { t: 'why', title: 'Por qué no cuentan contra nadie', p: 'Si bloquean todas, es un feriado o un cierre; no es una falta. Si trabaja **al menos una**, no es un cierre: es la ausencia de esa persona.' },
      { t: 'ex', p: 'El 3/10 se bloqueó “Todo el equipo” por el día completo. Abril y Lorena también tenían bloqueos ese día, pero no se les cuenta.' }
    ]
  },
  ranking: {
    title: 'Ranking de tiempo perdido', icon: 'leaderboard',
    blocks: [
      { t: 'what', p: 'Las profesionales ordenadas por el tiempo de agenda que tuvieron bloqueado en el período.' },
      { t: 'how', items: ['La barra **oscura** son días completos y la **clara** son tramos sueltos (llegadas tarde, salidas antes, reuniones).', 'Debajo de cada nombre ves cuántos días completos y cuántos bloqueos tuvo, y cuántos fueron de **último momento** o **posibles llegadas tarde**.', 'Tocá una profesional para filtrar todo el tablero por ella. Al pasar el mouse ves el desglose en horas.'] },
      { t: 'warn', p: 'Mezcla ausencias justificadas (cursos, enfermedad, exámenes) con las que no. Para entenderlas, mirá el motivo en el detalle de abajo antes de sacar conclusiones.' }
    ]
  },
  calendar: {
    title: 'Calendario de calor', icon: 'calendar_month',
    blocks: [
      { t: 'what', p: 'El mes día por día: cuanto más oscuro el rojo, más tiempo de agenda se perdió ese día entre todas las profesionales.' },
      { t: 'how', items: ['**Celeste “cierre”**: el salón estuvo cerrado.', '**Borde punteado “prog.”**: bloqueo programado a futuro (todavía no cuenta).', 'Tocá un día para ver quién estuvo bloqueada, el horario y el motivo.', 'Debajo del mes ves un **resumen** (horas perdidas, días completos, posibles llegadas tarde).', 'Con las flechas cambiás de mes, desde el **primer mes con bloqueos cargados** hasta el último programado. Antes de esa fecha no hay registros.'] },
      { t: 'src', p: 'Respeta el filtro de profesional, pero el mes que se ve lo elegís con las flechas, no con el período.' }
    ]
  },
  weekday: {
    title: 'Días de la semana más afectados', icon: 'view_week',
    blocks: [
      { t: 'what', p: 'Cuánto tiempo perdido se acumula en cada día de la semana dentro del período elegido.' },
      { t: 'how', p: 'Se suman las horas perdidas de todas las profesionales según el día de la semana de cada bloqueo. Sirve para ver si hay un patrón (por ejemplo, siempre los viernes).' },
      { t: 'how', title: 'Cómo leer las barras', p: 'A la izquierda está la **escala** (la barra más alta es el valor de arriba). **Pasá el mouse o tocá una barra** y te dice cuántas horas son.' },
      { t: 'warn', p: 'Con pocos datos, un solo día de ausencia puede dominar el gráfico. Es más confiable con períodos largos (90 días o el año).' }
    ]
  },
  hours: {
    title: 'Franjas horarias bloqueadas', icon: 'schedule',
    blocks: [
      { t: 'what', p: 'En qué horas del día se pierde más agenda.' },
      { t: 'how', title: 'Cómo leer las barras', p: 'A la izquierda está la **escala** en horas. **Pasá el mouse o tocá una barra** y te dice cuántas horas se acumularon en esa franja.' },
      { t: 'how', p: 'Cada bloqueo se reparte hora por hora (de 8 a 21) y se suma el tiempo de todas las profesionales, contando solo lo que cae dentro de su horario.' },
      { t: 'ex', p: 'Si en la franja de 10 a 11 se acumulan muchos bloqueos, suele indicar llegadas tarde a la mañana.' }
    ]
  },
  impact: {
    title: 'Impacto en turnos e ingresos', icon: 'payments',
    blocks: [
      { t: 'what', p: 'Una **estimación** de lo que no se pudo vender por el tiempo bloqueado, y los turnos ya reservados que chocan con bloqueos próximos.' },
      { t: 'how', title: 'Ingresos estimados', items: ['Se toma lo que cada profesional **facturó en los 90 días anteriores** (turnos confirmados) y se divide por las horas que tenía disponibles.', 'Ese valor por hora se multiplica por sus horas perdidas.'] },
      { t: 'how', title: 'Turnos en riesgo', p: 'Turnos no cancelados que empiezan dentro de un bloqueo que todavía no pasó. Hay que moverlos o avisar a la clienta.' },
      { t: 'warn', p: 'Es un promedio, no dinero perdido seguro: parte de esas horas quizá no se habrían vendido, o los turnos se reprogramaron.' }
    ]
  },
  detail: {
    title: 'Detalle de bloqueos', icon: 'history',
    blocks: [
      { t: 'what', p: 'Cada bloqueo del período, del más reciente al más antiguo, con lo que se dedujo de él.' },
      { t: 'how', items: ['**Tipo** (tocá la etiqueta para ver qué significa cada uno).', '**Aviso**: si se cargó con anticipación o a último momento.', '**Motivo**: “Sin motivo” aparece cuando dice “Bloqueo administrativo” o está vacío.', 'Se aclara cuando fue cargado desde el panel de empleada.', 'Los **registros** de administración llevan la etiqueta negra “Registrado” y quién los cargó; desde ahí se pueden **anular**.'] },
      { t: 'warn', p: 'Los bloqueos repetidos (ya cubiertos por otro) se ocultan acá y no suman tiempo dos veces.' }
    ]
  },
  alerts: {
    title: 'Alertas de patrón', icon: 'notifications_active',
    blocks: [
      { t: 'what', p: 'Avisos cuando algo se repite.' },
      { t: 'how', items: ['Una profesional con **2 o más llegadas tarde** (registradas o posibles).', 'Una profesional que **faltó sin avisar** (registrado).', 'Una profesional con **2 o más días completos perdidos**.', 'Una profesional que concentra **el 40% o más** del tiempo bloqueado (con al menos 3 bloqueos).'] },
      { t: 'src', p: 'Siempre miran los **últimos 30 días**, sin importar el período que elijas.' }
    ]
  },
  kinds: {
    title: 'Tipos de bloqueo', icon: 'label_outline',
    blocks: [
      { t: 'what', p: 'Cada bloqueo se clasifica así, según el horario de esa profesional ese día:' },
      { t: 'how', items: ['**Día completo**: toda su jornada.', '**Inicio de jornada**: arranca cuando entra (posible llegada tarde).', '**Fin de jornada**: termina cuando sale (salida anticipada).', '**Tramo del día**: en el medio (reunión, trámite).', '**Cierre del salón / parcial**: bloqueo para todo el equipo; no cuenta contra nadie.', '**Fuera de su horario**: cae cuando no trabaja ese día; no suma.', '**No trabaja ese día**: bloqueo en un día libre; no suma.', '**Repetido**: ya estaba cubierto por otro bloqueo; no se cuenta dos veces.', '**Sin horario anotado**: un registro de llegada tarde sin rango; cuenta como llegada tarde pero no suma horas.'] }
    ]
  },
  notice: {
    title: 'Último momento o planificado', icon: 'event_note',
    blocks: [
      { t: 'what', p: 'Si el bloqueo se cargó con anticipación o sobre la hora.' },
      { t: 'how', items: ['Se compara el **día en que se cargó** con el **día del bloqueo**.', '**Último momento**: se cargó el mismo día o el anterior.', '**Planificado**: se cargó con 2 días o más de anticipación (dice cuántos).'] },
      { t: 'warn', p: 'Se usa la fecha en que se cargó en el sistema, no cuándo avisó realmente la persona. Es una pista, no una prueba.' }
    ]
  }
};

export const helpBtn = (key, label = '¿Cómo se calcula?') =>
  `<button type="button" class="aus-info" data-help="${esc(key)}" onclick="window.ausHelp(this.dataset.help, this)" aria-label="${esc(label)}" title="${esc(label)}"><i class="material-icons">info_outline</i></button>`;

let opener = null;
export const closeSheet = () => {
  const ov = document.getElementById('aus-help-ov');
  if (!ov) return;
  ov.remove();
  document.body.style.overflow = '';
  document.body.classList.remove('aus-help-lock');
  document.removeEventListener('keydown', onKey);
  window.removeEventListener('hashchange', closeSheet);
  if (opener && document.contains(opener)) opener.focus();
  opener = null;
};
const onKey = (e) => { if (e.key === 'Escape') closeSheet(); };

// Hoja genérica (ventana en computadora, hoja desde abajo en el teléfono). El formulario de registro usa la misma.
// scrollInside: elementos dentro de la hoja que sí pueden desplazarse (el resto del fondo queda congelado).
export function openSheet({ title, icon, bodyHtml, footHtml, from, onMount }) {
  closeSheet();
  opener = from || null;
  const ov = document.createElement('div');
  ov.id = 'aus-help-ov';
  ov.className = 'aus-h-ov';
  ov.innerHTML = `
    <div class="aus-h-sheet" role="dialog" aria-modal="true" aria-labelledby="aus-h-title">
      <div class="aus-h-grab" aria-hidden="true"></div>
      <div class="aus-h-head"><i class="material-icons">${icon}</i><h3 id="aus-h-title">${esc(title)}</h3>
        <button type="button" class="aus-h-x" aria-label="Cerrar"><i class="material-icons">close</i></button></div>
      <div class="aus-h-body">${bodyHtml}</div>
      <div class="aus-h-foot">${footHtml}</div>
    </div>`;
  // Refuerzo: la rueda o el dedo sobre el fondo oscuro (o sobre el título/botones) no deben mover nada;
  // solo el contenido de la hoja se desplaza. En iPhone el overflow del body solo no alcanza.
  const stop = (e) => { if (!e.target.closest('.aus-h-body')) e.preventDefault(); };
  ov.addEventListener('wheel', stop, { passive: false });
  ov.addEventListener('touchmove', stop, { passive: false });
  ov.addEventListener('click', (e) => { if (e.target === ov) closeSheet(); });
  ov.querySelector('.aus-h-x').addEventListener('click', closeSheet);
  document.body.appendChild(ov);
  // En el admin el scroll vive en #admin-content-area (no en el body): la clase lo congela mientras la hoja está abierta.
  document.body.style.overflow = 'hidden';
  document.body.classList.add('aus-help-lock');
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', closeSheet);
  if (onMount) onMount(ov);
  return ov;
}

export function openHelp(key, from) {
  const h = HELP[key];
  if (!h) return;
  const body = h.blocks.map(b => {
    const [defTitle, icon] = SECTION[b.t];
    const content = b.items ? `<ul>${b.items.map(i => `<li>${rich(i)}</li>`).join('')}</ul>` : `<p>${rich(b.p)}</p>`;
    return `<section class="aus-h-sec t-${b.t}"><h4><i class="material-icons">${icon}</i>${esc(b.title || defTitle)}</h4>${content}</section>`;
  }).join('');
  const ov = openSheet({
    title: h.title, icon: h.icon, bodyHtml: body, from,
    footHtml: '<button type="button" class="aus-h-ok">Entendido</button>'
  });
  const ok = ov.querySelector('.aus-h-ok');
  ok.addEventListener('click', closeSheet);
  ok.focus();
}
