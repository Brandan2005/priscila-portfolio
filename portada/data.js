// Datos de la portada: proyectos, tecnologías y links. Una sola fuente para toda la página.
export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/priscila-brandan-37a40b281/',
  github: 'https://github.com/Brandan2005',
  web: 'https://pmbdesarrolloweb.com.ar',
  repo: 'https://github.com/Brandan2005/priscila-portfolio',
};

// Demos ya publicadas (las demás muestran "Demo en preparación")
export const READY = new Set(['studiobylo', 'lared', 'english', 'produccion', 'bluetti', 'mundogas', 'serviciospmb', 'gestorpmb', 'torija']);

const demo = (s) => `https://priscila-demo-${s}.web.app`;
const code = (folder) => `${LINKS.repo}/tree/main/${folder}`;

export const FEATURED = [
  {
    id: 'studiobylo', name: 'StudioByLo', rubro: 'Estética y belleza', live: true,
    pitch: 'Turnos online con seña para un estudio de uñas y estética que lo usa todos los días.',
    problem: 'Los turnos se daban por WhatsApp y en papel: superposiciones, clientas que no venían y cero números del negocio.',
    bullets: ['Reserva con carrito, profesional y horario libre', 'Seña online con Mercado Pago', 'Panel de empleadas: agenda, notas y bloqueos', 'Dashboard admin con ingresos por mes y año'],
    stack: ['JavaScript', 'Vite', 'Firebase', 'Realtime DB', 'Cloud Functions', 'Express', 'Mercado Pago'],
    demo: demo('studiobylo'), original: 'https://studiobylo.web.app', code: code('StudioByLo-copia'), accent: '#c58b9f',
  },
  {
    id: 'lared', name: 'LaRed Generadores', rubro: 'Energía · venta y service', live: true,
    pitch: 'Web de ventas + sistema que sigue cada generador instalado durante toda su vida útil.',
    problem: 'Services en planillas sueltas, garantías sin control y consultas de venta sin datos técnicos.',
    bullets: ['Catálogo con 30+ modelos y calculadora de potencia', 'Línea de tiempo de cada equipo para el cliente', 'Panel técnico con checklist y fotos desde el celular', 'Admin: calendario, stock, clientes y mensajes'],
    stack: ['React 19', 'TypeScript', 'Tailwind', 'Firestore', 'Zod', 'Framer Motion', 'GSAP'],
    demo: demo('lared'), code: code('LaRed-copia'), accent: '#f97316',
  },
  {
    id: 'english', name: 'PMB English', rubro: 'Educación · idiomas', live: false,
    pitch: 'App para aprender inglés con tus propios libros o con una ruta según tu nivel y tu trabajo.',
    problem: 'Las apps de idiomas no usan el material que la persona ya tiene ni se adaptan a su trabajo.',
    bullets: ['Lee PDFs y fotos de libros (OCR en el dispositivo)', 'IA que corre en el navegador, sin API key', 'Práctica con voz: escuchar y hablar', 'Funciona sin conexión · iPhone y Android con Capacitor'],
    stack: ['React', 'TypeScript', 'Zustand', 'WebLLM', 'Tesseract.js', 'PDF.js', 'Capacitor', 'Firebase'],
    demo: demo('english'), code: code('PaginaIngles-copia'), accent: '#2563eb',
  },
  {
    id: 'produccion', name: 'Control de Producción', rubro: 'Industria · fábrica de cables', live: false,
    pitch: 'Reemplaza un Excel de 2019: cumplimiento por operario, minutos y pesos perdidos, mes a mes.',
    problem: 'El Excel tenía errores de cálculo y no permitía comparar meses ni años.',
    bullets: ['Carga diaria por operario y máquina', '% de cumplimiento según la hora de entrada', 'Minutos y $ perdidos, comparativas anuales', 'Funciona offline (IndexedDB) y exporta a Excel'],
    stack: ['React', 'TypeScript', 'Dexie', 'IndexedDB', 'Recharts', 'ExcelJS', 'Firebase'],
    demo: demo('produccion'), code: code('CalculadoraPapa-copia'), accent: '#0f766e',
  },
];

