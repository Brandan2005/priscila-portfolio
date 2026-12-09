// Boti PMB: el ayudante del panel.
// Responde con datos reales (visitas, ventas, agenda...), explica dónde está cada cosa y GUÍA:
// abre el formulario correcto, abre la ficha de una persona o lleva al producto y señala el botón.
// Los datos los completa siempre la persona. Funciona sin internet ni servicios pagos: reconoce palabras clave.

import { hoy, leerStats, listar } from '../../lib/db';
import { normalizar, pesos, type ProductoBase } from '../../lib/precios';
import type { Cliente, Servicio } from '../../lib/tipos';
import { cargarCatalogo } from '../../islands/cargarCatalogo';
import { coincide, duracion, fechaLarga, haceDias } from '../ui';
import type { Paso } from '../Tutorial';

// ---- Tipos -----------------------------------------------------------------

export interface Boton {
  texto: string;
  valor?: string; // lo que se "dice" al tocarlo (si falta, el texto)
  ir?: string; // pantalla del panel a abrir
  guia?: string | Paso[]; // tutorial por nombre, o pasos que señalan un botón
}
export interface Mensaje {
  de: 'boti' | 'yo';
  texto: string;
  botones?: Boton[];
  accion?: Boton; // se ejecuta sola al llegar el mensaje (abrir un formulario o una ficha, señalar algo)
}
export interface Estado {
  ruta: string;
}

const b = (texto: string, extra: Partial<Boton> = {}): Boton => ({ texto, ...extra });
const msg = (texto: string, botones?: Boton[], accion?: Boton): Mensaje => ({ de: 'boti', texto, botones, accion });
const senalar = (sel: string, titulo: string, texto: string): Paso[] => [{ sel, titulo, texto }];

// ---- Textos ------------------------------------------------------------------

export const PRESENTACION =
  'Hola, soy Boti, el ayudante de PMB, la empresa que hizo esta página. Estoy integrado al panel para ayudarte: te digo cómo viene el negocio, busco clientes, te llevo a donde necesitás y te muestro qué tocar. Podés escribirme o tocar el micrófono y dictarme.';

export const SUGERENCIAS: Boton[] = [
  b('¿Cómo me fue hoy?'),
  b('Buscar un cliente'),
  b('Agregar un cliente'),
  b('Agendar un service'),
  b('Destacar un producto'),
  b('Mostrame cómo funciona el panel'),
];

const AYUDA_TEMAS: { rx: RegExp; texto: string; ir?: string; guia?: string }[] = [
  { rx: /excel|descarg|export|planilla|backup|copia de seguridad|bajar (la|toda la) informacion/, texto: 'En Ajustes, abajo de todo, está "Descargar en Excel". Elegís qué querés (todo, solo services, solo ventas, clientes, equipo, productos...) y el período. Cada tema sale en su propia hoja, con totales.', ir: '#/ajustes', guia: 'excel' },
  { rx: /whats?app|numero de (whats|telefono)|telefono del local|celular del local/, texto: 'El número de WhatsApp donde llegan los pedidos se cambia en Ajustes, arriba de todo. Escribilo con 549 y el código de área, sin espacios, y tocá Guardar ajustes.', ir: '#/ajustes', guia: 'ajustes' },
  { rx: /margen|ganancia|iva|redonde/, texto: 'El margen y el IVA están en Ajustes, en el recuadro Precios. Con eso se calculan solos todos los precios. También hay un margen distinto por rubro.', ir: '#/ajustes', guia: 'ajustes' },
  { rx: /alias|cbu|transferencia/, texto: 'El alias para transferencias se carga en Ajustes, en Contacto.', ir: '#/ajustes' },
  { rx: /direccion del local|horario|zona de envio/, texto: 'La dirección del local y la zona de envíos están en Ajustes, en Contacto.', ir: '#/ajustes' },
  { rx: /recuper|restaur|archiv|borre|elimine|se borro/, texto: 'En el panel no se borra nada: se archiva. Lo archivado está en Archivo, y con Restaurar vuelve a su lugar.', ir: '#/archivo', guia: 'archivo' },
  { rx: /cronometro|cuanto tardo|tiempo de trabajo|empezar|terminar/, texto: 'En Services, cuando el técnico llega tocá Empezar, y cuando termina, Terminar. Se guarda cuánto tardó.', ir: '#/servicios', guia: 'servicios' },
  { rx: /garantia/, texto: 'Cada service tiene días de garantía (90 por defecto). En la ficha del cliente, pestaña Services, dice "En garantía hasta..." mientras está vigente.', ir: '#/servicios' },
  { rx: /foto|imagen|imagenes/, texto: 'Las imágenes de los productos las carga PMB, así no hace falta pagar un servidor de imágenes. Si quieren fotos reales, mándenselas a PMB.' },
  { rx: /destac/, texto: 'Para destacar un producto en la portada, en Productos y precios buscalo y tocá Destacar. Si me decís el nombre, te llevo directo.', ir: '#/productos', guia: 'productos' },
  { rx: /descuento|promo|oferta/, texto: 'Los descuentos van en Productos y precios, columna Descuento: escribís el porcentaje y Enter. Si me decís el producto, te llevo directo.', ir: '#/productos', guia: 'productos' },
  { rx: /envio|retiro|instalacion|tamano/, texto: 'En Productos y precios, columna Entrega, están los botones "Se envía / Solo retiro" y "Con instalación".', ir: '#/productos', guia: 'productos' },
  { rx: /precio/, texto: 'Los precios se calculan solos con el margen de Ajustes. Para fijar uno a mano, en Productos y precios escribilo en la columna Precio.', ir: '#/productos', guia: 'productos' },
  { rx: /contrasena|clave|usuario|entrar al panel/, texto: 'Ahora el panel usa una contraseña de prueba. Cuando se conecte la base de datos, PMB arma usuarios con mail y contraseña para cada persona.' },
  { rx: /tienda|pagina web|ver la pagina/, texto: 'La página que ven los clientes se abre con "Ver la tienda", abajo a la izquierda del menú.' },
  { rx: /agenda|calendario de visitas/, texto: 'En Agenda ves las visitas de la semana, una columna por día, con el color de cada técnico.', ir: '#/agenda', guia: 'agenda' },
  { rx: /equipo|emplead|tecnic|jornada|asistencia/, texto: 'En Equipo agregás personas, marcás qué días vino cada una y ves el resumen del mes.', ir: '#/equipo', guia: 'equipo' },
  { rx: /consulta|pedido/, texto: 'Los pedidos que llegan desde la página están en Consultas. Desde ahí los respondés y los convertís en venta o en service.', ir: '#/consultas', guia: 'consultas' },
  { rx: /venta/, texto: 'En Ventas registrás lo que se vendió y ves los totales del mes.', ir: '#/ventas', guia: 'ventas' },
  { rx: /cliente|ficha/, texto: 'En Clientes está la lista; tocando uno abrís su ficha con compras, services y consultas. Si me decís el nombre o el teléfono, te la abro.', ir: '#/clientes', guia: 'clientes' },
  { rx: /resumen|estadistic|numeros/, texto: 'El Resumen muestra cómo viene el mes: ventas, visitas, consultas y la agenda de hoy.', ir: '#/resumen', guia: 'resumen' },
];

