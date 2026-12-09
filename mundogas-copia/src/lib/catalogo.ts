import data from '../data/catalogo.json';
import extras from '../data/extras.json';
import type { ProductoBase } from './precios';

export * from './precios';
/**
 * Catálogo completo: la lista mayorista + productos de ejemplo (extras.json: termotanques,
 * calefones y calefactores con instalación incluida, marcados con "x": true).
 * Importarlo solo donde haga falta: pesa ~800 KB sin comprimir.
 */
export const PRODUCTOS = [...(extras as ProductoBase[]), ...(data as ProductoBase[])];
