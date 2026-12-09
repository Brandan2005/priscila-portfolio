import { useEffect, useMemo, useState } from 'react';
import { logistica, normalizar, precioFinal, RUBROS, type ProductoBase, type RubroId } from '../lib/precios';
import { cargarCatalogo } from './cargarCatalogo';
import { usePrecios } from './usePrecios';
import TarjetaProducto from './TarjetaProducto';
import { IcoBuscar, IcoFiltro, IcoWhatsApp } from '../components/Iconos';
import { leerConfig, leerStats } from '../lib/db';

interface Props {
  inicial: ProductoBase[];
  rubro?: RubroId | '';
  conteos: Record<string, number>;
}

const MARCAS = ['Orbis', 'Longvie', 'Domec', 'Escorial', 'Volcán', 'Eskabe', 'Emegé', 'Rheem', 'Martiri', 'Señorial', 'Patrick', 'Aurora', 'Florencia'];
const POR_PAGINA = 48;
// La lista usa abreviaturas y términos técnicos: se traducen las palabras que usa la gente.
const SINONIMOS: Record<string, string> = { membrana: 'diafragma', membranas: 'diafragma', llave: 'llav', garrafa: 'garraf', manguera: 'flexible' };
type Orden = 'relevancia' | 'menor' | 'mayor' | 'nombre' | 'vistos';

function leerURL() {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(location.search);
}

