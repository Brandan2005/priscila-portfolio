import { useMemo, useState } from 'react';
import { archivar, hoy } from '../lib/db';
import type { Venta } from '../lib/tipos';
import { Barras, Buscador, coincide, Etiqueta, Kpi, Vacio, fecha, pesos, useColeccion, useUI, Cabecera } from './ui';
import { FormVenta, SaldoVenta } from './formularios';
import { IcoMas } from '../components/Iconos';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export default function Ventas({ nueva }: { nueva?: Partial<Venta> }) {
  const { confirmar, aviso } = useUI();
  const ventas = useColeccion('ventas');
  const clientes = useColeccion('clientes', true);
  const [q, setQ] = useState('');
  const [mes, setMes] = useState(hoy().slice(0, 7));
  const [editar, setEditar] = useState<Partial<Venta> | null>(nueva ? (nueva.clienteId ? nueva : {}) : null);
  const cli = useMemo(() => Object.fromEntries((clientes ?? []).map((c) => [c.id, c])), [clientes]);

  const meses = useMemo(() => {
    const d = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const x = new Date(d.getFullYear(), d.getMonth() - 5 + i, 1);
      return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
    });
  }, []);

  if (!ventas) return null;
  const delMes = ventas.filter((v) => v.fecha.startsWith(mes));
  const lista = delMes
    .filter((v) => coincide(`${cli[v.clienteId]?.nombre} ${cli[v.clienteId]?.apellido} ${cli[v.clienteId]?.telefono} ${v.items.map((i) => i.nombre + ' ' + i.codigo).join(' ')}`, q))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  const total = delMes.reduce((s, v) => s + v.total, 0);
  const transf = delMes.filter((v) => v.medioPago === 'transferencia').reduce((s, v) => s + v.total, 0);
  const etiquetaMes = (m: string) => `${MESES[+m.slice(5) - 1]} ${m.slice(2, 4)}`;

  const archivarVenta = async (v: Venta) => {
    const ok = await confirmar({ titulo: '¿Archivar esta venta?', texto: 'Deja de sumar en los totales. Queda guardada en Archivo por si hay que revisarla.', accion: 'Archivar' });
    if (!ok) return;
    await archivar('ventas', v.id);
    aviso('Venta archivada', () => archivar('ventas', v.id, false));
  };

  return (
    <>
      <Cabecera titulo="Ventas" texto="Lo que se vendió en el local o por WhatsApp." tutorial="ventas"
        ayuda="Cada venta queda en la ficha del cliente. Si la venta viene de una consulta de la web, cargala desde Consultas con Convertir en venta.">
        <button className="a-btn a-btn--primario" type="button" data-tour="registrar-venta" onClick={() => setEditar({})}><IcoMas />Registrar venta</button>
      </Cabecera>
      <div className="a-grid a-grid--kpi" data-tour="kpis">
        <Kpi label={`Vendido en ${etiquetaMes(mes).toLowerCase()}`} valor={pesos(total)} detalle={`${delMes.length} ventas`} />
        <Kpi label="Ticket promedio" valor={pesos(delMes.length ? total / delMes.length : 0)} />
        <Kpi label="Por transferencia" valor={`${total ? Math.round((transf / total) * 100) : 0}%`} detalle={pesos(transf)} />
        <Kpi label="Ventas con promo" valor={delMes.filter((v) => v.conPromo).length} />
      </div>
      <section className="a-panel" style={{ marginTop: 16 }}>
        <h2>Ventas por mes</h2>
        <Barras datos={meses.map((m) => ({ x: m, y: ventas.filter((v) => v.fecha.startsWith(m)).reduce((s, v) => s + v.total, 0), label: etiquetaMes(m) }))} formato={pesos} alto={120} etiqueta="Total vendido por mes" />
      </section>
      <section className="a-panel" style={{ marginTop: 16 }}>
        <div className="a-filtros" data-tour="filtros">
          <Buscador valor={q} onCambio={setQ} placeholder="Buscar por cliente o producto" />
          <select value={mes} onChange={(e) => setMes(e.target.value)} aria-label="Mes">
            {[...meses].reverse().map((m) => <option key={m} value={m}>{etiquetaMes(m)}</option>)}
          </select>
        </div>
        {lista.length === 0 ? <Vacio titulo="No hay ventas para mostrar" accion={<button className="a-btn" type="button" onClick={() => setEditar({})}>Registrar venta</button>} /> : (
          <div className="a-scroll">
            <table className="a-tabla">
              <thead><tr><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Pago</th><th>Seña</th><th>Entrega</th><th className="der">Total</th><th /></tr></thead>
              <tbody>
                {lista.map((v) => (
                  <tr key={v.id}>
                    <td className="a-sub">{fecha(v.fecha)}</td>
                    <td><a href={`#/clientes/${v.clienteId}`} className="a-fuerte">{cli[v.clienteId]?.nombre} {cli[v.clienteId]?.apellido}</a></td>
                    <td>{v.items.map((i) => `${i.cantidad} x ${i.nombre}`).join(', ')}{v.conPromo && <> <Etiqueta tono="naranja">Promo</Etiqueta></>}</td>
                    <td>{v.medioPago[0].toUpperCase() + v.medioPago.slice(1)}</td>
                    <td>{v.sena !== undefined ? <SaldoVenta v={v} /> : <span className="a-sub">No</span>}</td>
                    <td>{v.entrega === 'envio' ? 'Envío' : 'Retiro'}</td>
                    <td className="der num a-fuerte">{pesos(v.total)}</td>
                    <td className="der" style={{ whiteSpace: 'nowrap' }}>
                      <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => setEditar(v)}>Editar</button>
                      <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => archivarVenta(v)}>Archivar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {editar && <FormVenta venta={editar} onCerrar={() => setEditar(null)} />}
    </>
  );
}
