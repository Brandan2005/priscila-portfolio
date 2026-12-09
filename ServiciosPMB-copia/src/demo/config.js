// Demo de PMB Servicios (técnico de gas). Todos los clientes y trabajos son FICTICIOS.
import { rng, pick, int, FIRST, LAST, isoDate, PORTFOLIO_URL } from '../../../_shared/demo-data.js';

const R = rng(4242);
const ARTEFACTOS = ['Estufa', 'Cocina', 'Calefón'];
const MARCAS = ['Orbis', 'Universal', 'Domec', 'Longvie', 'Eskabe'];
const FALLAS = { Estufa: ['El piloto se apaga', 'No enciende el tiro balanceado', 'Llama amarilla', 'Limpieza antes del invierno'], Cocina: ['El horno no mantiene la llama', 'Robinete duro', 'No chispea el encendido'], 'Calefón': ['No enciende al abrir el agua', 'El agua sale tibia', 'Pierde agua'] };
const BARRIOS = ['Palermo', 'Caballito', 'Flores', 'Almagro', 'Villa Crespo', 'Belgrano', 'Floresta', 'Villa del Parque', 'Boedo', 'Colegiales', 'Villa Urquiza', 'Parque Chacabuco'];
const CALLES = ['Rivadavia', 'Corrientes', 'Gaona', 'Avellaneda', 'Nazca', 'Directorio', 'Cabildo', 'Juan B. Justo', 'Acoyte', 'Díaz Vélez'];
const TECNICOS = ['Pablo', 'Matías', 'Leandro'];

function build() {
  const clientes = {};
  const hoy = isoDate(new Date());
  let i = 0;
  for (let d = new Date(2026, 0, 2); d.getFullYear() === 2026; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0) continue;
    const invierno = d.getMonth() >= 4 && d.getMonth() <= 7;
    const n = Math.round(R() * (invierno ? 3.4 : 1.6));
    for (let k = 0; k < n; k++) {
      const art = pick(R, ARTEFACTOS);
      const fecha = isoDate(d);
      const pasado = fecha < hoy;
      const estado = pasado ? (R() < 0.88 ? 'Finalizado' : 'Cancelado') : fecha === hoy ? pick(R, ['Agendado', 'En proceso']) : pick(R, ['Agendado', 'Agendado', 'Pendiente']);
      const monto = pick(R, [28000, 35000, 42000, 55000, 68000, 85000]);
      clientes[`cli${String(i++).padStart(4, '0')}`] = {
        nombre: pick(R, FIRST), apellido: pick(R, LAST), telefono: `11 ${int(R, 2000, 6999)}-${int(R, 1000, 9999)}`,
        direccion: `${pick(R, CALLES)} ${int(R, 100, 5800)}`, zona: pick(R, BARRIOS), tipoArtefacto: art, marca: pick(R, MARCAS),
        desperfecto: pick(R, FALLAS[art]), pedido: R() < 0.5 ? 'Web' : pick(R, ['WhatsApp', 'Teléfono', 'Recomendación']),
        fecha, horario: `${String(int(R, 9, 18)).padStart(2, '0')}:${pick(R, ['00', '30'])}`, observacion: R() < 0.2 ? 'Tocar timbre 3B' : '',
        detalle: estado === 'Finalizado' ? pick(R, ['Cambio de termocupla y regulación', 'Limpieza completa y prueba de CO', 'Cambio de válvula y prueba de pérdidas', 'Service anual']) : '',
        monto: String(monto), senia: R() < 0.4 ? '10000' : '', visita: '15000',
        fechaFinalizacion: estado === 'Finalizado' ? fecha : '', garantia: estado === 'Finalizado' ? '90 días' : '', personalAsignado: pick(R, TECNICOS),
        estado, createdAt: d.getTime() - int(R, 1, 6) * 864e5,
      };
    }
  }
  // Consultas nuevas desde la web, sin agendar
  for (let k = 0; k < 6; k++) {
    const art = pick(R, ARTEFACTOS);
    clientes[`web${k}`] = { nombre: pick(R, FIRST), apellido: pick(R, LAST), telefono: `11 ${int(R, 2000, 6999)}-${int(R, 1000, 9999)}`, direccion: `${pick(R, CALLES)} ${int(R, 100, 5800)}`, zona: pick(R, BARRIOS), tipoArtefacto: art, marca: pick(R, MARCAS), desperfecto: pick(R, FALLAS[art]), pedido: 'Web', fecha: '', horario: '', observacion: '', detalle: '', monto: '', senia: '', visita: '', fechaFinalizacion: '', garantia: '', personalAsignado: '', estado: 'Pendiente', createdAt: Date.now() - k * 36e5 };
  }
  return { clientes };
}

const ADMIN = { pmb_admin: 'true' };
const go = (label, path, session) => ({ label, path, session });

export default {
  appId: 'serviciospmb',
  version: 1,
  rtdb: build,
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    extraCss: 'header.fixed, header.sticky, nav.fixed{top:34px !important}',
    roles: [
      { label: 'Visitante', role: null, desc: 'Landing y pedido de visita técnica', path: '/', session: { pmb_admin: null } },
      { label: 'Administración', role: 'admin', desc: 'Clientes, estados y calendario de trabajos', path: '/admin', session: ADMIN },
    ],
    pimbi: {
      subtitle: 'Te muestro cómo funciona PMB Servicios',
      categories: [
        { name: '¿Qué hace?', intro: 'PMB Servicios es la web de un técnico de gas matriculado en CABA. ¿Qué te muestro?', questions: [
          { q: '¿Para qué sirve?', a: 'Una landing que explica los servicios y genera pedidos de visita, más un panel para organizar cada trabajo: de la consulta a la garantía.' },
          { q: '¿Cómo pide una visita el cliente?', a: 'Completa un formulario corto (artefacto, marca, falla, zona y teléfono). El pedido entra al panel al instante como "Pendiente".', go: go('Ver formulario', '/#contacto') },
        ] },
        { name: 'Panel', questions: [
          { q: 'Lista de clientes y trabajos', a: 'Tabla con búsqueda y filtros por estado (Pendiente, Agendado, En proceso, Finalizado, Cancelado), y una ficha con monto, seña, visita, técnico asignado y garantía.', go: go('Abrir el panel', '/admin', ADMIN) },
          { q: 'Calendario', a: 'Vista mensual y semanal de los trabajos agendados; al tocar un día se ven todas las visitas con horario y dirección.', go: go('Ver calendario', '/admin', ADMIN) },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'React con Vite, Tailwind CSS (con modo oscuro), React Router, React Big Calendar con date-fns, animaciones con GSAP y notificaciones con React Hot Toast. Los datos viven en Firebase Realtime Database.' },
          { q: '¿Por qué tiempo real?', a: 'Para que un pedido nuevo aparezca solo en el panel, sin recargar, mientras el técnico está en la calle.' },
          { q: '¿Y esta demo?', a: 'Es una copia de solo vista: la base se reemplazó por una simulada en tu navegador con un año de trabajos inventados.' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué ganó el técnico?', a: 'Pedidos ordenados en un solo lugar, agenda clara por día, control de señas y cobros, y la garantía de cada trabajo registrada.' },
          { q: 'Problemas que resolvió', a: 'Antes los pedidos llegaban por varios canales y se perdían; ahora todos entran al mismo panel con su estado.' },
        ] },
      ],
    },
  },
};
