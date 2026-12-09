// Demo de Mundo Gas. La tienda y el panel ya guardan todo en el navegador (src/lib/db.ts) con datos ficticios.
import { PORTFOLIO_URL } from '../../../_shared/demo-data.js';

const go = (label, path, session) => ({ label, path, session });
const ADMIN = { 'mg:sesion': '1' };

export default {
  appId: 'mundogas',
  version: 1,
  demo: {
    portfolioUrl: PORTFOLIO_URL,
    extraCss: '.encabezado{top:34px}',
    roles: [
      { label: 'Visitante', role: null, desc: 'Tienda, catálogo y pedido de service', path: '/', session: { 'mg:sesion': null } },
      { label: 'Panel del local', role: 'admin', desc: 'Resumen, consultas, ventas, services, equipo', path: '/admin/', session: ADMIN },
    ],
    pimbi: {
      subtitle: 'Te muestro cómo funciona Mundo Gas',
      categories: [
        { name: '¿Qué hace?', intro: 'Mundo Gas es un local de repuestos y artefactos de gas que también hace service a domicilio. ¿Qué querés ver?', questions: [
          { q: '¿Para qué sirve?', a: 'Tiene dos lados: una tienda online con más de 3.000 repuestos y artefactos, y un pedido de service técnico. Todo termina en un WhatsApp ya escrito y queda registrado en el panel del local.' },
          { q: '¿Cómo compra un cliente?', a: 'Busca y filtra el catálogo (por artefacto, repuesto, marca o gas), arma "Mi consulta" con varios productos, completa sus datos y se abre WhatsApp con el pedido listo. Paga por transferencia.', go: go('Ver la tienda', '/tienda/') },
          { q: '¿Y el service?', a: 'En la página de service elige marca y artefacto, cuenta la falla y se genera el pedido. En el panel se agenda, se asigna técnico, se cronometra el trabajo y se registra si pagó.', go: go('Ver página de service', '/service/') },
        ] },
        { name: 'Panel', intro: 'El panel está pensado para alguien que no es experto en computación: cada sección explica para qué sirve.', questions: [
          { q: 'Resumen del negocio', a: 'Ventas del mes, services, consultas, visitas por día, clics a WhatsApp, productos más vistos, agenda de hoy y horas del equipo.', go: go('Abrir el panel', '/admin/', ADMIN) },
          { q: 'Consultas → ventas', a: 'Cada consulta de la web llega a una bandeja y con un clic se convierte en venta o en service, sin volver a cargar datos.' },
          { q: 'Clientes con ficha única', a: 'Historial de compras, services con garantía, consultas, deuda y notas de cada cliente en un solo lugar.' },
          { q: 'Boti, el ayudante', a: 'Un asistente dentro del panel que responde cómo viene el negocio, busca personas y abre el formulario correcto. Funciona con palabras clave, sin internet ni costo.' },
          { q: 'Exportar a Excel', a: 'Todo se descarga en Excel por período, con una hoja por tema y totales con fórmulas.' },
        ] },
        { name: 'Tecnologías', questions: [
          { q: '¿Con qué está hecha?', a: 'Astro para la tienda (páginas estáticas muy rápidas, una por producto, buenas para Google) e "islas" de React para lo interactivo. El panel es una app React con TypeScript. ExcelJS para exportar.' },
          { q: '¿Dónde se guardan los datos?', a: 'La capa de datos es asíncrona y por colecciones: hoy guarda en el navegador para la demo y está lista para pasar a Firebase sin tocar las pantallas.' },
          { q: '¿Cómo se calculan los precios?', a: 'A partir de la lista mayorista: costo × margen × IVA, con margen general o por rubro, precios fijos y promos que se mantienen al actualizar la lista.' },
        ] },
        { name: 'Cómo se pensó', questions: [
          { q: 'Para un local de barrio', a: 'El cliente ya compraba por WhatsApp: en vez de forzar un carrito con pago online, la web arma el mensaje perfecto y el local no cambia su forma de vender.' },
          { q: 'Nada se borra', a: 'Todo se archiva y se puede restaurar, para que nadie pierda información por un error.' },
          { q: 'Privacidad', a: 'Aviso de cookies con opción de "solo necesarias" y estadísticas anónimas, solo si la persona acepta.' },
        ] },
        { name: 'Beneficios', questions: [
          { q: '¿Qué ganó el local?', a: 'Un catálogo online de 3.000+ productos sin cargarlos a mano, pedidos ordenados, services con garantía y cobro controlados, y números claros del negocio.' },
        ] },
      ],
    },
  },
};
