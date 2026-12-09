import { useEffect, useMemo, useState } from 'react';
import { alCambiar, guardarAjuste, leerAjustes, leerConfig, leerStats } from '../lib/db';
import { RUBROS, TAMANOS, descuento, logistica, normalizar, pesos, precioFinal, precioLista, type AjusteProducto, type ProductoBase, type Tamano } from '../lib/precios';
import { Buscador, Etiqueta, Info, Pestanas, Vacio, useCatalogo, useUI, Cabecera } from './ui';

type Vista = 'todos' | 'destacados' | 'promo' | 'nuevos' | 'instalacion' | 'retiro' | 'ocultos';
const POR_PAGINA = 50;
const VACIO: AjusteProducto = { precio: null, promo: null, destacado: false, nuevo: false, oculto: false, envio: undefined, instalacion: false, tamano: undefined };

/** Campo numérico que guarda al salir (o con Enter), para no guardar con cada tecla. */
function Numero({ valor, onGuardar, placeholder, etiqueta, sufijo, ancho }: { valor?: number | null; onGuardar: (n: number | null) => void; placeholder: string; etiqueta: string; sufijo?: string; ancho?: boolean }) {
  const [v, setV] = useState(valor ? String(valor) : '');
  useEffect(() => setV(valor ? String(valor) : ''), [valor]);
  const guardar = () => {
    const n = v.trim() ? Math.round(+v.replace(/[^\d]/g, '')) : null;
    if ((n || null) !== (valor || null)) onGuardar(n || null);
  };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <input className={`a-input-mini ${ancho ? 'a-input-mini--ancho' : ''}`} inputMode="numeric" value={v} placeholder={placeholder} aria-label={etiqueta}
        onChange={(e) => setV(e.target.value)} onBlur={guardar} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
      {sufijo && <span className="a-sub">{sufijo}</span>}
    </span>
  );
}

/** Botón que se prende y se apaga, con texto claro de su estado. */
function Interruptor({ on, onCambio, si, no, tono = 'azul', etiqueta }: { on: boolean; onCambio: (v: boolean) => void; si: string; no: string; tono?: 'azul' | 'naranja' | 'verde' | 'oscuro'; etiqueta: string }) {
  return (
    <button type="button" className={`a-toggle a-toggle--${tono}`} aria-pressed={on} onClick={() => onCambio(!on)} aria-label={etiqueta}>
      {on ? si : no}
    </button>
  );
}

