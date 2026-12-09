import { useEffect, useRef, useState, type FormEvent } from 'react';
import { cambiarCantidad, leerLista, soloRetiro, linkWhatsApp, mensajeProductos, registrarConsulta, vaciarLista, type DatosContacto } from '../lib/consulta';
import { leerConfig, asegurarDemo } from '../lib/db';
import { pesos } from '../lib/precios';
import type { Item } from '../lib/tipos';
import { IcoCerrar, IcoWhatsApp } from '../components/Iconos';

const VACIO: DatosContacto = { nombre: '', apellido: '', telefono: '', email: '', entrega: 'retiro', zona: '', comentario: '' };
const CLAVE_DATOS = 'mg:datos';

function leerDatos(): DatosContacto {
  try {
    return { ...VACIO, ...JSON.parse(localStorage.getItem(CLAVE_DATOS) || '{}') };
  } catch {
    return VACIO;
  }
}

export default function ListaConsulta() {
  const [items, setItems] = useState<Item[]>([]);
  const [abierto, setAbierto] = useState(false);
  const [paso, setPaso] = useState<'lista' | 'datos' | 'enviado'>('lista');
  const [d, setD] = useState<DatosContacto>(VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setItems(leerLista());
    setD(leerDatos());
    asegurarDemo();
    const alLista = (e: Event) => setItems((e as CustomEvent<Item[]>).detail);
    const alAgregar = (e: Event) => {
      const it = (e as CustomEvent<Item>).detail;
      setToast(`Agregaste ${it.nombre.length > 48 ? it.nombre.slice(0, 46) + '…' : it.nombre}`);
    };
    const alClic = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-abrir-lista]')) {
        setPaso('lista');
        setAbierto(true);
      }
    };
    window.addEventListener('mg:lista', alLista);
    window.addEventListener('mg:abrir-lista', alAgregar);
    document.addEventListener('click', alClic);
    // Número de WhatsApp configurado en el panel.
    const wa = leerConfig().whatsapp;
    document.querySelectorAll<HTMLAnchorElement>('[data-wa]').forEach((a) => (a.href = a.href.replace(/wa\.me\/\d+/, `wa.me/${wa}`)));
    return () => {
      window.removeEventListener('mg:lista', alLista);
      window.removeEventListener('mg:abrir-lista', alAgregar);
      document.removeEventListener('click', alClic);
    };
  }, []);

  // Contador del encabezado (fuera de esta isla).
  useEffect(() => {
    const n = items.reduce((s, x) => s + x.cantidad, 0);
    document.querySelectorAll<HTMLElement>('[data-contador]').forEach((el) => {
      if (el.textContent !== String(n)) {
        el.textContent = String(n);
        el.removeAttribute('data-pop');
        void el.offsetWidth;
        el.setAttribute('data-pop', '');
      }
    });
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!abierto) return;
    cerrarRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = '';
    };
  }, [abierto]);

  const total = items.reduce((s, x) => s + x.precio * x.cantidad, 0);
  const sinPrecio = items.some((x) => !x.precio);
  const retiro = soloRetiro(items);
  const conInstalacion = items.filter((x) => x.instalacion);

  const set = (k: keyof DatosContacto) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value });

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!d.nombre.trim()) err.nombre = 'Escribí tu nombre.';
    if (!d.apellido.trim()) err.apellido = 'Escribí tu apellido.';
    if (d.telefono.replace(/\D/g, '').length < 8) err.telefono = 'Escribí un teléfono con código de área.';
    if (d.entrega === 'envio' && !d.zona?.trim()) err.zona = 'Indicá la dirección o zona para el envío.';
    setErrores(err);
    if (Object.keys(err).length) return;
    try {
      localStorage.setItem(CLAVE_DATOS, JSON.stringify({ nombre: d.nombre, apellido: d.apellido, telefono: d.telefono, email: d.email }));
    } catch {
      /* sin almacenamiento */
    }
    const mensaje = mensajeProductos(items, d);
    // Se abre la ventana antes de guardar para que el navegador no la bloquee.
    const ventana = window.open(linkWhatsApp(mensaje), '_blank');
    await registrarConsulta(d, { tipo: 'productos', items: items.map(({ img: _img, ...x }) => x), mensaje });
    if (!ventana) location.href = linkWhatsApp(mensaje);
    vaciarLista();
    setPaso('enviado');
  };

  return (
    <>
      <div className="velo" data-abierto={abierto ? '1' : '0'} onClick={() => setAbierto(false)} />
      <aside className="cajon-lista" data-abierto={abierto ? '1' : '0'} aria-label="Mi pedido" aria-hidden={!abierto} inert={!abierto}>
        <div className="cajon-lista__cabeza">
          <h2 className="h3">{paso === 'datos' ? 'Tus datos' : 'Mi pedido'}</h2>
          <button ref={cerrarRef} className="icono-btn" type="button" onClick={() => setAbierto(false)} aria-label="Cerrar">
            <IcoCerrar />
          </button>
        </div>

        {paso === 'enviado' ? (
          <div className="cajon-lista__cuerpo">
            <div className="vacio">
              <img src="/img/p/calefon.svg" alt="" />
              <h3 className="h3">Listo, te abrimos WhatsApp</h3>
              <p>Mandá el mensaje que te armamos. Te respondemos con el stock, el total y los datos para la transferencia.</p>
              <button className="btn btn--borde" type="button" onClick={() => { setAbierto(false); setPaso('lista'); }}>Seguir mirando</button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="cajon-lista__cuerpo">
            <div className="vacio">
              <img src="/img/p/perilla.svg" alt="" />
              <h3 className="h3">Tu pedido está vacío</h3>
              <p>Tocá "Agregar" en cada producto que quieras. Después nos mandás la lista por WhatsApp.</p>
              <a className="btn btn--accion" href="/tienda/" onClick={() => setAbierto(false)}>Ver el catálogo</a>
            </div>
          </div>
        ) : paso === 'lista' ? (
          <>
            <div className="cajon-lista__cuerpo">
              {items.map((x) => (
                <div className="linea-item" key={x.codigo}>
                  <img src={x.img || '/img/p/repuesto.svg'} alt="" />
                  <div>
                    <div className="linea-item__nombre">{x.nombre}</div>
                    <div className="codigo" style={{ fontSize: 13 }}>{x.codigo}</div>
                    <div className="num" style={{ fontSize: 14, fontWeight: 650 }}>{x.precio ? pesos(x.precio) : 'Precio a consultar'}</div>
                    {(x.soloRetiro || x.instalacion) && (
                      <ul className="prod__avisos" style={{ fontSize: 13 }}>
                        {x.instalacion && <li className="aviso-inst">Instalación incluida</li>}
                        {x.soloRetiro && <li className="aviso-retiro">Se retira en el local</li>}
                      </ul>
                    )}
                  </div>
                  <div className="cantidad" role="group" aria-label={`Cantidad de ${x.nombre}`}>
                    <button type="button" onClick={() => cambiarCantidad(x.codigo, x.cantidad - 1)} aria-label="Quitar uno">−</button>
                    <span>{x.cantidad}</span>
                    <button type="button" onClick={() => cambiarCantidad(x.codigo, x.cantidad + 1)} aria-label="Sumar uno">+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="cajon-lista__pie">
              <div className="total-fila">
                <span>Total estimado</span>
                <strong>{pesos(total)}</strong>
              </div>
              {sinPrecio && <p className="nota-form" style={{ marginBottom: 12 }}>Algunos productos no tienen precio publicado: te lo pasamos por WhatsApp.</p>}
              <button className="btn btn--accion" style={{ width: '100%' }} type="button" onClick={() => setPaso('datos')}>Continuar</button>
              <p className="nota-form" style={{ marginTop: 10, textAlign: 'center' }}>No se paga en la página. Te escribimos por WhatsApp para confirmar y pagás por transferencia.</p>
            </div>
          </>
        ) : (
          <form className="form" onSubmit={enviar} noValidate style={{ display: 'contents' }}>
            <div className="cajon-lista__cuerpo form" style={{ paddingTop: 20 }}>
              <div className="fila-2">
                <Campo label="Nombre" error={errores.nombre}><input value={d.nombre} onChange={set('nombre')} autoComplete="given-name" required /></Campo>
                <Campo label="Apellido" error={errores.apellido}><input value={d.apellido} onChange={set('apellido')} autoComplete="family-name" required /></Campo>
              </div>
              <Campo label="Teléfono" error={errores.telefono}><input value={d.telefono} onChange={set('telefono')} type="tel" inputMode="tel" autoComplete="tel" placeholder="11 2345-6789" required /></Campo>
              <Campo label="Email" opcional><input value={d.email} onChange={set('email')} type="email" autoComplete="email" /></Campo>
              <div className="campo">
                <span>¿Cómo lo querés recibir?</span>
                <div className="segmentado">
                  <label><input type="radio" name="entrega" checked={d.entrega === 'retiro'} onChange={() => setD({ ...d, entrega: 'retiro' })} />Lo retiro en el local</label>
                  <label><input type="radio" name="entrega" checked={d.entrega === 'envio'} onChange={() => setD({ ...d, entrega: 'envio' })} />Envío a mi casa</label>
                </div>
              </div>
              {d.entrega === 'envio' && retiro.length > 0 && (
                <div className="aviso-entrega" role="note">
                  {retiro.length === items.length ? (
                    <p><strong>{retiro.length === 1 ? 'Este producto se retira' : 'Estos productos se retiran'} en el local</strong> por su tamaño. Igual mandanos el pedido: te decimos si te lo podemos llevar y cuánto cuesta.</p>
                  ) : (
                    <p><strong>Te enviamos lo chico, y lo grande se retira en el local:</strong></p>
                  )}
                  <ul>{retiro.map((x) => <li key={x.codigo}>{x.nombre}</li>)}</ul>
                  {retiro.length < items.length && <p>Si preferís que te llevemos todo junto, escribilo en el comentario y lo coordinamos.</p>}
                </div>
              )}
              {d.entrega === 'envio' && (
                <Campo label="Dirección o barrio" error={errores.zona}><input value={d.zona} onChange={set('zona')} autoComplete="street-address" /></Campo>
              )}
              {conInstalacion.length > 0 && (
                <div className="aviso-entrega aviso-entrega--ok" role="note">
                  <p><strong>Incluye instalación:</strong> {conInstalacion.map((x) => x.nombre).join(', ')}. Coordinamos con vos el día de la visita.</p>
                </div>
              )}
              <Campo label="Comentario" opcional><textarea value={d.comentario} onChange={set('comentario')} placeholder="Por ejemplo: modelo del artefacto" /></Campo>
            </div>
            <div className="cajon-lista__pie" style={{ display: 'grid', gap: 10 }}>
              <button className="btn btn--wa" type="submit"><IcoWhatsApp />Enviar por WhatsApp</button>
              <button className="btn btn--borde btn--chico" type="button" onClick={() => setPaso('lista')}>Volver a la lista</button>
            </div>
          </form>
        )}
      </aside>
      <div className="toast" role="status" data-v={toast ? '1' : '0'}>
        {toast}{' '}
        {toast && (
          <button type="button" data-abrir-lista style={{ background: 'none', border: 0, color: '#A9C8FF', fontWeight: 700, cursor: 'pointer', pointerEvents: 'auto' }}>
            Ver pedido
          </button>
        )}
      </div>
    </>
  );
}

export function Campo({ label, error, opcional, children }: { label: string; error?: string; opcional?: boolean; children: React.ReactNode }) {
  return (
    <label className="campo" data-error={error ? '' : undefined}>
      <span>
        {label} {opcional && <em>(opcional)</em>}
      </span>
      {children}
      {error && <span className="campo__error">{error}</span>}
    </label>
  );
}
