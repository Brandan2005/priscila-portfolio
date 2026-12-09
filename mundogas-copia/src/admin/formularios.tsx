import { useMemo, useState, type FormEvent } from 'react';
import { guardar, hoy } from '../lib/db';
import type { Cliente, Item, MedioPago, Servicio, Venta, EstadoServicio } from '../lib/tipos';
import { ARTEFACTOS, MARCAS_SERVICE } from '../config/negocio';
import { Campo, coincide, Modal, SelectorItems, pesos, totalItems, useCatalogo, useColeccion, useUI } from './ui';

// ---- Cliente ----------------------------------------------------------------

export function FormCliente({ cliente, onCerrar, onGuardado }: { cliente?: Partial<Cliente>; onCerrar: () => void; onGuardado?: (c: Cliente) => void }) {
  const { aviso } = useUI();
  const todos = useColeccion('clientes', true);
  const [c, setC] = useState<Partial<Cliente>>({ origen: 'local', ...cliente });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof Cliente) => (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value });

  const duplicado = useMemo(() => {
    const t = (c.telefono ?? '').replace(/\D/g, '');
    if (t.length < 8) return null;
    return todos?.find((x) => x.id !== c.id && x.telefono.replace(/\D/g, '').endsWith(t.slice(-8))) ?? null;
  }, [c.telefono, todos]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!c.nombre?.trim()) x.nombre = 'Falta el nombre.';
    if (!c.apellido?.trim()) x.apellido = 'Falta el apellido.';
    if ((c.telefono ?? '').replace(/\D/g, '').length < 8) x.telefono = 'Escribí el teléfono con código de área.';
    setErr(x);
    if (Object.keys(x).length) return;
    const g = await guardar('clientes', { ...c, nombre: c.nombre!.trim(), apellido: c.apellido!.trim(), telefono: c.telefono!.trim(), origen: c.origen ?? 'local' } as Cliente);
    aviso(cliente?.id ? 'Cliente actualizado' : 'Cliente cargado');
    onGuardado?.(g);
    onCerrar();
  };

  return (
    <Modal titulo={cliente?.id ? 'Editar cliente' : 'Nuevo cliente'} onCerrar={onCerrar}>
      <form className="a-form" onSubmit={enviar} noValidate>
        <Campo label="Nombre" error={err.nombre}><input value={c.nombre ?? ''} onChange={set('nombre')} /></Campo>
        <Campo label="Apellido" error={err.apellido}><input value={c.apellido ?? ''} onChange={set('apellido')} /></Campo>
        <Campo label="Teléfono" error={err.telefono}><input value={c.telefono ?? ''} onChange={set('telefono')} type="tel" placeholder="11 2345-6789" /></Campo>
        <Campo label="Email" opcional><input value={c.email ?? ''} onChange={set('email')} type="email" /></Campo>
        <Campo label="Dirección" opcional><input value={c.direccion ?? ''} onChange={set('direccion')} /></Campo>
        <Campo label="Barrio o localidad" opcional><input value={c.localidad ?? ''} onChange={set('localidad')} /></Campo>
        <Campo label="¿Cómo llegó?">
          <select value={c.origen} onChange={set('origen')}>
            <option value="local">Vino al local</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="telefono">Llamada</option>
            <option value="web">Página web</option>
          </select>
        </Campo>
        <Campo label="Notas" opcional ancho><textarea value={c.notas ?? ''} onChange={set('notas')} placeholder="Artefactos que tiene, datos para el service, etc." /></Campo>
        {duplicado && (
          <p className="a-aviso a-campo--ancho" style={{ margin: 0 }}>
            Ya hay un cliente con ese teléfono: <a href={`#/clientes/${duplicado.id}`} onClick={onCerrar}>{duplicado.nombre} {duplicado.apellido}</a>.
          </p>
        )}
        <div className="a-modal__pie a-campo--ancho">
          <button className="a-btn a-btn--suave" type="button" onClick={onCerrar}>Cancelar</button>
          <button className="a-btn a-btn--primario" type="submit">{cliente?.id ? 'Guardar cambios' : 'Cargar cliente'}</button>
        </div>
      </form>
    </Modal>
  );
}