export default function Productos({ buscarInicial = '' }: { buscarInicial?: string }) {
  const { aviso } = useUI();
  const catalogo = useCatalogo();
  const [ajustes, setAjustes] = useState<Record<string, AjusteProducto>>({});
  const [cfg, setCfg] = useState(leerConfig());
  const [q, setQ] = useState(buscarInicial);
  const [rubro, setRubro] = useState('');
  const [vista, setVista] = useState<Vista>('todos');
  const [pagina, setPagina] = useState(1);
  const stats = useMemo(() => leerStats().porProducto, []);

  useEffect(() => {
    const cargar = () => {
      setAjustes(leerAjustes());
      setCfg(leerConfig());
    };
    cargar();
    return alCambiar((k) => (k === 'ajustes' || k === 'config') && cargar());
  }, []);
  useEffect(() => setPagina(1), [q, rubro, vista]);

  const lista = useMemo(() => {
    const t = normalizar(q).split(/\s+/).filter(Boolean);
    return catalogo.filter((p) => {
      const a = ajustes[p.c];
      const l = logistica(p, a);
      if (rubro && p.r !== rubro) return false;
      if (vista === 'destacados' && !a?.destacado) return false;
      if (vista === 'promo' && !a?.promo) return false;
      if (vista === 'nuevos' && !a?.nuevo) return false;
      if (vista === 'instalacion' && !l.instalacion) return false;
      if (vista === 'retiro' && l.envio) return false;
      if (vista === 'ocultos' && !a?.oculto) return false;
      return t.every((x) => normalizar(`${p.n} ${p.c} ${p.u}`).includes(x));
    });
  }, [catalogo, ajustes, q, rubro, vista]);

  const cambiar = (p: ProductoBase, a: AjusteProducto, msg: string) => {
    const antes = { ...VACIO, ...ajustes[p.c] };
    guardarAjuste(p.c, a);
    aviso(msg, () => guardarAjuste(p.c, antes));
  };
  const cuentaAj = (f: (a: AjusteProducto) => unknown) => Object.values(ajustes).filter(f).length;
  const cuentaRetiro = useMemo(() => catalogo.filter((p) => !logistica(p, ajustes[p.c]).envio).length, [catalogo, ajustes]);

  return (
    <>
      <Cabecera titulo="Productos y precios" texto="Los productos ya vienen cargados. Acá cambiás precios, descuentos, destacados y cómo se entrega cada uno." tutorial="productos"
        ayuda="Buscá el producto y tocá los botones de su fila. Los cambios se guardan solos y se ven en la tienda al instante. Si te equivocás, tocá Deshacer en el aviso de abajo.">
        <a className="a-btn" href="#/ajustes">Cambiar margen o IVA</a>
      </Cabecera>
      <section className="a-panel">
        <Pestanas<Vista>
          valor={vista}
          onCambio={setVista}
          opciones={[
            ['todos', 'Todos', catalogo.length],
            ['destacados', 'Destacados', cuentaAj((a) => a.destacado)],
            ['promo', 'Con descuento', cuentaAj((a) => a.promo)],
            ['nuevos', 'Nuevos', cuentaAj((a) => a.nuevo)],
            ['instalacion', 'Con instalación', cuentaAj((a) => a.instalacion)],
            ['retiro', 'Solo retiro', cuentaRetiro],
            ['ocultos', 'Ocultos', cuentaAj((a) => a.oculto)],
          ]}
        />
        <div className="a-filtros" data-tour="buscar">
          <Buscador valor={q} onCambio={setQ} placeholder="Buscar por nombre o código" />
          <select value={rubro} onChange={(e) => setRubro(e.target.value)} aria-label="Rubro">
            <option value="">Todos los rubros</option>
            {RUBROS.map((r) => <option key={r.id} value={r.id}>{r.corto}</option>)}
          </select>
        </div>
        <p className="a-sub" style={{ margin: '0 0 12px', maxWidth: '90ch' }}>
          El precio se calcula solo: costo de la lista + margen ({cfg.margen}%) + IVA ({cfg.iva}%). Si escribís un precio, reemplaza al calculado. El descuento se muestra en la tienda tachando el precio anterior. Los productos grandes vienen marcados como "Solo retiro"; cambialo si se pueden enviar.
        </p>
        {lista.length === 0 ? <Vacio titulo="No hay productos con esos filtros" /> : (
          <div className="a-scroll">
            <table className="a-tabla a-tabla--productos">
              <thead>
                <tr><th>Producto</th><th>Precio<Info>Vacío = se calcula solo con el margen. Si escribís un número, queda ese precio fijo.</Info></th><th>Descuento<Info>Escribí el porcentaje (por ejemplo 10) y tocá Enter. En la tienda se ve el precio anterior tachado.</Info></th><th>En la tienda<Info>Destacar: aparece en la portada. Nuevo: lleva el cartel Nuevo. Visible: si lo apagás, no se muestra en la página.</Info></th><th>Entrega<Info>Se envía / Solo retiro: si se puede mandar a domicilio. Con instalación: la página avisa que el técnico lo instala.</Info></th><th>Tamaño</th><th className="der">Vistas</th></tr>
              </thead>
              <tbody>
                {lista.slice(0, pagina * POR_PAGINA).map((p) => {
                  const a = ajustes[p.c] ?? {};
                  const lista$ = a.precio ?? precioLista(p, cfg);
                  const { final, promo } = precioFinal(p, cfg, a);
                  const pct = promo ? descuento(lista$, final) : 0;
                  const l = logistica(p, a);
                  return (
                    <tr key={p.c} style={a.oculto ? { opacity: 0.55 } : undefined}>
                      <td style={{ minWidth: 240 }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <img src={`/img/p/${p.t}.svg`} alt="" width="40" height="40" style={{ background: '#eef1f5', borderRadius: 8, padding: 4, flex: 'none' }} />
                          <div><span className="a-cod">{p.c}</span>{p.x && <> <Etiqueta tono="azul">Ejemplo</Etiqueta></>}<br /><a href={`/producto/${p.s}/`} target="_blank" rel="noopener" style={{ textDecoration: 'none' }}>{p.n}</a></div>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }} data-tour="precio">
                        <Numero ancho valor={a.precio} placeholder={String(precioLista(p, cfg))} etiqueta={`Precio de ${p.n}`} onGuardar={(n) => cambiar(p, { precio: n }, n ? `Precio de ${p.c}: ${pesos(n)}` : 'Vuelve al precio calculado')} />
                        <br /><span className="a-sub">{a.precio ? 'Precio fijo' : `Calculado: ${pesos(precioLista(p, cfg))}`}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }} data-tour="descuento">
                        <Numero valor={pct || null} placeholder="0" sufijo="%" etiqueta={`Descuento de ${p.n}`}
                          onGuardar={(n) => {
                            const promoPrecio = n ? Math.round((lista$ * (1 - Math.min(n, 90) / 100)) / (cfg.redondeo || 1)) * (cfg.redondeo || 1) : null;
                            cambiar(p, { promo: promoPrecio }, n ? `Descuento del ${n}%: queda en ${pesos(promoPrecio!)}` : 'Descuento quitado');
                          }} />
                        {promo && <><br /><span className="a-sub">Queda en {pesos(final)}</span></>}
                      </td>
                      <td data-tour="botones-tienda">
                        <div className="a-toggles">
                          <Interruptor on={!!a.destacado} si="Destacado" no="Destacar" tono="oscuro" etiqueta={`Destacar ${p.n}`} onCambio={(v) => cambiar(p, { destacado: v, orden: Date.now() }, v ? 'Se muestra en Destacados de la portada' : 'Quitado de Destacados')} />
                          <Interruptor on={!!a.nuevo} si="Nuevo" no="Marcar nuevo" etiqueta={`Marcar ${p.n} como nuevo`} onCambio={(v) => cambiar(p, { nuevo: v }, v ? 'Marcado como nuevo' : 'Ya no figura como nuevo')} />
                          <Interruptor on={!a.oculto} si="Visible" no="Oculto" tono="verde" etiqueta={`Mostrar ${p.n} en la tienda`} onCambio={(v) => cambiar(p, { oculto: !v }, v ? 'Visible en la tienda' : 'Oculto de la tienda')} />
                        </div>
                      </td>
                      <td data-tour="botones-entrega">
                        <div className="a-toggles">
                          <Interruptor on={l.envio} si="Se envía" no="Solo retiro" tono="verde" etiqueta={`Permitir envío de ${p.n}`} onCambio={(v) => cambiar(p, { envio: v }, v ? 'Se puede enviar' : 'Solo se retira en el local')} />
                          <Interruptor on={l.instalacion} si="Con instalación" no="Sin instalación" tono="naranja" etiqueta={`Instalación incluida en ${p.n}`} onCambio={(v) => cambiar(p, { instalacion: v }, v ? 'La tienda avisa que incluye instalación' : 'Sin instalación incluida')} />
                        </div>
                      </td>
                      <td>
                        <select className="a-select" value={l.tamano} aria-label={`Tamaño de ${p.n}`}
                          onChange={(e) => {
                            const t = e.target.value as Tamano;
                            cambiar(p, { tamano: t }, `Tamaño: ${TAMANOS[t].nombre.toLowerCase()}${t === 'grande' && a.envio === undefined ? '. Queda como solo retiro' : ''}`);
                          }}>
                          {(Object.keys(TAMANOS) as Tamano[]).map((t) => <option key={t} value={t}>{TAMANOS[t].nombre}</option>)}
                        </select>
                      </td>
                      <td className="der num">{stats[p.c]?.v ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {lista.length > pagina * POR_PAGINA && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button className="a-btn" type="button" onClick={() => setPagina(pagina + 1)}>Ver más ({lista.length - pagina * POR_PAGINA} restantes)</button>
          </div>
        )}
      </section>
    </>
  );
}
