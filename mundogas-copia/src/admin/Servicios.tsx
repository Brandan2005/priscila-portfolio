import { useEffect, useMemo, useState } from 'react';
import { archivar, guardar } from '../lib/db';
import type { EstadoServicio, Servicio } from '../lib/tipos';
import { Buscador, coincide, Info, Etiqueta, Kpi, Pestanas, Vacio, duracion, fecha, haceDias, pesos, useColeccion, useUI, Cabecera } from './ui';
import { ESTADOS_SERVICIO, EstadoPago, FormServicio } from './formularios';
import { IcoMas } from '../components/Iconos';


/** Cronómetro: muestra el tiempo desde que se tocó "Empezar". */
function Cronometro({ inicio }: { inicio: string }) {
  const [, tic] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tic((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);
  return <span className="num">{duracion(Math.max(0, Math.round((Date.now() - new Date(inicio).getTime()) / 60000)))}</span>;
}

type Filtro = 'activos' | EstadoServicio | 'deben' | 'todos';

export default function Servicios({ nuevo, soloDeben = false }: { nuevo?: Partial<Servicio>; soloDeben?: boolean }) {
  const { aviso, confirmar } = useUI();
  const servicios = useColeccion('servicios');
  const clientes = useColeccion('clientes', true);
  const tecnicos = useColeccion('tecnicos', true);
  const [filtro, setFiltro] = useState<Filtro>(soloDeben ? 'deben' : 'todos');
  const [tecnico, setTecnico] = useState('');
  const [q, setQ] = useState('');
  const [editar, setEditar] = useState<Partial<Servicio> | null>(nuevo ? (nuevo.clienteId ? nuevo : {}) : null);
  const cli = useMemo(() => Object.fromEntries((clientes ?? []).map((c) => [c.id, c])), [clientes]);
  const tec = useMemo(() => Object.fromEntries((tecnicos ?? []).map((t) => [t.id, t])), [tecnicos]);

  if (!servicios) return null;
  const lista = servicios
    .filter((s) => (filtro === 'todos' ? true : filtro === 'deben' ? s.estado === 'terminado' && !s.cobrado && s.total > 0 : filtro === 'activos' ? ['pendiente', 'agendado', 'en_curso'].includes(s.estado) : s.estado === filtro))
    .filter((s) => !tecnico || s.tecnicoId === tecnico)
    .filter((s) => coincide(`${cli[s.clienteId]?.nombre} ${cli[s.clienteId]?.apellido} ${cli[s.clienteId]?.telefono} ${tec[s.tecnicoId ?? '']?.nombre ?? ''} ${tec[s.tecnicoId ?? '']?.telefono ?? ''} ${s.artefacto} ${s.marca} ${s.modelo ?? ''} ${s.falla} ${s.diagnostico ?? ''} ${s.direccion ?? ''}`, q))
    .sort((a, b) => (filtro === 'activos' ? a.fecha.localeCompare(b.fecha) : b.fecha.localeCompare(a.fecha)));

  const terminados = servicios.filter((s) => s.estado === 'terminado' && haceDias(s.fecha) < 30);
  const conTiempo = terminados.filter((s) => s.minutos);
  const promedio = conTiempo.length ? Math.round(conTiempo.reduce((a, s) => a + (s.minutos ?? 0), 0) / conTiempo.length) : 0;
  const sinCobrar = servicios.filter((s) => s.estado === 'terminado' && !s.cobrado);

  const empezar = async (s: Servicio) => {
    await guardar('servicios', { ...s, estado: 'en_curso', inicio: new Date().toISOString() });
    aviso('Cronómetro en marcha');
  };
  const terminar = async (s: Servicio) => {
    const min = s.inicio ? Math.round((Date.now() - new Date(s.inicio).getTime()) / 60000) : 0;
    await guardar('servicios', { ...s, estado: 'terminado', minutos: (s.minutos ?? 0) + min, inicio: undefined });
    aviso(`Service terminado en ${duracion((s.minutos ?? 0) + min) || 'menos de un minuto'}`);
    setEditar({ ...s, estado: 'terminado', minutos: (s.minutos ?? 0) + min, inicio: undefined });
  };
  const archivarServ = async (s: Servicio) => {
    const ok = await confirmar({ titulo: '¿Archivar este service?', texto: 'Sale de las listas y de la agenda. Queda en Archivo y en el historial del cliente si lo restaurás.', accion: 'Archivar' });
    if (!ok) return;
    await archivar('servicios', s.id);
    aviso('Service archivado', () => archivar('servicios', s.id, false));
  };

  const cuenta = (e: EstadoServicio) => servicios.filter((s) => s.estado === e).length;

  return (
    <>
      <Cabecera titulo="Services" texto="Visitas técnicas: quién fue, cuánto tardó, qué se cambió y si está en garantía." tutorial="servicios"
        ayuda="Cuando el técnico llega a la casa, tocá Empezar. Cuando termina, tocá Terminar: se guarda cuánto tardó. Después completá qué se hizo y si se cobró.">
        <button className="a-btn a-btn--primario" type="button" data-tour="nuevo-service" onClick={() => setEditar({})}><IcoMas />Nuevo service</button>
      </Cabecera>
      <div className="a-grid a-grid--kpi">
        <Kpi label="Terminados (30 días)" valor={terminados.length} detalle={pesos(terminados.reduce((a, s) => a + s.total, 0))} />
        <Kpi label="Tiempo promedio por visita" valor={duracion(promedio) || 'Sin datos'} ayuda="Sale del cronómetro: cuando el técnico llega tocás Empezar y al irse Terminar." />
        <Kpi label="Sin agendar" valor={cuenta('pendiente')} />
        <Kpi label="Terminados sin cobrar" valor={sinCobrar.length} detalle={sinCobrar.length ? pesos(sinCobrar.reduce((a, s) => a + s.total, 0)) : undefined} />
      </div>
      <section className="a-panel" style={{ marginTop: 16 }}>
        <Pestanas<Filtro>
          valor={filtro}
          onCambio={setFiltro}
          opciones={[['todos', 'Todos', servicios.length], ['activos', 'Por hacer', cuenta('pendiente') + cuenta('agendado') + cuenta('en_curso')], ['terminado', 'Terminados', cuenta('terminado')], ['deben', 'Deben', servicios.filter((s) => s.estado === 'terminado' && !s.cobrado && s.total > 0).length], ['cancelado', 'Cancelados', cuenta('cancelado')]]}
        />
        <div className="a-filtros" data-tour="filtros">
          <Buscador valor={q} onCambio={setQ} placeholder="Buscar por teléfono, cliente, técnico, artefacto o problema" />
          <select value={tecnico} onChange={(e) => setTecnico(e.target.value)} aria-label="Técnico">
            <option value="">Todos los técnicos</option>
            {tecnicos?.filter((x) => !x.archivado).map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </select>
        </div>
        {lista.length === 0 ? <Vacio titulo="No hay services para mostrar" /> : (
          <div className="a-scroll">
            <table className="a-tabla">
              <thead><tr><th>Fecha</th><th>Cliente</th><th>Artefacto</th><th>Técnico</th><th>Estado</th><th>Tiempo</th><th className="der">Total</th><th>Pago<Info>Verde: ya pagó (también si pagó por adelantado). Gris: se cobra cuando se haga. Rojo: terminado y todavía debe. Tocalo para cambiarlo.</Info></th><th /></tr></thead>
              <tbody>
                {lista.map((s) => {
                  const c = cli[s.clienteId];
                  const tt = tec[s.tecnicoId ?? ''];
                  const enGarantia = s.estado === 'terminado' && haceDias(s.fecha) <= s.garantiaDias;
                  return (
                    <tr key={s.id}>
                      <td className="a-sub">{fecha(s.fecha)}{s.hora && <><br />{s.hora}</>}</td>
                      <td><a className="a-fuerte" href={`#/clientes/${s.clienteId}`}>{c?.nombre} {c?.apellido}</a><br /><span className="a-sub">{s.direccion}</span></td>
                      <td>{s.artefacto} {s.marca !== 'Sin especificar' && s.marca}<br /><span className="a-sub">{s.falla}</span></td>
                      <td>{tt ? <><span className="a-color" style={{ background: tt.color, marginRight: 6 }} />{tt.nombre}</> : <span className="a-sub">Sin asignar</span>}</td>
                      <td>
                        <Etiqueta tono={ESTADOS_SERVICIO[s.estado][1]}>{ESTADOS_SERVICIO[s.estado][0]}</Etiqueta>
                        {enGarantia && <><br /><span className="a-sub">En garantía</span></>}
                      </td>
                      <td>{s.estado === 'en_curso' && s.inicio ? <Cronometro inicio={s.inicio} /> : duracion(s.minutos)}</td>
                      <td className="der num">{s.total ? pesos(s.total) : ''}</td>
                      <td data-tour="pago"><EstadoPago s={s} /></td>
                      <td className="der" style={{ whiteSpace: 'nowrap' }} data-tour="acciones-service">
                        {(s.estado === 'agendado' || s.estado === 'pendiente') && <button className="a-btn a-btn--chico a-btn--primario" type="button" onClick={() => empezar(s)}>Empezar</button>}
                        {s.estado === 'en_curso' && <button className="a-btn a-btn--chico a-btn--accion" type="button" onClick={() => terminar(s)}>Terminar</button>}
                        <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => setEditar(s)}>Editar</button>
                        <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => archivarServ(s)}>Archivar</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {editar && <FormServicio servicio={editar} onCerrar={() => setEditar(null)} />}
    </>
  );
}
