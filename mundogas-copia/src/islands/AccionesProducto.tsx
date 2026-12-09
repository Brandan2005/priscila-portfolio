import { useEffect, useState } from 'react';
import { TAMANOS, descuento, imagenDe, logistica, pesos, precioFinal, type ProductoBase, type Tamano } from '../lib/precios';
import { agregarALista, linkWhatsApp } from '../lib/consulta';
import { registrar } from '../lib/db';
import { usePrecios } from './usePrecios';
import { IcoCheck, IcoMas, IcoWhatsApp } from '../components/Iconos';

/** Tres cajas de menor a mayor: se resalta la que corresponde al producto. */
function Tamanio({ t }: { t: Tamano }) {
  return (
    <div className="tamanio" aria-label={`Tamaño: ${TAMANOS[t].nombre}`}>
      <div className="tamanio__cajas" aria-hidden="true">
        {(['chico', 'mediano', 'grande'] as Tamano[]).map((x) => <span key={x} data-t={x} data-on={x === t ? '1' : undefined} />)}
      </div>
      <div>
        <strong>Tamaño {TAMANOS[t].nombre.toLowerCase()}</strong>
        <span>{TAMANOS[t].texto}</span>
      </div>
    </div>
  );
}

/** Precio en vivo, cantidad, entrega y botones de la ficha. Registra la visita para el ranking de "más vistos". */
export default function AccionesProducto({ p }: { p: ProductoBase }) {
  const { cfg, ajustes, listo } = usePrecios();
  const [cant, setCant] = useState(1);
  const [ok, setOk] = useState(false);
  const a = ajustes[p.c];
  const { lista, final, promo } = precioFinal(p, cfg, a);
  const { tamano, envio, instalacion } = logistica(p, a);
  const conPrecio = cfg.mostrarPrecios && final > 0;

  useEffect(() => {
    registrar('vista', [p.c]);
  }, [p.c]);

  const agregar = () => {
    agregarALista({ codigo: p.c, nombre: p.n, cantidad: cant, precio: conPrecio ? final : 0, promo, img: imagenDe(p), soloRetiro: !envio, instalacion });
    setOk(true);
    setTimeout(() => setOk(false), 1600);
  };
  const consultar = () => {
    registrar('whatsapp', []);
    registrar('consulta', [p.c]);
    window.open(linkWhatsApp(`Hola Mundo Gas, quiero consultar por este producto:\n\n- ${cant} x ${p.n} (cód. ${p.c})${conPrecio ? ` - ${pesos(final * cant)}` : ''}\n\n¿Tienen stock?`), '_blank');
  };

  if (listo && a?.oculto)
    return <p className="lead">Este producto no está disponible en la tienda en este momento. Consultanos por WhatsApp por un reemplazo.</p>;

  return (
    <>
      <div className="ficha__precio">
        {conPrecio ? (
          <div className="precio">
            {promo && <s>{pesos(lista)} <span className="sello sello--promo" style={{ verticalAlign: 'middle' }}>{descuento(lista, final)}% menos</span></s>}
            {pesos(final)}
          </div>
        ) : (
          <div className="precio precio--consultar" style={{ fontSize: 22 }}>Precio a consultar</div>
        )}
        <p>Precio final con IVA. No se paga en la página: pagás por transferencia o en efectivo en el local.</p>
      </div>

      <ul className="entrega">
        <li><Tamanio t={tamano} /></li>
        <li data-tipo={envio ? 'si' : 'no'}>
          <strong>{envio ? 'Se puede enviar a tu casa' : 'Se retira en el local'}</strong>
          <span>{envio ? 'También lo podés retirar en el local.' : 'Por su tamaño no entra en un envío común. Si necesitás que te lo llevemos, consultanos.'}</span>
        </li>
        {instalacion && (
          <li data-tipo="inst">
            <strong>Incluye la instalación</strong>
            <span>Un técnico nuestro lo instala en tu casa. Coordinamos el día por WhatsApp.</span>
          </li>
        )}
      </ul>

      <div className="ficha__acciones">
        <div className="cantidad" role="group" aria-label="Cantidad" style={{ height: 52 }}>
          <button type="button" onClick={() => setCant(Math.max(1, cant - 1))} aria-label="Quitar uno">−</button>
          <span>{cant}</span>
          <button type="button" onClick={() => setCant(cant + 1)} aria-label="Sumar uno">+</button>
        </div>
        <button className="btn btn--accion" type="button" onClick={agregar}>
          {ok ? <IcoCheck /> : <IcoMas />}
          {ok ? 'Agregado a tu pedido' : 'Agregar a mi pedido'}
        </button>
        <button className="btn btn--wa" type="button" onClick={consultar}><IcoWhatsApp />Preguntar por WhatsApp</button>
      </div>
    </>
  );
}
