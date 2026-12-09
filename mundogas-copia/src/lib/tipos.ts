// Modelos de datos. Cada interfaz es una colección (en Firebase: una colección de Firestore).

export interface Base {
  id: string;
  creado: string; // ISO
  actualizado: string;
  archivado?: boolean;
}

export type Origen = 'web' | 'local' | 'whatsapp' | 'telefono';

export interface Cliente extends Base {
  nombre: string;
  apellido: string;
  telefono: string;
  email?: string;
  direccion?: string;
  localidad?: string;
  notas?: string;
  origen: Origen;
}

export interface Item {
  codigo: string;
  nombre: string;
  cantidad: number;
  precio: number; // unitario final
  promo?: boolean;
  precioLista?: number; // precio sin promo ese día (para poder sacar o poner la promo)
  precioPromo?: number; // precio con la promo que había ese día
  img?: string;
  soloRetiro?: boolean;
  instalacion?: boolean;
}

export type EstadoConsulta = 'nueva' | 'respondida' | 'concretada' | 'perdida';

export interface Consulta extends Base {
  clienteId: string;
  tipo: 'productos' | 'service' | 'general';
  items: Item[];
  total: number;
  mensaje: string;
  entrega?: 'retiro' | 'envio';
  zona?: string;
  artefacto?: string;
  marca?: string;
  falla?: string;
  estado: EstadoConsulta;
  ventaId?: string;
  servicioId?: string;
}

export type MedioPago = 'transferencia' | 'efectivo' | 'debito' | 'otro';

export interface Venta extends Base {
  clienteId: string;
  fecha: string; // YYYY-MM-DD
  items: Item[];
  total: number;
  medioPago: MedioPago;
  entrega: 'retiro' | 'envio';
  conPromo: boolean;
  consultaId?: string;
  notas?: string;
  sena?: number; // seña que dejó (si hay seña, el resto se cobra después)
  saldoCobrado?: boolean; // ya pagó lo que restaba
}

export type EstadoServicio = 'pendiente' | 'agendado' | 'en_curso' | 'terminado' | 'cancelado';

export interface Servicio extends Base {
  clienteId: string;
  fecha: string; // fecha de visita YYYY-MM-DD
  hora?: string;
  artefacto: string;
  marca: string;
  modelo?: string;
  falla: string;
  diagnostico?: string;
  trabajo?: string;
  repuestos: Item[];
  manoObra: number;
  total: number;
  tecnicoId?: string;
  estado: EstadoServicio;
  minutos?: number; // tiempo de trabajo registrado
  inicio?: string; // ISO, cronómetro en curso
  garantiaDias: number;
  direccion?: string;
  consultaId?: string;
  cobrado?: boolean; // pagó todo
  sena?: number; // seña que dejó antes
}

export interface Tecnico extends Base {
  nombre: string;
  telefono?: string;
  especialidad?: string;
  color: string;
  dias?: number[]; // días que suele trabajar: 0 domingo ... 6 sábado
}

export interface Jornada extends Base {
  tecnicoId: string;
  fecha: string; // YYYY-MM-DD
  horas: number;
  nota?: string;
}

export interface Stats {
  porProducto: Record<string, { v: number; q: number }>; // vistas y consultas
  // p = personas que entraron (una vez por visita), v = productos vistos, q = consultas, w = clics a WhatsApp
  porDia: Record<string, { p?: number; v: number; q: number; w: number }>;
}

export interface Colecciones {
  clientes: Cliente;
  consultas: Consulta;
  ventas: Venta;
  servicios: Servicio;
  tecnicos: Tecnico;
  jornadas: Jornada;
}
export type Col = keyof Colecciones;