export const PROJECTS = [
  { id: 'bluetti', name: 'Bluetti ARG', rubro: 'Energía · baterías portátiles', solves: 'Catálogo, comparador y calculadora de autonomía para vender baterías; panel con stock, inventario, clientes, calendario y estadísticas.', stack: ['React', 'TypeScript', 'Tailwind', 'Recharts', 'i18next', 'jsPDF', 'Firebase'], demo: demo('bluetti'), code: code('Baterias-copia'), live: false },
  { id: 'mundogas', name: 'Mundo Gas', rubro: 'Comercio · gas y calefacción', solves: 'Tienda online con consulta por WhatsApp y pago por transferencia, pedidos de service técnico y panel de administración.', stack: ['Astro', 'React', 'TypeScript', 'ExcelJS'], demo: demo('mundogas'), code: code('mundogas-copia'), live: false },
  { id: 'serviciospmb', name: 'PMB Servicios', rubro: 'Servicios · técnico de gas', solves: 'Landing para un gasista matriculado de CABA con pedido de visita, y un CRM con calendario de trabajos y fichas de clientes.', stack: ['React', 'Firebase', 'React Big Calendar', 'GSAP'], demo: demo('serviciospmb'), code: code('ServiciosPMB-copia'), live: false },
  { id: 'gestorpmb', name: 'GestorPMB', rubro: 'Finanzas personales', solves: 'Gastos, ingresos, tarjetas, préstamos, presupuestos, metas de ahorro, lista del súper y reportes anuales en una sola web.', stack: ['JavaScript', 'Vite', 'Chart.js', 'GSAP', 'jsPDF', 'Firebase'], demo: demo('gestorpmb'), code: code('Gestor-pmb-copia'), live: false },
  { id: 'torija', name: 'Torija Propiedades', rubro: 'Inmobiliaria', solves: 'Sitio institucional con intro animada, listado de propiedades con filtros y contacto.', stack: ['React', 'React Router', 'GSAP', 'Vite'], demo: demo('torija'), code: code('torija-copia'), live: false },
  { id: 'pmb', name: 'PMB Desarrollo Web', rubro: 'Marca propia', solves: 'Mi sitio profesional: servicios, portfolio con videos, trayectoria y la promo de mis apps.', stack: ['React', 'TypeScript', 'Framer Motion', 'GSAP', 'Lenis', 'Swiper'], demo: LINKS.web, demoLabel: 'Ver sitio en vivo', live: true },
  { id: 'automatizacion', name: 'Automatización comercial con IA', rubro: 'Automatización · ventas B2B', solves: 'Flujo en Make: detecta leads nuevos en Notion, Gemini redacta el borrador de la propuesta, avisa por Slack y envía el mail aprobado.', stack: ['Make', 'Gemini', 'Notion', 'Gmail', 'Slack'], demo: './automatizacion.html', demoLabel: 'Ver el flujo', live: true },
];

// Tecnologías que aparecen en su código + lo que confirmó que sabe (Java).
// icon: [fuente, nombre] · d = devicon (color), s = simple-icons (monocromo, se tiñe con el color)
export const TECH = [
  { group: 'Frontend', items: [['HTML5', 'd', 'html5/html5-original'], ['CSS3', 'd', 'css3/css3-original'], ['JavaScript', 'd', 'javascript/javascript-original'], ['TypeScript', 'd', 'typescript/typescript-original'], ['React', 'd', 'react/react-original'], ['Vite', 'd', 'vitejs/vitejs-original'], ['Astro', 'd', 'astro/astro-original'], ['Tailwind CSS', 'd', 'tailwindcss/tailwindcss-original'], ['Framer Motion', 'd', 'framermotion/framermotion-original'], ['GSAP', 's', 'greensock', '88CE02'], ['React Router', 's', 'reactrouter', 'CA4245'], ['Zod', 's', 'zod', '3E67B1'], ['Chart.js', 'd', 'chartjs/chartjs-original'], ['i18next', 's', 'i18next', '26A69A']] },
  { group: 'Backend', items: [['Node.js', 'd', 'nodejs/nodejs-original'], ['Express', 's', 'express', '888888'], ['Firebase', 'd', 'firebase/firebase-original'], ['Cloud Functions', 's', 'googlecloud', '4285F4'], ['PHP', 'd', 'php/php-original'], ['Mercado Pago', 's', 'mercadopago', '00B1EA']] },
  { group: 'Bases de datos', items: [['Firestore', 's', 'firebase', 'FFCA28'], ['Realtime DB', 's', 'firebase', 'FFA000'], ['SQLite', 'd', 'sqlite/sqlite-original'], ['IndexedDB · Dexie', 's', 'googlechrome', 'E96E5D']] },
  { group: 'Mobile', items: [['Java', 'd', 'java/java-original'], ['Android', 'd', 'android/android-original'], ['iOS', 'd', 'apple/apple-original'], ['React Native', 'd', 'react/react-original'], ['Expo', 's', 'expo', '888888'], ['Capacitor', 's', 'capacitor', '119EFF']] },
  { group: 'Herramientas', items: [['Git', 'd', 'git/git-original'], ['GitHub', 'd', 'github/github-original'], ['npm', 'd', 'npm/npm-original-wordmark'], ['VS Code', 'd', 'vscode/vscode-original'], ['Firebase Hosting', 's', 'firebase', 'DD2C00'], ['Make', 's', 'make', '6D00CC'], ['Notion', 'd', 'notion/notion-original'], ['Jest', 'd', 'jest/jest-plain']] },
  { group: 'IA', items: [['Claude', 's', 'anthropic', 'D97757'], ['Gemini', 's', 'googlegemini', '8E75B2'], ['ChatGPT', 's', 'openai', '10A37F'], ['WebLLM', 's', 'webassembly', '654FF0'], ['Tesseract OCR', 's', 'opencv', '5C3EE8']] },
];

export const MOBILE = [
  { name: 'Pimbi · gestor de gastos', text: 'Anotás tus gastos hablando y Pimbi ordena cuotas, tarjetas y vencimientos. Funciona sin internet. Publicada en App Store y Google Play.', links: [['App Store', 'https://apps.apple.com/us/app/pimbi-gestor-de-gastos/id6840215049'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.pmb.pimbi']] },
  { name: 'VotAR · elecciones 2027', text: 'Encuesta ciudadana pensada para personas mayores: letra y botones grandes, ingreso por WhatsApp y resultados mes a mes.', links: [] },
];
