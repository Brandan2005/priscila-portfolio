import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { properties } from '../data/properties.js';

const TIPOS = [
  ['todos', 'Todos los tipos'],
  ['casas', 'Casas'],
  ['departamentos', 'Departamentos'],
  ['oficinas', 'Oficinas'],
  ['lotes', 'Lotes'],
  ['locales', 'Locales y Galpones'],
];

const ESTADOS = [
  ['todos', 'Todos los estados'],
  ['disponible', 'Disponible'],
  ['reservado', 'Reservado'],
  ['vendido', 'Vendido / Alquilado'],
];

export default function Propiedades() {
  const [params, setParams] = useSearchParams();

  const operacion = params.get('operacion') || 'todas';
  const zona = params.get('zona') || 'todas';
  const tipo = params.get('tipo') || 'todos';
  const estado = params.get('estado') || 'todos';
  const orden = params.get('orden') || 'relevancia';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'todos' || value === 'todas' || (key === 'orden' && value === 'relevancia')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let list = properties.filter((p) => {
      if (tipo !== 'todos' && p.tipo !== tipo) return false;
      if (zona !== 'todas' && p.zona !== zona) return false;
      if (operacion !== 'todas' && p.operacion !== operacion) return false;
      if (estado !== 'todos') {
        if (estado === 'vendido') {
          if (p.estado !== 'vendido' && p.estado !== 'alquilado') return false;
        } else if (p.estado !== estado) {
          return false;
        }
      }
      return true;
    });
    if (orden === 'precio-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (orden === 'precio-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (orden === 'sup-desc') list = [...list].sort((a, b) => b.sup - a.sup);
    return list;
  }, [tipo, zona, operacion, estado, orden]);

  return (
    <main className="wrap page-offset">
      <Reveal className="page-header">
        <p className="breadcrumb">Inicio &middot; Propiedades</p>
        <p className="eyebrow">Cartera completa</p>
        <h1>Todas nuestras propiedades</h1>
        <p className="lede">
          M&aacute;s de 60 propiedades activas en Floresta y barrios vecinos. Filtr&aacute; por tipo, zona,
          operaci&oacute;n y estado &mdash; disponible, reservada, vendida o alquilada, siempre a la vista.
        </p>
      </Reveal>

      <Reveal className="toolbar">
        <div className="toolbar-row">
          <div className="field">
            <label htmlFor="s-operacion">Operaci&oacute;n</label>
            <select id="s-operacion" value={operacion} onChange={(e) => update('operacion', e.target.value)}>
              <option value="todas">Venta y alquiler</option>
              <option value="venta">Venta</option>
              <option value="alquiler">Alquiler</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-zona">Zona</label>
            <select id="s-zona" value={zona} onChange={(e) => update('zona', e.target.value)}>
              <option value="todas">Todas las zonas</option>
              <option value="floresta">Floresta</option>
              <option value="monte-castro">Monte Castro</option>
              <option value="villa-devoto">Villa Devoto</option>
              <option value="liniers">Liniers</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-orden">Ordenar por</label>
            <select id="s-orden" value={orden} onChange={(e) => update('orden', e.target.value)}>
              <option value="relevancia">Relevancia</option>
              <option value="precio-asc">Menor precio</option>
              <option value="precio-desc">Mayor precio</option>
              <option value="sup-desc">Mayor superficie</option>
            </select>
          </div>
        </div>

        <div className="toolbar-row">
          <div className="filters">
            {TIPOS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`chip ${tipo === value ? 'active' : ''}`}
                onClick={() => update('tipo', value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-row">
          <div className="filters">
            {ESTADOS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`chip ${estado === value ? 'active' : ''}`}
                onClick={() => update('estado', value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="results-bar">
        <p className="results-count">
          <b>{filtered.length}</b> propiedades encontradas
        </p>
        <button type="button" className="clear-link" onClick={() => setParams({}, { replace: true })}>
          Limpiar filtros
        </button>
      </div>

      {filtered.length > 0 ? (
        <Reveal as="div" className="grid" stagger={0.06} key={`${tipo}-${zona}-${operacion}-${estado}-${orden}`}>
          {filtered.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </Reveal>
      ) : (
        <div className="empty-state">
          <h3>No encontramos propiedades con esos filtros</h3>
          <p>Prob&aacute; ajustando la b&uacute;squeda o mir&aacute; la cartera completa.</p>
          <button type="button" className="cta-btn" onClick={() => setParams({}, { replace: true })}>
            Limpiar filtros
          </button>
        </div>
      )}

      <Reveal as="div" className="cta-band">
        <div>
          <h2>&iquest;No encontraste lo que busc&aacute;s?</h2>
          <p>Cont&aacute;nos qu&eacute; necesit&aacute;s y te avisamos apenas entra algo as&iacute; a la cartera.</p>
        </div>
        <Link className="cta-btn" to="/contacto">
          Dej&aacute; tu b&uacute;squeda
        </Link>
      </Reveal>
    </main>
  );
}
