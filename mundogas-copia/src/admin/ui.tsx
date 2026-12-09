import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { alCambiar, leerAjustes, leerConfig, listar } from '../lib/db';
import type { Col, Colecciones, Item } from '../lib/tipos';
import { pesos, normalizar, precioFinal, type ProductoBase } from '../lib/precios';
import { cargarCatalogo } from '../islands/cargarCatalogo';
import { IcoBuscar, IcoCerrar } from '../components/Iconos';

export { pesos };

// ---- Datos ------------------------------------------------------------------

export function useColeccion<C extends Col>(col: C, archivados = false) {
  const [datos, setDatos] = useState<Colecciones[C][] | null>(null);
  useEffect(() => {
    const cargar = () => listar(col, { archivados }).then(setDatos);
    cargar();
    return alCambiar((k) => k === col && cargar());
  }, [col, archivados]);
  return datos;
}

export function useCatalogo() {
  const [p, setP] = useState<ProductoBase[]>([]);
  useEffect(() => {
    cargarCatalogo().then(setP);
  }, []);
  return p;
}

// ---- Formato ----------------------------------------------------------------

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
export const fecha = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso);
  return `${d.getDate()} ${MESES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`;
};
export const fechaLarga = (iso: string) => {
  const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso);
  return `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`;
};
export const hora = (iso: string) => new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
export const haceDias = (iso: string) => Math.floor((Date.now() - new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).getTime()) / 86400000);
export const relativo = (iso: string) => {
  const d = haceDias(iso);
  if (d < 0) return fecha(iso);
  if (d === 0) return iso.length === 10 ? 'hoy' : `hoy ${hora(iso)}`;
  if (d === 1) return 'ayer';
  if (d < 7) return `hace ${d} días`;
  return fecha(iso);
};
export const duracion = (min?: number) => (min == null ? '' : min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60 ? (min % 60) + ' min' : ''}`.trim());
export const waLink = (tel: string, texto = '') => {
  let n = tel.replace(/\D/g, '');
  if (!n.startsWith('54')) n = '549' + n.replace(/^0/, '');
  return `https://wa.me/${n}${texto ? '?text=' + encodeURIComponent(texto) : ''}`;
};
/**
 * Búsqueda tolerante: cada palabra tiene que aparecer (sin importar tildes ni mayúsculas),
 * y los teléfonos se comparan solo por los números ("1123456789" encuentra "11 2345-6789").
 */
export function coincide(texto: string, q: string) {
  const consulta = normalizar(q).trim();
  if (!consulta) return true;
  const digitos = consulta.replace(/\D/g, '').replace(/^(54)?9?/, '').replace(/^0/, '');
  if (digitos.length >= 4 && /^[\d\s()+-]+$/.test(consulta)) return texto.replace(/\D/g, '').includes(digitos.replace(/^15/, ''));
  const t = normalizar(texto);
  return consulta.split(/\s+/).every((w) => t.includes(w));
}

export const totalItems = (it: Item[]) => it.reduce((s, x) => s + x.precio * x.cantidad, 0);

// ---- Avisos (toast) y confirmaciones -------------------------------------

interface Confirmacion {
  titulo: string;
  texto: string;
  accion: string;
  peligro?: boolean;
  resolver: (ok: boolean) => void;
}
const Ctx = createContext<{ aviso: (t: string, deshacer?: () => void) => void; confirmar: (c: Omit<Confirmacion, 'resolver'>) => Promise<boolean> }>({
  aviso: () => {},
  confirmar: async () => false,
});
export const useUI = () => useContext(Ctx);

