import { useMemo, useState } from 'react';
import { archivar, guardar } from '../lib/db';
import type { Consulta, EstadoConsulta } from '../lib/tipos';
import { Etiqueta, Pestanas, Vacio, pesos, relativo, useColeccion, useUI, waLink, Cabecera } from './ui';
import { FormServicio, FormVenta } from './formularios';
import { IcoWhatsApp } from '../components/Iconos';

const ESTADOS: Record<EstadoConsulta, [string, 'naranja' | 'azul' | 'verde' | 'gris']> = {
  nueva: ['Nueva', 'naranja'],
  respondida: ['Respondida', 'azul'],
  concretada: ['Concretada', 'verde'],
  perdida: ['No se concretó', 'gris'],
};

export default function Consultas() {
  const { aviso, confirmar } = useUI();
  const consultas = useColeccion('consultas');
  const clientes = useColeccion('clientes', true);
  const [estado, setEstado] = useState<EstadoConsulta | 'todas'>('nueva');
  const [venta, setVenta] = useState<Consulta | null>(null);
  const [service, setService] = useState<Consulta | null>(null);
  const cli = useMemo(() => Object.fromEntries((clientes ?? []).map((c) => [c.id, c])), [clientes]);

  if (!consultas) return null;
  const cuenta = (e: EstadoConsulta) => consultas.filter((q) => q.estado === e).length;
  const lista = consultas.filter((q) => estado === 'todas' || q.estado === estado);

  const marcar = async (q: Consulta, e: EstadoConsulta) => {
    const antes = q.estado;
    await guardar('consultas', { ...q, estado: e });
    aviso(`Consulta marcada como ${ESTADOS[e][0].toLowerCase()}`, () => guardar('consultas', { ...q, estado: antes }));
  };
  const archivarConsulta = async (q: Consulta) => {
    const ok = await confirmar({ titulo: '¿Archivar esta consulta?', texto: 'Sale de la bandeja y queda guardada en Archivo, junto con la ficha del cliente.', accion: 'Archivar' });
    if (!ok) return;
    await archivar('consultas', q.id);
    aviso('Consulta archivada', () => archivar('consultas', q.id, false));
  };

  return (
    <>
      <Cabecera titulo="Consultas" texto="Cada vez que alguien manda un pedido o pide un técnico desde la página, queda acá." tutorial="consultas"
        ayuda="Respondé por WhatsApp. Si compró, tocá Convertir en venta. Si pidió un técnico, tocá Agendar service. Así queda todo en la ficha del cliente." />
      <section className="a-panel" data-tour="bandeja">
        <Pestanas
          valor={estado}
          onCambio={setEstado}
          opciones={[['nueva', 'Nuevas', cuenta('nueva')], ['respondida', 'Respondidas', cuenta('respondida')], ['concretada', 'Concretadas', cuenta('concretada')], ['perdida', 'No concretadas', cuenta('perdida')], ['todas', 'Todas']]}
        />
        {lista.length === 0 ? (
          <Vacio titulo={estado === 'nueva' ? 'No hay consultas nuevas' : 'No hay consultas en este estado'} texto="Las consultas aparecen cuando un cliente envía su lista desde la tienda." />
        ) : (
          lista.map((q) => {
            const c = cli[q.clienteId];
            return (
              <article className="a-consulta" key={q.id}>
                <div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <a href={`#/clientes/${q.clienteId}`} className="a-fuerte">{c ? `${c.nombre} ${c.apellido}` : 'Cliente'}</a>
                    <span className="a-sub num">{c?.telefono}</span>
                    <Etiqueta tono={ESTADOS[q.estado][1]}>{ESTADOS[q.estado][0]}</Etiqueta>
                    <Etiqueta tono="gris">{q.tipo === 'service' ? 'Service' : q.entrega === 'envio' ? 'Envío' : 'Retiro'}</Etiqueta>
                    <span className="a-sub">{relativo(q.creado)}</span>
                  </div>
                  {q.tipo === 'service' ? (
                    <p style={{ margin: '8px 0 0' }}><strong>{q.artefacto} {q.marca}:</strong> {q.falla}{q.zona && <span className="a-sub">. {q.zona}</span>}</p>
                  ) : (
                    <ul className="a-consulta__items">
                      {q.items.map((i) => <li key={i.codigo}>{i.cantidad} x {i.nombre} <span className="a-cod">{i.codigo}</span></li>)}
                      {q.total > 0 && <li><strong className="num">Total estimado {pesos(q.total)}</strong></li>}
                      {q.zona && <li>Envío a: {q.zona}</li>}
                    </ul>
                  )}
                </div>
                <div className="a-consulta__acciones" data-tour="acciones-consulta">
                  {c && <a className="a-btn a-btn--chico a-btn--wa" href={waLink(c.telefono, `Hola ${c.nombre}, te escribimos de Mundo Gas por tu consulta.`)} target="_blank" rel="noopener" onClick={() => q.estado === 'nueva' && marcar(q, 'respondida')}><IcoWhatsApp />Responder</a>}
                  {q.estado !== 'concretada' && (q.tipo === 'service'
                    ? <button className="a-btn a-btn--chico a-btn--primario" type="button" onClick={() => setService(q)}>Agendar service</button>
                    : <button className="a-btn a-btn--chico a-btn--primario" type="button" onClick={() => setVenta(q)}>Convertir en venta</button>)}
                  {q.estado !== 'perdida' && q.estado !== 'concretada' && <button className="a-btn a-btn--chico" type="button" onClick={() => marcar(q, 'perdida')}>No se concretó</button>}
                  <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => archivarConsulta(q)}>Archivar</button>
                </div>
              </article>
            );
          })
        )}
      </section>
      {venta && <FormVenta venta={{ clienteId: venta.clienteId, items: venta.items, consultaId: venta.id, entrega: venta.entrega ?? 'retiro' }} onCerrar={() => setVenta(null)} />}
      {service && (
        <FormServicio
          servicio={{ clienteId: service.clienteId, artefacto: service.artefacto, marca: service.marca === 'Sin especificar' ? '' : service.marca, falla: service.falla, direccion: service.zona, consultaId: service.id }}
          onCerrar={() => setService(null)}
        />
      )}
    </>
  );
}
