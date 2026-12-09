import { useMemo, useState } from 'react';
import { hoy } from '../lib/db';
import type { Servicio } from '../lib/tipos';
import { fechaLarga, useColeccion, Cabecera } from './ui';
import { FormServicio } from './formularios';
import { IcoMas } from '../components/Iconos';

const sumar = (iso: string, n: number) => {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const lunes = (iso: string) => {
  const d = new Date(iso + 'T12:00:00');
  return sumar(iso, -((d.getDay() + 6) % 7));
};

export default function Agenda() {
  const servicios = useColeccion('servicios');
  const clientes = useColeccion('clientes', true);
  const tecnicos = useColeccion('tecnicos');
  const [inicio, setInicio] = useState(lunes(hoy()));
  const [editar, setEditar] = useState<Partial<Servicio> | null>(null);
  const cli = useMemo(() => Object.fromEntries((clientes ?? []).map((c) => [c.id, c])), [clientes]);
  const tec = useMemo(() => Object.fromEntries((tecnicos ?? []).map((t) => [t.id, t])), [tecnicos]);
  const dias = Array.from({ length: 7 }, (_, i) => sumar(inicio, i));
  const pendientes = (servicios ?? []).filter((s) => s.estado === 'pendiente');

  return (
    <>
      <Cabecera titulo="Agenda" texto={`Semana del ${fechaLarga(dias[0])} al ${fechaLarga(dias[6])}.`} tutorial="agenda"
        ayuda="Cada columna es un día. Cada tarjeta es una visita técnica, con el color del técnico. Tocala para cambiar el día, la hora o marcarla como terminada.">
        <div className="a-acciones" data-tour="semana-botones">
          <button className="a-btn" type="button" onClick={() => setInicio(sumar(inicio, -7))}>Semana anterior</button>
          <button className="a-btn" type="button" onClick={() => setInicio(lunes(hoy()))}>Hoy</button>
          <button className="a-btn" type="button" onClick={() => setInicio(sumar(inicio, 7))}>Semana siguiente</button>
          <button className="a-btn a-btn--primario" type="button" onClick={() => setEditar({})} data-tour="nuevo-service"><IcoMas />Nuevo service</button>
        </div>
      </Cabecera>
      {tecnicos && (
        <div className="a-filtros" aria-label="Referencias">
          {tecnicos.map((t) => <span key={t.id} style={{ display: 'inline-flex', gap: 6, alignItems: 'center', marginRight: 10 }}><span className="a-color" style={{ background: t.color }} />{t.nombre}</span>)}
        </div>
      )}
      <div className="a-semana" data-tour="semana">
        {dias.map((d) => {
          const del = (servicios ?? []).filter((s) => s.fecha === d && s.estado !== 'cancelado' && s.estado !== 'pendiente').sort((a, b) => (a.hora ?? '').localeCompare(b.hora ?? ''));
          return (
            <section key={d} className="a-dia" data-hoy={d === hoy() ? '' : undefined}>
              <h3>{fechaLarga(d)}</h3>
              {del.map((s) => (
                <button key={s.id} type="button" className="a-turno" style={{ ['--c' as string]: tec[s.tecnicoId ?? '']?.color ?? '#9aa6b5' }} onClick={() => setEditar(s)}>
                  <strong>{s.hora ?? 'Sin hora'} {s.artefacto}</strong>
                  {cli[s.clienteId]?.nombre} {cli[s.clienteId]?.apellido}
                  {s.estado === 'terminado' && <span className="a-sub"><br />Terminado</span>}
                </button>
              ))}
              <button className="a-btn a-btn--chico a-btn--suave" type="button" style={{ marginTop: 'auto' }} onClick={() => setEditar({ fecha: d })}>Agregar</button>
            </section>
          );
        })}
      </div>
      {pendientes.length > 0 && (
        <section className="a-panel" style={{ marginTop: 16 }}>
          <h2>Pedidos sin fecha</h2>
          <table className="a-tabla">
            <tbody>
              {pendientes.map((s) => (
                <tr key={s.id} data-clic onClick={() => setEditar({ ...s, estado: 'agendado' })}>
                  <td className="a-fuerte">{cli[s.clienteId]?.nombre} {cli[s.clienteId]?.apellido}</td>
                  <td>{s.artefacto} {s.marca}</td>
                  <td className="a-sub">{s.falla}</td>
                  <td className="der"><span className="a-btn a-btn--chico">Agendar</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {editar && <FormServicio servicio={editar} onCerrar={() => setEditar(null)} />}
    </>
  );
}
