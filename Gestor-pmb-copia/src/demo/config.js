// Demo de GestorPMB (finanzas personales). Usuario, montos y movimientos son FICTICIOS.
import { rng, pick, int, PORTFOLIO_URL } from '../../../_shared/demo-data.js';

const R = rng(1984);
const UID = 'demo-user';
const GASTOS = [['cat_super', ['Supermercado', 'Verdulería', 'Almacén', 'Carnicería'], 8000, 65000], ['cat_transporte', ['SUBE', 'Nafta', 'Uber', 'Peaje'], 2500, 45000], ['cat_ocio', ['Cine', 'Salida con amigas', 'Recital'], 6000, 40000], ['cat_servicios', ['Luz', 'Gas', 'Internet', 'Celular', 'Expensas'], 12000, 95000], ['cat_salud', ['Farmacia', 'Prepaga', 'Dentista'], 5000, 120000], ['cat_ropa', ['Zapatillas', 'Ropa de invierno', 'Remeras'], 15000, 120000], ['cat_educacion', ['Curso online', 'Libros'], 10000, 80000], ['cat_restaurante', ['Delivery', 'Café', 'Pizza con amigos'], 5000, 35000], ['cat_viajes', ['Escapada fin de semana', 'Pasajes'], 60000, 350000], ['cat_varios', ['Regalo', 'Ferretería', 'Mascota'], 4000, 50000]];