/** Desplegable de clientes con búsqueda y alta rápida. */
export function ElegirCliente({ valor, onCambio, error }: { valor?: string; onCambio: (id: string) => void; error?: string }) {
  const clientes = useColeccion('clientes');
  const [q, setQ] = useState('');
  const [nuevo, setNuevo] = useState(false);
  const elegido = clientes?.find((c) => c.id === valor);
  const lista = useMemo(() => {
    return (clientes ?? []).filter((c) => coincide(`${c.nombre} ${c.apellido} ${c.telefono} ${c.direccion ?? ''}`, q)).slice(0, 6);
  }, [q, clientes]);
  return (
    <div className="a-campo a-campo--ancho" data-error={error ? '' : undefined}>
      <span>Cliente</span>
      {elegido ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <strong>{elegido.nombre} {elegido.apellido}</strong>
          <span className="a-sub">{elegido.telefono}</span>
          <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => onCambio('')}>Cambiar</button>
        </div>
      ) : (
        <div className="a-items__buscar">
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o teléfono" style={{ flex: 1 }} />
            <button className="a-btn" type="button" onClick={() => setNuevo(true)}>Nuevo</button>
          </div>
          {q && (
            <ul className="a-sugerencias">
              {lista.length ? lista.map((c) => (
                <li key={c.id}><button type="button" onClick={() => { onCambio(c.id); setQ(''); }}>{c.nombre} {c.apellido} <span className="a-sub">{c.telefono}</span></button></li>
              )) : <li className="a-sub" style={{ padding: 8 }}>No hay coincidencias. Cargalo con "Nuevo".</li>}
            </ul>
          )}
        </div>
      )}
      {error && <small>{error}</small>}
      {nuevo && <FormCliente onCerrar={() => setNuevo(false)} onGuardado={(c) => onCambio(c.id)} cliente={{ nombre: q.split(' ')[0] }} />}
    </div>
  );
}

// ---- Seña -------------------------------------------------------------------

/** "¿Pagó seña?": Sí/No, el monto y cuánto resta cobrar. */
function CampoSena({ total, sena, onCambio }: { total: number; sena?: number; onCambio: (n: number | undefined) => void }) {
  const tiene = sena !== undefined;
  return (
    <div className="a-campo a-campo--ancho a-sena">
      <span>¿Pagó seña?</span>
      <div className="a-sena__fila">
        <div className="a-dias">
          <button type="button" className="a-toggle a-toggle--oscuro" aria-pressed={!tiene} onClick={() => onCambio(undefined)}>No</button>
          <button type="button" className="a-toggle a-toggle--oscuro" aria-pressed={tiene} onClick={() => onCambio(sena ?? 0)}>Sí</button>
        </div>
        {tiene && (
          <>
            <label className="a-sena__monto">
              <span className="sr-only">Monto de la seña</span>$
              <input type="number" min={0} value={sena || ''} placeholder="Monto" autoFocus onChange={(e) => onCambio(Math.max(0, +e.target.value))} />
            </label>
            <span className="a-sena__resta">Resta cobrar <strong className="num">{pesos(Math.max(0, total - (sena || 0)))}</strong></span>
          </>
        )}
      </div>
      {tiene && (sena || 0) > total && total > 0 && <small>La seña es mayor que el total.</small>}
    </div>
  );
}

// ---- Venta ------------------------------------------------------------------

