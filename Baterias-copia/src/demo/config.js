// Demo de Bluetti ARG (baterías y estaciones de energía). Clientes, series y ventas son FICTICIOS.
import { rng, pick, int, FIRST, LAST, isoDate, PORTFOLIO_URL } from '../../../_shared/demo-data.js';
import { BATTERIES } from '../lib/data';

const R = rng(31337);
const PRICES = { ac180p: 899, ac200pl: 1399, apex300: 3499, rv5: 2299, ep760: 4999, ep2000: 12999, es60: 2799, es125x: 4599, b300k: 1899, b4810: 2499, b500: 3299, b700: 4199, charger1: 349, ems_controller: 299 };
const PLACES = [['Buenos Aires', 'Pilar'], ['Buenos Aires', 'Tigre'], ['Córdoba', 'Córdoba'], ['Santa Fe', 'Rosario'], ['Mendoza', 'Godoy Cruz'], ['Neuquén', 'Neuquén'], ['Ciudad Autónoma de Buenos Aires', 'Palermo'], ['Buenos Aires', 'Mar del Plata'], ['Entre Ríos', 'Paraná'], ['Salta', 'Salta']];
const QUERIES = ['¿Me alcanza para la heladera y un aire durante un corte de 6 horas?', 'Quiero armar un sistema para el motorhome con paneles solares.', 'Necesito respaldo para la oficina: 4 computadoras y el router.', '¿Tienen stock para entrega inmediata?', 'Busco algo para el barco, ¿cuál recomiendan?', '¿Se puede ampliar la capacidad más adelante?'];

function build() {
  const batteries = {};
  BATTERIES.forEach((b) => { batteries[b.id] = { ...b, price: PRICES[b.id] || 499, stock: b.stock || 2 }; delete batteries[b.id].id; });
  const models = BATTERIES.filter((b) => b.category !== 'accesorios');

  const stock_units = {};
  const units = [];
  for (let i = 0; i < 260; i++) {
    const m = pick(R, models);
    const dep = new Date(2026, int(R, 0, 11), int(R, 1, 28));
    const id = `unit${String(i).padStart(4, '0')}`;
    const u = { serialNumber: `BLT${m.id.toUpperCase().slice(0, 4)}${int(R, 100000, 999999)}`, modelId: m.id, status: 'disponible', depositDate: isoDate(dep), certification: 'IRAM / S-Mark', invoiceDate: isoDate(dep), invoiceNumber: `A-0003-${int(R, 10000, 99999)}`, nv: `NV-${int(R, 1000, 9999)}`, updatedAt: dep.toISOString(), notes: '' };
    stock_units[id] = u;
    units.push([id, u, m]);
  }

  const leads = {};
  const statuses = ['pending', 'inprogress', 'delivered', 'delivered', 'delivered', 'cancelled'];
  const today = new Date();
  units.sort((a, b) => a[1].depositDate.localeCompare(b[1].depositDate));
  let free = units.slice();
  for (let i = 0; i < 320; i++) {
    const [prov, city] = pick(R, PLACES);
    const created = new Date(2026, int(R, 0, 11), int(R, 1, 28), int(R, 9, 21));
    if (created > today) created.setMonth(int(R, 0, today.getMonth()));
    const status = pick(R, statuses);
    const m = pick(R, models);
    const firstName = pick(R, FIRST), lastName = pick(R, LAST);
    const lead = { firstName, lastName, city, province: prov, municipality: city, address: `Calle ${int(R, 1, 200)} N° ${int(R, 100, 3000)}`, phone: `11 ${int(R, 2000, 6999)}-${int(R, 1000, 9999)}`, email: `${firstName}.${lastName}${i}@ejemplo.com`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), interestedModel: m.model, query: pick(R, QUERIES), status, createdAt: created.toISOString(), archived: status === 'cancelled' && R() < 0.5 };
    if (status === 'delivered' || status === 'inprogress') {
      const idx = free.findIndex((u) => u[2].id === m.id && u[1].depositDate <= isoDate(created));
      const pickIdx = idx >= 0 ? idx : free.findIndex((u) => u[1].depositDate <= isoDate(created));
      if (pickIdx >= 0) {
        const [uid, u, um] = free.splice(pickIdx, 1)[0];
        const delivery = new Date(created.getTime() + int(R, 2, 15) * 864e5);
        u.status = status === 'delivered' ? 'vendido' : 'reservado';
        u.assignedLeadId = `lead${i}`;
        if (status === 'delivered') u.soldAt = delivery.toISOString();
        const years = um.category === 'casa' || um.category === 'industrial' ? 5 : 2;
        lead.orders = [{ id: `ord${i}`, stockUnitId: uid, serialNumber: u.serialNumber, model: um.model, orderNumber: `OV-${2026}${String(i).padStart(4, '0')}`, soldPrice: (PRICES[um.id] || 999) * int(R, 1300, 1450), deliveryDate: isoDate(delivery), warrantyStart: isoDate(delivery), warrantyYears: years, warrantyEnd: isoDate(new Date(delivery.getTime() + years * 365 * 864e5)), status, createdAt: created.toISOString() }];
      }
    }
    leads[`lead${i}`] = lead;
  }
  // algunas unidades en tránsito desde el exterior y en garantía
  free.slice(0, 12).forEach(([, u], k) => { u.status = k < 8 ? 'exterior' : 'garantia'; if (k < 8) u.seniaUSD = int(R, 200, 900); });
  return { batteries, stock_units, leads };
}