function build() {
  const tx = {};
  let n = 0;
  const add = (o) => { tx[`tx${String(n++).padStart(5, '0')}`] = o; };
  const today = new Date();
  for (let m = 0; m < 12; m++) {
    const d0 = new Date(2026, m, 1);
    if (d0 > today) break;
    const ajuste = 1 + m * 0.025; // inflación mensual aproximada
    add({ tipo: 'ingreso', Monto: Math.round(1450000 * ajuste), fecha: new Date(2026, m, 5).getTime(), id_categoria: 'cat_sueldo', metodo_pago: 'banks', descripcion: 'Sueldo', isInstallment: false, creadoEn: new Date(2026, m, 5).getTime() });
    if (R() < 0.7) add({ tipo: 'ingreso', Monto: int(R, 150000, 480000), fecha: new Date(2026, m, int(R, 8, 26)).getTime(), id_categoria: 'cat_honorarios', metodo_pago: 'mp', descripcion: 'Proyecto freelance', isInstallment: false, creadoEn: Date.now() });
    const count = int(R, 34, 52);
    for (let k = 0; k < count; k++) {
      const day = new Date(2026, m, int(R, 1, 28), int(R, 8, 22));
      if (day > today) continue;
      const [cat, descs, min, max] = pick(R, GASTOS);
      const monto = Math.round((min + R() * (max - min)) * ajuste / 10) * 10;
      const credit = R() < 0.18;
      const t = { tipo: 'egreso', Monto: monto, fecha: day.getTime(), id_categoria: cat, metodo_pago: credit ? 'credit' : pick(R, ['cash', 'mp', 'mp', 'banks']), descripcion: pick(R, descs), isInstallment: credit, creadoEn: day.getTime() };
      if (credit) { const cuotas = pick(R, [1, 3, 6, 12]); t.installmentData = { banco: pick(R, ['Visa Banco Demo', 'Mastercard Demo']), cuotas_totales: cuotas, cuota_actual: Math.min(cuotas, int(R, 1, cuotas)), valor_cuota: Math.round(monto / cuotas) }; }
      add(t);
    }
  }
  const user = {
    profile: { firstName: 'Lucía', lastName: 'Ejemplo', email: 'lucia@demo.gestorpmb', photoURL: '', createdAt: new Date(2026, 0, 2).getTime() },
    settings: { activeWidgets: ['w-dolar-tarjeta', 'w-dolar-blue', 'w-saldo-total', 'w-ingreso-mensual', 'w-gasto-mensual', 'w-suscripciones-total'], currencyPreference: 'ARS' },
    balances: { cash: 85000, mp: 412000, banks: 1260000, total: 1757000 },
    transactions: tx,
    creditCards: {
      cc1: { Nombre: 'Visa principal', banco: 'Banco Demo', marca: 'visa', ultimos4: '4821', limite_total: 3500000, fecha_vencimiento: 24, consumo_actual: 684000, tna_financiacion: 1.1, creadoEn: new Date(2026, 0, 3).getTime() },
      cc2: { Nombre: 'Master compras', banco: 'Banco Ejemplo', marca: 'mastercard', ultimos4: '1290', limite_total: 1800000, fecha_vencimiento: 12, consumo_actual: 231500, tna_financiacion: 1.25, creadoEn: new Date(2026, 1, 10).getTime() },
    },
    loans: { l1: { descripcion: 'Préstamo personal', banco: 'Banco Demo', capital_inicial: 2000000, saldo_pendiente: 1180000, tna: 0.62, proximaFechaPago: new Date(2026, 11, 15).getTime(), creadoEn: new Date(2026, 2, 1).getTime() } },
    subscriptions: Object.fromEntries([['netflix', 9.99], ['spotify', 4.99], ['icloud', 2.99], ['chatgpt', 20], ['youtube', 5.99]].map(([id, usd], i) => [`sub${i}`, { Nombre: id, costo_usd: usd, dia_vencimiento: 5 + i * 4, serviceId: id, customName: '', costUSD: usd, currency: 'USD', tarjeta_id: 'cc1', createdAt: new Date(2026, 0, 4).getTime() }])),
    savingsGoals: {
      g1: { Nombre_meta: 'Vacaciones en el sur', monto_objetivo: 2500000, monto_actual: 1640000, fecha_limite: new Date(2027, 0, 15).getTime(), creadoEn: new Date(2026, 1, 1).getTime() },
      g2: { Nombre_meta: 'Notebook nueva', monto_objetivo: 1900000, monto_actual: 720000, fecha_limite: new Date(2027, 2, 1).getTime(), creadoEn: new Date(2026, 4, 1).getTime() },
      g3: { Nombre_meta: 'Fondo de emergencia', monto_objetivo: 3000000, monto_actual: 3000000, fecha_limite: null, creadoEn: new Date(2026, 0, 10).getTime() },
    },
    supermarket: { history: {}, products: Object.fromEntries(['Leche entera 1 L', 'Yerba 1 kg', 'Aceite girasol 1,5 L', 'Pan lactal', 'Café molido 500 g', 'Arroz 1 kg', 'Fideos 500 g', 'Detergente 750 ml'].map((nombre, i) => [`p${i}`, { nombre, historial_precios: Object.fromEntries(Array.from({ length: 10 }, (_, k) => [`h${k}`, { comercio: pick(R, ['Súper del barrio', 'Mayorista', 'Hiper', 'Almacén']), precio: Math.round((1200 + i * 900) * (1 + k * 0.03) * (0.9 + R() * 0.2)), fecha: new Date(2026, k, int(R, 1, 28)).getTime() }])) }])) },
    investments: {},
    budgets: { cat_super: 420000, cat_restaurante: 120000, cat_transporte: 160000, cat_ocio: 100000, cat_ropa: 150000, cat_servicios: 260000 },
    wishlist: {
      w1: { producto: 'Notebook 14" 16 GB', precio: 1900000, url: '', envio_gratis: true, permite_cuotas: true, descuentos: '10% con transferencia', garantia: '1 año', pros: 'Liviana, buena batería', contras: 'Pocos puertos', metaId: 'g2', creadoEn: new Date(2026, 4, 1).getTime() },
      w2: { producto: 'Bicicleta urbana', precio: 650000, url: '', envio_gratis: false, permite_cuotas: true, descuentos: '', garantia: '6 meses', pros: 'Para ir al trabajo', contras: 'Hay que guardarla', metaId: null, creadoEn: new Date(2026, 7, 12).getTime() },
    },
  };
  return { users: { [UID]: user } };
}

