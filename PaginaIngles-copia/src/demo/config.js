// Demo de PMB English. Funciona sin cuenta (todo en el navegador); la cuenta de ejemplo trae un año de práctica FICTICIA.
import { rng, int, isoDate, PORTFOLIO_URL } from '../../../_shared/demo-data.js';

function build() {
  const R = rng(99);
  const days = {};
  let xp = 0;
  const today = new Date();
  for (let d = new Date(2026, 0, 5); d <= today; d.setDate(d.getDate() + 1)) {
    if (R() < 0.72) { const n = int(R, 1, 6); days[isoDate(d)] = n; xp += n * int(R, 8, 15); }
  }
  let streak = 0;
  for (let d = new Date(today); days[isoDate(d)]; d.setDate(d.getDate() - 1)) streak++;
  return {
    'users/demo-alumna/data/main': {
      xp, streak, endless: 42, myBooks: {}, lastActive: isoDate(today), days, activeCourse: 'path-B1-adult', skipped: {}, exams: [], levels: [], saved: [],
      profile: { name: 'Sofi', goal: 'work', job: 'general', level: 'B1', books: false, done: true, birth: '1996-04', group: 'adult', interests: ['travel', 'tech'] },
      onboarded: true,
    },
  };
}

const go = (label, path, role) => ({ label, path, role });

export default {
  appId: 'english',
  version: 1,
  firestore: build,
  defaultLoginRole: 'alumna',
  users: { alumna: { uid: 'demo-alumna', email: 'alumna@demo.pmbenglish', displayName: 'Sofi' } },
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    extraCss: '.appbar{top:34px} .rail{top:34px !important;height:calc(100vh - 34px) !important}',
    roles: [
      { label: 'Visitante sin cuenta', desc: 'Empieza de cero: test de nivel y ruta propia', role: null, path: '/' },
      { label: 'Alumna con progreso', desc: 'Cuenta de ejemplo con un año de práctica', role: 'alumna', path: '/' },
    ],
    pimbi: {
      subtitle: 'Te muestro cómo funciona PMB English',
      categories: [
        { name: '¿Qué hace?', intro: 'PMB English es una app para aprender inglés con tus libros o con una ruta según tu nivel, tu trabajo y tus objetivos.', questions: [
          { q: '¿Para qué sirve?', a: 'Arma un camino de lecciones cortas (gramática, vocabulario, sonidos, escuchar, hablar y escribir) según tu nivel y tu trabajo, y te deja practicar con tus propios libros.' },
          { q: '¿Cómo sabe mi nivel?', a: 'Con un test de ubicación al empezar (niveles A1 a C1) y ajustando la ruta según tus errores.', go: go('Hacer el test de nivel', '/nivel') },
          { q: '¿Qué es "Escenas"?', a: 'Situaciones de la vida real (aeropuerto, entrevista, restaurante) para practicar frases útiles con audio.', go: go('Ver escenas', '/escenas') },
          { q: '¿Y la entrevista de trabajo?', a: 'Un simulador de entrevista en inglés según tu rubro, con preguntas típicas y devolución de tus respuestas.', go: go('Probar la entrevista', '/trabajo/entrevista') },
          { q: '¿Cómo uso mis libros?', a: 'Subís un PDF o sacás foto a una página: la app la lee (OCR) en tu dispositivo y arma ejercicios con ese texto. El archivo nunca sale de tu teléfono.' },
        ] },
        { name: 'IA sin servidores', questions: [
          { q: '¿Usa inteligencia artificial?', a: 'Sí, pero corre dentro del navegador con WebAssembly/WebGPU (WebLLM): no hay API keys, no se paga por uso y tus textos no viajan a ningún servidor.' },
          { q: '¿Y si el teléfono no puede?', a: 'Hay un tutor basado en reglas y correcciones gramaticales locales, así todo funciona aunque no se descargue el modelo.' },
          { q: '¿Cómo lee las fotos?', a: 'Con Tesseract (OCR) compilado a WebAssembly, servido desde la propia app para funcionar sin conexión.' },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'React y TypeScript con Vite, Zustand para el estado, PDF.js para libros, Tesseract.js para OCR, WebLLM para IA local, Capacitor para iPhone y Android (voz, notificaciones, anuncios) y Firebase para cuentas y sincronización.' },
          { q: '¿Funciona offline?', a: 'Sí: el dispositivo es la fuente de verdad, guarda al instante y sincroniza cada pocos segundos solo lo que cambió. Si dos dispositivos estudian a la vez, se unen los avances sin perder nada.' },
          { q: 'Seguridad', a: 'Política de contenido estricta (CSP), moderación de textos para menores y cada cuenta solo puede leer sus propios datos.' },
          { q: '¿Y esta demo?', a: 'Copia de solo vista: la cuenta usa un Firebase simulado en tu navegador. Podés usarla sin cuenta igual que la original.' },
        ] },
        { name: 'Cómo se pensó', questions: [
          { q: '¿Por qué con tus libros?', a: 'Mucha gente ya tiene material (del trabajo, del colegio, una novela) y las apps no lo aprovechan. Practicar con lo que te interesa aumenta la constancia.' },
          { q: 'Un solo código, tres plataformas', a: 'Web, iPhone y Android salen del mismo proyecto con Capacitor: menos mantenimiento y las mismas mejoras para todos.' },
          { q: 'Pensada para equipos baratos', a: 'Animaciones en CSS/SVG, carga diferida del lector de PDF y de la IA, y todo lo pesado solo se descarga si se usa.' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué gana quien estudia?', a: 'Una ruta a medida, práctica diaria corta con racha y puntos, y la posibilidad de aprender con el inglés de su propio trabajo.' },
          { q: '¿Y el negocio?', a: 'Casi sin costo de servidor por usuario: la IA y el OCR corren en cada dispositivo, así escalar no encarece el producto.' },
        ] },
      ],
    },
  },
};
