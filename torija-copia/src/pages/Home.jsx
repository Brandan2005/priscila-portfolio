import { useNavigate, Link } from 'react-router-dom';
import IntroSequence from '../components/IntroSequence.jsx';
import Reveal from '../components/Reveal.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { properties } from '../data/properties.js';

const featured = [properties[1], properties[9], properties[6]];

const zonas = [
  { name: 'Floresta', count: '24 propiedades' },
  { name: 'Monte Castro', count: '14 propiedades' },
  { name: 'Villa Devoto', count: '11 propiedades' },
  { name: 'Liniers', count: '9 propiedades' },
];

function PinIcon() {
  return (
    <svg className="zona-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 21s7-7.1 7-12a7 7 0 1 0-14 0c0 4.9 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.4" />
    </svg>
  );
}

export default function Home() {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const params = new URLSearchParams();
    for (const key of ['operacion', 'tipo', 'zona', 'estado']) {
      const value = form.get(key);
      if (value && value !== 'todos' && value !== 'todas') params.set(key, value);
    }
    navigate(`/propiedades${params.toString() ? `?${params}` : ''}`);
  };

  return (
    <>
      <IntroSequence />

      <main className="wrap">
        <section className="search-band">
          <Reveal>
            <p className="eyebrow">Martillero Nestor Omar Torija &middot; Matr&iacute;cula 563</p>
            <h1>Medio siglo abriendo las puertas de Floresta.</h1>
            <p className="lede">
              Casas, departamentos, oficinas, lotes y locales en Floresta, Monte Castro, Villa Devoto y Liniers.
              Cincuenta a&ntilde;os asesorando con el mismo trato: cercano, claro y sin vueltas.
            </p>
          </Reveal>

          <Reveal as="form" className="search-card" onSubmit={handleSearch}>
            <div className="field">
              <label htmlFor="f-op">Operaci&oacute;n</label>
              <select id="f-op" name="operacion" defaultValue="todas">
                <option value="todas">Venta y alquiler</option>
                <option value="venta">Venta</option>
                <option value="alquiler">Alquiler</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-tipo">Tipo</label>
              <select id="f-tipo" name="tipo" defaultValue="todos">
                <option value="todos">Todos los tipos</option>
                <option value="casas">Casas</option>
                <option value="departamentos">Departamentos</option>
                <option value="oficinas">Oficinas</option>
                <option value="lotes">Lotes</option>
                <option value="locales">Locales y Galpones</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-zona">Zona</label>
              <select id="f-zona" name="zona" defaultValue="todas">
                <option value="todas">Todas las zonas</option>
                <option value="floresta">Floresta</option>
                <option value="monte-castro">Monte Castro</option>
                <option value="villa-devoto">Villa Devoto</option>
                <option value="liniers">Liniers</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-estado">Estado</label>
              <select id="f-estado" name="estado" defaultValue="todos">
                <option value="todos">Todos los estados</option>
                <option value="disponible">Disponible</option>
                <option value="reservado">Reservado</option>
                <option value="vendido">Vendido / Alquilado</option>
              </select>
            </div>
            <button className="cta-btn" type="submit">
              Buscar
            </button>
          </Reveal>
        </section>

        <Reveal as="div" className="stats" stagger={0.08}>
          <div className="stat">
            <div className="num mono">50</div>
            <div className="label">A&ntilde;os en Floresta</div>
          </div>
          <div className="stat">
            <div className="num mono">60+</div>
            <div className="label">Propiedades activas</div>
          </div>
          <div className="stat">
            <div className="num mono">563</div>
            <div className="label">Matr&iacute;cula CUCIBA</div>
          </div>
          <div className="stat">
            <div className="num mono">4</div>
            <div className="label">Barrios que cubrimos</div>
          </div>
        </Reveal>

        <section>
          <Reveal as="div" className="section-head">
            <div>
              <p className="eyebrow">Cartera actual</p>
              <h2>Propiedades destacadas</h2>
            </div>
            <Link className="ghost-btn" style={{ borderColor: 'var(--line)', color: 'var(--ink-soft)' }} to="/propiedades">
              Ver todas las propiedades &rarr;
            </Link>
          </Reveal>

          <Reveal as="div" className="grid" stagger={0.12}>
            {featured.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </Reveal>
        </section>

        <Reveal as="section" className="institucional" style={{ marginTop: 100 }}>
          <div className="inst-photo">
            <img src="/images/about.jpg" alt="Fachada de una vivienda cl&aacute;sica de Floresta" />
          </div>
          <div>
            <p className="eyebrow">Instituci&oacute;n</p>
            <h2>Torija Propiedades, un s&iacute;mbolo de Floresta</h2>
            <p className="lede" style={{ marginTop: 14 }}>
              Nestor Omar Torija integra la C&aacute;mara Inmobiliaria Argentina (CIA) y CUCIBA desde 2010. Medio
              siglo de experiencia, seriedad y asesoramiento legal integral, en el mismo local desde 1974.
            </p>
            <Link className="cta-btn" style={{ marginTop: 22 }} to="/quienes-somos">
              Conoc&eacute; toda nuestra historia
            </Link>
          </div>
        </Reveal>

        <Reveal as="section" className="zonas-band">
          <p className="eyebrow">D&oacute;nde operamos</p>
          <h2>Cuatro barrios, un mismo trato</h2>
          <p className="lede" style={{ marginTop: 10 }}>
            Floresta, Monte Castro, Villa Devoto y Liniers &mdash; la misma cercan&iacute;a de siempre.
          </p>
          <Reveal as="div" className="zonas-grid" stagger={0.08}>
            {zonas.map((z) => (
              <div className="zona-card" key={z.name}>
                <PinIcon />
                <div>
                  <div className="zona-name">{z.name}</div>
                  <div className="zona-count">{z.count}</div>
                </div>
              </div>
            ))}
          </Reveal>
        </Reveal>

        <Reveal as="div" className="cta-band">
          <div>
            <h2>&iquest;Pensando en vender o alquilar?</h2>
            <p>Tasamos tu propiedad sin cargo y te acompa&ntilde;amos con el mismo asesoramiento legal de siempre.</p>
          </div>
          <Link className="cta-btn" to="/contacto">
            Habl&aacute; con Torija
          </Link>
        </Reveal>
      </main>
    </>
  );
}
