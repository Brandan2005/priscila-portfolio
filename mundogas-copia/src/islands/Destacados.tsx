import { useEffect, useState } from 'react';
import type { ProductoBase } from '../lib/precios';
import { cargarCatalogo } from './cargarCatalogo';
import { usePrecios } from './usePrecios';
import TarjetaProducto from './TarjetaProducto';

/** Productos marcados como destacados desde el panel. */
export default function Destacados() {
  const { cfg, ajustes, listo } = usePrecios();
  const [productos, setProductos] = useState<ProductoBase[] | null>(null);

  useEffect(() => {
    cargarCatalogo().then(setProductos).catch(() => setProductos([]));
  }, []);

  if (!productos || !listo)
    return (
      <div className="tira" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="prod" style={{ minHeight: 330, background: 'var(--surface-2)' }} />
        ))}
      </div>
    );

  const destacados = productos
    .filter((p) => ajustes[p.c]?.destacado && !ajustes[p.c]?.oculto)
    .sort((a, b) => (ajustes[a.c].orden ?? 99) - (ajustes[b.c].orden ?? 99));

  if (!destacados.length) return null;
  return (
    <div className="tira">
      {destacados.map((p) => (
        <TarjetaProducto key={p.c} p={p} cfg={cfg} ajuste={ajustes[p.c]} />
      ))}
    </div>
  );
}
