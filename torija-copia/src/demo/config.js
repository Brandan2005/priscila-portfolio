// Demo de Torija Propiedades: sitio público sin base de datos (las propiedades salen de src/data/properties.js).
import { PORTFOLIO_URL } from '../../../_shared/demo-data.js';

const go = (label, path) => ({ label, path });

export default {
  appId: 'torija',
  version: 1,
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    extraCss: 'header.site-header{top:34px} #pb-pimbi-btn{left:auto;right:16px} #pb-pimbi-btn .pb-hint{left:auto;right:72px} #pb-pimbi{left:auto;right:16px}',
    pimbi: {
      subtitle: 'Te cuento cómo está hecha esta web',
      categories: [
        { name: '¿Qué hace?', intro: 'Torija Propiedades es el sitio de una inmobiliaria de barrio en CABA. ¿Qué te interesa?', questions: [
          { q: '¿Para qué sirve?', a: 'Presenta la inmobiliaria, muestra las propiedades en venta y alquiler con filtros, y convierte visitas en consultas por formulario o WhatsApp.' },
          { q: '¿Cómo se buscan propiedades?', a: 'Desde el buscador de la portada o en el listado: filtros por operación, tipo, barrio y estado (disponible, reservado), con el total de resultados al instante.', go: go('Ver propiedades', '/propiedades') },
          { q: '¿Qué es la intro animada?', a: 'Una secuencia de entrada breve que presenta la marca la primera vez que alguien entra, y después se omite para no hacer esperar.' },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'React 18 con Vite, React Router para las páginas y GSAP para las animaciones de entrada y los "reveal" al hacer scroll.' },
          { q: '¿Tiene base de datos?', a: 'Por ahora las propiedades viven en un archivo de datos del proyecto, con la estructura lista para pasar a Firebase cuando la inmobiliaria quiera cargarlas desde un panel.' },
        ] },
        { name: 'Cómo se pensó', questions: [
          { q: 'Diseño', a: 'Tipografías editoriales (Fraunces + Archivo) y mucho aire para transmitir confianza, como una revista de arquitectura, pero con la información clave a la vista.' },
          { q: 'Rendimiento', a: 'Imágenes optimizadas, animaciones solo con transform/opacity y páginas livianas para que cargue rápido en el celular.' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué gana la inmobiliaria?', a: 'Una vidriera profesional las 24 horas, consultas ya filtradas por propiedad y una base lista para crecer a un sistema de gestión.' },
        ] },
      ],
    },
  },
};
