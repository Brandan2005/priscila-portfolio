// Configuración de la demo de LaRed (generadores eléctricos: venta, instalación y service).
// Todos los datos de clientes, técnicos, equipos y services son FICTICIOS.
import { rng, pick, int, FIRST, LAST, isoDate, PORTFOLIO_URL } from '../../../_shared/demo-data.js';
import { catalogProducts } from '../data/catalog';

const R = rng(777);
const TODAY = new Date();
const iso = (d) => new Date(d).toISOString();
const addMonths = (d, m) => { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; };

const BARRIOS = [['Buenos Aires', 'Pilar'], ['Buenos Aires', 'Tigre'], ['Buenos Aires', 'San Isidro'], ['Buenos Aires', 'Escobar'], ['Buenos Aires', 'Exaltación de la Cruz'], ['Buenos Aires', 'Luján'], ['Ciudad Autónoma de Buenos Aires', 'Belgrano'], ['Ciudad Autónoma de Buenos Aires', 'Palermo'], ['Buenos Aires', 'Malvinas Argentinas'], ['Buenos Aires', 'José C. Paz']];
const CALLES = ['Av. Libertador', 'Los Robles', 'Las Magnolias', 'Belgrano', 'San Martín', 'Mitre', 'Los Aromos', 'Av. del Lago', 'Sarmiento', 'Las Acacias'];
const TIPOS = ['Programa A', 'Programa B', 'Mantenimiento', 'Reparación'];
const NOTAS = ['Equipo en buen estado general.', 'Se recomienda cambiar batería en el próximo service.', 'Cliente solicita aviso 24 h antes.', 'Se ajustó el transfer automático.', 'Nivel de refrigerante repuesto.', 'Prueba de carga OK durante 20 minutos.', 'Se limpiaron bornes y se verificó el cargador.', 'Pendiente presupuesto por pieza de recambio.'];

