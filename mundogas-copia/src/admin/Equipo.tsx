import { useMemo, useState, type FormEvent } from 'react';
import { archivar, guardar, hoy } from '../lib/db';
import type { Tecnico } from '../lib/tipos';
import { Campo, Info, Modal, Vacio, duracion, fechaLarga, useColeccion, useUI, Cabecera } from './ui';
import { IcoMas } from '../components/Iconos';

const COLORES = ['#2F6BFF', '#F07B1D', '#16A37B', '#8B5CF6', '#D9447A', '#0E9AB8'];
const DIAS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
// Para elegir los días de trabajo (valores de getDay: 0 domingo ... 6 sábado).
export const DIAS_SEMANA: [number, string][] = [[1, 'Lunes'], [2, 'Martes'], [3, 'Miércoles'], [4, 'Jueves'], [5, 'Viernes'], [6, 'Sábado'], [0, 'Domingo']];
export const diasTexto = (d?: number[]) => {
  if (!d?.length) return 'Sin días fijos';
  const orden = DIAS_SEMANA.filter(([n]) => d.includes(n)).map(([, t]) => t.slice(0, 3).toLowerCase());
  if (orden.length === 5 && !d.includes(0) && !d.includes(6)) return 'De lunes a viernes';
  if (orden.length === 6 && !d.includes(0)) return 'De lunes a sábado';
  return orden.join(', ');
};
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export default function Equipo({ nuevaPersona = false }: { nuevaPersona?: boolean }) {
  const { aviso, confirmar } = useUI();
  const tecnicos = useColeccion('tecnicos');
  const jornadas = useColeccion('jornadas');
  const servicios = useColeccion('servicios');
  const [dia, setDia] = useState(hoy());
  const [mes, setMes] = useState(hoy().slice(0, 7));
  const [editar, setEditar] = useState<Partial<Tecnico> | null>(nuevaPersona ? { color: '#8B5CF6', dias: [1, 2, 3, 4, 5] } : null);
  const tec = useMemo(() => Object.fromEntries((tecnicos ?? []).map((t) => [t.id, t])), [tecnicos]);

  const celdas = useMemo(() => {
    const [a, m] = mes.split('-').map(Number);
    const primero = new Date(a, m - 1, 1);
    const desde = new Date(primero);
    desde.setDate(1 - ((primero.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(desde);
      d.setDate(desde.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { iso, n: d.getDate(), fuera: d.getMonth() !== m - 1 };
    });
  }, [mes]);

  if (!tecnicos || !jornadas) return null;
  const delDia = jornadas.filter((j) => j.fecha === dia);
  const delMes = jornadas.filter((j) => j.fecha.startsWith(mes));

  const alternar = async (t: Tecnico) => {
    const ya = delDia.find((j) => j.tecnicoId === t.id);
    if (ya) {
      await archivar('jornadas', ya.id);
      aviso(`Quitaste a ${t.nombre} del ${fechaLarga(dia)}`, () => archivar('jornadas', ya.id, false));
    } else {
      await guardar('jornadas', { tecnicoId: t.id, fecha: dia, horas: 8 });
      aviso(`${t.nombre} trabajó el ${fechaLarga(dia)}`);
    }
  };
  const cambiarHoras = (id: string, horas: number) => {
    const j = delDia.find((x) => x.id === id);
    if (j) guardar('jornadas', { ...j, horas });
  };
  const moverMes = (n: number) => {
    const [a, m] = mes.split('-').map(Number);
    const d = new Date(a, m - 1 + n, 1);
    setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const archivarTec = async (t: Tecnico) => {
    const ok = await confirmar({ titulo: `¿Archivar a ${t.nombre}?`, texto: 'Deja de aparecer para asignar services y cargar días. Sus jornadas y trabajos anteriores se conservan.', accion: 'Archivar' });
    if (!ok) return;
    await archivar('tecnicos', t.id);
    aviso(`${t.nombre} archivado`, () => archivar('tecnicos', t.id, false));
  };

  return (
    <>
      <Cabecera titulo="Equipo" texto="Las personas que trabajan, qué días vinieron y cuántas horas." tutorial="equipo"
        ayuda="1. Agregá a cada persona con el botón Agregar persona. 2. Cada día, tocá el día en el calendario y marcá quién vino. 3. Abajo ves el resumen del mes de cada uno.">
        <button className="a-btn a-btn--primario" type="button" data-tour="agregar-persona" onClick={() => setEditar({ color: COLORES[tecnicos.length % COLORES.length], dias: [1, 2, 3, 4, 5] })}><IcoMas />Agregar persona</button>
      </Cabecera>

      <div className="a-grid a-grid--3-1">
        <section className="a-panel">
          <div className="a-panel__cabeza">
            <h2 style={{ textTransform: 'capitalize' }}>{MESES[+mes.slice(5) - 1]} {mes.slice(0, 4)}</h2>
            <div className="a-acciones">
              <button className="a-btn a-btn--chico" type="button" onClick={() => moverMes(-1)} aria-label="Mes anterior">Anterior</button>
              <button className="a-btn a-btn--chico" type="button" onClick={() => moverMes(1)} aria-label="Mes siguiente">Siguiente</button>
            </div>
          </div>
          <div className="a-mes" style={{ marginTop: 10 }} data-tour="calendario">
            {DIAS.map((d) => <div key={d} className="a-mes__cab">{d}</div>)}
            {celdas.map((c) => {
              const js = jornadas.filter((j) => j.fecha === c.iso);
              return (
                <button key={c.iso} type="button" className="a-mes__dia" data-fuera={c.fuera ? '' : undefined} data-sel={c.iso === dia ? '' : undefined} onClick={() => setDia(c.iso)} aria-label={`${c.iso}: ${js.map((j) => tec[j.tecnicoId]?.nombre).join(', ') || 'nadie'}`}>
                  <span className={c.iso === hoy() ? 'a-fuerte' : ''}>{c.n}</span>
                  <span className="a-iniciales">
                    {js.map((j) => tec[j.tecnicoId] && <span key={j.id} style={{ background: tec[j.tecnicoId].color }} title={tec[j.tecnicoId].nombre}>{tec[j.tecnicoId].nombre.split(' ').map((x) => x[0]).join('')}</span>)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="a-panel" data-tour="quien-trabajo">
          <h2>¿Quién trabajó el {fechaLarga(dia)}?<Info>Tocá un día del calendario y marcá a las personas que vinieron. Si trabajaron otra cantidad de horas, cambiá el número.</Info></h2>
          {tecnicos.length === 0 ? <Vacio titulo="Todavía no cargaste a nadie" /> : (
            <div style={{ display: 'grid', gap: 10 }}>
              {(() => {
                const dow = new Date(dia + 'T12:00:00').getDay();
                const faltan = tecnicos.filter((t) => t.dias?.includes(dow) && !delDia.some((j) => j.tecnicoId === t.id));
                return faltan.length > 0 && (
                  <button className="a-btn a-btn--chico" type="button" data-tour="cargar-habituales" style={{ justifySelf: 'start' }}
                    onClick={async () => {
                      for (const t of faltan) await guardar('jornadas', { tecnicoId: t.id, fecha: dia, horas: 8 });
                      aviso(`Cargué a ${faltan.map((t) => t.nombre.split(' ')[0]).join(', ')}`);
                    }}>
                    Marcar a los que vienen los {DIAS[(dow + 6) % 7]}
                  </button>
                );
              })()}
              {tecnicos.map((t) => {
                const j = delDia.find((x) => x.tecnicoId === t.id);
                return (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
                    <label className="a-check"><input type="checkbox" checked={!!j} onChange={() => alternar(t)} /><span className="a-color" style={{ background: t.color }} />{t.nombre}</label>
                    {j && <label className="a-sub" style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input className="a-input-mini" type="number" min={1} max={16} value={j.horas} onChange={(e) => cambiarHoras(j.id, +e.target.value)} />horas</label>}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="a-panel" style={{ marginTop: 16 }} data-tour="resumen-mes">
        <h2>Resumen del mes<Info>Cuántos días vino cada persona, cuántas horas sumó y cuántos services terminó este mes. El tiempo promedio sale del cronómetro de Services.</Info></h2>
        <div className="a-scroll">
          <table className="a-tabla">
            <thead><tr><th>Persona</th><th>Especialidad y días</th><th className="der">Días</th><th className="der">Horas</th><th className="der">Services terminados</th><th className="der">Tiempo promedio</th><th /></tr></thead>
            <tbody>
              {tecnicos.map((t) => {
                const js = delMes.filter((j) => j.tecnicoId === t.id);
                const ss = (servicios ?? []).filter((s) => s.tecnicoId === t.id && s.estado === 'terminado' && s.fecha.startsWith(mes));
                const conT = ss.filter((s) => s.minutos);
                return (
                  <tr key={t.id}>
                    <td className="a-fuerte"><span className="a-color" style={{ background: t.color, marginRight: 8 }} />{t.nombre}<br /><span className="a-sub">{t.telefono}</span></td>
                    <td>{t.especialidad}<br /><span className="a-sub">{diasTexto(t.dias)}</span></td>
                    <td className="der num">{js.length}</td>
                    <td className="der num">{js.reduce((a, j) => a + j.horas, 0)}</td>
                    <td className="der num">{ss.length}</td>
                    <td className="der num">{conT.length ? duracion(Math.round(conT.reduce((a, s) => a + (s.minutos ?? 0), 0) / conT.length)) : ''}</td>
                    <td className="der" style={{ whiteSpace: 'nowrap' }}>
                      <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => setEditar(t)}>Editar</button>
                      <button className="a-btn a-btn--chico a-btn--suave" type="button" onClick={() => archivarTec(t)}>Archivar</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      {editar && <FormTecnico t={editar} onCerrar={() => setEditar(null)} />}
    </>
  );
}

function FormTecnico({ t, onCerrar }: { t: Partial<Tecnico>; onCerrar: () => void }) {
  const { aviso } = useUI();
  const [x, setX] = useState(t);
  const [err, setErr] = useState('');
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!x.nombre?.trim()) return setErr('Escribí el nombre.');
    await guardar('tecnicos', { ...x, nombre: x.nombre.trim(), color: x.color ?? COLORES[0] } as Tecnico);
    aviso(t.id ? 'Datos guardados' : `${x.nombre} agregado al equipo`);
    onCerrar();
  };
  return (
    <Modal titulo={t.id ? 'Editar persona' : 'Agregar persona'} onCerrar={onCerrar} chico>
      <form className="a-form" onSubmit={enviar} noValidate>
        <Campo label="Nombre y apellido" error={err} ancho><input value={x.nombre ?? ''} onChange={(e) => setX({ ...x, nombre: e.target.value })} /></Campo>
        <Campo label="Teléfono" opcional><input value={x.telefono ?? ''} onChange={(e) => setX({ ...x, telefono: e.target.value })} /></Campo>
        <Campo label="Especialidad" opcional><input value={x.especialidad ?? ''} onChange={(e) => setX({ ...x, especialidad: e.target.value })} placeholder="Por ejemplo: calefones" /></Campo>
        <div className="a-campo a-campo--ancho">
          <span>¿Qué días suele venir?</span>
          <div className="a-dias">
            {DIAS_SEMANA.map(([n, d]) => (
              <button key={n} type="button" className="a-toggle a-toggle--oscuro" aria-pressed={!!x.dias?.includes(n)}
                onClick={() => setX({ ...x, dias: x.dias?.includes(n) ? x.dias.filter((y) => y !== n) : [...(x.dias ?? []), n] })}>{d}</button>
            ))}
          </div>
          <small style={{ color: 'var(--muted)' }}>Sirve para marcar rápido quién vino cada día. Si un día faltó, se desmarca.</small>
        </div>
        <div className="a-campo a-campo--ancho">
          <span>Color en la agenda</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {COLORES.map((c) => (
              <button key={c} type="button" onClick={() => setX({ ...x, color: c })} aria-label={`Color ${c}`} aria-pressed={x.color === c} style={{ width: 30, height: 30, borderRadius: '50%', background: c, border: x.color === c ? '3px solid var(--ink)' : '3px solid transparent', cursor: 'pointer' }} />
            ))}
          </div>
        </div>
        <div className="a-modal__pie a-campo--ancho">
          <button className="a-btn a-btn--suave" type="button" onClick={onCerrar}>Cancelar</button>
          <button className="a-btn a-btn--primario" type="submit">Guardar</button>
        </div>
      </form>
    </Modal>
  );
}
