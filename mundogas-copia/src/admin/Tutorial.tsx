import { useEffect, useLayoutEffect, useState } from 'react';

// Tutorial guiado: resalta una parte de la pantalla y explica qué es, paso a paso.
// Cada paso apunta a un elemento con data-tour="...". Si el elemento no está, el paso se saltea.

export interface Paso {
  sel?: string; // valor de data-tour; sin sel, el paso se muestra en el centro
  titulo: string;
  texto: string;
}

export const TUTORIALES: Record<string, Paso[]> = {
  bienvenida: [
    { titulo: 'Bienvenidos al panel de Mundo Gas', texto: 'Acá manejan todo lo del local: clientes, pedidos de la página, ventas, visitas técnicas, el equipo y los precios. Te muestro dónde está cada cosa en un minuto.' },
    { sel: 'nav-resumen', titulo: 'Resumen', texto: 'Una mirada rápida a cómo viene el mes. No se edita nada acá.' },
    { sel: 'nav-consultas', titulo: 'Consultas', texto: 'Los pedidos que llegan desde la página. El número naranja son los que todavía no respondieron.' },
    { sel: 'nav-clientes', titulo: 'Clientes', texto: 'La ficha de cada cliente: qué compró, qué services pidió, cuánto gastó.' },
    { sel: 'nav-servicios', titulo: 'Services y Agenda', texto: 'Las visitas técnicas a domicilio. En Agenda las ven ordenadas por día.' },
    { sel: 'nav-equipo', titulo: 'Equipo', texto: 'Las personas que trabajan y qué días vinieron.' },
    { sel: 'nav-productos', titulo: 'Productos y precios', texto: 'Precios, descuentos, destacados y si cada producto se envía o se retira.' },
    { sel: 'boti', titulo: 'Boti, tu ayudante', texto: 'Si no encontrás algo o no sabés cómo hacerlo, tocá acá y preguntale a Boti. También puede cargar clientes, services o empleados por vos.' },
    { sel: 'tutorial', titulo: 'Ayuda en cada pantalla', texto: 'En cada pantalla está el botón "¿Cómo se usa?" y los signos de pregunta. Tocalos cuando tengas una duda.' },
  ],
  resumen: [
    { sel: 'kpis', titulo: 'Los números del mes', texto: 'Cuánto vendieron, cuántos services terminaron y cuántas consultas faltan responder. Tocá los signos de pregunta para ver qué significa cada uno.' },
    { sel: 'graficos', titulo: 'Visitas y WhatsApp', texto: 'Cuánta gente entró a la página y cuántos tocaron WhatsApp, día por día. Pasá el mouse o el dedo por una barra para ver el número.' },
    { sel: 'mas-vistos', titulo: 'Lo más visto', texto: 'Los productos que más mira la gente. Sirve para saber qué conviene destacar o tener en stock.' },
    { sel: 'agenda-hoy', titulo: 'Agenda de hoy', texto: 'Las visitas técnicas de hoy, con quién va.' },
    { sel: 'sin-responder', titulo: 'Sin responder', texto: 'Las consultas que todavía nadie contestó. Tocá "Ver todas" para responderlas.' },
  ],
  consultas: [
    { sel: 'bandeja', titulo: 'La bandeja', texto: 'Arriba están las pestañas: Nuevas, Respondidas, Concretadas y No concretadas. Empezá siempre por Nuevas.' },
    { sel: 'acciones-consulta', titulo: 'Qué hacer con cada una', texto: 'Responder abre WhatsApp con el cliente. Si compró, tocá "Convertir en venta". Si pidió técnico, "Agendar service". Si no compró, "No se concretó".' },
  ],
  clientes: [
    { sel: 'nuevo-cliente', titulo: 'Cargar un cliente', texto: 'Para alguien que vino al local o llamó. Alcanza con nombre, apellido y teléfono.' },
    { sel: 'buscar', titulo: 'Buscar', texto: 'Escribí el nombre, el apellido o parte del teléfono.' },
    { sel: 'tabla', titulo: 'La lista', texto: 'Tocá un cliente para abrir su ficha con todo: compras, services, garantías y notas.' },
  ],
  ficha: [
    { sel: 'ficha-acciones', titulo: 'Acciones del cliente', texto: 'Escribirle por WhatsApp, registrarle una venta, cargarle un service o editar sus datos.' },
  ],
  ventas: [
    { sel: 'registrar-venta', titulo: 'Registrar una venta', texto: 'Elegís el cliente, buscás los productos por nombre o código, y listo. El precio se completa solo.' },
    { sel: 'kpis', titulo: 'Totales del mes', texto: 'Lo vendido, el ticket promedio y cuánto entró por transferencia.' },
    { sel: 'filtros', titulo: 'Buscar ventas', texto: 'Por cliente o producto, y elegí el mes.' },
  ],
  servicios: [
    { sel: 'nuevo-service', titulo: 'Cargar un service', texto: 'Elegís el cliente, el artefacto, qué le pasa, el día y el técnico.' },
    { sel: 'filtros', titulo: 'Buscar', texto: 'Filtrá por técnico o buscá por cliente o artefacto.' },
    { sel: 'acciones-service', titulo: 'Empezar y terminar', texto: 'Cuando el técnico llega, tocá Empezar. Al terminar, tocá Terminar: queda guardado cuánto tardó. Después completás qué se hizo y si se cobró.' },
  ],
  agenda: [
    { sel: 'semana', titulo: 'La semana', texto: 'Cada columna es un día. Las tarjetas son las visitas, con el color del técnico. Tocá una para cambiarla.' },
    { sel: 'semana-botones', titulo: 'Moverse', texto: 'Pasá de semana o volvé a hoy. Con "Nuevo service" cargás una visita.' },
  ],
  equipo: [
    { sel: 'agregar-persona', titulo: 'Agregar una persona', texto: 'Nombre, teléfono y qué días suele venir. Le asignás un color para la agenda.' },
    { sel: 'calendario', titulo: 'El calendario', texto: 'Cada círculo con iniciales es alguien que vino ese día. Tocá un día para cargarlo.' },
    { sel: 'quien-trabajo', titulo: '¿Quién vino?', texto: 'Marcá a los que trabajaron ese día. El botón "Marcar a los que vienen…" carga de una vez a los que tienen ese día como habitual.' },
    { sel: 'resumen-mes', titulo: 'Resumen del mes', texto: 'Días, horas y services de cada persona en el mes.' },
  ],
  productos: [
    { sel: 'buscar', titulo: 'Buscar el producto', texto: 'Escribí el nombre o el código. Arriba hay pestañas para ver solo los destacados, con descuento, nuevos o de solo retiro.' },
    { sel: 'precio', titulo: 'Precio', texto: 'Si lo dejás vacío se calcula solo. Si escribís un número, queda ese precio.' },
    { sel: 'descuento', titulo: 'Descuento', texto: 'Escribí el porcentaje y tocá Enter. En la página se ve el precio anterior tachado.' },
    { sel: 'botones-tienda', titulo: 'Destacar, nuevo y visible', texto: 'Destacar lo pone en la portada. Nuevo le agrega el cartel. Visible apagado lo esconde de la página.' },
    { sel: 'botones-entrega', titulo: 'Envío e instalación', texto: '"Se envía" o "Solo retiro" según se pueda mandar a domicilio. "Con instalación" avisa que el técnico lo instala.' },
  ],
  ajustes: [
    { sel: 'contacto', titulo: 'Contacto', texto: 'El WhatsApp donde llegan los pedidos, la dirección y el alias para transferencias.' },
    { sel: 'precios', titulo: 'Precios', texto: 'El margen sobre el costo, el IVA y el redondeo. Abajo podés poner un margen distinto para cada rubro.' },
    { sel: 'guardar-ajustes', titulo: 'Guardar', texto: 'No te olvides de tocar Guardar ajustes.' },
    { sel: 'excel', titulo: 'Descargar en Excel', texto: 'Abajo de todo podés bajar la información en Excel: todo junto, o solo services, ventas, clientes o el equipo.' },
  ],
  archivo: [
    { sel: 'archivo', titulo: 'Nada se borra', texto: 'Lo que se archiva queda acá. Si fue por error, tocá Restaurar y vuelve a su lugar.' },
  ],
};

