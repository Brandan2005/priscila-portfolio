// src/types/index.ts

export type UserRole = 'admin' | 'cliente' | 'service';

export interface AppUser {
  uid: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: UserRole;
  estado: 'activo' | 'inactivo' | 'pendiente';
  auth_uid?: string;
  telefono?: string;
  avatar?: string;
  // Dirección estructurada (obligatorio para clientes)
  direccion_provincia?: string;
  direccion_barrio?: string;
  direccion_calle?: string;
  created_at: string;
}

export type GeneratorType = 'inverter' | 'residencial' | 'comercial' | 'industrial' | 'diesel';
export type FuelType = 'gas_natural' | 'nafta' | 'diesel' | 'gas_licuado';

export interface Generator {
  id: string;
  modelo: string;
  serie: string;
  kva: number;
  tipo: GeneratorType;
  combustible: FuelType;
  owner_id?: string;
  owner_nombre?: string;
  direccion?: string;
  descripcion?: string;
  imagen_url?: string;
  estado: 'disponible' | 'exterior' | 'entregado' | 'cancelado' | 'falla';
  condicion?: 'nuevo' | 'usado';
  historial_propietarios?: {
    uid: string;
    nombre: string;
    fecha_salida: string;
  }[];
  horas_motor: number;
  garantia_hasta?: string;
  instalacion_fecha?: string;
  proxima_servicio?: string;
  created_at: string;
  updated_at: string;
}


// 'en_curso' eliminado por requerimiento
export type ServiceStatus = 'pendiente' | 'completado' | 'cancelado';

export type TipoServicio = 'Programa A' | 'Programa B' | 'Mantenimiento' | 'Reparación';

export interface Service {
  id: string;
  generator_id: string;
  generator_modelo?: string;
  tecnico_ids: string[];
  tecnico_nombres?: string[];
  /** @deprecated usar tecnico_ids */
  tecnico_id?: string;
  /** @deprecated usar tecnico_nombres */
  tecnico_nombre?: string;
  cliente_id: string;
  cliente_nombre?: string;
  fecha: string;
  fecha_completado?: string;
  estado: ServiceStatus;
  tipo_servicio: TipoServicio | string;
  recurrencia_meses?: number;
  horas_motor: number;
  aceite_cambiado: boolean;
  filtros_cambiados: boolean;
  bujias_cambiadas: boolean;
  correa_cambiada: boolean;
  refrigerante_nivel: 'ok' | 'bajo' | 'critico';
  bateria_estado: 'ok' | 'desgastada' | 'reemplazada';
  notas: string;
  fotos_urls: string[];
  proxima_fecha?: string;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  tipo_consulta: 'compra' | 'mantenimiento' | 'garantia' | 'otro';
  mensaje: string;
  leido: boolean;
  created_at: string;
}

export interface StockItem {
  id: string;
  nombre: string;
  categoria: string;
  cantidad: number;
  stock_minimo: number;
  unidad: string;
  created_at: string;
  updated_at: string;
}

// StockUnit removed as Physical inventory is now managed purely via Generator

export interface CatalogProduct {
  id: string;
  nombre: string;
  modelo: string;
  categoria: GeneratorType;
  subcategoria?: string;
  kva: number;
  kw?: number;
  combustible: FuelType;
  fase: 'monofasica' | 'trifasica';
  voltaje: string;
  rpm: number;
  nivel_ruido?: string;
  dimensiones?: string;
  peso?: string;
  autonomia?: string;
  descripcion: string;
  caracteristicas: string[];
  imagen_url?: string;
  destacado: boolean;
  visible_publico?: boolean;
  /** Solo visible para admins — NUNCA renderizar en páginas públicas */
  precio_interno?: number;
}