function build() {
  const fs = {};
  // Catálogo público (sale del archivo de catálogo del proyecto) + precio interno solo para admin
  catalogProducts.forEach((p, i) => {
    fs[`catalog/${p.id}`] = { ...p, visible_publico: true, created_at: '2026-01-05T12:00:00.000Z' };
    fs[`catalog_admin/${p.id}`] = { precio_interno: Math.round((p.kva || 3) * int(R, 380, 520)) * 1000, updated_at: '2026-11-20T12:00:00.000Z' };
  });

  // Usuarios demo
  const base = { estado: 'activo', created_at: '2026-01-03T12:00:00.000Z' };
  fs['users/demo-admin'] = { ...base, auth_uid: 'demo-admin', email: 'admin@demo.lared', nombre: 'Admin', apellido: 'Demo', rol: 'admin', telefono: '11 5555-1000' };
  fs['users/demo-cliente'] = { ...base, auth_uid: 'demo-cliente', email: 'cliente@demo.lared', nombre: 'Martín', apellido: 'Ejemplo', rol: 'cliente', telefono: '11 5555-1001', direccion_provincia: 'Buenos Aires', direccion_barrio: 'Pilar', direccion_calle: 'Los Robles 1450' };
  fs['users/demo-tecnico'] = { ...base, auth_uid: 'demo-tecnico', email: 'tecnico@demo.lared', nombre: 'Diego', apellido: 'Demo', rol: 'service', telefono: '11 5555-1002' };
  const tecnicos = [['demo-tecnico', 'Diego Demo']];
  ['Lautaro Ríos', 'Franco Medina', 'Ramiro Vega'].forEach((n, i) => {
    const [nombre, apellido] = n.split(' ');
    fs[`users/tec${i}`] = { ...base, auth_uid: `tec${i}`, email: `${nombre.toLowerCase()}@demo.lared`, nombre, apellido, rol: 'service', telefono: `11 5555-20${i}0` };
    tecnicos.push([`tec${i}`, n]);
  });

  const clientes = [['demo-cliente', 'Martín Ejemplo', 'Pilar, Los Robles 1450']];
  for (let i = 0; i < 140; i++) {
    const nombre = pick(R, FIRST), apellido = pick(R, LAST);
    const [prov, barrio] = pick(R, BARRIOS);
    const calle = `${pick(R, CALLES)} ${int(R, 100, 4800)}`;
    const created = new Date(2025, int(R, 0, 22), int(R, 1, 28));
    const estado = R() < 0.06 ? 'pendiente' : 'activo';
    fs[`users/cli${i}`] = { estado, auth_uid: `cli${i}`, email: `${nombre}.${apellido}${i}@ejemplo.com`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), nombre, apellido, rol: 'cliente', telefono: `11 ${int(R, 2000, 6999)}-${int(R, 1000, 9999)}`, direccion_provincia: prov, direccion_barrio: barrio, direccion_calle: calle, created_at: iso(created) };
    clientes.push([`cli${i}`, `${nombre} ${apellido}`, `${barrio}, ${calle}`]);
  }

  // Equipos instalados (uno o dos por cliente) + stock disponible en depósito
  const gens = [];
  let g = 0;
  clientes.forEach(([uid, nombre, dir], idx) => {
    const n = uid === 'demo-cliente' ? 2 : R() < 0.25 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const p = pick(R, catalogProducts.filter((x) => x.categoria !== 'inverter' || R() < 0.3));
      const inst = new Date(2024 + (R() < 0.7 ? 1 : 0) + (R() < 0.4 ? 1 : 0), int(R, 0, 11), int(R, 1, 28));
      if (inst > TODAY) inst.setFullYear(2025);
      const id = `gen${String(g++).padStart(4, '0')}`;
      const doc = { modelo: p.modelo, serie: `LR-${inst.getFullYear()}-${int(R, 10000, 99999)}`, kva: p.kva, tipo: p.categoria, combustible: p.combustible, owner_id: uid, owner_nombre: nombre, direccion: dir,
        estado: R() < 0.04 ? 'falla' : 'entregado', condicion: R() < 0.9 ? 'nuevo' : 'usado', horas_motor: int(R, 20, 1400), garantia_hasta: iso(addMonths(inst, 24)), instalacion_fecha: iso(inst), proxima_servicio: isoDate(addMonths(inst, 12 * Math.ceil((TODAY - inst) / 3.15e10))),
        descripcion: p.descripcion.slice(0, 90), created_at: iso(inst), updated_at: iso(inst) };
      fs[`generators/${id}`] = doc;
      gens.push([id, doc, idx]);
    }
  });
  for (let i = 0; i < 28; i++) {
    const p = pick(R, catalogProducts);
    fs[`generators/stk${i}`] = { modelo: p.modelo, serie: `LR-STK-${int(R, 10000, 99999)}`, kva: p.kva, tipo: p.categoria, combustible: p.combustible, estado: R() < 0.8 ? 'disponible' : 'exterior', condicion: 'nuevo', horas_motor: 0, created_at: iso(new Date(2026, int(R, 0, 11), int(R, 1, 28))), updated_at: iso(TODAY) };
  }

  // Services: todo 2026 (pasados completados, futuros pendientes) con picos en invierno
  const season = [0.8, 0.8, 0.9, 1.1, 1.3, 1.5, 1.5, 1.3, 1.0, 0.9, 0.9, 1.0];
  let s = 0;
  for (let d = new Date(2026, 0, 2); d.getFullYear() === 2026; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0) continue;
    const cnt = Math.round(R() * 3.2 * season[d.getMonth()]);
    for (let k = 0; k < cnt; k++) {
      const [gid, gen] = pick(R, gens);
      const tech = pick(R, tecnicos);
      const tech2 = R() < 0.2 ? pick(R, tecnicos) : null;
      const past = d < TODAY;
      const estado = past ? (R() < 0.9 ? 'completado' : 'cancelado') : (R() < 0.95 ? 'pendiente' : 'cancelado');
      const tipo = pick(R, TIPOS);
      const fecha = isoDate(d);
      const ids = [tech[0], ...(tech2 && tech2[0] !== tech[0] ? [tech2[0]] : [])];
      fs[`services/srv${String(s++).padStart(5, '0')}`] = {
        generator_id: gid, generator_modelo: gen.modelo, tecnico_ids: ids, tecnico_nombres: ids.map((x) => tecnicos.find((t) => t[0] === x)[1]),
        cliente_id: gen.owner_id, cliente_nombre: gen.owner_nombre, fecha, estado, tipo_servicio: tipo, recurrencia_meses: tipo === 'Reparación' ? 0 : pick(R, [6, 12]),
        horas_motor: gen.horas_motor, aceite_cambiado: estado === 'completado' && R() < 0.8, filtros_cambiados: estado === 'completado' && R() < 0.6, bujias_cambiadas: R() < 0.3, correa_cambiada: R() < 0.1,
        refrigerante_nivel: pick(R, ['ok', 'ok', 'ok', 'bajo']), bateria_estado: pick(R, ['ok', 'ok', 'desgastada', 'reemplazada']), notas: estado === 'completado' ? pick(R, NOTAS) : '', fotos_urls: [],
        ...(estado === 'completado' ? { fecha_completado: iso(d) } : {}), proxima_fecha: isoDate(addMonths(d, 6)), created_at: iso(new Date(d.getTime() - 7 * 864e5)), updated_at: iso(d),
      };
    }
  }

  // Agenda garantizada del técnico demo: visitas hoy y los próximos días
  for (let off = 0; off < 7; off++) {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + off);
    if (d.getDay() === 0) continue;
    for (let k = 0; k < (off === 0 ? 3 : 2); k++) {
      const [gid, gen] = pick(R, gens);
      const tipo = pick(R, TIPOS);
      fs[`services/agenda${off}_${k}`] = {
        generator_id: gid, generator_modelo: gen.modelo, tecnico_ids: ['demo-tecnico'], tecnico_nombres: ['Diego Demo'], cliente_id: gen.owner_id, cliente_nombre: gen.owner_nombre,
        fecha: isoDate(d), estado: 'pendiente', tipo_servicio: tipo, recurrencia_meses: 12, horas_motor: gen.horas_motor, aceite_cambiado: false, filtros_cambiados: false, bujias_cambiadas: false, correa_cambiada: false,
        refrigerante_nivel: 'ok', bateria_estado: 'ok', notas: '', fotos_urls: [], created_at: iso(new Date(d.getTime() - 5 * 864e5)), updated_at: iso(TODAY),
      };
    }
  }

  // Consultas que llegan por el formulario de contacto
  const tiposC = ['compra', 'compra', 'mantenimiento', 'garantia', 'otro'];
  const msgs = { compra: '¿Qué generador me recomiendan para una casa con 2 aires acondicionados y bomba de agua?', mantenimiento: 'Necesito coordinar el service anual de mi equipo.', garantia: 'El equipo no arranca solo cuando se corta la luz, ¿lo cubre la garantía?', otro: '¿Hacen instalaciones en countries de zona norte?' };
  for (let i = 0; i < 75; i++) {
    const nombre = `${pick(R, FIRST)} ${pick(R, LAST)}`;
    const tipo = pick(R, tiposC);
    const d = new Date(2026, int(R, 0, 11), int(R, 1, 28), int(R, 8, 21));
    if (d > TODAY) d.setMonth(int(R, 0, 10));
    fs[`contactos/msg${i}`] = { nombre, email: `consulta${i}@ejemplo.com`, telefono: `11 ${int(R, 2000, 6999)}-${int(R, 1000, 9999)}`, tipo_consulta: tipo, mensaje: msgs[tipo], leido: d < new Date(TODAY.getTime() - 20 * 864e5) || R() < 0.5, created_at: iso(d) };
  }

  // Stock de repuestos e insumos
  const STOCK = [['Aceite 10W-30 (1 L)', 'Lubricantes', 'unidades'], ['Aceite sintético 5W-30 (1 L)', 'Lubricantes', 'unidades'], ['Filtro de aceite residencial', 'Filtros', 'unidades'], ['Filtro de aire 10-22 kVA', 'Filtros', 'unidades'], ['Filtro de aire 24-26 kVA', 'Filtros', 'unidades'], ['Bujía estándar', 'Encendido', 'unidades'], ['Batería 12V 26R', 'Baterías', 'unidades'], ['Batería 12V 24F', 'Baterías', 'unidades'], ['Refrigerante (5 L)', 'Lubricantes', 'bidones'], ['Correa de distribución', 'Repuestos', 'unidades'], ['Transfer automático 100 A', 'Eléctrico', 'unidades'], ['Transfer automático 200 A', 'Eléctrico', 'unidades'], ['Cable 16 mm² (m)', 'Eléctrico', 'metros'], ['Base antivibratoria', 'Instalación', 'unidades'], ['Kit de mantenimiento Programa A', 'Kits', 'kits'], ['Kit de mantenimiento Programa B', 'Kits', 'kits'], ['Cargador de batería', 'Eléctrico', 'unidades'], ['Fusibles 15 A', 'Eléctrico', 'unidades']];
  STOCK.forEach(([nombre, categoria, unidad], i) => {
    const min = int(R, 3, 12);
    fs[`stock/stk${i}`] = { nombre, categoria, unidad, cantidad: R() < 0.2 ? int(R, 0, min - 1) : int(R, min, min * 5), stock_minimo: min, created_at: '2026-01-10T12:00:00.000Z', updated_at: iso(TODAY) };
  });
  return fs;
}