export function ProveedorUI({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ t: string; deshacer?: () => void; id: number } | null>(null);
  const [conf, setConf] = useState<Confirmacion | null>(null);
  const aviso = useCallback((t: string, deshacer?: () => void) => setToast({ t, deshacer, id: Date.now() }), []);
  const confirmar = useCallback((c: Omit<Confirmacion, 'resolver'>) => new Promise<boolean>((r) => setConf({ ...c, resolver: r })), []);
  useEffect(() => {
    if (!toast) return;
    const x = setTimeout(() => setToast(null), toast.deshacer ? 6000 : 3000);
    return () => clearTimeout(x);
  }, [toast]);
  const cerrar = (ok: boolean) => {
    conf?.resolver(ok);
    setConf(null);
  };
  return (
    <Ctx.Provider value={useMemo(() => ({ aviso, confirmar }), [aviso, confirmar])}>
      {children}
      {toast && (
        <div className="a-toast" role="status" key={toast.id}>
          <span>{toast.t}</span>
          {toast.deshacer && (
            <button type="button" onClick={() => { toast.deshacer!(); setToast(null); }}>Deshacer</button>
          )}
        </div>
      )}
      {conf && (
        <Modal titulo={conf.titulo} onCerrar={() => cerrar(false)} chico>
          <p className="a-texto">{conf.texto}</p>
          <div className="a-modal__pie">
            <button className="a-btn a-btn--suave" type="button" onClick={() => cerrar(false)}>Cancelar</button>
            <button className={`a-btn ${conf.peligro ? 'a-btn--peligro' : 'a-btn--primario'}`} type="button" onClick={() => cerrar(true)} autoFocus>
              {conf.accion}
            </button>
          </div>
        </Modal>
      )}
    </Ctx.Provider>
  );
}

// ---- Componentes ------------------------------------------------------------

export function Modal({ titulo, children, onCerrar, chico, ancho }: { titulo: string; children: ReactNode; onCerrar: () => void; chico?: boolean; ancho?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', esc);
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('input, select, textarea, button[autofocus]')?.focus();
    return () => {
      document.removeEventListener('keydown', esc);
      prev?.focus?.();
    };
  }, []);
  return (
    <div className="a-modal-velo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className={`a-modal ${chico ? 'a-modal--chico' : ''} ${ancho ? 'a-modal--ancho' : ''}`} role="dialog" aria-modal="true" aria-label={titulo} ref={ref}>
        <div className="a-modal__cabeza">
          <h2>{titulo}</h2>
          <button className="a-icono" type="button" onClick={onCerrar} aria-label="Cerrar"><IcoCerrar /></button>
        </div>
        <div className="a-modal__cuerpo">{children}</div>
      </div>
    </div>
  );
}

export function Campo({ label, children, error, opcional, ancho }: { label: string; children: ReactNode; error?: string; opcional?: boolean; ancho?: boolean }) {
  return (
    <label className={`a-campo ${ancho ? 'a-campo--ancho' : ''}`} data-error={error ? '' : undefined}>
      <span>{label}{opcional && <em> (opcional)</em>}</span>
      {children}
      {error && <small>{error}</small>}
    </label>
  );
}

export function Etiqueta({ tono = 'gris', children }: { tono?: 'gris' | 'azul' | 'verde' | 'naranja' | 'rojo' | 'oscuro'; children: ReactNode }) {
  return <span className={`a-etq a-etq--${tono}`}>{children}</span>;
}

export function Vacio({ titulo, texto, accion }: { titulo: string; texto?: string; accion?: ReactNode }) {
  return (
    <div className="a-vacio">
      <strong>{titulo}</strong>
      {texto && <p>{texto}</p>}
      {accion}
    </div>
  );
}

