// Configuración de la demo de StudioByLo.
// TODOS los datos son ficticios y se generan en el navegador (nombres inventados, sin datos reales de clientas).
import { rng, pick, FIRST_F, LAST, phone, birth, isoDate, PORTFOLIO_URL } from '../../../_shared/demo-data.js';

const R = rng(20260101);

const CATEGORIES = ['Uñas', 'Peluquería', 'Masajes', 'Depilación Láser', 'Depilación con cera', 'Cosmetología', 'Cejas y Pestañas', 'Sol pleno', 'Podología', 'Terapias Holisticas'];

const STAFF = [
  { name: 'Valentina', categoriesAssigned: ['Uñas', 'Sol pleno'], days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], color: '#1E3A8A' },
  { name: 'Camila', categoriesAssigned: ['Depilación con cera', 'Uñas'], days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], color: '#3ece13' },
  { name: 'Julieta', categoriesAssigned: ['Cosmetología'], days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], color: '#6B21A8' },
  { name: 'Martina', categoriesAssigned: ['Cejas y Pestañas'], days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], color: '#BE123C' },
  { name: 'Renata', categoriesAssigned: ['Depilación Láser'], days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], color: '#0F766E' },
  { name: 'Carla', categoriesAssigned: ['Peluquería'], days: ['Miércoles', 'Sábado'], color: '#f97316' },
  { name: 'Florencia', categoriesAssigned: ['Masajes', 'Terapias Holisticas'], days: ['Lunes', 'Jueves'], color: '#EC4899' },
  { name: 'Bianca', categoriesAssigned: ['Podología', 'Masajes'], days: ['Martes', 'Viernes', 'Sábado'], color: '#0EA5E9' },
  { name: 'Milagros', categoriesAssigned: ['Uñas'], days: ['Miércoles', 'Viernes', 'Sábado'], color: '#7C3AED' },
];

