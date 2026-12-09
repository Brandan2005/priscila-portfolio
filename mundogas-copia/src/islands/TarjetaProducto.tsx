import { useState } from 'react';
import { descuento, imagenDe, logistica, pesos, precioFinal, type AjusteProducto, type ProductoBase } from '../lib/precios';
import type { Config } from '../lib/db';
import { agregarALista } from '../lib/consulta';
import { IcoCheck, IcoMas } from '../components/Iconos';

interface Props {
  p: ProductoBase;
  cfg: Config;
  ajuste?: AjusteProducto;
}

export default function TarjetaProducto({ p, cfg, ajuste }: Props) {
  const [ok, setOk] = useState(false);
  const { lista, final, promo } = precioFinal(p, cfg, ajuste);
  const { tamano, envio, instalacion } = logistica(p, ajuste);
  const conPrecio = cfg.mostrarPrecios && final > 0;
  const href = `/producto/${p.s}/`;

  const agregar = () => {
    agregarALista({ codigo: p.c, nombre: p.n, cantidad: 1, precio: conPrecio ? final : 0, promo, img: imagenDe(p), soloRetiro: !envio, instalacion });
    setOk(true);
    setTimeout(() => setOk(false), 1400);
  };

  return (
    <article className="prod" data-tamano={tamano}>
      <a className="prod__img" href={href} tabIndex={-1} aria-hidden="true">
        <img src={imagenDe(p)} alt="" loading="lazy" width="240" height="240" />
        <span className="prod__sellos">
          {promo && <span className="sello sello--promo">{descuento(lista, final)}% menos</span>}
          {ajuste?.nuevo && <span className="sello sello--nuevo">Nuevo</span>}
          {p.g && <span className="sello sello--gas">{p.g === 'GN' ? 'Gas natural' : 'Gas envasado'}</span>}
        </span>
      </a>
      <div className="prod__cuerpo">
        <span className="codigo">{p.c}</span>
        <a className="prod__nombre" href={href}>{p.n}</a>
        {(instalacion || !envio) && (
          <ul className="prod__avisos">
            {instalacion && <li className="aviso-inst">Instalación incluida</li>}
            {!envio && <li className="aviso-retiro">Se retira en el local</li>}
          </ul>
        )}
        <div className="prod__pie">
          {conPrecio ? (
            <span className="precio">
              {promo && <s>{pesos(lista)}</s>}
              {pesos(final)}
            </span>
          ) : (
            <span className="precio precio--consultar">Consultar precio</span>
          )}
        </div>
        <button className="btn-agregar" type="button" onClick={agregar} data-ok={ok ? '1' : undefined} aria-label={`Agregar ${p.n} a mi pedido`}>
          {ok ? <IcoCheck /> : <IcoMas />}
          {ok ? 'Agregado' : 'Agregar'}
        </button>
      </div>
    </article>
  );
}