const go = (label, role, path, session) => ({ label, role, path, session });

export default {
  appId: 'bluetti',
  version: 1,
  rtdb: build,
  defaultLoginRole: 'admin',
  users: { admin: { uid: 'demo-admin', email: 'admin@demo.bluetti', displayName: 'Admin Demo' } },
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    extraCss: 'nav.fixed, header.fixed, nav.sticky{top:34px !important}',
    roles: [
      { label: 'Visitante', desc: 'Catálogo, comparador y calculadora', role: null, path: '/' },
      { label: 'Gestión interna', desc: 'Stock, inventario, clientes, calendario y estadísticas', role: 'admin', path: '/gestion-interna' },
    ],
    pimbi: {
      subtitle: 'Te muestro cómo funciona Bluetti ARG',
      categories: [
        { name: '¿Qué hace?', intro: 'Bluetti ARG es la web del distribuidor oficial de las baterías Bluetti en Argentina. ¿Qué te muestro?', questions: [
          { q: '¿Para qué sirve?', a: 'Vende estaciones de energía y baterías para casas, empresas, barcos y motorhomes, y tiene un sistema interno para seguir cada unidad desde que llega hasta que termina su garantía.' },
          { q: '¿Qué es la calculadora?', a: 'Elegís qué querés alimentar (heladera, aire, computadoras…) y cuántas horas, y te dice qué modelo conviene, con gráficos de autonomía y opciones de instalación.', go: go('Probar la calculadora', null, '/calculadora') },
          { q: '¿Cómo se comparan modelos?', a: 'Un comparador lado a lado con capacidad, potencia, ciclos de vida, peso y qué artefactos soporta cada uno.', go: go('Ver catálogo', null, '/') },
        ] },
        { name: 'Paneles', intro: 'La gestión interna tiene varias pestañas.', questions: [
          { q: 'Stock por número de serie', a: 'Cada unidad tiene serie, factura, fecha de depósito y estado: disponible, reservada, vendida, en garantía o en tránsito desde el exterior.', go: go('Abrir gestión interna', 'admin', '/gestion-interna') },
          { q: 'Clientes y ventas', a: 'Las consultas de la web llegan como clientes potenciales; al vender se asigna una unidad, se congela el precio y se calcula la garantía automáticamente.' },
          { q: 'Inventario y precios', a: 'Precios en dólares con la cotización del día (oficial, blue, MEP y CCL), stock por modelo y opción de ocultar productos del catálogo.' },
          { q: 'Estadísticas y calendario', a: 'Ventas por mes y por modelo, entregas programadas en un calendario y exportación a PDF.' },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'React con TypeScript y Vite, Tailwind CSS, Framer Motion, Recharts para los gráficos, i18next para idiomas, jsPDF para reportes y Firebase (Realtime Database y Auth).' },
          { q: '¿De dónde sale el dólar?', a: 'De una API pública de cotizaciones, para que los precios en pesos estén siempre al día sin tocarlos a mano.' },
          { q: '¿Y esta demo?', a: 'Copia de solo vista con una base simulada en tu navegador: 260 unidades, 320 consultas y ventas inventadas de todo 2026.' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué ganó el negocio?', a: 'Saber en todo momento qué unidad está dónde, garantías calculadas sin errores, precios actualizados con el dólar y consultas que llegan con el modelo de interés.' },
          { q: 'Problemas que resolvió', a: 'Antes el stock se seguía en planillas y se vendían unidades que ya estaban reservadas; ahora cada serie tiene un solo estado.' },
        ] },
      ],
    },
  },
};
