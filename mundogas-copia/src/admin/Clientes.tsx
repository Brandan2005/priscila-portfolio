import { useMemo, useState } from 'react';
import { archivar } from '../lib/db';
import type { Cliente } from '../lib/tipos';
import { Buscador, coincide, Etiqueta, Kpi, Pestanas, Vacio, fecha, haceDias, pesos, relativo, useColeccion, useUI, waLink, Cabecera } from './ui';
import { ESTADOS_SERVICIO, EstadoPago, FormCliente, FormServicio, FormVenta, deudaDe, restaVenta } from './formularios';
import { IcoMas, IcoWhatsApp } from '../components/Iconos';

const ORIGEN: Record<Cliente['origen'], string> = { web: 'Página web', local: 'Local', whatsapp: 'WhatsApp', telefono: 'Llamada' };

export default function Clientes({ nuevoInicial = false }: { nuevoInicial?: boolean }) {
  const clientes = useColeccion('clientes');
  const ventas = useColeccion('ventas');
  const servicios = useColeccion('servicios');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'reciente' | 'gasto' | 'nombre'>('reciente');
  const [nuevo, setNuevo] = useState(nuevoInicial);

  const filas = useMemo(() => {
    if (!clientes) return [];
    const r = clientes
      .filter((c) => coincide(`${c.nombre} ${c.apellido} ${c.telefono} ${c.email ?? ''} ${c.direccion ?? ''} ${c.localidad ?? ''} ${c.notas ?? ''}`, q))
      .map((c) => {
        const vs = (ventas ?? []).filter((v) => v.clienteId === c.id);
        const ss = (servicios ?? []).filter((s) => s.clienteId === c.id && s.estado !== 'cancelado');
        const fechas = [c.creado.slice(0, 10), ...vs.map((v) => v.fecha), ...ss.map((s) => s.fecha)].sort();
        return { c, debe: deudaDe(c.id, servicios ?? []) + vs.reduce((a, v) => a + restaVenta(v), 0), compras: vs.length, services: ss.length, gasto: vs.reduce((s, v) => s + v.total, 0) + ss.filter((s) => s.estado === 'terminado').reduce((s, x) => s + x.total, 0), ultima: fechas[fechas.length - 1] };
      });
    if (orden === 'gasto') r.sort((a, b) => b.gasto - a.gasto);
    if (orden === 'nombre') r.sort((a, b) => `${a.c.apellido}${a.c.nombre}`.localeCompare(`${b.c.apellido}${b.c.nombre}`, 'es'));
    if (orden === 'reciente') r.sort((a, b) => b.ultima.localeCompare(a.ultima));
    return r;
  }, [clientes, ventas, servicios, q, orden]);

  return (
    <>
      <Cabecera titulo="Clientes" texto={`${clientes?.length ?? 0} clientes. Tocá uno para ver su ficha completa.`} tutorial="clientes"
        ayuda="Si alguien viene al local, cargalo con Nuevo cliente: alcanza con nombre, apellido y teléfono. Los que escriben desde la página se cargan solos.">
        <button className="a-btn a-btn--primario" type="button" data-tour="nuevo-cliente" onClick={() => setNuevo(true)}><IcoMas />Nuevo cliente</button>
      </Cabecera>
      <section className="a-panel">
        <div className="a-filtros" data-tour="buscar">
          <Buscador valor={q} onCambio={setQ} placeholder="Buscar por teléfono, nombre o dirección" />
          <select value={orden} onChange={(e) => setOrden(e.target.value as typeof orden)} aria-label="Ordenar">
            <option value="reciente">Actividad reciente</option>
            <option value="gasto">Mayor gasto</option>
            <option value="nombre">Apellido A-Z</option>
          </select>
        </div>
        {filas.length === 0 ? (
          <Vacio titulo={q ? `No hay clientes que coincidan con "${q}"` : 'Todavía no hay clientes'} texto="Cargá a quien venga al local con nombre, apellido y teléfono." accion={<button className="a-btn" type="button" onClick={() => setNuevo(true)}>Nuevo cliente</button>} />
        ) : (
          <div className="a-scroll" data-tour="tabla">
            <table className="a-tabla">
              <thead><tr><th>Cliente</th><th>Teléfono</th><th>Llegó por</th><th className="der">Compras</th><th className="der">Services</th><th className="der">Total gastado</th><th>Debe</th><th>Última actividad</th></tr></thead>
              <tbody>
                {filas.map(({ c, compras, services, gasto, ultima, debe }) => (
                  <tr key={c.id} data-clic onClick={() => (location.hash = `#/clientes/${c.id}`)}>
                    <td><a href={`#/clientes/${c.id}`} className="a-fuerte" style={{ textDecoration: 'none' }}>{c.apellido}, {c.nombre}</a>{c.localidad && <><br /><span className="a-sub">{c.localidad}</span></>}</td>
                    <td className="num">{c.telefono}</td>
                    <td><Etiqueta>{ORIGEN[c.origen]}</Etiqueta></td>
                    <td className="der num">{compras}</td>
                    <td className="der num">{services}</td>
                    <td className="der num">{pesos(gasto)}</td>
                    <td>{debe > 0 ? <Etiqueta tono="rojo">Debe {pesos(debe)}</Etiqueta> : <span className="a-sub">Al día</span>}</td>
                    <td className="a-sub">{fecha(ultima)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {nuevo && <FormCliente onCerrar={() => setNuevo(false)} onGuardado={(c) => (location.hash = `#/clientes/${c.id}`)} />}
    </>
  );
}

type Tab = 'todo' | 'compras' | 'services' | 'consultas';

export function FichaCliente({ id, editar = false }: { id: string; editar?: boolean }) {
  const { confirmar, aviso } = useUI();
  const clientes = useColeccion('clientes', true);
  const ventas = useColeccion('ventas');
  const servicios = useColeccion('servicios');
  const consultas = useColeccion('consultas');
  const tecnicos = useColeccion('tecnicos');
  const [tab, setTab] = useState<Tab>('todo');
  const [modal, setModal] = useState<'editar' | 'venta' | 'service' | null>(editar ? 'editar' : null);
  const [editarServicio, setEditarServicio] = useState<string | null>(null);

  const c = clientes?.find((x) => x.id === id);
  if (!clientes) return null;
  if (!c) return <Vacio titulo="No encontramos este cliente" accion={<a className="a-btn" href="#/clientes">Volver a clientes</a>} />;

  const vs = (ventas ?? []).filter((v) => v.clienteId === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const ss = (servicios ?? []).filter((s) => s.clienteId === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const qs = (consultas ?? []).filter((q) => q.clienteId === id);
  const tec = Object.fromEntries((tecnicos ?? []).map((t) => [t.id, t.nombre]));
  const gastoProd = vs.reduce((s, v) => s + v.total, 0);
  const debe = deudaDe(id, servicios ?? []) + (ventas ?? []).filter((v) => v.clienteId === id).reduce((a, v) => a + restaVenta(v), 0);
  const gastoServ = ss.filter((s) => s.estado === 'terminado').reduce((s, x) => s + x.total, 0);
  const unidades = vs.reduce((s, v) => s + v.items.reduce((a, i) => a + i.cantidad, 0), 0);
  const conPromo = vs.filter((v) => v.conPromo).length;

  const linea = [
    ...vs.map((v) => ({ f: v.fecha, k: 'v' as const, v })),
    ...ss.map((s) => ({ f: s.fecha, k: 's' as const, s })),
    ...qs.filter((q) => q.estado !== 'concretada').map((q) => ({ f: q.creado.slice(0, 10), k: 'q' as const, q })),
  ].sort((a, b) => b.f.localeCompare(a.f));

  const ultimo = linea.find((x) => x.f <= new Date().toISOString().slice(0, 10));
  const proximo = ss.filter((s) => s.fecha >= new Date().toISOString().slice(0, 10) && s.estado !== 'cancelado' && s.estado !== 'terminado').pop();

  const archivarCliente = async () => {
    const ok = await confirmar({
      titulo: `¿Archivar a ${c.nombre} ${c.apellido}?`,
      texto: 'Deja de aparecer en la lista de clientes. Sus compras y services se conservan, y lo podés restaurar desde Archivo.',
      accion: 'Archivar',
    });
    if (!ok) return;
    await archivar('clientes', c.id);
    aviso('Cliente archivado', () => archivar('clientes', c.id, false));
    location.hash = '#/clientes';
  };

  const garantia = (s: (typeof ss)[number]) => s.estado === 'terminado' && haceDias(s.fecha) <= s.garantiaDias;

  return (
    <>
      <p style={{ margin: '0 0 14px' }}><a href="#/clientes" className="a-sub">Clientes</a></p>
      <div className="a-cabeza">
        <div className="a-ficha-cabeza">
          <span className="a-avatar">{c.nombre[0]}{c.apellido[0]}</span>
          <div>
            <h1>{c.nombre} {c.apellido}</h1>
            <p>Cliente desde {fecha(c.creado)}. Llegó por {ORIGEN[c.origen].toLowerCase()}.{c.archivado && ' Archivado.'}</p>
          </div>
        </div>
        <div className="a-acciones" data-tour="ficha-acciones">
          <a className="a-btn a-btn--wa" href={waLink(c.telefono, `Hola ${c.nombre}, te escribimos de Mundo Gas.`)} target="_blank" rel="noopener"><IcoWhatsApp />WhatsApp</a>
          <button className="a-btn" type="button" onClick={() => setModal('venta')}>Registrar venta</button>
          <button className="a-btn" type="button" onClick={() => setModal('service')}>Nuevo service</button>
          <button className="a-btn a-btn--suave" type="button" onClick={() => setModal('editar')}>Editar</button>
        </div>
      </div>

      <div className="a-grid a-grid--kpi">
        <Kpi label="Gastó en productos" valor={pesos(gastoProd)} detalle={`${vs.length} compras, ${unidades} unidades`} />
        <Kpi label="Gastó en services" valor={pesos(gastoServ)} detalle={debe > 0 ? <strong style={{ color: 'var(--alerta)' }}>Debe {pesos(debe)}</strong> : 'Está al día con los pagos'} />
        <Kpi label="Compras con promo" valor={conPromo} detalle={vs.length ? `${Math.round((conPromo / vs.length) * 100)}% de sus compras` : 'Sin compras'} />
        <Kpi label="Último movimiento" valor={ultimo ? relativo(ultimo.f) : 'Sin actividad'} detalle={proximo ? `Próximo service: ${fecha(proximo.fecha)}` : undefined} />
      </div>

      <div className="a-grid a-grid--3-1" style={{ marginTop: 16 }}>
        <section className="a-panel">
          <Pestanas<Tab> valor={tab} onCambio={setTab} opciones={[['todo', 'Historial', linea.length], ['compras', 'Compras', vs.length], ['services', 'Services', ss.length], ['consultas', 'Consultas', qs.length]]} />

          {tab === 'todo' && (linea.length ? (
            <ul className="a-linea-tiempo">
              {linea.map((x, i) => (
                <li key={i}>
                  <span className="a-punto"><img src={x.k === 'v' ? '/img/p/repuesto.svg' : x.k === 's' ? '/img/p/herramienta.svg' : '/img/p/cable.svg'} alt="" /></span>
                  {x.k === 'v' ? (
                    <div><strong>Compra de {x.v.items.length === 1 ? x.v.items[0].nombre : `${x.v.items.length} productos`}</strong><span className="a-sub">{fecha(x.f)}. {x.v.medioPago === 'transferencia' ? 'Transferencia' : 'Efectivo'}{x.v.conPromo ? ', con promo' : ', sin promo'}{x.v.sena !== undefined ? `, seña ${pesos(x.v.sena)}${restaVenta(x.v) ? `, resta ${pesos(restaVenta(x.v))}` : ''}` : ''}</span></div>
                  ) : x.k === 's' ? (
                    <div><strong>{x.s.estado === 'agendado' || x.s.estado === 'pendiente' ? 'Próximo service' : 'Service'} de {x.s.artefacto.toLowerCase()} {x.s.marca !== 'Sin especificar' ? x.s.marca : ''}</strong><span className="a-sub">{fecha(x.f)}. {x.s.falla}</span></div>
                  ) : (
                    <div><strong>Consulta por {x.q.tipo === 'service' ? 'service' : `${x.q.items.length} productos`}</strong><span className="a-sub">{fecha(x.f)}. Sin concretar</span></div>
                  )}
                  <span className="num a-fuerte">{x.k === 'v' ? pesos(x.v.total) : x.k === 's' ? (x.s.total ? pesos(x.s.total) : '') : ''}</span>
                </li>
              ))}
            </ul>
          ) : <Vacio titulo="Sin movimientos todavía" texto="Registrá una venta o un service para empezar su historial." />)}

          {tab === 'compras' && (vs.length ? (
            <div className="a-scroll">
              <table className="a-tabla">
                <thead><tr><th>Fecha</th><th>Producto</th><th className="der">Cant.</th><th className="der">Precio</th><th>Promo</th><th className="der">Subtotal</th></tr></thead>
                <tbody>
                  {vs.flatMap((v) => v.items.map((it, j) => (
                    <tr key={v.id + j}>
                      <td className="a-sub">{j === 0 ? fecha(v.fecha) : ''}</td>
                      <td><span className="a-cod">{it.codigo}</span><br />{it.nombre}</td>
                      <td className="der num">{it.cantidad}</td>
                      <td className="der num">{pesos(it.precio)}</td>
                      <td>{it.promo ? <Etiqueta tono="naranja">Promo</Etiqueta> : ''}</td>
                      <td className="der num">{pesos(it.precio * it.cantidad)}</td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          ) : <Vacio titulo="No compró productos todavía" accion={<button className="a-btn" type="button" onClick={() => setModal('venta')}>Registrar venta</button>} />)}

          {tab === 'services' && (ss.length ? (
            <div className="a-scroll">
              <table className="a-tabla">
                <thead><tr><th>Fecha</th><th>Artefacto</th><th>Problema</th><th>Técnico</th><th>Estado</th><th className="der">Total</th><th>Pago</th></tr></thead>
                <tbody>
                  {ss.map((s) => (
                    <tr key={s.id} data-clic onClick={() => setEditarServicio(s.id)}>
                      <td className="a-sub">{fecha(s.fecha)}</td>
                      <td className="a-fuerte">{s.artefacto}<br /><span className="a-sub">{s.marca}</span></td>
                      <td>{s.falla}</td>
                      <td>{tec[s.tecnicoId ?? ''] ?? 'Sin asignar'}</td>
                      <td>
                        <Etiqueta tono={ESTADOS_SERVICIO[s.estado][1]}>{ESTADOS_SERVICIO[s.estado][0]}</Etiqueta>
                        {garantia(s) && <><br /><span className="a-sub">En garantía hasta {fecha(new Date(new Date(s.fecha).getTime() + s.garantiaDias * 864e5).toISOString())}</span></>}
                      </td>
                      <td className="der num">{s.total ? pesos(s.total) : ''}</td>
                      <td><EstadoPago s={s} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Vacio titulo="No pidió services todavía" accion={<button className="a-btn" type="button" onClick={() => setModal('service')}>Nuevo service</button>} />)}

          {tab === 'consultas' && (qs.length ? (
            <table className="a-tabla">
              <tbody>
                {qs.map((q) => (
                  <tr key={q.id}>
                    <td className="a-sub">{relativo(q.creado)}</td>
                    <td>{q.tipo === 'service' ? `Service: ${q.falla}` : q.items.map((i) => `${i.cantidad} x ${i.nombre}`).join(', ')}</td>
                    <td><Etiqueta tono={q.estado === 'concretada' ? 'verde' : q.estado === 'nueva' ? 'naranja' : 'gris'}>{q.estado[0].toUpperCase() + q.estado.slice(1)}</Etiqueta></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Vacio titulo="Sin consultas desde la web" />)}
        </section>

        <section className="a-panel">
          <h2>Datos</h2>
          <dl className="a-datos">
            <dt>Teléfono</dt><dd className="num">{c.telefono}</dd>
            {c.email && <><dt>Email</dt><dd>{c.email}</dd></>}
            {c.direccion && <><dt>Dirección</dt><dd>{c.direccion}</dd></>}
            {c.localidad && <><dt>Barrio</dt><dd>{c.localidad}</dd></>}
          </dl>
          {c.notas && <p className="a-aviso" style={{ marginTop: 14 }}>{c.notas}</p>}
          <button className="a-btn a-btn--suave a-btn--chico" type="button" style={{ marginTop: 18 }} onClick={archivarCliente} data-tour="archivar-cliente">Archivar cliente</button>
        </section>
      </div>

      {modal === 'editar' && <FormCliente cliente={c} onCerrar={() => { setModal(null); if (location.hash.endsWith('/editar')) history.replaceState(null, '', `#/clientes/${c.id}`); }} />}
      {modal === 'venta' && <FormVenta venta={{ clienteId: c.id }} onCerrar={() => setModal(null)} />}
      {modal === 'service' && <FormServicio servicio={{ clienteId: c.id, direccion: [c.direccion, c.localidad].filter(Boolean).join(', ') }} onCerrar={() => setModal(null)} />}
      {editarServicio && <FormServicio servicio={ss.find((s) => s.id === editarServicio)} onCerrar={() => setEditarServicio(null)} />}
    </>
  );
}
