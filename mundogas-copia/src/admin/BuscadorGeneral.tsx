import { useEffect, useMemo, useRef, useState } from 'react';
import { coincide, useColeccion } from './ui';
import { IcoBuscar } from '../components/Iconos';

/** Buscador de arriba: encuentra clientes, técnicos y services por teléfono, nombre, artefacto o problema. */
export default function BuscadorGeneral() {
  const clientes = useColeccion('clientes');
  const tecnicos = useColeccion('tecnicos');
  const servicios = useColeccion('servicios');
  const [q, setQ] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const cli = useMemo(() => Object.fromEntries((clientes ?? []).map((c) => [c.id, c])), [clientes]);
  const resultados = useMemo(() => {
    if (q.trim().length < 2) return [];
    const r: { tipo: string; titulo: string; detalle: string; ir: string }[] = [];
    (clientes ?? []).filter((c) => coincide(`${c.nombre} ${c.apellido} ${c.telefono} ${c.email ?? ''} ${c.direccion ?? ''} ${c.localidad ?? ''}`, q))
      .slice(0, 6).forEach((c) => r.push({ tipo: 'Cliente', titulo: `${c.nombre} ${c.apellido}`, detalle: [c.telefono, c.direccion].filter(Boolean).join(', '), ir: `#/clientes/${c.id}` }));
    (tecnicos ?? []).filter((t) => coincide(`${t.nombre} ${t.telefono ?? ''} ${t.especialidad ?? ''}`, q))
      .slice(0, 3).forEach((t) => r.push({ tipo: 'Técnico', titulo: t.nombre, detalle: [t.telefono, t.especialidad].filter(Boolean).join(', '), ir: '#/equipo' }));
    (servicios ?? []).filter((s) => coincide(`${s.artefacto} ${s.marca} ${s.modelo ?? ''} ${s.falla} ${cli[s.clienteId]?.nombre} ${cli[s.clienteId]?.apellido}`, q))
      .slice(0, 5).forEach((s) => r.push({ tipo: 'Service', titulo: `${s.artefacto} ${s.marca !== 'Sin especificar' ? s.marca : ''}`.trim(), detalle: `${cli[s.clienteId]?.nombre ?? ''} ${cli[s.clienteId]?.apellido ?? ''}: ${s.falla}`, ir: `#/clientes/${s.clienteId}` }));
    return r;
  }, [q, clientes, tecnicos, servicios, cli]);

  useEffect(() => {
    const fuera = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAbierto(false);
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, []);
  useEffect(() => setActivo(0), [q]);

  const ir = (url: string) => {
    location.hash = url;
    setQ('');
    setAbierto(false);
  };

  return (
    <div className="a-global" ref={ref} data-tour="buscador-general">
      <label className="a-buscar">
        <IcoBuscar />
        <span className="sr-only">Buscar en todo el panel</span>
        <input
          type="search" value={q} placeholder="Buscar teléfono, cliente, técnico, artefacto o problema"
          onChange={(e) => { setQ(e.target.value); setAbierto(true); }}
          onFocus={() => setAbierto(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActivo((a) => Math.min(a + 1, resultados.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActivo((a) => Math.max(a - 1, 0)); }
            if (e.key === 'Enter' && resultados[activo]) ir(resultados[activo].ir);
            if (e.key === 'Escape') setAbierto(false);
          }}
        />
      </label>
      {abierto && q.trim().length >= 2 && (
        <ul className="a-sugerencias a-global__lista">
          {resultados.length ? resultados.map((x, i) => (
            <li key={i}>
              <button type="button" onClick={() => ir(x.ir)} data-activo={i === activo ? '' : undefined}>
                <span className="a-etq a-etq--gris">{x.tipo}</span>
                <span><strong>{x.titulo}</strong><br /><span className="a-sub">{x.detalle}</span></span>
              </button>
            </li>
          )) : <li className="a-sub" style={{ padding: 10 }}>No encontré nada con "{q}". Probá con otra parte del nombre o del teléfono.</li>}
        </ul>
      )}
    </div>
  );
}