export default function Tutorial() {
  const [pasos, setPasos] = useState<Paso[] | null>(null);
  const [i, setI] = useState(0);
  const [caja, setCaja] = useState<DOMRect | null>(null);

  useEffect(() => {
    const abrir = (e: Event) => {
      // Se puede pedir un tutorial por nombre, o pasar los pasos directamente (Boti lo usa para señalar un botón).
      const det = (e as CustomEvent<string | Paso[]>).detail;
      const lista = (Array.isArray(det) ? det : TUTORIALES[det] ?? []).filter((p) => !p.sel || document.querySelector(`[data-tour="${p.sel}"]`));
      if (lista.length) {
        setPasos(lista);
        setI(0);
      }
    };
    window.addEventListener('mg:tutorial', abrir);
    return () => window.removeEventListener('mg:tutorial', abrir);
  }, []);

  const paso = pasos?.[i];
  useLayoutEffect(() => {
    if (!paso?.sel) return setCaja(null);
    const el = document.querySelector<HTMLElement>(`[data-tour="${paso.sel}"]`);
    if (!el) return setCaja(null);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const medir = () => setCaja(el.getBoundingClientRect());
    medir();
    const t = setTimeout(medir, 400);
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', medir, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', medir);
      window.removeEventListener('scroll', medir, true);
    };
  }, [paso]);

  // Se puede tocar directo lo señalado: cualquier toque fuera del cartel cierra la guía y el toque sigue de largo.
  useEffect(() => {
    if (!pasos) return;
    const fuera = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.a-tour__globo')) setPasos(null);
    };
    document.addEventListener('mousedown', fuera, true);
    return () => document.removeEventListener('mousedown', fuera, true);
  }, [pasos]);

  useEffect(() => {
    if (!pasos) return;
    const teclas = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPasos(null);
      if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, pasos.length - 1));
      if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0));
    };
    document.addEventListener('keydown', teclas);
    return () => document.removeEventListener('keydown', teclas);
  }, [pasos]);

  if (!pasos || !paso) return null;
  const ultimo = i === pasos.length - 1;
  const margen = 8;
  // Globo debajo del elemento, o arriba si no entra.
  const abajo = caja ? caja.bottom + 230 < window.innerHeight : true;
  const estiloGlobo: React.CSSProperties = caja
    ? {
        left: Math.max(12, Math.min(caja.left, window.innerWidth - 372)),
        top: abajo ? caja.bottom + margen + 6 : undefined,
        bottom: abajo ? undefined : window.innerHeight - caja.top + margen + 6,
      }
    : { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' };

  return (
    <div className="a-tour" role="dialog" aria-modal="true" aria-label={paso.titulo}>
      {caja ? (
        <div className="a-tour__foco" style={{ left: caja.left - margen, top: caja.top - margen, width: caja.width + margen * 2, height: caja.height + margen * 2 }} />
      ) : (
        <div className="a-tour__velo" />
      )}
      <div className="a-tour__globo" style={estiloGlobo}>
        <span className="a-sub">Paso {i + 1} de {pasos.length}</span>
        <strong>{paso.titulo}</strong>
        <p>{paso.texto}</p>
        <div className="a-tour__botones">
          <button className="a-btn a-btn--suave a-btn--chico" type="button" onClick={() => setPasos(null)}>Cerrar</button>
          {i > 0 && <button className="a-btn a-btn--chico" type="button" onClick={() => setI(i - 1)}>Anterior</button>}
          <button className="a-btn a-btn--primario a-btn--chico" type="button" onClick={() => (ultimo ? setPasos(null) : setI(i + 1))} autoFocus>
            {ultimo ? 'Entendido' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
