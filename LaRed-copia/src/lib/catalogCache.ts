// src/lib/catalogCache.ts
// Catálogo público precargado: memoria + localStorage, con "mostrar lo guardado y
// revalidar en segundo plano". Así, cuando alguien entra a /catalogo ya tiene los
// modelos en pantalla sin esperar a Firestore.
import { getCatalogProducts } from './firestore';
import type { CatalogProduct } from '../types';

const STORAGE_KEY = 'lared:catalog:v1';

let memory: CatalogProduct[] | null = null;
let inflight: Promise<CatalogProduct[]> | null = null;

export const getCachedCatalog = (): CatalogProduct[] | null => {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      memory = JSON.parse(raw) as CatalogProduct[];
      return memory;
    }
  } catch { /* storage bloqueado o JSON viejo: lo ignoramos */ }
  return null;
};

// Una sola consulta a la vez, aunque la pidan Home, el menú y el catálogo juntos.
export const prefetchPublicCatalog = (): Promise<CatalogProduct[]> => {
  if (inflight) return inflight;
  inflight = getCatalogProducts(false)
    .then((data) => {
      // Traemos todo y filtramos acá: un where('visible_publico','==',true) en el
      // servidor haría desaparecer los productos viejos que nunca tuvieron ese campo.
      const visible = data.filter((p) => p.visible_publico !== false);
      memory = visible;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(visible)); } catch { /* sin espacio / bloqueado */ }
      return visible;
    })
    .finally(() => { inflight = null; });
  return inflight;
};