export function FormVenta({ venta, onCerrar, onGuardado }: { venta?: Partial<Venta>; onCerrar: () => void; onGuardado?: (v: Venta) => void }) {
  const { aviso } = useUI();
  const catalogo = useCatalogo();
  const [v, setV] = useState<Partial<Venta>>({ fecha: hoy(), medioPago: 'transferencia', entrega: 'retiro', items: [], ...venta });
  const [err, setErr] = useState<Record<string, string>>({});
  const total = totalItems(v.items ?? []);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!v.clienteId) x.cliente = 'Elegí o cargá el cliente.';
    if (!v.items?.length) x.items = 'Agregá al menos un producto.';
    setErr(x);
    if (Object.keys(x).length) return;
    const g = await guardar('ventas', { ...v, total, conPromo: !!v.items!.some((i) => i.promo) } as Venta);
    if (v.consultaId) await guardar('consultas', { id: v.consultaId, estado: 'concretada', ventaId: g.id } as never);
    aviso(venta?.id ? 'Venta actualizada' : `Venta registrada por ${pesos(total)}`);
    onGuardado?.(g);
    onCerrar();
  };

  return (
    <Modal titulo={venta?.id ? 'Editar venta' : 'Registrar venta'} onCerrar={onCerrar} ancho>
      <form className="a-form" onSubmit={enviar} noValidate>
        <ElegirCliente valor={v.clienteId} onCambio={(id) => setV({ ...v, clienteId: id })} error={err.cliente} />
        <div className="a-campo a-campo--ancho" data-error={err.items ? '' : undefined}>
          <span>Productos</span>
          <SelectorItems items={v.items ?? []} onCambio={(items: Item[]) => setV({ ...v, items })} catalogo={catalogo} />
          {err.items && <small>{err.items}</small>}
        </div>
        <Campo label="Fecha"><input type="date" value={v.fecha} onChange={(e) => setV({ ...v, fecha: e.target.value })} /></Campo>
        <Campo label="Forma de pago">
          <select value={v.medioPago} onChange={(e) => setV({ ...v, medioPago: e.target.value as MedioPago })}>
            <option value="transferencia">Transferencia</option>
            <option value="efectivo">Efectivo</option>
            <option value="debito">Débito</option>
            <option value="otro">Otro</option>
          </select>
        </Campo>
        <Campo label="Entrega">
          <select value={v.entrega} onChange={(e) => setV({ ...v, entrega: e.target.value as Venta['entrega'] })}>
            <option value="retiro">Retiro en el local</option>
            <option value="envio">Envío</option>
          </select>
        </Campo>
        <Campo label="Notas" opcional><input value={v.notas ?? ''} onChange={(e) => setV({ ...v, notas: e.target.value })} /></Campo>
        <CampoSena total={total} sena={v.sena} onCambio={(sena) => setV({ ...v, sena, saldoCobrado: sena === undefined ? undefined : v.saldoCobrado })} />
        <div className="a-modal__pie a-campo--ancho" style={{ alignItems: 'center' }}>
          <span style={{ marginRight: 'auto', fontSize: 18 }}>
            Total <strong className="num">{pesos(total)}</strong>
            {(v.items ?? []).some((i) => i.promo) && <span className="a-sub" style={{ marginLeft: 8 }}>con promo</span>}
            {v.sena !== undefined && <span className="a-sub" style={{ marginLeft: 8 }}>(seña {pesos(v.sena || 0)}, resta {pesos(Math.max(0, total - (v.sena || 0)))})</span>}
          </span>
          <button className="a-btn a-btn--suave" type="button" onClick={onCerrar}>Cancelar</button>
          <button className="a-btn a-btn--primario" type="submit">{venta?.id ? 'Guardar cambios' : 'Registrar venta'}</button>
        </div>
      </form>
    </Modal>
  );
}

// ---- Service ----------------------------------------------------------------

export const ESTADOS_SERVICIO: Record<EstadoServicio, [string, 'gris' | 'azul' | 'verde' | 'naranja' | 'rojo']> = {
  pendiente: ['Sin agendar', 'naranja'],
  agendado: ['Agendado', 'azul'],
  en_curso: ['En curso', 'oscuro' as 'azul'],
  terminado: ['Terminado', 'verde'],
  cancelado: ['Cancelado', 'gris'],
};