export default function Catalogo({ inicial, rubro: rubroFijo = '', conteos }: Props) {
  const { cfg, ajustes } = usePrecios();
  const [todos, setTodos] = useState<ProductoBase[] | null>(null);
  const [q, setQ] = useState('');
  const [rubro, setRubro] = useState<RubroId | ''>(rubroFijo);
  const [sub, setSub] = useState('');
  const [marca, setMarca] = useState('');
  const [gas, setGas] = useState('');
  const [promo, setPromo] = useState(false);
  const [inst, setInst] = useState(false);
  const [envia, setEnvia] = useState(false);
  const [orden, setOrden] = useState<Orden>('relevancia');
  const [pagina, setPagina] = useState(1);
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  useEffect(() => {
    const u = leerURL();
    setQ(u.get('q') ?? '');
    setSub(u.get('sub') ?? '');
    setMarca(u.get('marca') ?? '');
    if (!rubroFijo && u.get('rubro')) setRubro(u.get('rubro') as RubroId);
    cargarCatalogo().then(setTodos).catch(() => setTodos(inicial));
  }, []);

  // Mantiene la URL al día para poder compartir una búsqueda.
  useEffect(() => {
    if (!todos) return;
    const u = new URLSearchParams();
    if (q) u.set('q', q);
    if (!rubroFijo && rubro) u.set('rubro', rubro);
    if (sub) u.set('sub', sub);
    if (marca) u.set('marca', marca);
    const s = u.toString();
    history.replaceState(history.state, '', location.pathname + (s ? '?' + s : ''));
    setPagina(1);
  }, [q, rubro, sub, marca, gas, promo, inst, envia, orden, todos]);

  const stats = useMemo(() => (todos ? leerStats().porProducto : {}), [todos]);

  const filtrados = useMemo(() => {
    if (!todos) return inicial;
    const tokens = normalizar(q).split(/\s+/).filter(Boolean).map((t) => SINONIMOS[t] ?? t);
    let r = todos.filter((p) => {
      if (ajustes[p.c]?.oculto) return false;
      if (rubro && p.r !== rubro) return false;
      if (sub && p.u !== sub) return false;
      if (marca && !p.m.includes(marca)) return false;
      if (gas && p.g !== gas) return false;
      if (promo && !ajustes[p.c]?.promo) return false;
      if (inst && !logistica(p, ajustes[p.c]).instalacion) return false;
      if (envia && !logistica(p, ajustes[p.c]).envio) return false;
      if (tokens.length) {
        const txt = normalizar(`${p.n} ${p.c} ${p.u} ${p.m.join(' ')}`);
        return tokens.every((t) => txt.includes(t));
      }
      return true;
    });
    const precio = (p: ProductoBase) => precioFinal(p, cfg, ajustes[p.c]).final || Infinity;
    if (orden === 'menor') r = [...r].sort((a, b) => precio(a) - precio(b));
    if (orden === 'mayor') r = [...r].sort((a, b) => (precio(b) === Infinity ? -1 : precio(b)) - (precio(a) === Infinity ? -1 : precio(a)));
    if (orden === 'nombre') r = [...r].sort((a, b) => a.n.localeCompare(b.n, 'es'));
    if (orden === 'vistos') r = [...r].sort((a, b) => (stats[b.c]?.v ?? 0) - (stats[a.c]?.v ?? 0));
    if (orden === 'relevancia') r = [...r].sort((a, b) => Number(!!ajustes[b.c]?.destacado) - Number(!!ajustes[a.c]?.destacado));
    return r;
  }, [todos, q, rubro, sub, marca, gas, promo, inst, envia, orden, ajustes, cfg, stats]);

  const subcategorias = useMemo(() => {
    if (!todos || !rubro) return [];
    const m = new Map<string, number>();
    todos.forEach((p) => p.r === rubro && m.set(p.u, (m.get(p.u) ?? 0) + 1));
    return [...m.entries()];
  }, [todos, rubro]);

  const visibles = filtrados.slice(0, pagina * POR_PAGINA);
  const hayFiltros = !!(q || (!rubroFijo && rubro) || sub || marca || gas || promo || inst || envia);
  const limpiar = () => {
    setQ('');
    if (!rubroFijo) setRubro('');
    setSub('');
    setMarca('');
    setGas('');
    setPromo(false);
    setInst(false);
    setEnvia(false);
  };
  const waBuscar = `https://wa.me/${typeof window !== 'undefined' ? leerConfig().whatsapp : ''}?text=${encodeURIComponent(`Hola Mundo Gas, estoy buscando: ${q || 'un repuesto'}. ¿Lo tienen?`)}`;

  return (
    <div className="catalogo">
      <aside className="filtros" data-abierto={filtrosAbiertos ? '1' : '0'} aria-label="Filtros">
        <h2 className="h3 filtros__titulo-movil">Filtrar</h2>
        {!rubroFijo ? (
          <div>
            <h3>Artefacto</h3>
            <div className="lista-rubros">
              <button type="button" aria-pressed={!rubro} onClick={() => { setRubro(''); setSub(''); }}>
                Todo <small>{Object.values(conteos).reduce((a, b) => a + b, 0).toLocaleString('es-AR')}</small>
              </button>
              {RUBROS.map((r) => (
                <button type="button" key={r.id} aria-pressed={rubro === r.id} onClick={() => { setRubro(r.id); setSub(''); }}>
                  {r.corto} <small>{conteos[r.id]?.toLocaleString('es-AR')}</small>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {subcategorias.length > 1 && (
          <div>
            <h3>Tipo de repuesto</h3>
            <div className="lista-rubros">
              <button type="button" aria-pressed={!sub} onClick={() => setSub('')}>Todos</button>
              {subcategorias.map(([s, n]) => (
                <button type="button" key={s} aria-pressed={sub === s} onClick={() => setSub(sub === s ? '' : s)}>
                  {s} <small>{n}</small>
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <h3>Marca del artefacto</h3>
          <div className="chips">
            {MARCAS.map((m) => (
              <button type="button" className="chip" key={m} aria-pressed={marca === m} onClick={() => setMarca(marca === m ? '' : m)}>{m}</button>
            ))}
          </div>
        </div>
        <div>
          <h3>Tipo de gas</h3>
          <div className="chips">
            <button type="button" className="chip" aria-pressed={gas === 'GN'} onClick={() => setGas(gas === 'GN' ? '' : 'GN')}>Gas natural</button>
            <button type="button" className="chip" aria-pressed={gas === 'GE'} onClick={() => setGas(gas === 'GE' ? '' : 'GE')}>Gas envasado</button>
          </div>
        </div>
        <div>
          <h3>Mostrar solo</h3>
          <div className="chips">
            <button type="button" className="chip" aria-pressed={promo} onClick={() => setPromo(!promo)}>Con descuento</button>
            <button type="button" className="chip" aria-pressed={envia} onClick={() => setEnvia(!envia)}>Se puede enviar</button>
            <button type="button" className="chip" aria-pressed={inst} onClick={() => setInst(!inst)}>Con instalación</button>
          </div>
        </div>
        {hayFiltros && <button type="button" className="btn btn--borde btn--chico" onClick={limpiar}>Quitar filtros</button>}
        <button type="button" className="btn btn--accion filtros__cerrar" onClick={() => setFiltrosAbiertos(false)}>
          Ver {filtrados.length.toLocaleString('es-AR')} productos
        </button>
      </aside>

      <div>
        <div className="barra-cat">
          <label className="buscador">
            <IcoBuscar />
            <span className="sr-only">Buscar</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscá por repuesto, marca o código" />
          </label>
          <button type="button" className="btn btn--borde filtros-btn" onClick={() => setFiltrosAbiertos(true)}><IcoFiltro />Filtros</button>
          <label>
            <span className="sr-only">Ordenar</span>
            <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
              <option value="relevancia">Destacados primero</option>
              <option value="vistos">Más vistos</option>
              <option value="menor">Menor precio</option>
              <option value="mayor">Mayor precio</option>
              <option value="nombre">Nombre A-Z</option>
            </select>
          </label>
        </div>
        <p className="resultado" aria-live="polite">
          {todos ? `${filtrados.length.toLocaleString('es-AR')} productos` : 'Cargando catálogo'}
          {marca && ` compatibles con ${marca}`}
          {q && ` para "${q}"`}
        </p>

        {filtrados.length === 0 ? (
          <div className="banda-foto">
            <div className="banda-foto__icono"><IcoBuscar /></div>
            <div>
              <h3 className="h3">No encontramos "{q}" en la tienda</h3>
              <p>No todo lo que tenemos está publicado. Preguntanos por WhatsApp y te decimos si lo conseguimos.</p>
            </div>
            <a className="btn btn--wa" href={waBuscar} target="_blank" rel="noopener"><IcoWhatsApp />Consultar</a>
          </div>
        ) : (
          <div className="grilla-productos">
            {visibles.map((p) => (
              <TarjetaProducto key={p.c} p={p} cfg={cfg} ajuste={ajustes[p.c]} />
            ))}
          </div>
        )}
        {visibles.length < filtrados.length && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
            <button className="btn btn--borde" type="button" onClick={() => setPagina(pagina + 1)}>
              Ver más productos ({(filtrados.length - visibles.length).toLocaleString('es-AR')} restantes)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
