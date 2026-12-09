import type { ProductoBase } from '../lib/precios';

let cache: Promise<ProductoBase[]> | null = null;
export const cargarCatalogo = (): Promise<ProductoBase[]> =>
  (cache ??= fetch('/catalogo.json').then((r) => {
    if (!r.ok) throw new Error('No se pudo cargar el catálogo');
    return r.json();
  }));
