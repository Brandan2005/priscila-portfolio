import { useEffect, useState, type FormEvent } from 'react';
import './admin.css';
import { ProveedorUI, useColeccion } from './ui';
import { IcoMenu } from '../components/Iconos';
import Resumen from './Resumen';
import Clientes, { FichaCliente } from './Clientes';
import Consultas from './Consultas';
import Ventas from './Ventas';
import Servicios from './Servicios';
import Agenda from './Agenda';
import Equipo from './Equipo';
import Productos from './Productos';
import Ajustes from './Ajustes';
import Archivo from './Archivo';
import { asegurarDemo } from '../lib/db';
import Tutorial from './Tutorial';
import Boti from './boti/Boti';
import BuscadorGeneral from './BuscadorGeneral';

// Acceso de demostración. Con Firebase se reemplaza por Firebase Authentication (email y contraseña).
const CLAVE_DEMO = 'mundogas';

function useRuta() {
  const leer = () => (location.hash.replace(/^#\/?/, '') || 'resumen').split('/');
  const [ruta, setRuta] = useState<string[]>(['resumen']);
  useEffect(() => {
    setRuta(leer());
    const f = () => {
      setRuta(leer());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return ruta;
}

// Cada sección con una frase que explica para qué sirve (se ve en el menú).
export const SECCIONES: [string, string, string][] = [
  ['resumen', 'Resumen', 'Cómo viene el negocio'],
  ['consultas', 'Consultas', 'Pedidos que llegan de la web'],
  ['clientes', 'Clientes', 'Fichas con todo lo de cada uno'],
  ['ventas', 'Ventas', 'Lo que se vendió'],
  ['servicios', 'Services', 'Visitas técnicas a domicilio'],
  ['agenda', 'Agenda', 'Visitas de la semana'],
  ['equipo', 'Equipo', 'Técnicos y días trabajados'],
  ['productos', 'Productos y precios', 'Precios, descuentos y envíos'],
  ['ajustes', 'Ajustes', 'WhatsApp, margen e IVA'],
  ['archivo', 'Archivo', 'Lo archivado, para recuperar'],
];

export default function App() {
  const [entro, setEntro] = useState<boolean | null>(null);
  useEffect(() => {
    let ok = false;
    try {
      ok = sessionStorage.getItem('mg:sesion') === '1';
    } catch {
      /* sin almacenamiento */
    }
    asegurarDemo().then(() => setEntro(ok));
  }, []);
  if (entro === null) return null;
  if (!entro) return <Login onEntrar={() => setEntro(true)} />;
  return (
    <ProveedorUI>
      <Panel onSalir={() => setEntro(false)} />
    </ProveedorUI>
  );
}

function Login({ onEntrar }: { onEntrar: () => void }) {
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const entrar = (e: FormEvent) => {
    e.preventDefault();
    if (clave.trim().toLowerCase() !== CLAVE_DEMO) return setError('La contraseña no es correcta.');
    try {
      sessionStorage.setItem('mg:sesion', '1');
    } catch {
      /* sin almacenamiento */
    }
    onEntrar();
  };
  return (
    <div className="a-login">
      <form className="a-login__caja" onSubmit={entrar}>
        <a href="/" className="logo"><span className="logo__texto" style={{ color: 'var(--ink)' }}>Mundo Gas</span></a>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>Panel del local</h1>
          <p className="a-sub" style={{ marginTop: 4 }}>Clientes, consultas, ventas, services y precios.</p>
        </div>
        <label className="a-campo">
          <span>Contraseña</span>
          <input type="password" value={clave} onChange={(e) => { setClave(e.target.value); setError(''); }} autoFocus autoComplete="current-password" />
          {error && <small>{error}</small>}
        </label>
        <button className="a-btn a-btn--primario" type="submit" style={{ justifyContent: 'center' }}>Entrar</button>
        <p className="a-aviso">Versión de demostración: la contraseña es <strong>mundogas</strong> y los datos se guardan solo en este navegador.</p>
      </form>
    </div>
  );
}

function Panel({ onSalir }: { onSalir: () => void }) {
  const ruta = useRuta();
  const [menu, setMenu] = useState(false);
  const consultas = useColeccion('consultas');
  const nuevas = consultas?.filter((c) => c.estado === 'nueva').length ?? 0;
  useEffect(() => setMenu(false), [ruta.join('/')]);

  const salir = () => {
    try {
      sessionStorage.removeItem('mg:sesion');
    } catch {
      /* sin almacenamiento */
    }
    onSalir();
  };

  let vista;
  switch (ruta[0]) {
    case 'clientes': vista = ruta[1] === 'nuevo' ? <Clientes key="nuevo" nuevoInicial /> : ruta[1] ? <FichaCliente key={ruta.join('/')} id={ruta[1]} editar={ruta[2] === 'editar'} /> : <Clientes />; break;
    case 'consultas': vista = <Consultas />; break;
    case 'ventas': vista = <Ventas key={ruta.join('/')} nueva={ruta[1] === 'nuevo' ? { clienteId: ruta[2] } : undefined} />; break;
    case 'servicios': vista = <Servicios key={ruta.join('/')} nuevo={ruta[1] === 'nuevo' ? { clienteId: ruta[2] } : undefined} soloDeben={ruta[1] === 'deben'} />; break;
    case 'agenda': vista = <Agenda />; break;
    case 'equipo': vista = <Equipo key={ruta.join('/')} nuevaPersona={ruta[1] === 'nuevo'} />; break;
    case 'productos': vista = <Productos key={ruta.join('/')} buscarInicial={ruta[1] === 'buscar' ? decodeURIComponent(ruta[2] ?? '') : ''} />; break;
    case 'ajustes': vista = <Ajustes />; break;
    case 'archivo': vista = <Archivo />; break;
    default: vista = <Resumen />;
  }

  return (
    <div className="a-app">
      <div className="a-menu-movil">
        <button className="a-icono" type="button" onClick={() => setMenu(true)} aria-label="Abrir menú"><IcoMenu /></button>
        <strong>Mundo Gas</strong>
      </div>
      <aside className="a-lateral" data-abierto={menu ? '1' : '0'}>
        <a href="#/resumen" className="logo"><span className="logo__texto">Mundo Gas</span></a>
        <nav className="a-nav" aria-label="Secciones del panel">
          {SECCIONES.map(([id, nombre, desc], i) => (
            <div key={id} style={{ display: 'contents' }}>
              {(i === 6 || i === 8) && <div className="a-nav__sep" />}
              <a href={`#/${id}`} aria-current={ruta[0] === id ? 'page' : undefined} data-tour={`nav-${id}`}>
                <div className="a-nav__txt"><strong>{nombre}</strong><small>{desc}</small></div>
                {id === 'consultas' && nuevas > 0 && <span>{nuevas}</span>}
              </a>
            </div>
          ))}
        </nav>
        <div className="a-lateral__pie">
          <a href="/" target="_blank" rel="noopener">Ver la tienda</a>
          <button className="a-btn a-btn--suave a-btn--chico" style={{ color: '#c4cfdc', justifyContent: 'flex-start', padding: 0 }} type="button" onClick={salir}>Cerrar sesión</button>
        </div>
      </aside>
      {menu && <div style={{ position: 'fixed', inset: 0, zIndex: 89 }} onClick={() => setMenu(false)} />}
      <main className="a-main">
        <div className="a-barra-sup">
          <BuscadorGeneral />
          <button className="a-btn a-btn--suave" type="button" onClick={() => window.dispatchEvent(new CustomEvent('mg:tutorial', { detail: 'bienvenida' }))}>Recorrido por el panel</button>
        </div>
        {vista}
      </main>
      <Tutorial />
      <Boti ruta={ruta[1] && ruta[0] === 'clientes' ? 'ficha' : ruta[0]} />
    </div>
  );
}
