import { useEffect, useMemo, useState } from 'react';
import { hoy, leerStats } from '../lib/db';
import type { Stats } from '../lib/tipos';
import { Barras, Etiqueta, Info, Kpi, Vacio, fechaLarga, haceDias, pesos, relativo, useCatalogo, useColeccion, waLink, fecha, Cabecera } from './ui';
import { ESTADOS_SERVICIO } from './formularios';

const diaOffset = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export default function Resumen() {
  const ventas = useColeccion('ventas');
  const consultas = useColeccion('consultas');
  const servicios = useColeccion('servicios');
  const clientes = useColeccion('clientes');
  const tecnicos = useColeccion('tecnicos');
  const jornadas = useColeccion('jornadas');
  const catalogo = useCatalogo();
  const [stats, setStats] = useState<Stats>({ porProducto: {}, porDia: {} });
  useEffect(() => setStats(leerStats()), []);

  const cli = useMemo(() => Object.fromEntries((clientes ?? []).map((c) => [c.id, c])), [clientes]);
  const tec = useMemo(() => Object.fromEntries((tecnicos ?? []).map((t) => [t.id, t])), [tecnicos]);
  const prod = useMemo(() => Object.fromEntries(catalogo.map((p) => [p.c, p])), [catalogo]);

  const mes = hoy().slice(0, 7);
  const ventasMes = (ventas ?? []).filter((v) => v.fecha.startsWith(mes));
  const mismoDiaMesAnt = (() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10); })();
  const ventasMesAnt = (ventas ?? []).filter((v) => v.fecha.startsWith(mismoDiaMesAnt.slice(0, 7)) && v.fecha <= mismoDiaMesAnt);
  const facturado = ventasMes.reduce((s, v) => s + v.total, 0);
  const facturadoAnt = ventasMesAnt.reduce((s, v) => s + v.total, 0);
  const servMes = (servicios ?? []).filter((s) => s.fecha.startsWith(mes) && s.estado === 'terminado');
  const servFact = servMes.reduce((s, x) => s + x.total, 0);
  const q30 = (consultas ?? []).filter((c) => haceDias(c.creado) < 30);
  const cierre = q30.length ? Math.round((q30.filter((c) => c.estado === 'concretada').length / q30.length) * 100) : 0;
  const nuevas = (consultas ?? []).filter((c) => c.estado === 'nueva');

  const dias = Array.from({ length: 30 }, (_, i) => diaOffset(i - 29));
  const visitas = dias.map((d) => ({ x: d, y: stats.porDia[d]?.p ?? 0, label: fecha(d) }));
  const wa = dias.map((d) => ({ x: d, y: stats.porDia[d]?.w ?? 0, label: fecha(d) }));

  const masVistos = Object.entries(stats.porProducto)
    .sort((a, b) => b[1].v - a[1].v)
    .slice(0, 8)
    .filter(([c]) => prod[c]);

  const agendaHoy = (servicios ?? []).filter((s) => s.fecha === hoy() && s.estado !== 'cancelado').sort((a, b) => (a.hora ?? '').localeCompare(b.hora ?? ''));
  const sinAgendar = (servicios ?? []).filter((s) => s.estado === 'pendiente');

  // Clientes con estufa o calefón revisado hace más de 10 meses: candidatos a mantenimiento.
  const mantenimiento = useMemo(() => {
    const ultimo = new Map<string, (typeof servicios & object)[number]>();
    (servicios ?? []).filter((s) => s.estado === 'terminado').forEach((s) => {
      const u = ultimo.get(s.clienteId);
      if (!u || u.fecha < s.fecha) ultimo.set(s.clienteId, s);
    });
    return [...ultimo.values()].filter((s) => haceDias(s.fecha) > 300 && /Estufa|Calef/.test(s.artefacto)).slice(0, 6);
  }, [servicios]);

  const semana = diaOffset(-6);
  const horasSemana = (tecnicos ?? []).map((t) => ({
    t,
    horas: (jornadas ?? []).filter((j) => j.tecnicoId === t.id && j.fecha >= semana).reduce((s, j) => s + j.horas, 0),
    dias: (jornadas ?? []).filter((j) => j.tecnicoId === t.id && j.fecha >= semana).length,
  }));

  if (!ventas || !consultas || !servicios) return null;
  const variacion = facturadoAnt ? Math.round(((facturado - facturadoAnt) / facturadoAnt) * 100) : null;

  return (
    <>
      <Cabecera titulo="Resumen" texto={`${fechaLarga(hoy())}. Así viene el mes.`} tutorial="resumen"
        ayuda="Una mirada rápida al negocio: ventas, visitas a la página, consultas sin responder y la agenda de hoy. No se edita nada acá." />

      <div className="a-grid a-grid--kpi" data-tour="kpis">
        <Kpi label="Ventas del mes" valor={pesos(facturado)} detalle={variacion != null ? `${variacion >= 0 ? '+' : ''}${variacion}% contra el mismo período del mes pasado` : `${ventasMes.length} ventas`} />
        <Kpi label="Services terminados" valor={servMes.length} detalle={`${pesos(servFact)} facturado`} />
        <Kpi label="Consultas nuevas" valor={nuevas.length} detalle={<a href="#/consultas">Responder</a>} />
        <Kpi label="Consultas que terminaron en venta" valor={`${cierre}%`} detalle="Últimos 30 días" ayuda="De cada 100 personas que mandaron un pedido desde la página, cuántas terminaron comprando o pidiendo el service." />
      </div>

      <div className="a-grid a-grid--2" style={{ marginTop: 16 }} data-tour="graficos">
        <section className="a-panel">
          <h2>Personas que entraron a la página<Info>Cada persona cuenta una vez por visita, aunque mire muchas páginas. Solo se cuentan las que aceptaron las cookies de estadísticas, así que el número real puede ser un poco mayor. Pasá el mouse por una barra para ver el número.</Info></h2>
          <Barras datos={visitas} etiqueta="Personas que entraron por día, últimos 30 días" />
        </section>
        <section className="a-panel">
          <h2>Clics a WhatsApp por día<Info>Cuántas veces alguien tocó un botón para escribirles por WhatsApp desde la página.</Info></h2>
          <Barras datos={wa} color="var(--wa)" etiqueta="Clics a WhatsApp por día, últimos 30 días" />
        </section>
      </div>

      <div className="a-grid a-grid--3-1" style={{ marginTop: 16 }}>
        <section className="a-panel">
          <div className="a-panel__cabeza" data-tour="mas-vistos"><h2>Productos más vistos<Info>Lo que más mira la gente. "Consultan" es cuántos de los que lo miran lo terminan pidiendo.</Info></h2><a href="#/productos">Ver productos</a></div>
          <div className="a-scroll">
            <table className="a-tabla">
              <thead><tr><th>Producto</th><th className="der">Vistas</th><th className="der">Consultas</th><th className="der">Consultan</th></tr></thead>
              <tbody>
                {masVistos.map(([c, s]) => (
                  <tr key={c}>
                    <td><span className="a-cod">{c}</span><br />{prod[c].n}</td>
                    <td className="der num">{s.v}</td>
                    <td className="der num">{s.q}</td>
                    <td className="der num">{Math.round((s.q / Math.max(1, s.v)) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="a-panel">
          <div className="a-panel__cabeza" data-tour="agenda-hoy"><h2>Agenda de hoy</h2><a href="#/agenda">Ver semana</a></div>
          {agendaHoy.length ? (
            <ul className="a-linea-tiempo">
              {agendaHoy.map((s) => (
                <li key={s.id}>
                  <span className="a-punto" style={{ borderColor: tec[s.tecnicoId ?? '']?.color }} />
                  <div>
                    <strong>{s.hora ?? 'Sin hora'} · {s.artefacto}</strong>
                    <span className="a-sub">{cli[s.clienteId]?.nombre} {cli[s.clienteId]?.apellido}. {tec[s.tecnicoId ?? '']?.nombre ?? 'Sin técnico'}</span>
                  </div>
                  <Etiqueta tono={ESTADOS_SERVICIO[s.estado][1]}>{ESTADOS_SERVICIO[s.estado][0]}</Etiqueta>
                </li>
              ))}
            </ul>
          ) : <Vacio titulo="No hay visitas para hoy" />}
          {sinAgendar.length > 0 && <p className="a-aviso" style={{ margin: '12px 0 0' }}>{sinAgendar.length} service sin fecha confirmada. <a href="#/servicios">Agendar</a></p>}
        </section>
      </div>

      <div className="a-grid a-grid--3-1" style={{ marginTop: 16 }}>
        <section className="a-panel">
          <div className="a-panel__cabeza" data-tour="sin-responder"><h2>Consultas sin responder</h2><a href="#/consultas">Ver todas</a></div>
          {nuevas.length ? (
            <table className="a-tabla">
              <tbody>
                {nuevas.slice(0, 5).map((q) => (
                  <tr key={q.id}>
                    <td><strong>{cli[q.clienteId]?.nombre} {cli[q.clienteId]?.apellido}</strong><br /><span className="a-sub">{q.tipo === 'service' ? `Service de ${q.artefacto?.toLowerCase()}` : `${q.items.length} productos`}</span></td>
                    <td className="a-sub">{relativo(q.creado)}</td>
                    <td className="der num">{q.total ? pesos(q.total) : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Vacio titulo="Todo respondido" />}
        </section>
        <section className="a-panel">
          <h2>Equipo esta semana</h2>
          <table className="a-tabla">
            <tbody>
              {horasSemana.map(({ t, horas, dias }) => (
                <tr key={t.id}>
                  <td><span className="a-color" style={{ background: t.color, marginRight: 8 }} />{t.nombre}</td>
                  <td className="der num">{dias} días</td>
                  <td className="der num">{horas} h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {mantenimiento.length > 0 && (
        <section className="a-panel" style={{ marginTop: 16 }}>
          <h2>Para ofrecer mantenimiento antes del invierno</h2>
          <p className="a-sub" style={{ margin: '-6px 0 10px' }}>Clientes con estufa o calefón revisado hace más de 10 meses.</p>
          <table className="a-tabla">
            <tbody>
              {mantenimiento.map((s) => {
                const c = cli[s.clienteId];
                if (!c) return null;
                return (
                  <tr key={s.id}>
                    <td><a href={`#/clientes/${c.id}`} className="a-fuerte">{c.nombre} {c.apellido}</a></td>
                    <td>{s.artefacto} {s.marca}</td>
                    <td className="a-sub">Último service: {fecha(s.fecha)}</td>
                    <td className="der">
                      <a className="a-btn a-btn--chico a-btn--wa" target="_blank" rel="noopener" href={waLink(c.telefono, `Hola ${c.nombre}, te escribimos de Mundo Gas. Hace casi un año revisamos tu ${s.artefacto.toLowerCase()}. ¿Querés que coordinemos el mantenimiento antes del invierno?`)}>Escribir</a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