const go = (label, role, path) => ({ label, role, path });

export default {
  appId: 'lared',
  version: 3,
  firestore: build,
  defaultLoginRole: 'cliente',
  users: {
    cliente: { uid: 'demo-cliente', email: 'cliente@demo.lared', displayName: 'Martín Ejemplo' },
    service: { uid: 'demo-tecnico', email: 'tecnico@demo.lared', displayName: 'Diego Demo' },
    admin: { uid: 'demo-admin', email: 'admin@demo.lared', displayName: 'Admin Demo' },
  },
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    extraCss: 'nav.fixed, header.fixed, .fixed.top-0, aside.fixed, .fixed.inset-y-0{top:34px !important}',
    fetchMock: (url) => (url.pathname.includes('upload') ? { url: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#2b2b2b"/><text x="50%" y="50%" fill="#f97316" font-family="sans-serif" font-size="20" text-anchor="middle">Foto demo</text></svg>'), filename: 'demo.webp' } : null),
    roles: [
      { label: 'Visitante', desc: 'Web pública, catálogo y calculadora', role: null, path: '/' },
      { label: 'Cliente', desc: 'Mis equipos, historial y próximos services', role: 'cliente', path: '/cliente' },
      { label: 'Técnico (service)', desc: 'Agenda, completar services con checklist', role: 'service', path: '/service' },
      { label: 'Administración', desc: 'Dashboard, clientes, equipos, stock, mensajes', role: 'admin', path: '/admin' },
    ],
    pimbi: {
      subtitle: 'Te muestro cómo funciona LaRed',
      categories: [
        { name: '¿Qué hace?', intro: 'LaRed es la plataforma de una empresa que vende, instala y hace el service de generadores eléctricos. ¿Qué querés saber?', questions: [
          { q: '¿Para qué sirve?', a: 'Tiene dos caras: una web pública para vender (catálogo, calculadora de potencia, contacto) y un sistema interno que sigue cada equipo instalado durante toda su vida útil: garantía, services, técnicos y repuestos.' },
          { q: '¿Qué es la calculadora?', a: 'El visitante elige los artefactos de su casa o comercio y la calculadora estima la potencia necesaria y le recomienda modelos del catálogo. Convierte una duda técnica en una consulta de venta.', go: go('Probar la calculadora', null, '/calculadora') },
          { q: '¿Cómo es el catálogo?', a: 'Más de 30 modelos con filtros por tipo, potencia y combustible, fichas técnicas completas y modelos destacados. El precio interno solo lo ve administración.', go: go('Ver catálogo', null, '/catalogo') },
          { q: '¿Qué ve un cliente?', a: 'Sus equipos, la línea de tiempo de cada uno (instalación, services, cambios), cuándo vence la garantía y cuándo le toca el próximo service.', go: go('Entrar como cliente', 'cliente', '/cliente') },
        ] },
        { name: 'Paneles', intro: 'Hay tres paneles según el rol: cliente, técnico y administración.', questions: [
          { q: 'Panel del técnico', a: 'Su agenda del día y la semana, la ficha del cliente y un formulario para completar el service con checklist (aceite, filtros, bujías, batería, refrigerante), horas de motor, notas y fotos comprimidas desde el celular.', go: go('Abrir panel técnico', 'service', '/service') },
          { q: 'Dashboard de administración', a: 'Services del mes y del año, pendientes y completados, equipos instalados, garantías por vencer, consultas sin leer y alertas de stock bajo.', go: go('Abrir dashboard', 'admin', '/admin') },
          { q: 'Calendario y asignación', a: 'Un calendario con todos los services, para asignar uno o varios técnicos y reprogramar con un clic.', go: go('Ver calendario', 'admin', '/admin/calendario') },
          { q: 'Equipos y stock', a: 'Cada generador tiene número de serie, dueño, historial de propietarios y estado (en depósito, entregado, con falla). El stock de repuestos avisa cuando algo baja del mínimo.', go: go('Ver equipos', 'admin', '/admin/generadores') },
          { q: 'Mensajes y clientes', a: 'Las consultas de la web llegan clasificadas (compra, mantenimiento, garantía) y cada cliente tiene su ficha con equipos y services.', go: go('Ver mensajes', 'admin', '/admin/mensajes') },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'React 19 con TypeScript y Vite, estilos con Tailwind CSS, animaciones con Framer Motion y GSAP, formularios validados con React Hook Form + Zod y calendario con React Big Calendar. Backend en Firebase (autenticación, Firestore y hosting).' },
          { q: '¿Cómo se manejan los roles?', a: 'Cada usuario tiene un rol (cliente, técnico o admin) y las rutas están protegidas según ese rol. Los permisos además se validan del lado del servidor, no solo en la pantalla.' },
          { q: '¿Cómo se suben las fotos?', a: 'Se comprimen en el navegador a formato WebP antes de subirlas, para que el técnico pueda cargarlas rápido desde el celular aunque tenga mala señal.' },
          { q: '¿Por qué carga tan rápido el catálogo?', a: 'Se precarga en segundo plano cuando el navegador está libre y se guarda en caché: se muestra al instante y se actualiza por detrás.' },
          { q: '¿Y esta demo?', a: 'Es una copia de solo vista con un Firebase simulado en tu navegador y un año de datos inventados. No se conecta a ningún servidor.' },
        ] },
        { name: 'Cómo se pensó', questions: [
          { q: '¿De dónde salió la idea?', a: 'La empresa llevaba los services en planillas y mensajes sueltos, y se perdía el seguimiento de garantías. Se diseñó alrededor de una idea central: cada equipo tiene una historia completa.' },
          { q: '¿Por qué tres roles?', a: 'Porque cada persona necesita ver cosas distintas: el cliente su equipo, el técnico su agenda y la administración todo el negocio. Mostrar solo lo necesario hace que cada pantalla sea simple.' },
          { q: '¿Pensada para celular?', a: 'Sí: el panel técnico se usa en la calle, así que botones grandes, formularios cortos y fotos livianas.' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué ganó la empresa?', a: 'Services recurrentes que no se olvidan (más ingresos por mantenimiento), garantías controladas, técnicos organizados y consultas de venta que llegan con la potencia ya calculada.' },
          { q: '¿Y el cliente final?', a: 'Sabe qué equipo tiene, cuándo le toca el service y puede ver todo lo que se le hizo, sin tener que llamar.' },
        ] },
        { name: 'Problemas resueltos', questions: [
          { q: 'Services que se olvidaban', a: 'Cada service define su recurrencia (6 o 12 meses) y el sistema calcula la próxima fecha y la muestra en el dashboard.' },
          { q: 'Equipos que cambian de dueño', a: 'Se guarda el historial de propietarios de cada generador, así la garantía y los services siguen al equipo.' },
          { q: 'Direcciones mal cargadas', a: 'La dirección se elige con provincias y municipios oficiales (API pública de Georef), así los técnicos llegan sin errores.' },
          { q: 'Precios que no se deben mostrar', a: 'El precio interno se guarda aparte del catálogo público, así nunca llega a la web de ventas.' },
        ] },
      ],
    },
  },
};