const IMG = (id) => `https://i.pinimg.com/736x/${id}.jpg`;
const SERVICES = [
  ['Limpieza facial + biorreactivación + hidratación profunda', 'Cosmetología', '45m', 49500, '1200x/ab/12/07/ab12070a1206e48aab86203fa9f99eef', 'Piel más sana, luminosa y cuidada.'],
  ['Limpieza facial + dermaplaning + peptonas', 'Cosmetología', '45m', 46200, '1200x/29/77/b0/2977b0c36bc5b3408a28f237ef1ee767', 'Ideal para renovar tu piel y lograr un efecto tensor.'],
  ['Tratamiento de acné', 'Cosmetología', '45m', 33000, '1200x/31/5a/81/315a815a5f70a59ed0ecf9cd8e74a81e', 'Tratamiento para el control y mejora del acné.'],
  ['Limpieza facial profunda', 'Cosmetología', '40m', 30800, '1200x/cd/df/53/cddf5307b227c2f82cce7da23689f257', 'Limpieza profunda para eliminar impurezas.'],
  ['Soft gel', 'Uñas', '90m', 23000, '1200x/a4/c8/17/a4c8178128ee3e911bdc0a76a5ebcceb', 'Extensión de uñas con técnica soft gel.'],
  ['Capping + esmaltado', 'Uñas', '90m', 16100, '1200x/eb/64/ce/eb64ce8971f46f3a09cd02dd71b0ce70', 'Refuerzo en la uña natural más esmaltado.'],
  ['Esmaltado semi manos', 'Uñas', '60m', 15000, '1200x/ca/91/92/ca9192931fc80c1df5c3bc2932f91b79', 'Esmaltado semipermanente en manos.'],
  ['Esculpidas acrílicas', 'Uñas', '120m', 25000, '736x/c5/4a/01/c54a0149021d74c057cdbd075dc6bb44', 'Extensión esculpida.'],
  ['Masaje relajante cuerpo completo', 'Masajes', '60m', 33000, '1200x/28/7f/70/287f70b4a72d7335ce82d5a229a43588', 'Relajación total para cuerpo y mente.'],
  ['Masaje descontracturante de espalda', 'Masajes', '45m', 27500, '1200x/1c/b4/eb/1cb4eb5f782c5e5fb2e71f4ee758e578', 'Alivia tensiones de cuello y espalda.'],
  ['Drenaje linfático', 'Masajes', '60m', 28000, '736x/dd/b7/f8/ddb7f8c950d603a152e947d06ceabec2', 'Mejora la circulación y desinflama.'],
  ['Perfilado de cejas + laminado', 'Cejas y Pestañas', '45m', 16500, '1200x/90/a7/67/90a76746816db733fcd989bdeed5ddf9', 'Diseño y laminado para cejas perfectas.'],
  ['Lifting de pestañas', 'Cejas y Pestañas', '60m', 24200, '1200x/77/ab/4b/77ab4b4b0e515d7e5d8d05541c4995f9', 'Realza tu mirada naturalmente.'],
  ['Microblading', 'Cejas y Pestañas', '120m', 80000, '736x/21/df/ab/21dfabb0fcb54ea5fb4142f1f5012351', 'Cejas efecto pelo a pelo.'],
  ['Corte y peinado', 'Peluquería', '60m', 25000, '736x/db/22/e1/db22e19a6b18cce60759f2af4b5b78f4', 'Renová tu estilo.'],
  ['Balayage', 'Peluquería', '180m', 95000, '736x/e4/41/70/e44170c0c160e1af5a7bcf1ce5cf6b8f', 'Iluminación natural para tu cabello.'],
  ['Alisado permanente', 'Peluquería', '150m', 65000, '736x/11/a6/df/11a6dfff0f6fdfaf204a9eebfe0691ef', 'Cabello liso y brillante.'],
  ['Depilación láser cuerpo completo', 'Depilación Láser', '60m', 45000, '736x/60/76/99/607699905d4b4a622a6111f17e3f8045', 'Tecnología láser de última generación.'],
  ['Depilación láser axilas + cavado', 'Depilación Láser', '30m', 25000, '736x/82/cf/84/82cf84a3c1f0b0ea3d0b28ec968f237f', 'Sesión rápida y efectiva.'],
  ['Depilación cera pierna entera', 'Depilación con cera', '45m', 18000, '736x/35/66/8b/35668b556b4f74d0e74f1fb906f3b069', 'Cera descartable de calidad.'],
  ['Depilación cera axilas', 'Depilación con cera', '15m', 8000, '736x/b2/d1/8a/b2d18a0ffbb8df0d00fbe9e2894562ad', 'Rápida y prolija.'],
  ['Bronceado sol pleno cuerpo completo', 'Sol pleno', '30m', 20000, '736x/09/bd/62/09bd625d9b54ce08fcd7e0a811c7fb3b', 'Bronceado parejo sin sol.'],
  ['Reiki', 'Terapias Holisticas', '60m', 25000, '736x/f6/df/6b/f6df6bd38a7c2967dfa8ba8d98dcf623', 'Armonización energética.'],
  ['Sesión de podología completa', 'Podología', '60m', 22000, '736x/ce/b1/d5/ceb1d5c21ef82a7a402325c1b694b8eb', 'Cuidado integral del pie.'],
];

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const TIMES = ['10:00', '10:30', '11:00', '11:30', '12:00', '13:00', '14:00', '14:30', '15:00', '15:30', '16:00', '17:00', '17:30', '18:00', '18:30', '19:00'];
const TODAY = isoDate(new Date());