const DIAS_N: Record<string, number> = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
const PALABRAS_VACIAS = new Set(('quiero necesito podes podrias por favor favor me te le la el los las de del al a un una unos unas y o que con para en es se llama ' +
  'cliente clienta clientes persona datos dato ficha perfil editar edita editame modificar modifica cambiar cambia cambiale actualizar corregir ' +
  'buscar busca buscame ver mostrame mostra abrir abri abrime encontrar encontra donde esta ir llevame tecnico tecnica empleado empleada ' +
  'telefono celular direccion email mail nombre apellido nota notas su sus numero archivar archiva borrar borra eliminar elimina sacar ' +
  'agendar agenda agendame service servicio visita turno arreglo reparacion registrar registra venta vendi vendimos nueva nuevo cargar carga ' +
  'anotar hice estufa calefactor calefon termotanque cocina horno instalacion otro producto productos precio descuento promo promocion oferta ' +
  'porciento por ciento destacar destaca destacame ocultar oculta esconder poner ponele pone agregar quitar sacale saca marcar marca como solo ' +
  'retiro local envio enviar incluye sin fijar subir bajar tienda pagina categoria rubro dale hay existe tenemos tengo quien').split(' '));

// ---- Utilidades --------------------------------------------------------------

const dia = (offset: number) => {
  const d = new Date(hoy() + 'T12:00:00');
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function periodo(t: string, porDefecto: 'hoy' | 'mes'): { desde: string; hasta: string; nombre: string } {
  const h = hoy();
  const m = t.match(/ultimos? (\d+) dias/);
  if (m) return { desde: dia(-(+m[1] - 1)), hasta: h, nombre: `los últimos ${m[1]} días` };
  if (/anteayer/.test(t)) return { desde: dia(-2), hasta: dia(-2), nombre: 'anteayer' };
  if (/ayer/.test(t)) return { desde: dia(-1), hasta: dia(-1), nombre: 'ayer' };
  if (/semana pasada/.test(t)) return { desde: dia(-13), hasta: dia(-7), nombre: 'la semana pasada' };
  if (/semana/.test(t)) return { desde: dia(-6), hasta: h, nombre: 'los últimos 7 días' };
  if (/mes pasado/.test(t)) {
    const d = new Date();
    d.setDate(0);
    const fin = d.toISOString().slice(0, 10);
    return { desde: fin.slice(0, 8) + '01', hasta: fin, nombre: 'el mes pasado' };
  }
  if (/mes/.test(t)) return { desde: h.slice(0, 8) + '01', hasta: h, nombre: 'este mes' };
  for (const [nom, n] of Object.entries(DIAS_N)) {
    if (new RegExp(`\\b${nom}\\b`).test(t)) {
      const atras = (new Date().getDay() - n + 7) % 7;
      const f = dia(-atras);
      return { desde: f, hasta: f, nombre: atras === 0 ? 'hoy' : `el ${fechaLarga(f)}` };
    }
  }
  if (/hoy/.test(t) || porDefecto === 'hoy') return { desde: h, hasta: h, nombre: 'hoy' };
  return { desde: h.slice(0, 8) + '01', hasta: h, nombre: 'este mes' };
}

function leerFecha(n: string): string | null {
  if (/pasado manana/.test(n)) return dia(2);
  if (/manana/.test(n)) return dia(1);
  if (/hoy/.test(n)) return hoy();
  for (const [nom, d] of Object.entries(DIAS_N)) {
    if (new RegExp(`\\b${nom}\\b`).test(n)) return dia((d - new Date().getDay() + 7) % 7 || 7);
  }
  return null;
}

const telefono = (t: string) => t.match(/(\+?\d[\d\s-]{5,}\d)/)?.[1].trim() ?? '';
const palabrasUtiles = (t: string) =>
  normalizar(t).replace(/(\+?\d[\d\s-]{5,}\d)/g, ' ').split(/[^a-zñ0-9]+/).filter((w) => w && !PALABRAS_VACIAS.has(w) && !/^\d{1,2}$/.test(w));

async function buscarClientes(t: string): Promise<Cliente[]> {
  const clientes = await listar('clientes');
  const tel = telefono(t);
  if (tel) return clientes.filter((c) => coincide(c.telefono, tel));
  const ws = palabrasUtiles(t);
  if (!ws.length) return [];
  return clientes.filter((c) => coincide(`${c.nombre} ${c.apellido} ${c.direccion ?? ''} ${c.localidad ?? ''}`, ws.join(' ')));
}
const nombreTel = (c: Cliente) => `${c.nombre} ${c.apellido}${c.telefono ? `, ${c.telefono}` : ''}`;

async function buscarProductos(t: string): Promise<ProductoBase[]> {
  // En productos los números importan ("80 litros"), salvo los porcentajes ("15% de descuento").
  const ws = normalizar(t).replace(/\d+\s*(%|por ?ciento)/g, ' ').split(/[^a-zñ0-9-]+/).filter((w) => w && !PALABRAS_VACIAS.has(w));
  if (!ws.length) return [];
  return (await cargarCatalogo()).filter((p) => coincide(`${p.n} ${p.c} ${p.u} ${p.k}`, ws.join(' ')));
}

// ---- Guías: abrir el formulario, abrir una ficha o señalar un botón ----------

/** Abre un formulario de service o venta: si nombró al cliente, ya viene elegido. */
async function abrirFormularioConCliente(texto: string, que: 'servicios' | 'ventas'): Promise<Mensaje> {
  const nombre = que === 'servicios' ? 'el service' : 'la venta';
  const pasos = que === 'servicios'
    ? 'Elegí el artefacto, escribí qué le pasa, el día y quién va, y tocá "Cargar service".'
    : 'Buscá los productos por nombre o código, elegí cómo pagó y tocá "Registrar venta".';
  const r = palabrasUtiles(texto).length || telefono(texto) ? await buscarClientes(texto) : [];
  if (r.length === 1) return msg(`Te abrí ${nombre} de ${r[0].nombre} ${r[0].apellido}. ${pasos}`, undefined, b('abrir', { ir: `#/${que}/nuevo/${r[0].id}` }));
  if (r.length > 1)
    return msg(`Encontré ${r.length} clientes. ¿Para cuál es?`, [
      ...r.slice(0, 8).map((c) => b(nombreTel(c), { ir: `#/${que}/nuevo/${c.id}` })),
      b('Es otro cliente', { ir: `#/${que}/nuevo` }),
    ]);
  return msg(`Te abrí el formulario de ${que === 'servicios' ? 'service' : 'venta'}. Primero buscá al cliente por nombre o teléfono (si no está, tocá "Nuevo"). ${pasos}`, undefined, b('abrir', { ir: `#/${que}/nuevo` }));
}

type AccionProducto = 'descuento' | 'precio' | 'destacar' | 'nuevo' | 'ocultar' | 'entrega';
const DONDE: Record<AccionProducto, { sel: string; boton: string }> = {
  descuento: { sel: 'descuento', boton: 'Escribí el porcentaje en la columna Descuento y tocá Enter' },
  precio: { sel: 'precio', boton: 'Escribí el precio nuevo en la columna Precio y tocá Enter' },
  destacar: { sel: 'botones-tienda', boton: 'Tocá el botón "Destacar"' },
  nuevo: { sel: 'botones-tienda', boton: 'Tocá el botón "Marcar nuevo"' },
  ocultar: { sel: 'botones-tienda', boton: 'Tocá el botón "Visible" para ocultarlo (o mostrarlo de nuevo)' },
  entrega: { sel: 'botones-entrega', boton: 'Tocá "Se envía / Solo retiro" o "Con instalación", según lo que quieras cambiar' },
};

/** Busca el producto, lleva a su fila y señala el botón. Lo toca la persona. */
async function llevarAProducto(texto: string, accion: AccionProducto): Promise<Mensaje> {
  const d = DONDE[accion];
  const guiaFila = (n: string) => senalar(d.sel, n, `${d.boton}. Se guarda solo.`);
  const ws = palabrasUtiles(texto);
  if (!ws.length)
    return msg('¿Qué producto? Decime el nombre o el código (por ejemplo "termotanque 80" o "TERM-0185"). O te llevo a Productos y lo buscás ahí.', [
      b('Llevame a Productos', { ir: '#/productos', guia: senalar('buscar', 'Buscá el producto', 'Escribí el nombre o el código acá.') }),
    ]);
  const r = await buscarProductos(texto);
  if (!r.length) return msg(`No encontré productos con "${ws.join(' ')}". Probá con otra palabra o con el código.`, [b('Llevame a Productos', { ir: '#/productos' })]);
  if (r.length === 1) return msg(`Te llevo a ${r[0].n}. ${d.boton}.`, undefined, b('ir', { ir: `#/productos/buscar/${encodeURIComponent(r[0].c)}`, guia: guiaFila(r[0].n) }));
  if (r.length <= 8)
    return msg(`Encontré ${r.length}. ¿Cuál es?`, r.map((p) => b(`${p.n} (${p.c})`, { ir: `#/productos/buscar/${encodeURIComponent(p.c)}`, guia: guiaFila(p.n) })));
  return msg(`Hay ${r.length} productos con "${ws.join(' ')}". Te los dejo filtrados: elegí el tuyo en la lista. ${d.boton}.`, undefined,
    b('ir', { ir: `#/productos/buscar/${encodeURIComponent(ws.join(' '))}`, guia: senalar(d.sel, 'En esta columna', `${d.boton} en la fila del producto que quieras.`) }));
}

/**
 * Busca a una persona por nombre o teléfono (clientes y equipo).
 * Una sola: la abre directo. Varias: deja elegir. Ninguna: avisa que no existe.
 */
async function respuestaBuscar(texto: string, modo: 'ver' | 'editar' | 'archivar'): Promise<Mensaje> {
  const ws = palabrasUtiles(texto);
  const tel = telefono(texto);
  if (!ws.length && !tel) return msg('¿A quién buscás? Decime el nombre, el apellido o el teléfono.');
  const clientes = await buscarClientes(texto);
  const q = tel || ws.join(' ');
  const tecnicos = modo === 'ver' ? (await listar('tecnicos')).filter((x) => coincide(`${x.nombre} ${x.telefono ?? ''}`, q)) : [];
  const destino = (c: Cliente): Partial<Boton> =>
    modo === 'editar' ? { ir: `#/clientes/${c.id}/editar` }
    : modo === 'archivar' ? { ir: `#/clientes/${c.id}`, guia: senalar('archivar-cliente', 'Archivar', 'Tocá "Archivar cliente" y confirmá. Sus compras y services se guardan, y se recupera desde Archivo.') }
    : { ir: `#/clientes/${c.id}` };
  const botones = [
    ...clientes.slice(0, 8).map((c) => b(nombreTel(c), destino(c))),
    ...tecnicos.slice(0, 3).map((x) => b(`${x.nombre} (equipo)${x.telefono ? `, ${x.telefono}` : ''}`, { ir: '#/equipo' })),
  ];
  if (!botones.length)
    return msg(`Esa persona no existe en el panel: no encontré a nadie con ${tel ? `el teléfono ${tel}` : `"${q}"`}. Revisá cómo está escrito o probá con otra parte del nombre.`, [b('Cargarla como cliente nueva', { valor: 'agregar cliente' })]);
  const que = modo === 'editar' ? 'editar sus datos' : modo === 'archivar' ? 'archivarlo' : 'ver su ficha';
  if (botones.length === 1) return msg(`Encontré a ${botones[0].texto}. Te abro su ficha${modo === 'ver' ? '' : ` para ${que}`}.`, undefined, botones[0]);
  return msg(`Encontré ${botones.length}. ¿Cuál es? Te llevo para ${que}.`, botones);
}

// ---- Respuestas con datos --------------------------------------------------

async function respuestaVisitas(t: string): Promise<Mensaje> {
  const p = periodo(t, 'hoy');
  let v = 0, w = 0, pe = 0;
  for (const [f, x] of Object.entries(leerStats().porDia)) if (f >= p.desde && f <= p.hasta) { v += x.v; w += x.w; pe += x.p ?? 0; }
  const consultas = (await listar('consultas')).filter((c) => c.creado.slice(0, 10) >= p.desde && c.creado.slice(0, 10) <= p.hasta).length;
  const otros = [['hoy', '¿Y hoy?'], ['ayer', '¿Y ayer?'], ['esta semana', '¿Y esta semana?'], ['este mes', '¿Y este mes?']]
    .filter(([k]) => !(p.nombre === k || (k === 'esta semana' && p.nombre.includes('7 días')))).slice(0, 2).map(([k, l]) => b(l, { valor: `visitas de ${k}` }));
  if (!v && !w && !pe) return msg(`${cap(p.nombre)} todavía no hubo visitas registradas en la página.`, [...otros, b('Ver el resumen', { ir: '#/resumen' })]);
  return msg(`${cap(p.nombre)}: entraron ${pe} ${pe === 1 ? 'persona' : 'personas'} a la página, miraron ${v} ${v === 1 ? 'producto' : 'productos'}, hubo ${w} ${w === 1 ? 'clic' : 'clics'} en WhatsApp y ${consultas} ${consultas === 1 ? 'consulta' : 'consultas'} desde la página.`, [...otros, b('Ver el gráfico', { ir: '#/resumen', guia: senalar('graficos', 'Visitas y WhatsApp', 'Cada barra es un día. Pasá el mouse o el dedo para ver el número.') })]);
}

async function respuestaVentas(t: string): Promise<Mensaje> {
  const p = periodo(t, 'mes');
  const vs = (await listar('ventas')).filter((v) => v.fecha >= p.desde && v.fecha <= p.hasta);
  const ss = (await listar('servicios')).filter((s) => s.estado === 'terminado' && s.fecha >= p.desde && s.fecha <= p.hasta);
  const tv = vs.reduce((s, v) => s + v.total, 0);
  const ts = ss.reduce((s, x) => s + x.total, 0);
  return msg(`${cap(p.nombre)}: ${vs.length} ${vs.length === 1 ? 'venta' : 'ventas'} por ${pesos(tv)} y ${ss.length} ${ss.length === 1 ? 'service terminado' : 'services terminados'} por ${pesos(ts)}. En total, ${pesos(tv + ts)}.`, [b('Ver ventas', { ir: '#/ventas' }), b('¿Y hoy?', { valor: 'cuanto vendi hoy' }), b('¿Y el mes pasado?', { valor: 'cuanto vendi el mes pasado' })]);
}

async function respuestaConsultas(): Promise<Mensaje> {
  const qs = (await listar('consultas')).filter((q) => q.estado === 'nueva');
  if (!qs.length) return msg('No hay consultas nuevas. Están todas respondidas.', [b('Ver consultas', { ir: '#/consultas' })]);
  const cli = Object.fromEntries((await listar('clientes', { archivados: true })).map((c) => [c.id, c]));
  const lineas = qs.slice(0, 5).map((q) => `- ${cli[q.clienteId]?.nombre ?? ''} ${cli[q.clienteId]?.apellido ?? ''}: ${q.tipo === 'service' ? `técnico para ${q.artefacto?.toLowerCase()}` : `${q.items.length} ${q.items.length === 1 ? 'producto' : 'productos'}`}`);
  return msg(`Hay ${qs.length} ${qs.length === 1 ? 'consulta nueva' : 'consultas nuevas'} sin responder:\n${lineas.join('\n')}`, [b('Ir a responderlas', { ir: '#/consultas', guia: 'consultas' })]);
}

async function respuestaAgenda(t: string): Promise<Mensaje> {
  const f = leerFecha(t) ?? hoy();
  const ss = (await listar('servicios')).filter((s) => s.fecha === f && s.estado !== 'cancelado' && s.estado !== 'pendiente')
    .sort((a, x) => (a.hora ?? '99').padStart(5, '0').localeCompare((x.hora ?? '99').padStart(5, '0')));
  const cuando = f === hoy() ? 'Hoy' : f === dia(1) ? 'Mañana' : `El ${fechaLarga(f)}`;
  if (!ss.length) return msg(`${cuando} no hay visitas agendadas.`, [b('Agendar un service'), b('Ver la agenda', { ir: '#/agenda' })]);
  const cli = Object.fromEntries((await listar('clientes', { archivados: true })).map((c) => [c.id, c]));
  const tec = Object.fromEntries((await listar('tecnicos', { archivados: true })).map((x) => [x.id, x]));
  return msg(`${cuando} hay ${ss.length} ${ss.length === 1 ? 'visita' : 'visitas'}:\n${ss.map((s) => `- ${s.hora ?? 'sin hora'}: ${s.artefacto.toLowerCase()} de ${cli[s.clienteId]?.nombre} ${cli[s.clienteId]?.apellido}, va ${tec[s.tecnicoId ?? '']?.nombre ?? 'sin asignar'}${s.estado === 'terminado' ? ' (terminado)' : ''}`).join('\n')}`, [b('Ver la agenda', { ir: '#/agenda' })]);
}

async function respuestaMasVistos(): Promise<Mensaje> {
  const cat = Object.fromEntries((await cargarCatalogo()).map((p) => [p.c, p]));
  const top = Object.entries(leerStats().porProducto).sort((a, x) => x[1].v - a[1].v).filter(([c]) => cat[c]).slice(0, 5);
  if (!top.length) return msg('Todavía no hay visitas registradas en productos.');
  return msg(`Lo más visto:\n${top.map(([c, s], i) => `${i + 1}. ${cat[c].n}: ${s.v} vistas, ${s.q} consultas`).join('\n')}`, [b('Ver en el resumen', { ir: '#/resumen', guia: senalar('mas-vistos', 'Lo más visto', 'Acá está la lista completa.') })]);
}

async function respuestaEquipo(t: string): Promise<Mensaje> {
  const p = periodo(t, 'hoy');
  const js = (await listar('jornadas')).filter((j) => j.fecha >= p.desde && j.fecha <= p.hasta);
  const tecs = await listar('tecnicos');
  if (!js.length) return msg(`${cap(p.nombre)} no hay nadie cargado como presente.`, [b('Cargar quién vino', { valor: 'cargar quien vino hoy' })]);
  const lineas = tecs.map((x) => ({ x, js: js.filter((j) => j.tecnicoId === x.id) })).filter((r) => r.js.length)
    .map((r) => `- ${r.x.nombre}: ${r.js.length} ${r.js.length === 1 ? 'día' : 'días'}, ${r.js.reduce((s, j) => s + j.horas, 0)} horas`);
  return msg(`${cap(p.nombre)} trabajaron:\n${lineas.join('\n')}`, [b('Ver el equipo', { ir: '#/equipo' })]);
}

async function respuestaSinCobrar(): Promise<Mensaje> {
  const ss = (await listar('servicios')).filter((s) => s.estado === 'terminado' && !s.cobrado);
  const vs = (await listar('ventas')).filter((v) => v.sena !== undefined && !v.saldoCobrado && v.total > v.sena);
  if (vs.length && !ss.length) return msg(`Hay ${vs.length} ${vs.length === 1 ? 'venta con seña' : 'ventas con seña'} con saldo pendiente.`, [b('Ver ventas', { ir: '#/ventas' })]);
  if (!ss.length) return msg('No hay services terminados sin cobrar ni ventas con seña pendientes.');
  const cli = Object.fromEntries((await listar('clientes', { archivados: true })).map((c) => [c.id, c]));
  return msg(`Hay ${ss.length} services terminados sin cobrar, por ${pesos(ss.reduce((s, x) => s + Math.max(0, x.total - (x.sena || 0)), 0))}:\n${ss.slice(0, 6).map((s) => `- ${cli[s.clienteId]?.nombre} ${cli[s.clienteId]?.apellido}: ${pesos(Math.max(0, s.total - (s.sena || 0)))}`).join('\n')}`, [b('Ver los que deben', { ir: '#/servicios/deben', guia: senalar('pago', 'Pago', 'Rojo: todavía debe. Cuando pague, tocalo y pasa a verde.') })]);
}

async function respuestaMantenimiento(): Promise<Mensaje> {
  const ultimo = new Map<string, Servicio>();
  (await listar('servicios')).filter((s) => s.estado === 'terminado' && /Estufa|Calef/.test(s.artefacto)).forEach((s) => {
    const u = ultimo.get(s.clienteId);
    if (!u || u.fecha < s.fecha) ultimo.set(s.clienteId, s);
  });
  const lista = [...ultimo.values()].filter((s) => haceDias(s.fecha) > 300);
  if (!lista.length) return msg('No hay clientes con revisión vencida por ahora.');
  const cli = Object.fromEntries((await listar('clientes')).map((c) => [c.id, c]));
  return msg(`Estos clientes revisaron su estufa o calefón hace casi un año. Es buen momento para ofrecerles mantenimiento:\n${lista.slice(0, 6).map((s) => `- ${cli[s.clienteId]?.nombre} ${cli[s.clienteId]?.apellido} (${s.artefacto.toLowerCase()})`).join('\n')}`, [b('Ver en el Resumen', { ir: '#/resumen' })]);
}

async function respuestaMejoresClientes(): Promise<Mensaje> {
  const tot = new Map<string, number>();
  (await listar('ventas')).forEach((v) => tot.set(v.clienteId, (tot.get(v.clienteId) ?? 0) + v.total));
  const cli = Object.fromEntries((await listar('clientes')).map((c) => [c.id, c]));
  const top = [...tot.entries()].sort((a, x) => x[1] - a[1]).filter(([id]) => cli[id]).slice(0, 5);
  return msg(`Los clientes que más compraron:\n${top.map(([id, t], i) => `${i + 1}. ${cli[id].nombre} ${cli[id].apellido}: ${pesos(t)}`).join('\n')}`, top.slice(0, 3).map(([id]) => b(`Ficha de ${cli[id].nombre} ${cli[id].apellido}`, { ir: `#/clientes/${id}` })));
}

// ---- Motor -------------------------------------------------------------------

/** Recibe lo que escribió (o tocó) la persona y devuelve las respuestas de Boti. */
export async function responder(estado: Estado, texto: string): Promise<Mensaje[]> {
  const t = normalizar(texto).trim();

  if (/^(hola|buenas|buen dia|buenas tardes|buenas noches|hey|que tal)\b/.test(t) && t.split(' ').length <= 3) return [msg('¡Hola! ¿En qué te ayudo? Podés pedirme cosas como estas:', SUGERENCIAS)];
  if (/^(gracias|genial|buenisimo|joya|perfecto|barbaro)/.test(t)) return [msg('¡De nada! Cualquier cosa, acá estoy.')];
  if (/pmb|quien (sos|te hizo|hizo la pagina)|que sos/.test(t)) return [msg('Soy Boti, el ayudante de PMB. PMB es la empresa que diseñó y programó esta página y este panel para Mundo Gas. Estoy integrado al panel para que nadie se quede trabado.')];
  if (/que (podes|sabes) hacer|^ayuda|ayuda$|en que me (podes )?ayudar|opciones|menu/.test(t))
    return [msg('Puedo:\n- Contarte cómo te fue: visitas, clics en WhatsApp, ventas, agenda, consultas.\n- Buscar a una persona por nombre o teléfono y abrir su ficha.\n- Abrirte el formulario para cargar un cliente, un service, una venta o una persona del equipo.\n- Llevarte a un producto y mostrarte qué tocar para destacarlo, ponerle descuento o cambiar el precio.\n- Explicarte dónde está cada cosa y mostrarte el panel paso a paso.', SUGERENCIAS)];
  if (/tutorial|recorrido|mostrame (como|el panel)|ensename|como funciona (el panel|esto|todo)|como se usa|primera vez/.test(t))
    return [msg('Dale, te muestro. Seguí los pasos con "Siguiente".', undefined, b('ir', { guia: /esta (pantalla|seccion|pagina)/.test(t) ? estado.ruta : 'bienvenida' }))];
  if (/^buscar (un |una |a )?(cliente|persona)$/.test(t)) return [msg('Decime el nombre, el apellido o el teléfono y te abro su ficha.')];

  // Preguntas de "dónde" o "cómo": se explican.
  if (/^(donde|en donde|adonde|como (hago|cambio|pongo|cargo|agrego|veo|se)|en que parte|para que (sirve|es)|que es)\b/.test(t)) {
    const tema = AYUDA_TEMAS.find((x) => x.rx.test(t));
    if (tema) return [msg(tema.texto, [...(tema.ir ? [b('Llevame ahí', { ir: tema.ir })] : []), ...(tema.guia ? [b('Mostrame paso a paso', { ir: tema.ir, guia: tema.guia })] : [])])];
  }

  if (/excel|descarg|export|planilla|backup|copia de seguridad/.test(t))
    return [msg('Te llevo a Ajustes, abajo de todo. Elegí qué querés bajar y tocá "Descargar Excel".', undefined, b('ir', { ir: '#/ajustes', guia: senalar('excel', 'Descargar en Excel', 'Tocá "Todo" o elegí las hojas que quieras, el período, y después "Descargar Excel".') }))];

  // Productos nuevos: los carga PMB.
  if (/(agreg|carg|nuev|sum|alta|subi).*(producto|articulo)|producto nuevo/.test(t))
    return [msg('Los productos nuevos los carga PMB, por el tema de las imágenes. Mandale a PMB el nombre, el precio y una foto, y queda en la tienda. Desde acá sí podés cambiar precios, descuentos, destacar u ocultar productos.')];

  // Abrir formularios (los completa la persona).
  if (/(agreg|carg|nuev|sum|alta|registr|anot|ingres|crea).*(client)|client.*nuev/.test(t))
    return [msg('Te abrí el formulario de cliente nuevo. Alcanza con nombre, apellido y teléfono; lo demás es opcional. Al final tocá "Cargar cliente".', undefined, b('ir', { ir: '#/clientes/nuevo' }))];
  if (/(agreg|carg|nuev|sum|alta|contrat|registr|ingres|crea).*(emplead|tecnic|persona|trabajador|gasista|equipo)/.test(t))
    return [msg('Te abrí el formulario para sumar a alguien al equipo. Escribí el nombre y el teléfono, tocá los días que suele venir y "Guardar".', undefined, b('ir', { ir: '#/equipo/nuevo' }))];
  if (/(agend|carg|nuev|pedir|registr|anot|program|crea|sacar).*(service|servicio|visita|arreglo|reparacion|turno)|(service|visita|turno) (para|a)/.test(t)) return [await abrirFormularioConCliente(texto, 'servicios')];
  if (/(registr|carg|nuev|anot|hice).*(venta)|^vendi|vendimos/.test(t)) return [await abrirFormularioConCliente(texto, 'ventas')];
  if (/(vino|vinieron|trabajo hoy|asistencia|presente|jornada|falto|quien vino)/.test(t) && !/(quien trabajo|cuantas horas|cuantos dias|resumen)/.test(t))
    return [msg('Te llevo a Equipo. Tocá el día en el calendario y marcá a los que vinieron.', undefined, b('ir', { ir: '#/equipo', guia: senalar('quien-trabajo', '¿Quién vino?', 'Marcá a cada persona que trabajó. Si tiene días fijos, usá el botón "Marcar a los que vienen..." y se cargan todos juntos.') }))];

  // Productos: buscar y señalar el botón.
  if (/(descuento|promo|rebaj|oferta)/.test(t)) return [await llevarAProducto(texto, 'descuento')];
  if (/(cambi|modific|actualiz|subi|baj|fij|pone).*(precio)/.test(t)) return [await llevarAProducto(texto, 'precio')];
  if (/destac/.test(t)) return [await llevarAProducto(texto, 'destacar')];
  if (/(ocult|escond|sacar de la (pagina|tienda)|volver a mostrar)/.test(t)) return [await llevarAProducto(texto, 'ocultar')];
  if (/(envi|retiro|instalacion)/.test(t) && /(marc|cambi|pone|quit|solo|no se|se puede|incluye)/.test(t)) return [await llevarAProducto(texto, 'entrega')];
  if (/(marc|pone).*(como )?nuevo/.test(t)) return [await llevarAProducto(texto, 'nuevo')];

  // Archivar / borrar
  if (/(borr|elimin|archiv)/.test(t)) {
    if (palabrasUtiles(texto).length || telefono(texto)) return [await respuestaBuscar(texto, 'archivar')];
    return [msg('En el panel no se borra nada, para no perder el historial: se archiva, y se recupera desde Archivo. ¿A quién querés archivar? Decime el nombre o el teléfono.', [b('Ver Archivo', { ir: '#/archivo' })])];
  }

  // Editar datos de un cliente: se abre su ficha con la edición.
  if (/(cambi|modific|actualiz|corregi|edit)/.test(t) && !/precio/.test(t)) {
    if (palabrasUtiles(texto).length || telefono(texto)) return [await respuestaBuscar(texto, 'editar')];
    return [msg('¿De quién querés cambiar los datos? Decime el nombre o el teléfono, por ejemplo "editar a Carla Acosta".')];
  }

  // Números del negocio
  if (/(cuanto|cuantas|cuantos).*(vend|factur|recaud|plata|gan)|ventas (de|del)|como (vienen|van) las ventas|facturacion/.test(t)) return [await respuestaVentas(t)];
  if (/visit|vistas|entraron|clic|click|como me fue|como nos fue|como vamos|como va|cuanta gente|cuantas personas|movimiento/.test(t)) return [await respuestaVisitas(t)];
  if (/(consulta|pedido|mensaje).*(nuev|pendient|sin respond)|hay (consultas|pedidos)|tengo (consultas|pedidos)|consultas nuevas/.test(t)) return [await respuestaConsultas()];
  if (/agenda|visitas? (de )?(hoy|manana)|services? (de )?(hoy|manana|para)|que hay (hoy|manana)|turnos|que tengo (hoy|manana)/.test(t)) return [await respuestaAgenda(t)];
  if (/mas vist|mas consult|mas busc|lo que mas|mas pedid/.test(t)) return [await respuestaMasVistos()];
  if (/quien trabajo|cuantas horas|dias trabaj|quienes vinieron|asistencias/.test(t)) return [await respuestaEquipo(t)];
  if (/sin cobrar|debe|deben|falta cobrar|deuda|cobrar|pago|pagó|pagado/.test(t)) {
    // "¿Carla Acosta debe algo?": se responde por esa persona y se abre su ficha.
    const quien = palabrasUtiles(texto).filter((w) => !/^(algo|plata|pago|pagado|pagaron|cobrar|cobrado|deuda|debe|deben|todavia|ya)$/.test(w));
    if (quien.length || telefono(texto)) {
      const r = await buscarClientes(quien.join(' ') || texto);
      if (r.length === 1) {
        const c = r[0];
        const ss = (await listar('servicios')).filter((s) => s.clienteId === c.id && s.estado === 'terminado' && !s.cobrado && s.total > 0);
        const vs = (await listar('ventas')).filter((v) => v.clienteId === c.id && v.sena !== undefined && !v.saldoCobrado && v.total > v.sena);
        const total = ss.reduce((a, s) => a + Math.max(0, s.total - (s.sena || 0)), 0) + vs.reduce((a, v) => a + v.total - (v.sena ?? 0), 0);
        return [msg(total ? `${c.nombre} ${c.apellido} debe ${pesos(total)} (${[ss.length ? `${ss.length} ${ss.length === 1 ? 'service' : 'services'}` : '', vs.length ? `${vs.length} ${vs.length === 1 ? 'compra con seña' : 'compras con seña'}` : ''].filter(Boolean).join(' y ')}). Te abro su ficha: cuando pague, tocá el botón rojo "Debe" y pasa a "Pagado".` : `${c.nombre} ${c.apellido} está al día, no debe nada.`, undefined, b('ir', { ir: `#/clientes/${c.id}` }))];
      }
      if (r.length > 1) return [msg(`Hay ${r.length} con ese nombre. ¿De quién querés saber?`, r.slice(0, 8).map((c) => b(nombreTel(c), { valor: `debe ${c.telefono}` })))];
      return [msg(`Esa persona no existe en el panel: no encontré a nadie con "${quien.join(' ')}".`)];
    }
    return [await respuestaSinCobrar()];
  }
  if (/mantenimiento|invierno|revision anual/.test(t)) return [await respuestaMantenimiento()];
  if (/mejor(es)? cliente|quien (compro|gasto) mas|clientes que mas/.test(t)) return [await respuestaMejoresClientes()];
  if (/cuantos clientes/.test(t)) return [msg(`Hay ${(await listar('clientes')).length} clientes cargados.`, [b('Ver clientes', { ir: '#/clientes' })])];
  if (/promedio|cuanto tarda/.test(t)) {
    const ss = (await listar('servicios')).filter((s) => s.estado === 'terminado' && s.minutos && haceDias(s.fecha) < 30);
    const prom = ss.length ? Math.round(ss.reduce((a, s) => a + (s.minutos ?? 0), 0) / ss.length) : 0;
    return [msg(prom ? `En los últimos 30 días, cada visita tardó en promedio ${duracion(prom)}.` : 'Todavía no hay tiempos cargados. Se cargan con Empezar y Terminar en Services.')];
  }

  // Buscar a una persona: con un teléfono, o con "buscar / ver / abrir / ficha de" y un nombre.
  if (telefono(texto) || (/(busc|encontr|\bver\b|abr|mostra|ficha|perfil|datos de|llevame a|existe|tenemos a|hay alguien)/.test(t) && palabrasUtiles(texto).length))
    return [await respuestaBuscar(texto, 'ver')];

  // Dónde está / cómo se hace (sin pregunta explícita)
  const tema = AYUDA_TEMAS.find((x) => x.rx.test(t));
  if (tema) return [msg(tema.texto, [...(tema.ir ? [b('Llevame ahí', { ir: tema.ir })] : []), ...(tema.guia ? [b('Mostrame paso a paso', { ir: tema.ir, guia: tema.guia })] : [])])];

  // Un nombre suelto: puede ser una persona o un producto.
  const ws = palabrasUtiles(texto);
  if (ws.length && ws.length <= 3) {
    if ((await buscarClientes(texto)).length || (await listar('tecnicos')).some((x) => coincide(x.nombre, ws.join(' ')))) return [await respuestaBuscar(texto, 'ver')];
    const p = await buscarProductos(texto);
    if (p.length) return [msg(`Encontré ${p.length} ${p.length === 1 ? 'producto' : 'productos'} con "${texto}". ¿Qué querés hacer?`, [b('Ponerle descuento', { valor: `descuento ${texto}` }), b('Cambiar el precio', { valor: `cambiar precio ${texto}` }), b('Destacarlo', { valor: `destacar ${texto}` })])];
    if (ws.length <= 2 && /^[a-zñ ]+$/.test(ws.join(' '))) return [await respuestaBuscar(texto, 'ver')];
  }

  return [msg('No te entendí. Probá decirlo de otra forma, o tocá una de estas opciones:', SUGERENCIAS)];
}