const go = (label, role, path) => ({ label, role, path });

export default {
  appId: 'gestorpmb',
  version: 1,
  rtdb: build,
  defaultLoginRole: 'usuario',
  users: { usuario: { uid: UID, email: 'lucia@demo.gestorpmb', displayName: 'Lucía Ejemplo' } },
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    roles: [
      { label: 'Visitante', desc: 'Landing pública', role: null, path: '/' },
      { label: 'Usuaria con datos', desc: 'Dashboard, movimientos, tarjetas, metas y reportes', role: 'usuario', path: '/dashboard' },
    ],
    pimbi: {
      subtitle: 'Te muestro cómo funciona GestorPMB',
      categories: [
        { name: '¿Qué hace?', intro: 'GestorPMB es una web para ordenar las finanzas personales, pensada para la economía argentina. ¿Qué te muestro?', questions: [
          { q: '¿Para qué sirve?', a: 'Junta en un solo lugar ingresos, gastos, tarjetas con cuotas, préstamos, suscripciones en dólares, presupuestos por categoría, metas de ahorro y precios del súper.' },
          { q: '¿Qué muestra el dashboard?', a: 'Saldo total por cuenta, ingresos y gastos del mes, dólar tarjeta y blue del día, y widgets que cada persona elige.', go: go('Abrir el dashboard', 'usuario', '/dashboard') },
          { q: '¿Y los reportes anuales?', a: 'Gráficos de todo el año: en qué se gastó por mes y por categoría, cuánto se ahorró y cómo evolucionaron los ingresos.', go: go('Ver reportes', 'usuario', '/analysis/reports') },
        ] },
        { name: 'Secciones', questions: [
          { q: 'Tarjetas y cuotas', a: 'Cada tarjeta guarda solo los últimos 4 dígitos, día de cierre y consumo. Los gastos en cuotas se proyectan mes a mes y se simula el costo de pagar el mínimo.', go: go('Ver tarjetas', 'usuario', '/finance/cards') },
          { q: 'Suscripciones en dólares', a: 'Netflix, Spotify, iCloud y otras se cargan en USD y se convierten con el dólar tarjeta del día para saber cuánto cuestan de verdad.', go: go('Ver suscripciones', 'usuario', '/finance/subscriptions') },
          { q: 'Presupuestos y metas', a: 'Límite por categoría con aviso al acercarse, y metas de ahorro con progreso; un deseo de la lista puede convertirse en meta.', go: go('Ver presupuesto', 'usuario', '/analysis/budget') },
          { q: 'Precios del súper', a: 'Historial de precios por producto y comercio, para ver dónde conviene comprar y cuánto subió cada cosa.', go: go('Ver precios', 'usuario', '/household/prices') },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'JavaScript sin framework con Vite: un router propio con History API, un store reactivo mínimo y módulos por pantalla. Tailwind CSS, Chart.js para gráficos, GSAP para animaciones, jsPDF para exportar y Firebase (Auth con Google y Realtime Database).' },
          { q: '¿De dónde salen las cotizaciones?', a: 'De APIs públicas de dólar y cripto, con una caché de un minuto para no repetir pedidos entre pantallas.' },
          { q: 'Seguridad de los datos', a: 'Cada usuario solo puede leer y escribir sus propios datos, y las tarjetas nunca guardan el número completo.' },
          { q: '¿Y esta demo?', a: 'Copia de solo vista con una base simulada en tu navegador y un año de movimientos inventados.' },
        ] },
        { name: 'Cómo se pensó', questions: [
          { q: '¿Por qué sin framework?', a: 'Para aprender a fondo cómo funciona un router, un store y la reactividad, y lograr una app muy liviana. Fue la base de lo que después se convirtió en Pimbi, la app móvil.' },
          { q: 'Para Argentina', a: 'Cuotas, varios tipos de dólar, inflación mensual y Mercado Pago como cuenta: problemas que las apps extranjeras no resuelven.' },
        ] },
      ],
    },
  },
};
