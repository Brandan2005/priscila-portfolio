// "Mi pedido": la lista de productos que arma el cliente antes de escribir por WhatsApp.
// No es un carrito de pago: no se cobra en la web, se coordina por WhatsApp y se paga por transferencia.

import { guardar, leerConfig, listar, registrar } from './db';
import { pesos } from './precios';
import type { Cliente, Consulta, Item } from './tipos';

const CLAVE = 'mg:lista';

export function leerLista(): Item[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) || '[]');
  } catch {
    return [];
  }
}

function escribirLista(items: Item[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(items));
  } catch {
    /* sin almacenamiento: la lista vive solo en esta página */
  }
  window.dispatchEvent(new CustomEvent('mg:lista', { detail: items }));
}

export function agregarALista(it: Item) {
  const items = leerLista();
  const ya = items.find((x) => x.codigo === it.codigo);
  if (ya) ya.cantidad += it.cantidad;
  else items.push(it);
  escribirLista(items);
  window.dispatchEvent(new CustomEvent('mg:abrir-lista', { detail: it }));
}

export function cambiarCantidad(codigo: string, cantidad: number) {
  escribirLista(
    leerLista()
      .map((x) => (x.codigo === codigo ? { ...x, cantidad } : x))
      .filter((x) => x.cantidad > 0),
  );
}

export const vaciarLista = () => escribirLista([]);

// ---- Mensaje de WhatsApp ---------------------------------------------------
// Texto plano, sin emojis, con datos en formato "Campo: valor" para que sea fácil de leer y copiar.

export interface DatosContacto {
  nombre: string;
  apellido: string;
  telefono: string;
  email?: string;
  entrega?: 'retiro' | 'envio';
  zona?: string;
  comentario?: string;
}

export function mensajeProductos(items: Item[], d: DatosContacto) {
  const total = items.reduce((s, x) => s + x.precio * x.cantidad, 0);
  const lista = [
    'Hola Mundo Gas, quiero consultar por estos productos:',
    '',
    ...items.map((x) => {
      const notas = [x.soloRetiro && 'se retira en el local', x.instalacion && 'incluye instalación'].filter(Boolean).join(', ');
      return `- ${x.cantidad} x ${x.nombre} (cód. ${x.codigo})${x.precio ? ` - ${pesos(x.precio * x.cantidad)}` : ' - precio a consultar'}${notas ? ` [${notas}]` : ''}`;
    }),
    ...(total ? ['', `Total estimado: ${pesos(total)}`] : []),
    '',
  ].join('\n');
  const datos = [
    `Nombre: ${d.nombre} ${d.apellido}`,
    `Teléfono: ${d.telefono}`,
    d.email ? `Email: ${d.email}` : '',
    `Entrega: ${entregaTexto(items, d.entrega)}`,
    d.entrega === 'envio' && d.zona ? `Dirección / zona: ${d.zona}` : '',
    d.comentario ? `Comentario: ${d.comentario}` : '',
  ];
  return lista + '\n' + datos.filter(Boolean).join('\n');
}

/** Productos que no se pueden enviar (por tamaño o porque así lo marcó el local). */
export const soloRetiro = (items: Item[]) => items.filter((x) => x.soloRetiro);

function entregaTexto(items: Item[], entrega?: 'retiro' | 'envio') {
  if (entrega !== 'envio') return 'Retiro en el local';
  const r = soloRetiro(items);
  if (!r.length) return 'Envío a domicilio';
  if (r.length === items.length) return 'Quiero consultar si me lo pueden llevar';
  return `Envío de lo que se pueda enviar. Retiro en el local: ${r.map((x) => x.nombre).join(', ')}`;
}

export interface DatosService extends DatosContacto {
  artefacto: string;
  marca: string;
  falla: string;
  direccion?: string;
  horario?: string;
}

export function mensajeService(d: DatosService) {
  return [
    'Hola Mundo Gas, quiero pedir un service técnico.',
    '',
    `Nombre: ${d.nombre} ${d.apellido}`,
    `Teléfono: ${d.telefono}`,
    `Artefacto: ${d.artefacto}`,
    `Marca: ${d.marca}`,
    `Problema: ${d.falla}`,
    d.direccion ? `Dirección: ${d.direccion}` : '',
    d.horario ? `Horario preferido: ${d.horario}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function linkWhatsApp(texto: string) {
  return `https://wa.me/${leerConfig().whatsapp}?text=${encodeURIComponent(texto)}`;
}

/** Busca el cliente por teléfono (o lo crea) y guarda la consulta en el panel. */
export async function registrarConsulta(
  d: DatosContacto,
  datos: Pick<Consulta, 'tipo' | 'items' | 'mensaje'> & Partial<Consulta>,
): Promise<Consulta> {
  const tel = d.telefono.replace(/\D/g, '');
  const clientes = await listar('clientes', { archivados: true });
  let cli: Cliente | undefined = clientes.find((c) => c.telefono.replace(/\D/g, '').endsWith(tel.slice(-8)));
  cli = await guardar('clientes', {
    ...(cli ?? { origen: 'web' as const }),
    nombre: d.nombre.trim(),
    apellido: d.apellido.trim(),
    telefono: d.telefono.trim(),
    email: d.email?.trim() || cli?.email,
    archivado: false,
  });
  const total = datos.items.reduce((s, x) => s + x.precio * x.cantidad, 0);
  const consulta = await guardar('consultas', { ...datos, clienteId: cli.id, total, estado: 'nueva', entrega: d.entrega, zona: d.zona });
  registrar('consulta', datos.items.map((x) => x.codigo));
  registrar('whatsapp');
  return consulta;
}
