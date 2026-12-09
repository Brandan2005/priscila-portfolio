import type { ProductoBase } from '../lib/precios';
import { usePrecios } from './usePrecios';
import TarjetaProducto from './TarjetaProducto';

export default function GrillaSimple({ productos }: { productos: ProductoBase[] }) {
  const { cfg, ajustes } = usePrecios();
  return (
    <div className="tira">
      {productos.filter((p) => !ajustes[p.c]?.oculto).map((p) => <TarjetaProducto key={p.c} p={p} cfg={cfg} ajuste={ajustes[p.c]} />)}
    </div>
  );
}