function build() {
  const db = { categories: {}, services: {}, professionals: {}, users: {}, appointments: {}, blocked_schedules: {}, blocked_slots: {}, attendance_log: {} };

  CATEGORIES.forEach((name, i) => { db.categories[`cat${i}`] = { id: `cat${i}`, name, isHidden: false, order: i }; });
  STAFF.forEach((p, i) => {
    db.professionals[`prof${i}`] = { id: `prof${i}`, name: p.name, photoURL: '', color: p.color, categoriesAssigned: p.categoriesAssigned, schedule: { start: '10:00', end: '20:00', days: p.days }, exclusions: [] };
  });
  const services = SERVICES.map(([title, category, duration, price, img, description], i) => {
    const pros = STAFF.filter((p) => p.categoriesAssigned.includes(category)).map((p) => p.name);
    const s = { id: `srv${i}`, title, category, duration, price, imageUrl: IMG(img), description, professionals: pros, discount: i % 7 === 3 ? 15 : 0 };
    db.services[s.id] = s;
    return s;
  });

  // Usuarios de la demo (los que usa el selector "Entrar como…")
  db.users['demo-admin'] = { name: 'Admin', lastName: 'Demo', email: 'admin@demo.studiobylo', phone: '11 5555-0001', birthdate: '1990-05-12', role: 'admin', createdAt: '2026-01-02T10:00:00.000Z' };
  db.users['demo-empleado'] = { name: 'Valentina', lastName: 'Demo', email: 'empleada@demo.studiobylo', phone: '11 5555-0002', birthdate: '1995-08-20', role: 'empleado', createdAt: '2026-01-02T10:00:00.000Z' };
  db.users['demo-cliente'] = { name: 'Sofía', lastName: 'Ejemplo', email: 'clienta@demo.studiobylo', phone: '11 5555-0003', birthdate: '1998-03-08', role: 'cliente', createdAt: '2026-01-15T14:00:00.000Z',
    privateMetadata: { notes: 'Prefiere turnos a la tarde. Piel sensible.', updatedAt: '2026-06-01T12:00:00.000Z' } };

  // 220 clientas inventadas
  const clients = ['demo-cliente'];
  for (let i = 0; i < 220; i++) {
    const uid = `cli${String(i).padStart(3, '0')}`;
    const name = pick(R, FIRST_F), lastName = pick(R, LAST);
    const created = new Date(2025, 6 + Math.floor(R() * 17), 1 + Math.floor(R() * 27));
    db.users[uid] = {
      name, lastName, email: `${name}.${lastName}${i}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + '@ejemplo.com',
      phone: phone(R), birthdate: birth(R), role: 'cliente', createdAt: created.toISOString(),
      ...(R() < 0.2 ? { isManual: true } : {}),
      ...(R() < 0.15 ? { privateMetadata: { notes: pick(R, ['Alergia al látex', 'Viene con su hija', 'Prefiere los sábados', 'Clienta frecuente: ofrecer promo', 'Uñas quebradizas, usar base fortalecedora']), updatedAt: created.toISOString() } } : {}),
    };
    clients.push(uid);
  }

  // Turnos: todo 2026, lunes a sábado, con más demanda en temporada alta (oct-dic) y antes de fiestas
  const season = [0.7, 0.75, 0.85, 0.9, 0.95, 0.85, 0.8, 0.9, 1.0, 1.1, 1.2, 1.35];
  let n = 0;
  for (let d = new Date(2026, 0, 2); d.getFullYear() === 2026; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0) continue;
    const date = isoDate(d);
    const dayName = DAYS[d.getDay()];
    const working = STAFF.filter((p) => p.days.includes(dayName));
    const count = Math.round((5 + R() * 7) * season[d.getMonth()] * (d.getDay() === 6 ? 1.3 : 1));
    const used = new Set();
    for (let k = 0; k < count; k++) {
      const prof = pick(R, working);
      const time = pick(R, TIMES);
      if (used.has(prof.name + time)) continue;
      used.add(prof.name + time);
      const opts = services.filter((s) => s.professionals.includes(prof.name));
      if (!opts.length) continue;
      const s = pick(R, opts);
      const past = date < TODAY;
      const r = R();
      const status = past ? (r < 0.86 ? 'confirmado' : r < 0.95 ? 'cancelado' : 'confirmed') : (r < 0.7 ? 'confirmed' : r < 0.9 ? 'pending_pay' : 'cancelado');
      const hasDiscount = s.discount > 0 && R() < 0.6;
      const finalPrice = hasDiscount ? Math.round(s.price * (1 - s.discount / 100)) : s.price;
      const manual = R() < 0.25;
      const uid = date === TODAY && k < 2 ? 'demo-cliente' : pick(R, clients);
      const id = `appt${String(n++).padStart(5, '0')}`;
      db.appointments[id] = {
        userId: uid, category: s.category, service: s.title,
        services: [{ id: s.id, title: s.title, price: s.price, finalPrice, duration: s.duration, category: s.category }],
        totalPrice: finalPrice, originalPrice: s.price, discountPercent: hasDiscount ? s.discount : 0, finalPrice, savedAmount: s.price - finalPrice, hasDiscount,
        señaAmount: manual ? 0 : 8000, professional: prof.name, date, time, status,
        durationMinutes: parseInt(s.duration, 10), giftCardDetails: null,
        ...(manual ? { isManual: true, depositPaid: R() < 0.6 } : {}),
        ...(R() < 0.08 ? { employeeNotes: pick(R, ['Llegó 10 min tarde', 'Pidió diseño francés', 'Recordar hidratación', 'Reprogramado por lluvia']) } : {}),
        createdAt: new Date(d.getTime() - (2 + Math.floor(R() * 20)) * 86400000).toISOString(),
      };
    }
  }
  // Turnos de la clienta demo repartidos en el año
  ['2026-02-14', '2026-04-03', '2026-06-20', '2026-09-12', '2026-11-07', '2026-12-18', '2026-12-23'].forEach((date, i) => {
    const s = services[(i * 5) % services.length];
    db.appointments[`apptdemo${i}`] = {
      userId: 'demo-cliente', category: s.category, service: s.title, services: [{ id: s.id, title: s.title, price: s.price, finalPrice: s.price, duration: s.duration, category: s.category }],
      totalPrice: s.price, originalPrice: s.price, discountPercent: 0, finalPrice: s.price, savedAmount: 0, hasDiscount: false, señaAmount: 8000,
      professional: s.professionals[0] || 'Valentina', date, time: '16:00', status: date < TODAY ? 'confirmado' : 'confirmed', durationMinutes: parseInt(s.duration, 10), giftCardDetails: null, createdAt: '2026-01-20T12:00:00.000Z',
    };
  });

  // Bloqueos de agenda: vacaciones, trámites, feriados y cierres
  const reasons = ['Vacaciones', 'Turno médico', 'Capacitación', 'Trámite personal', 'Licencia', 'Día de estudio'];
  for (let i = 0; i < 70; i++) {
    const d = new Date(2026, Math.floor(R() * 12), 1 + Math.floor(R() * 27));
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    const p = pick(R, STAFF);
    const full = R() < 0.55;
    const st = pick(R, ['10:00', '11:00', '14:00', '16:00']);
    db.blocked_schedules[`blk${i}`] = {
      date: isoDate(d), professional: p.name, category: p.categoriesAssigned[0], reason: pick(R, reasons), isFullDay: full,
      startTime: full ? null : st, endTime: full ? null : `${String(+st.slice(0, 2) + 2).padStart(2, '0')}:00`,
      createdByName: R() < 0.5 ? 'Administración' : `${p.name} (panel de empleadas)`, createdByRole: R() < 0.5 ? 'admin' : 'empleado', createdAt: d.toISOString(),
    };
  }
  ['2026-01-01', '2026-03-24', '2026-05-01', '2026-05-25', '2026-07-09', '2026-12-08', '2026-12-25'].forEach((date, i) => {
    db.blocked_schedules[`feriado${i}`] = { date, professional: 'Todos', category: 'Todas', reason: 'Feriado: local cerrado', isFullDay: true, startTime: null, endTime: null, closure: true, createdByName: 'Administración', createdByRole: 'admin', createdAt: '2026-01-02T09:00:00.000Z' };
  });

  // Registro de asistencia (llegadas tarde / faltas)
  const types = ['late', 'late', 'late', 'absent_notice', 'absent'];
  for (let i = 0; i < 34; i++) {
    const d = new Date(2026, Math.floor(R() * 11), 1 + Math.floor(R() * 27));
    if (isoDate(d) >= TODAY) continue;
    const type = pick(R, types);
    db.attendance_log[`att${i}`] = {
      prof: pick(R, STAFF).name, date: isoDate(d), type, isFullDay: type !== 'late', voided: R() < 0.05,
      ...(type === 'late' ? { startTime: '10:00', endTime: pick(R, ['10:20', '10:35', '10:50', '11:15']) } : {}),
      createdAt: d.toISOString(), createdByName: 'Administración', createdByRole: 'admin',
    };
  }
  return db;
}

const go = (label, role, hash) => ({ label, role, path: '/', hash });

export default {
  appId: 'studiobylo',
  version: 3,
  rtdb: build,
  defaultLoginRole: 'cliente',
  users: {
    cliente: { uid: 'demo-cliente', email: 'clienta@demo.studiobylo', displayName: 'Sofía Ejemplo' },
    empleado: { uid: 'demo-empleado', email: 'empleada@demo.studiobylo', displayName: 'Valentina Demo' },
    admin: { uid: 'demo-admin', email: 'admin@demo.studiobylo', displayName: 'Admin Demo' },
  },
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    originalUrl: 'https://studiobylo.web.app',
    extraCss: '.navbar{top:34px !important}',
    roles: [
      { label: 'Visitante', desc: 'La web pública, sin sesión', role: null, path: '/', hash: '#home' },
      { label: 'Clienta', desc: 'Reservar y ver mis turnos', role: 'cliente', path: '/', hash: '#appointments' },
      { label: 'Empleada', desc: 'Agenda del día, clientas y bloqueos', role: 'empleado', path: '/', hash: '#empleado' },
      { label: 'Administración', desc: 'Dashboard, turnos, servicios, staff', role: 'admin', path: '/', hash: '#admin/home' },
    ],
    pimbi: {
      subtitle: 'Te muestro cómo funciona StudioByLo',
      categories: [
        { name: '¿Qué hace?', intro: 'StudioByLo es la web de turnos de un estudio de estética y uñas de CABA que está en uso todos los días. ¿Qué querés saber?', questions: [
          { q: '¿Para qué sirve esta página?', a: 'Las clientas eligen servicio, profesional, día y horario y reservan su turno online, pagando una seña. El estudio maneja todo desde paneles internos: agenda, clientas, servicios, horarios y estadísticas.' },
          { q: '¿Cómo reserva una clienta?', a: 'Entra a Servicios, filtra por categoría, agrega uno o varios servicios al carrito, elige profesional y horario libre, y confirma pagando la seña. El turno aparece al instante en la agenda del estudio.', go: go('Ver el catálogo', null, '#services') },
          { q: '¿Qué ve la clienta después de reservar?', a: 'En "Mis turnos" ve sus próximos turnos y el historial, con estado de la seña. También puede completar su perfil.', go: go('Entrar como clienta', 'cliente', '#appointments') },
          { q: '¿Tiene gift cards y promociones?', a: 'Sí: el admin puede poner descuentos por servicio (se guarda una "foto" del precio al reservar para medir cuánto se vendió con descuento) y hay gift cards con código para regalar.' },
        ] },
        { name: 'Paneles', intro: 'La página tiene tres mundos: clienta, empleada y administración. Podés entrar a cada uno con el botón "Entrar como…" de arriba.', questions: [
          { q: 'Panel de empleadas', a: 'Agenda diaria y semanal con colores por profesional, alta de turnos manuales (para quienes reservan por WhatsApp), notas privadas de cada clienta, bloqueos de horario y búsqueda de clientas.', go: go('Abrir panel de empleada', 'empleado', '#empleado') },
          { q: 'Dashboard de administración', a: 'Ingresos y turnos por mes y por año, servicios más pedidos, rendimiento por profesional, cancelaciones, señas pendientes y alertas.', go: go('Abrir dashboard admin', 'admin', '#admin/home') },
          { q: 'Gestión de servicios y precios', a: 'El admin crea categorías y servicios con foto, duración, precio, descuento, anticipación mínima y qué profesionales lo hacen.', go: go('Ver servicios (admin)', 'admin', '#admin/servicios') },
          { q: 'Horarios, ausencias y bloqueos', a: 'Se configuran los días y horarios de cada profesional, se bloquean feriados o vacaciones, y se registran llegadas tarde o faltas para ver las horas perdidas por mes.', go: go('Ver horarios (admin)', 'admin', '#admin/horarios') },
          { q: 'Turnos y clientas', a: 'Listado completo de turnos con filtros por fecha, estado y profesional, y una base de clientas con su historial.', go: go('Ver turnos (admin)', 'admin', '#admin/turnos') },
        ] },
        { name: 'Tecnologías', intro: 'Te cuento con qué está hecha, a alto nivel.', questions: [
          { q: '¿Con qué está hecha?', a: 'Frontend en JavaScript moderno (ES Modules) con Vite, sin framework: un router propio por hash y vistas que se cargan bajo demanda. Backend en Firebase: autenticación, base de datos en tiempo real, almacenamiento de imágenes y hosting.' },
          { q: '¿Cómo se cobran las señas?', a: 'Con Mercado Pago: un pequeño servidor propio crea la orden de pago y confirma el turno cuando el pago se acredita. En esta demo el pago está simulado.' },
          { q: '¿Por qué tiempo real?', a: 'Para que la agenda se actualice sola en todas las pantallas: si una clienta reserva desde el celular, la recepción lo ve al instante sin recargar.' },
          { q: '¿Y esta demo cómo funciona?', a: 'Es una copia de solo vista: la conexión a la base real se reemplazó por una simulada que vive en tu navegador, con un año de datos inventados. No se envía nada a ningún servidor.' },
        ] },
        { name: 'Cómo se pensó', questions: [
          { q: '¿Cómo arrancó el proyecto?', a: 'El estudio manejaba los turnos por WhatsApp y una agenda en papel. Se relevó cómo trabajaban, qué se repetía y dónde se perdían turnos, y se diseñó primero el flujo de reserva y después los paneles internos.' },
          { q: '¿Por qué JavaScript sin framework?', a: 'Para que cargue muy rápido en celulares y sea simple de mantener. Cada vista es un módulo que se descarga solo cuando hace falta.' },
          { q: '¿Cómo se fue mejorando?', a: 'Se construyó de a poco junto a la dueña, con mejoras semanales: señas, descuentos, bloqueos, ausencias, alertas y decoración automática por temporada (Navidad y Año Nuevo).' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué ganó el negocio?', a: 'Reservas 24/7 sin depender de WhatsApp, menos ausencias gracias a la seña, agenda ordenada por profesional y números claros de cuánto factura cada mes.' },
          { q: '¿Y las empleadas?', a: 'Ven su agenda desde el celular, cargan turnos manuales y dejan notas de cada clienta, sin pisarse entre ellas.' },
          { q: '¿Y las clientas?', a: 'Reservan en un minuto, ven precios y promos claras y reciben sus turnos organizados en su cuenta.' },
        ] },
        { name: 'Problemas resueltos', questions: [
          { q: 'Turnos superpuestos', a: 'La disponibilidad se calcula con la duración de cada servicio, el horario de cada profesional y los bloqueos, así no se pueden dar dos turnos a la misma persona a la misma hora.' },
          { q: 'Clientas que no venían', a: 'Se agregó la seña online: el turno queda confirmado recién cuando se paga, y el panel muestra las señas pendientes.' },
          { q: 'Servicios sin profesional', a: 'Si una profesional deja el staff, sus servicios se ocultan solos del catálogo y el admin recibe una alerta para reasignarlos.' },
          { q: 'Medir el negocio', a: 'Cada turno guarda el precio original, el descuento y el final, así el dashboard muestra ingresos reales y cuánto se vendió en promo.' },
        ] },
      ],
    },
  },
};
