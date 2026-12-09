// ─── Battery Capabilities ──────────────────────────────────────────────────────
export type SupportLevel = 'full' | 'partial' | 'no';

export interface Capabilities {
  heladera?: string;
  aire_acondicionado?: string;
  combo_pesado?: string;
  ideal_para?: string;
  [key: string]: string | undefined;
}

export interface TechnicalSpecs {
  solarInputMax?: string;
  batteryType?: string;
  expandable?: string;
  maxCapacity?: string;
  dimensions?: string;
  switchoverUPS?: string;
  cooling?: string;
  protection?: string;
  connectivity?: string;
  certifications?: string;
  acInputMax?: string;
  alternatorCharge?: string;
  installation?: string;
  efficiency?: string;
  dcInput?: string;
  compatibility?: string;
  [key: string]: string | undefined;
}

// ─── Battery Types ─────────────────────────────────────────────────────────────
export type BatteryCategory = 'portatiles' | 'casa' | 'expansion' | 'industrial' | 'movilidad' | 'accesorios';

export interface BatterySpec {
  id: string;
  model: string;
  category: BatteryCategory;
  capacityWh: number;
  outputW: number;
  surgeW: number;
  lifeCycles: number;
  weightKg: number;
  voltage: string;
  price: number;
  stock: number;
  
  technicalSpecs?: TechnicalSpecs;
  capabilities?: Capabilities;
  
  // Frontend/UI specific fields (can be loaded locally or from Firebase)
  image?: string; 
  images?: string[]; // Array for multi-image gallery
  heroTagline?: string;
  heroDetail?: string;
  bgColor?: string;
  // UI/Admin flags
  hidden?: boolean;   // Oculta el producto del catálogo público
  lowStock?: boolean; // Muestra cartel de 'Pocas unidades' en la vista cliente
}

// ─── Physical Inventory (Stock) ─────────────────────────────────────────────────
export type StockStatus = 'disponible' | 'reservado' | 'vendido' | 'garantia' | 'exterior';

export interface StockExtension {
  model: string;
  serialNumber: string;
}

export interface StockUnit {
  id: string;
  serialNumber: string;   // SERIE principal de la unidad base
  modelId: string;        // References BatterySpec.id
  status: StockStatus;
  notes?: string;
  updatedAt: string;
  // Extensiones en paquete
  hasExtensions?: boolean;
  extensions?: StockExtension[];
  // Estado Exterior
  seniaUSD?: number;          // Solo cuando status === 'exterior'
  // Campos de factura / logística
  certification?: string;
  depositDate?: string;       // Fecha de depósito
  invoiceDate?: string;       // Fecha de factura
  invoiceNumber?: string;     // Número de factura
  invoiceLR?: string;         // Factura LR
  nv?: string;
  // Relacional
  assignedLeadId?: string;    // ID del Lead/Client asignado
  soldAt?: string;            // ISO date — se setea automáticamente al pasar a 'vendido'
}

// ─── Lead / Client Types ────────────────────────────────────────────────────────
export type LeadStatus = 'pending' | 'inprogress' | 'delivered' | 'cancelled';

/** Una compra individual dentro del historial de un cliente */
export interface Order {
  id: string;
  stockUnitId: string;       // References stock_units key
  serialNumber: string;
  model: string;
  extensions?: StockExtension[];
  orderNumber?: string;
  totalAmount?: number;      // Legacy, replaced by soldPrice
  soldPrice?: number;        // Frozen price at the time of sale
  deliveryDate?: string;     // Fecha de entrega física
  warrantyStart?: string;    // Fecha de inicio de garantía (puede ser distinta a la de entrega)
  warrantyYears?: number;    // Años de garantía calculados
  warrantyEnd?: string;      // Fecha fin calculada automáticamente
  status?: 'pending' | 'inprogress' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  city: string;
  province?: string;
  municipality?: string;
  address?: string;
  phone: string;
  email: string;
  interestedModel: string;
  query: string;
  status: LeadStatus;
  createdAt: string; // ISO
  archived: boolean;
  // Historial de compras (array de órdenes)
  orders?: Order[];
  // Legacy flat fields (compatibilidad hacia atrás)
  serialNumber?: string;
  purchasedModel?: string;
  totalAmount?: number;
  deliveryDate?: string;
  warrantyStart?: string;
  orderNumber?: string;
}

// ─── Dollar Rate Types ──────────────────────────────────────────────────────────
export interface DolarRate {
  nombre: string;
  compra: number;
  venta: number;
  fechaActualizacion: string;
}