export function Buscador({ valor, onCambio, placeholder }: { valor: string; onCambio: (v: string) => void; placeholder: string }) {
  return (
    <label className="a-buscar">
      <IcoBuscar />
      <span className="sr-only">{placeholder}</span>
      <input type="search" value={valor} onChange={(e) => onCambio(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

export function Pestanas<T extends string>({ valor, onCambio, opciones }: { valor: T; onCambio: (v: T) => void; opciones: [T, string, number?][] }) {
  return (
    <div className="a-pestanas" role="tablist">
      {opciones.map(([v, l, n]) => (
        <button key={v} type="button" role="tab" aria-selected={valor === v} onClick={() => onCambio(v)}>
          {l}{n != null && <span>{n}</span>}
        </button>
      ))}
    </div>
  );
}

/** Signo de pregunta: al tocarlo explica para qué sirve algo. */
export function Info({ children, titulo = 'Más información' }: { children: ReactNode; titulo?: string }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAbierto(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fuera);
      document.removeEventListener('keydown', esc);
    };
  }, [abierto]);
  return (
    <span className="a-info" ref={ref}>
      <button type="button" aria-label={titulo} aria-expanded={abierto} onClick={(e) => { e.stopPropagation(); setAbierto(!abierto); }}>?</button>
      {abierto && <span className="a-info__globo" role="tooltip">{children}</span>}
    </span>
  );
}

/** Encabezado de cada pantalla: título, explicación corta, signo de pregunta y botón de tutorial. */
export function Cabecera({ titulo, texto, ayuda, tutorial, children }: { titulo: string; texto?: ReactNode; ayuda?: ReactNode; tutorial?: string; children?: ReactNode }) {
  return (
    <div className="a-cabeza">
      <div>
        <h1>{titulo}{ayuda && <Info titulo={`Para qué sirve ${titulo}`}>{ayuda}</Info>}</h1>
        {texto && <p>{texto}</p>}
      </div>
      <div className="a-acciones">
        {tutorial && (
          <button className="a-btn a-btn--suave" type="button" data-tour="tutorial" onClick={() => window.dispatchEvent(new CustomEvent('mg:tutorial', { detail: tutorial }))}>
            ¿Cómo se usa?
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export function Kpi({ valor, label, detalle, ayuda }: { valor: ReactNode; label: string; detalle?: ReactNode; ayuda?: ReactNode }) {
  return (
    <div className="a-kpi">
      <span className="a-kpi__label">{label}{ayuda && <Info titulo={`Qué es ${label}`}>{ayuda}</Info>}</span>
      <strong className="a-kpi__valor">{valor}</strong>
      {detalle && <span className="a-kpi__detalle">{detalle}</span>}
    </div>
  );
}

/** Barras verticales de una sola serie, con tooltip al pasar el mouse. */
export function Barras({ datos, color = 'var(--a-serie)', formato = (n: number) => String(n), alto = 140, etiqueta }: {
  datos: { x: string; y: number; label: string }[];
  color?: string;
  formato?: (n: number) => string;
  alto?: number;
  etiqueta: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...datos.map((d) => d.y));
  const w = 100 / datos.length;
  const marcas = [0, Math.floor(datos.length / 2), datos.length - 1];
  return (
    <figure className="a-barras" aria-label={etiqueta}>
      <div className="a-barras__area" style={{ height: alto }} onMouseLeave={() => setHover(null)}>
        <div className="a-barras__guia" style={{ bottom: '50%' }}><span>{formato(Math.round(max / 2))}</span></div>
        <div className="a-barras__guia" style={{ bottom: '100%' }}><span>{formato(max)}</span></div>
        {datos.map((d, i) => (
          <div key={d.x} className="a-barras__col" style={{ left: `${i * w}%`, width: `${w}%` }} onMouseEnter={() => setHover(i)}>
            <div className="a-barras__barra" style={{ height: `${(d.y / max) * 100}%`, background: color, opacity: hover == null || hover === i ? 1 : 0.45 }} />
          </div>
        ))}
        {hover != null && (
          <div className="a-tooltip" style={{ left: `${(hover + 0.5) * w}%`, bottom: `${(datos[hover].y / max) * 100}%` }}>
            <span>{datos[hover].label}</span>
            <strong>{formato(datos[hover].y)}</strong>
          </div>
        )}
      </div>
      <div className="a-barras__eje">
        {marcas.map((i) => datos[i] && <span key={i} style={{ left: `${(i + 0.5) * w}%` }}>{datos[i].label}</span>)}
      </div>
      <table className="sr-only">
        <tbody>{datos.map((d) => <tr key={d.x}><td>{d.label}</td><td>{formato(d.y)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

/** Buscador de productos del catálogo para cargar ítems en ventas y services. */
export function SelectorItems({ items, onCambio, catalogo }: { items: Item[]; onCambio: (i: Item[]) => void; catalogo: ProductoBase[] }) {
  const [q, setQ] = useState('');
  const resultados = useMemo(() => {
    const t = normalizar(q).split(/\s+/).filter(Boolean);
    if (!t.length) return [];
    return catalogo.filter((p) => t.every((x) => normalizar(`${p.n} ${p.c}`).includes(x))).slice(0, 8);
  }, [q, catalogo]);
  // Precio del día: si ese día el producto tiene promo, viene aplicada y se puede sacar.
  const precioDe = (p: ProductoBase) => {
    const { lista, final, promo } = precioFinal(p, leerConfig(), leerAjustes()[p.c]);
    return { precio: final, promo, precioLista: lista, precioPromo: promo ? final : undefined };
  };
  const agregar = (p: ProductoBase) => {
    const ya = items.find((x) => x.codigo === p.c);
    if (ya) onCambio(items.map((x) => (x.codigo === p.c ? { ...x, cantidad: x.cantidad + 1 } : x)));
    else onCambio([...items, { codigo: p.c, nombre: p.n, cantidad: 1, ...precioDe(p) }]);
    setQ('');
  };
  const cambiar = (i: number, cambios: Partial<Item>) => onCambio(items.map((x, j) => (j === i ? { ...x, ...cambios } : x)));
  return (
    <div className="a-items">
      {items.length > 0 && (
        <table className="a-tabla a-tabla--compacta">
          <thead><tr><th>Producto</th><th>Cant.</th><th>Precio unit.</th><th>¿Con promo?</th><th className="der">Subtotal</th><th /></tr></thead>
          <tbody>
            {items.map((x, i) => (
              <tr key={x.codigo + i}>
                <td>
                  <span className="a-cod">{x.codigo}</span><br />{x.nombre}
                  {x.precioPromo != null && x.precioLista != null && (
                    <><br /><span className="a-etq a-etq--naranja">Hoy tiene promo: {Math.round((1 - x.precioPromo / x.precioLista) * 100)}% menos ({pesos(x.precioPromo)} en vez de {pesos(x.precioLista)})</span></>
                  )}
                </td>
                <td><input className="a-input-mini" type="number" min={1} value={x.cantidad} onChange={(e) => cambiar(i, { cantidad: Math.max(1, +e.target.value) })} aria-label="Cantidad" /></td>
                <td><input className="a-input-mini a-input-mini--ancho" type="number" min={0} value={x.precio} onChange={(e) => cambiar(i, { precio: +e.target.value })} aria-label="Precio unitario" /></td>
                <td>
                  <label className="a-check" style={{ fontSize: 13.5, whiteSpace: 'nowrap' }}>
                    <input type="checkbox" checked={!!x.promo} aria-label="Vendido con promoción"
                      onChange={(e) => {
                        const promo = e.target.checked;
                        // Al tildar o destildar se usa el precio con o sin la promo del día (si la había).
                        const precio = promo ? x.precioPromo ?? x.precio : x.precioLista ?? x.precio;
                        cambiar(i, { promo, precio });
                      }} />
                    {x.promo ? 'Sí' : 'No'}
                  </label>
                </td>
                <td className="der num">{pesos(x.precio * x.cantidad)}</td>
                <td><button className="a-icono" type="button" onClick={() => onCambio(items.filter((_, j) => j !== i))} aria-label={`Quitar ${x.nombre}`}><IcoCerrar /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="a-items__buscar">
        <Buscador valor={q} onCambio={setQ} placeholder="Agregar producto por nombre o código" />
        {resultados.length > 0 && (
          <ul className="a-sugerencias">
            {resultados.map((p) => (
              <li key={p.c}><button type="button" onClick={() => agregar(p)}><span className="a-cod">{p.c}</span> {p.n}</button></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

