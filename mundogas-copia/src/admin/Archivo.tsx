import { useMemo, useState } from 'react';
import { archivar } from '../lib/db';
import type { Col } from '../lib/tipos';
import { Pestanas, Vacio, fecha, pesos, useColeccion, useUI, Cabecera } from './ui';

type Tipo = 'clientes' | 'consultas' | 'ventas' | 'servicios' | 'tecnicos';

/** Todo lo archivado. Nada se borra: desde acá se restaura. */
export default function Archivo() {
  const { aviso } = useUI();
  const [tipo, setTipo] = useState<Tipo>('clientes');
  const cols = {
    clientes: useColeccion('clientes', true),
    consultas: useColeccion('consultas', true),
    ventas: useColeccion('ventas', true),
    servicios: useColeccion('servicios', true),
    tecnicos: useColeccion('tecnicos', true),
  };
  const cli = useMemo(() => Object.fromEntries((cols.clientes ?? []).map((c) => [c.id, `${c.nombre} ${c.apellido}`])), [cols.clientes]);
  const arch = (t: Tipo) => (cols[t] ?? []).filter((x) => x.archivado);

  const restaurar = async (col: Col, id: string) => {
    await archivar(col, id, false);
    aviso('Restaurado', () => archivar(col, id, true));
  };

  const filas = arch(tipo) as unknown as Array<Record<string, unknown> & { id: string; actualizado: string }>;
  const descripcion = (x: Record<string, unknown>) => {
    if (tipo === 'clientes' || tipo === 'tecnicos') return `${x.nombre} ${x.apellido ?? ''}`;
    if (tipo === 'ventas') return `${cli[x.clienteId as string] ?? ''}: venta del ${fecha(x.fecha as string)} por ${pesos(x.total as number)}`;
    if (tipo === 'servicios') return `${cli[x.clienteId as string] ?? ''}: service de ${(x.artefacto as string).toLowerCase()} del ${fecha(x.fecha as string)}`;
    return `${cli[x.clienteId as string] ?? ''}: consulta del ${fecha(x.creado as string)}`;
  };

  return (
    <>
      <Cabecera titulo="Archivo" texto="Lo que se archivó no se pierde. Restauralo cuando quieras." tutorial="archivo"
        ayuda="En el panel nada se borra: se archiva, para no perder el historial. Si archivaste algo por error, buscalo acá y tocá Restaurar." />
      <section className="a-panel" data-tour="archivo">
        <Pestanas<Tipo>
          valor={tipo}
          onCambio={setTipo}
          opciones={[['clientes', 'Clientes', arch('clientes').length], ['consultas', 'Consultas', arch('consultas').length], ['ventas', 'Ventas', arch('ventas').length], ['servicios', 'Services', arch('servicios').length], ['tecnicos', 'Equipo', arch('tecnicos').length]]}
        />
        {filas.length === 0 ? <Vacio titulo="No hay nada archivado acá" /> : (
          <table className="a-tabla">
            <tbody>
              {filas.map((x) => (
                <tr key={x.id}>
                  <td>{descripcion(x)}</td>
                  <td className="a-sub">Archivado el {fecha(x.actualizado)}</td>
                  <td className="der"><button className="a-btn a-btn--chico" type="button" onClick={() => restaurar(tipo, x.id)}>Restaurar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
