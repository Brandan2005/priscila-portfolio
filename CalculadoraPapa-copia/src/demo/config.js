// Demo de Control de Producción (fábrica de cables). Corre en modo local (IndexedDB) con operarios ficticios.
import { PORTFOLIO_URL } from '../../../_shared/demo-data.js';

const go = (label, path) => ({ label, path });

export default {
  appId: 'produccion',
  version: 1,
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    extraCss: 'header.sticky, header.fixed, .sticky.top-0{top:34px !important}',
    pimbi: {
      subtitle: 'Te muestro cómo funciona Control de Producción',
      categories: [
        { name: '¿Qué hace?', intro: 'Esta app reemplazó un Excel de 2019 en una fábrica de cables. ¿Qué querés ver?', questions: [
          { q: '¿Para qué sirve?', a: 'Cada día se carga qué hizo cada operario (pieza, horario, descansos, paradas, piezas buenas y con falla) y la app calcula el % de cumplimiento contra el estándar por hora, y cuántos minutos y pesos se perdieron.' },
          { q: '¿Cómo se carga un día?', a: 'Hay una carga completa y una carga rápida pensada para planta: se elige operario y pieza, y los descansos se descuentan solos según el turno.', go: go('Cargar producción', '/') },
          { q: '¿Qué muestra el dashboard?', a: 'Cumplimiento mes a mes y año contra año, ranking de operarios, procesos con más pérdidas, calidad (piezas con falla) y minutos y $ perdidos.', go: go('Ver dashboard', '/dashboard') },
          { q: '¿Y la asistencia?', a: 'Faltas, vacaciones y días sin producción por operario, con colores como en la planilla original para que nadie tenga que aprender de cero.', go: go('Ver asistencia', '/asistencia') },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'React con TypeScript y Vite, Tailwind CSS, Recharts para gráficos, Motion para animaciones, Dexie (IndexedDB) para funcionar sin internet y ExcelJS para importar y exportar. Tiene tests con Vitest.' },
          { q: '¿Funciona sin internet?', a: 'Sí. La capa de datos tiene dos motores intercambiables: local (en el navegador) o Firestore en tiempo real con caché offline. Las pantallas no cambian según el motor.' },
          { q: '¿Y esta demo?', a: 'Corre en modo local con operarios inventados y registros de ejemplo generados por la propia app.' },
        ] },
        { name: 'Cómo se pensó', questions: [
          { q: 'Primero, auditar el Excel', a: 'Antes de programar se revisó el Excel fórmula por fórmula: se encontraron errores de cálculo y piezas duplicadas, y se definió un modelo de cálculo corregido.' },
          { q: 'Nada se borra', a: 'La información de la empresa no se borra nunca: cada modificación guarda antes una copia de cómo estaba, y lo anulado va a una papelera recuperable.' },
          { q: 'El cálculo según la hora de entrada', a: 'Si alguien entra más tarde, el estándar se ajusta a las horas realmente trabajadas, así el % es justo y comparable.' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué ganó la fábrica?', a: 'Números confiables, comparación mes a mes y año contra año en un clic, y visibilidad de cuánto cuesta cada parada.' },
          { q: 'Problemas que resolvió', a: 'Errores de fórmulas, archivos pesados que se rompían, duplicados por mayúsculas en los nombres y la imposibilidad de ver tendencias.' },
        ] },
      ],
    },
  },
};