export function FormServicio({ servicio, onCerrar }: { servicio?: Partial<Servicio>; onCerrar: () => void }) {
  const { aviso } = useUI();
  const catalogo = useCatalogo();
  const tecnicos = useColeccion('tecnicos');
  const [s, setS] = useState<Partial<Servicio>>({ fecha: hoy(), estado: 'agendado', repuestos: [], manoObra: 0, garantiaDias: 90, ...servicio });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof Servicio) => (e: { target: { value: string } }) => setS({ ...s, [k]: e.target.value });
  const total = (s.manoObra || 0) + totalItems(s.repuestos ?? []);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!s.clienteId) x.cliente = 'Elegí o cargá el cliente.';
    if (!s.artefacto) x.artefacto = 'Elegí el artefacto.';
    if (!s.falla?.trim()) x.falla = 'Describí el problema.';
    setErr(x);
    if (Object.keys(x).length) return;
    await guardar('servicios', { ...s, marca: s.marca || 'Sin especificar', total, manoObra: +(s.manoObra || 0) } as Servicio);
    if (s.consultaId && !servicio?.id) await guardar('consultas', { id: s.consultaId, estado: 'concretada' } as never);
    aviso(servicio?.id ? 'Service actualizado' : 'Service cargado');
    onCerrar();
  };

  return (
    <Modal titulo={servicio?.id ? 'Editar service' : 'Nuevo service'} onCerrar={onCerrar} ancho>
      <form className="a-form" onSubmit={enviar} noValidate>
        <ElegirCliente valor={s.clienteId} onCambio={(id) => setS({ ...s, clienteId: id })} error={err.cliente} />
        <Campo label="Artefacto" error={err.artefacto}>
          <select value={s.artefacto ?? ''} onChange={set('artefacto')}>
            <option value="">Elegir</option>
            {ARTEFACTOS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </Campo>
        <Campo label="Marca">
          <select value={s.marca ?? ''} onChange={set('marca')}>
            <option value="">Sin especificar</option>
            {[...MARCAS_SERVICE, 'Escorial', 'Rheem', 'Señorial', 'Otra'].map((m) => <option key={m}>{m}</option>)}
          </select>
        </Campo>
        <Campo label="Modelo" opcional><input value={s.modelo ?? ''} onChange={set('modelo')} /></Campo>
        <Campo label="Dirección de la visita" opcional><input value={s.direccion ?? ''} onChange={set('direccion')} /></Campo>
        <Campo label="Problema que reporta el cliente" error={err.falla} ancho><textarea value={s.falla ?? ''} onChange={set('falla')} /></Campo>
        <Campo label="Fecha"><input type="date" value={s.fecha} onChange={set('fecha')} /></Campo>
        <Campo label="Hora" opcional><input type="time" value={s.hora ?? ''} onChange={set('hora')} /></Campo>
        <Campo label="Técnico">
          <select value={s.tecnicoId ?? ''} onChange={set('tecnicoId')}>
            <option value="">Sin asignar</option>
            {tecnicos?.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </Campo>
        <Campo label="Estado">
          <select value={s.estado} onChange={set('estado')}>
            {Object.entries(ESTADOS_SERVICIO).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Campo>
        <Campo label="Diagnóstico" opcional ancho><textarea value={s.diagnostico ?? ''} onChange={set('diagnostico')} /></Campo>
        <Campo label="Trabajo realizado" opcional ancho><textarea value={s.trabajo ?? ''} onChange={set('trabajo')} /></Campo>
        <div className="a-campo a-campo--ancho">
          <span>Repuestos usados</span>
          <SelectorItems items={s.repuestos ?? []} onCambio={(repuestos) => setS({ ...s, repuestos })} catalogo={catalogo} />
        </div>
        <Campo label="Mano de obra ($)"><input type="number" min={0} value={s.manoObra ?? 0} onChange={(e) => setS({ ...s, manoObra: +e.target.value })} /></Campo>
        <Campo label="Tiempo de trabajo (minutos)" opcional><input type="number" min={0} value={s.minutos ?? ''} onChange={(e) => setS({ ...s, minutos: e.target.value ? +e.target.value : undefined })} /></Campo>
        <Campo label="Garantía (días)"><input type="number" min={0} value={s.garantiaDias ?? 90} onChange={(e) => setS({ ...s, garantiaDias: +e.target.value })} /></Campo>
        <label className="a-check" style={{ alignSelf: 'end', minHeight: 40 }}><input type="checkbox" checked={!!s.cobrado} onChange={(e) => setS({ ...s, cobrado: e.target.checked })} />Pagó todo</label>
        <CampoSena total={total} sena={s.sena} onCambio={(sena) => setS({ ...s, sena })} />
        <div className="a-modal__pie a-campo--ancho" style={{ alignItems: 'center' }}>
          <span style={{ marginRight: 'auto', fontSize: 18 }}>
            Total <strong className="num">{pesos(total)}</strong>
            {s.sena !== undefined && !s.cobrado && <span className="a-sub" style={{ marginLeft: 8 }}>(seña {pesos(s.sena || 0)}, resta {pesos(Math.max(0, total - (s.sena || 0)))})</span>}
          </span>
          <button className="a-btn a-btn--suave" type="button" onClick={onCerrar}>Cancelar</button>
          <button className="a-btn a-btn--primario" type="submit">{servicio?.id ? 'Guardar cambios' : 'Cargar service'}</button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Pago de un service, de un vistazo: "Pagado" en verde o "Debe $..." en rojo.
 * Un toque lo cambia (con Deshacer). Para cuando el cliente dice "después te pago".
 */
export function EstadoPago({ s }: { s: Servicio }) {
  const { aviso } = useUI();
  if (s.estado === 'cancelado') return <span className="a-sub">{s.cobrado ? 'Cancelado (había pagado)' : 'Cancelado'}</span>;
  if (!s.total && !s.cobrado) return <span className="a-sub">{s.sena ? `Seña ${pesos(s.sena)}, sin precio todavía` : 'Sin precio todavía'}</span>;
  const terminado = s.estado === 'terminado';
  const resta = Math.max(0, s.total - (s.sena || 0));
  const cambiar = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const antes = !!s.cobrado;
    await guardar('servicios', { ...s, cobrado: !antes });
    aviso(antes ? (terminado ? `Marcado como que debe ${pesos(Math.max(0, s.total - (s.sena || 0)))}` : 'Marcado como sin pagar') : terminado ? 'Marcado como pagado' : 'Marcado como pagado por adelantado', () => guardar('servicios', { ...s, cobrado: antes }));
  };
  return (
    // Antes de terminar no es deuda todavía: se ve en gris ("A cobrar"). Si paga por adelantado, se toca y queda en verde.
    <button type="button" className={`a-pago ${s.cobrado ? 'a-pago--ok' : terminado ? 'a-pago--debe' : 'a-pago--pend'}`} onClick={cambiar}
      title={s.cobrado ? 'Tocá si en realidad todavía no pagó' : 'Tocá cuando pague'}
      aria-label={s.cobrado ? 'Pagado. Tocá para marcar que no pagó' : `${terminado ? 'Debe' : 'A cobrar'} ${pesos(resta)}. Tocá para marcar como pagado`}>
      {s.cobrado ? (terminado ? 'Pagado' : 'Pagó por adelantado') : `${terminado ? 'Debe' : 'A cobrar'} ${pesos(resta)}`}
      {!s.cobrado && !!s.sena && <small className="a-pago__sena">dejó seña de {pesos(s.sena)}</small>}
    </button>
  );
}

/** Lo que debe un cliente: services terminados sin cobrar. */
export const deudaDe = (clienteId: string, servicios: Servicio[]) =>
  servicios.filter((s) => s.clienteId === clienteId && s.estado === 'terminado' && !s.cobrado).reduce((a, s) => a + Math.max(0, s.total - (s.sena || 0)), 0);

/** Lo que resta cobrar de una venta con seña (0 si no hubo seña o ya pagó el resto). */
export const restaVenta = (v: Venta) => (v.sena !== undefined && !v.saldoCobrado ? Math.max(0, v.total - v.sena) : 0);

/** En Ventas: muestra la seña y lo que resta; un toque marca que pagó el resto. */
export function SaldoVenta({ v }: { v: Venta }) {
  const { aviso } = useUI();
  if (v.sena === undefined) return null;
  const resta = Math.max(0, v.total - v.sena);
  const cambiar = async () => {
    const antes = !!v.saldoCobrado;
    await guardar('ventas', { ...v, saldoCobrado: !antes });
    aviso(antes ? `Vuelve a deber ${pesos(resta)}` : 'Marcado: pagó el resto', () => guardar('ventas', { ...v, saldoCobrado: antes }));
  };
  return (
    <button type="button" className={`a-pago ${v.saldoCobrado || !resta ? 'a-pago--ok' : 'a-pago--debe'}`} onClick={cambiar}>
      {v.saldoCobrado || !resta ? 'Pagó el resto' : `Resta ${pesos(resta)}`}
      <small className="a-pago__sena">seña {pesos(v.sena)}</small>
    </button>
  );
}
