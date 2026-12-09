import { useEffect, useState } from 'react';
import { alCambiar, asegurarDemo, CONFIG_INICIAL, leerAjustes, leerConfig, type Config } from '../lib/db';
import type { AjusteProducto } from '../lib/precios';

/** Configuración de precios y ajustes por producto, actualizados en vivo cuando cambian en el panel. */
export function usePrecios() {
  const [estado, setEstado] = useState<{ cfg: Config; ajustes: Record<string, AjusteProducto>; listo: boolean }>({
    cfg: CONFIG_INICIAL,
    ajustes: {},
    listo: false,
  });
  useEffect(() => {
    const cargar = () => setEstado({ cfg: leerConfig(), ajustes: leerAjustes(), listo: true });
    asegurarDemo().then(cargar);
    return alCambiar((k) => (k === 'config' || k === 'ajustes') && cargar());
  }, []);
  return estado;
}
