// Tipos, rubros y cálculo de precios. No importa el catálogo completo (para que las islas pesen poco).
/** Producto tal como sale de la lista (claves cortas para que el JSON pese menos). */
export interface ProductoBase {
  c: string; // código
  n: string; // nombre
  s: string; // slug
  r: RubroId; // rubro (filtro principal)
  k: string; // categoría de la lista
  u: string; // subcategoría
  t: string; // tipo de ilustración
  m: string[]; // marcas compatibles detectadas en el nombre
  g: 'GN' | 'GE' | null; // tipo de gas
  p: number; // costo mayorista sin IVA
  z: Tamano; // tamaño aproximado
  i?: boolean; // incluye instalación (valor inicial)
  e?: boolean; // se puede enviar (valor inicial; si falta, depende del tamaño)
  x?: boolean; // producto de ejemplo
}

export type Tamano = 'chico' | 'mediano' | 'grande';

export type RubroId =
  | 'cocinas' | 'calefones' | 'estufas' | 'termotanques' | 'seguridad'
  | 'instalacion' | 'artefactos' | 'quemadores' | 'gastronomia' | 'herramientas';

export const RUBROS: { id: RubroId; nombre: string; corto: string; ilus: string; texto: string }[] = [
  { id: 'cocinas', nombre: 'Repuestos para cocinas y hornos', corto: 'Cocinas', ilus: 'perilla', texto: 'Perillas, robinetes, quemadores de horno, válvulas, bisagras, rejillas y tapas.' },
  { id: 'calefones', nombre: 'Calefones y repuestos', corto: 'Calefones', ilus: 'calefon', texto: 'Calefones con instalación, y membranas, válvulas de agua, pilotos, inyectores y frentes.' },
  { id: 'estufas', nombre: 'Estufas, calefactores y repuestos', corto: 'Estufas', ilus: 'estufa', texto: 'Calefactores con instalación, y pilotos, vidrios, perillas, bujías e inyectores.' },
  { id: 'termotanques', nombre: 'Termotanques y repuestos', corto: 'Termotanques', ilus: 'termotanque', texto: 'Termotanques con instalación, y ánodos de magnesio, termostatos, válvulas de alivio y quemadores.' },
  { id: 'seguridad', nombre: 'Termocuplas, válvulas y encendido', corto: 'Seguridad y encendido', ilus: 'termocupla', texto: 'Termocuplas, unidades magnéticas, encendidos piezoeléctricos, transformadores y cables.' },
  { id: 'instalacion', nombre: 'Instalación, conexiones y tirajes', corto: 'Instalación', ilus: 'flexible', texto: 'Broncería, flexibles, llaves de paso, reguladores, tirajes y selladores.' },
  { id: 'artefactos', nombre: 'Artefactos a gas y eléctricos', corto: 'Artefactos', ilus: 'anafe', texto: 'Anafes, calentadores, faroles, parrillas, estufas y calefones eléctricos.' },
  { id: 'quemadores', nombre: 'Quemadores y mecheros', corto: 'Quemadores', ilus: 'quemador', texto: 'Quemadores de fundición, industriales, pizzeros, para paellas y discos.' },
  { id: 'gastronomia', nombre: 'Accesorios gastronómicos', corto: 'Parrilla y cocina', ilus: 'disco', texto: 'Discos de arado, paelleras, planchas biferas y utensilios de parrilla.' },
  { id: 'herramientas', nombre: 'Herramientas y varios', corto: 'Herramientas', ilus: 'herramienta', texto: 'Sopletes, calisuares, cinta de teflón, aislantes y repuestos varios.' },
];

export const rubroPorId = Object.fromEntries(RUBROS.map((r) => [r.id, r])) as Record<RubroId, (typeof RUBROS)[number]>;

export const imagenDe = (p: Pick<ProductoBase, 't' | 'c'>, fotos?: Set<string>) =>
  fotos?.has(p.c) ? `/img/fotos/${p.c}.webp` : `/img/p/${p.t}.svg`;

// ---- Precios ---------------------------------------------------------------

export interface ConfigPrecios {
  margen: number; // % sobre costo mayorista
  margenPorRubro: Partial<Record<RubroId, number>>;
  iva: number; // %
  redondeo: number; // redondea hacia arriba al múltiplo
  mostrarPrecios: boolean;
}

export const CONFIG_PRECIOS_INICIAL: ConfigPrecios = {
  margen: 60,
  margenPorRubro: {},
  iva: 21,
  redondeo: 50,
  mostrarPrecios: true,
};

/** Ajustes por producto guardados en la base de datos. */
export interface AjusteProducto {
  precio?: number | null; // precio manual final (reemplaza al calculado)
  promo?: number | null; // precio promocional final
  destacado?: boolean;
  nuevo?: boolean;
  oculto?: boolean;
  orden?: number;
  envio?: boolean; // se puede mandar por envío (si no se carga, depende del tamaño)
  instalacion?: boolean; // incluye instalación
  tamano?: Tamano;
}

export const TAMANOS: Record<Tamano, { nombre: string; texto: string }> = {
  chico: { nombre: 'Chico', texto: 'Entra en la mano' },
  mediano: { nombre: 'Mediano', texto: 'Como una caja de zapatos' },
  grande: { nombre: 'Grande', texto: 'Artefacto o pieza voluminosa' },
};

/** Tamaño, si se puede enviar y si incluye instalación, con lo que haya cargado el local. */
export function logistica(p: Pick<ProductoBase, 'z' | 'i' | 'e'>, a?: AjusteProducto) {
  const tamano = a?.tamano ?? p.z ?? 'chico';
  return { tamano, envio: a?.envio ?? p.e ?? tamano !== 'grande', instalacion: a?.instalacion ?? !!p.i };
}

/** Porcentaje de descuento de una promo respecto del precio de lista. */
export const descuento = (lista: number, final: number) => (lista > final ? Math.round((1 - final / lista) * 100) : 0);

export function precioLista(p: Pick<ProductoBase, 'p' | 'r'>, cfg: ConfigPrecios): number {
  if (!p.p) return 0;
  const margen = cfg.margenPorRubro[p.r] ?? cfg.margen;
  const bruto = p.p * (1 + margen / 100) * (1 + cfg.iva / 100);
  const r = cfg.redondeo || 1;
  return Math.ceil(bruto / r) * r;
}

export function precioFinal(p: Pick<ProductoBase, 'p' | 'r'>, cfg: ConfigPrecios, a?: AjusteProducto) {
  const lista = a?.precio ?? precioLista(p, cfg);
  const promo = a?.promo && a.promo < lista ? a.promo : null;
  return { lista, final: promo ?? lista, promo: promo != null };
}

export const pesos = (n: number) =>
  '$ ' + Math.round(n).toLocaleString('es-AR', { maximumFractionDigits: 0 });

export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
