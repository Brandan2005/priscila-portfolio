import { useState, type FormEvent } from 'react';
import { guardarConfig, leerConfig, reiniciarDemo, type Config } from '../lib/db';
import { RUBROS, pesos, precioLista } from '../lib/precios';
import { Campo, Info, useUI, Cabecera } from './ui';
import { HOJAS, PERIODOS, PRESETS, exportarExcel, type Hoja, type Periodo } from './exportar';

export default function Ajustes() {
  const { aviso, confirmar } = useUI();
  const [c, setC] = useState<Config>(leerConfig());
  const [hojas, setHojas] = useState<Hoja[]>(HOJAS.map((h) => h.id));
  const [periodo, setPeriodo] = useState<Periodo>('todo');
  const [bajando, setBajando] = useState(false);
  const descargar = async () => {
    if (!hojas.length) return aviso('Elegí al menos una hoja para descargar.');
    setBajando(true);
    try {
      const n = await exportarExcel(hojas, periodo);
      aviso(`Excel descargado con ${n.length} ${n.length === 1 ? 'hoja' : 'hojas'}. Lo encontrás en Descargas.`);
    } catch {
      aviso('No se pudo armar el Excel. Probá de nuevo.');
    }
    setBajando(false);
  };
  const set = (k: keyof Config) => (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value });
  const num = (k: keyof Config) => (e: { target: { value: string } }) => setC({ ...c, [k]: +e.target.value });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    guardarConfig({ ...c, whatsapp: c.whatsapp.replace(/\D/g, '') });
    aviso('Ajustes guardados. La tienda ya muestra los cambios.');
  };
  const reiniciar = async () => {
    const ok = await confirmar({ titulo: '¿Volver a los datos de ejemplo?', texto: 'Se reemplazan los clientes, ventas, services y precios cargados en este navegador por los datos de demostración. Esto no se puede deshacer.', accion: 'Reemplazar datos', peligro: true });
    if (!ok) return;
    await reiniciarDemo();
    location.reload();
  };
  const ejemplo = { p: 10000, r: 'cocinas' as const };

  return (
    <form onSubmit={enviar}>
      <Cabecera titulo="Ajustes" texto={<>El número de WhatsApp, la dirección y cómo se calculan los precios. También podés <a href="#excel" onClick={(e) => { e.preventDefault(); document.getElementById('excel')?.scrollIntoView({ behavior: 'smooth' }); }}>descargar toda la información en Excel</a>, abajo de todo.</>} tutorial="ajustes"
        ayuda="Lo que cambies acá se ve en la página al instante. Acordate de tocar Guardar ajustes.">
        <button className="a-btn a-btn--primario" type="submit" data-tour="guardar-ajustes">Guardar ajustes</button>
      </Cabecera>
      <div className="a-grid a-grid--2">
        <section className="a-panel" data-tour="contacto">
          <h2>Contacto</h2>
          <div className="a-form">
            <Campo label="WhatsApp (con 549 y código de área)" ancho><input value={c.whatsapp} onChange={set('whatsapp')} inputMode="numeric" placeholder="5491123456789" /></Campo>
            <Campo label="Teléfono visible en la web"><input value={c.telefonoVisible} onChange={set('telefonoVisible')} /></Campo>
            <Campo label="Alias para transferencias"><input value={c.aliasTransferencia} onChange={set('aliasTransferencia')} /></Campo>
            <Campo label="Dirección del local"><input value={c.direccion} onChange={set('direccion')} /></Campo>
            <Campo label="Localidad"><input value={c.localidad} onChange={set('localidad')} /></Campo>
            <Campo label="Zona de envíos" ancho><input value={c.zonaEnvios} onChange={set('zonaEnvios')} /></Campo>
          </div>
        </section>
        <section className="a-panel" data-tour="precios">
          <h2>Precios<Info>El margen es cuánto le suman al costo de la lista mayorista. Por ejemplo, con 60% algo que cuesta $1.000 se vende a $1.600 más IVA.</Info></h2>
          <div className="a-form">
            <Campo label="Margen general sobre costo (%)"><input type="number" value={c.margen} onChange={num('margen')} /></Campo>
            <Campo label="IVA (%)"><input type="number" value={c.iva} onChange={num('iva')} /></Campo>
            <Campo label="Redondear a múltiplos de ($)"><input type="number" value={c.redondeo} onChange={num('redondeo')} /></Campo>
            <label className="a-check" style={{ alignSelf: 'end', minHeight: 40 }}><input type="checkbox" checked={c.mostrarPrecios} onChange={(e) => setC({ ...c, mostrarPrecios: e.target.checked })} />Mostrar precios en la tienda</label>
          </div>
          <p className="a-sub" style={{ margin: '14px 0' }}>Ejemplo: un repuesto que cuesta {pesos(ejemplo.p)} en la lista mayorista se publica a <strong>{pesos(precioLista(ejemplo, c))}</strong>.</p>
          <h2 style={{ marginTop: 20 }}>Margen por rubro</h2>
          <p className="a-sub" style={{ margin: '-6px 0 10px' }}>Dejalo vacío para usar el margen general.</p>
          <div className="a-form">
            {RUBROS.map((r) => (
              <Campo key={r.id} label={r.corto}>
                <input type="number" placeholder={`${c.margen}`} value={c.margenPorRubro[r.id] ?? ''}
                  onChange={(e) => {
                    const m = { ...c.margenPorRubro };
                    if (e.target.value === '') delete m[r.id];
                    else m[r.id] = +e.target.value;
                    setC({ ...c, margenPorRubro: m });
                  }} />
              </Campo>
            ))}
          </div>
        </section>
      </div>
      <section className="a-panel" style={{ marginTop: 16 }} id="excel" data-tour="excel">
        <h2>Descargar en Excel<Info>Arma un archivo de Excel con una hoja por tema. Los totales son fórmulas, así que si cambiás un número en el Excel, el total se recalcula. Sirve también como copia de seguridad.</Info></h2>
        <p className="a-sub" style={{ margin: '-4px 0 14px' }}>Elegí qué querés bajar. Cada tema sale en su propia hoja, ordenado y con totales.</p>
        <div className="a-filtros" style={{ marginBottom: 12 }}>
          {PRESETS.map((pr) => (
            <button key={pr.nombre} type="button" className="a-toggle a-toggle--oscuro" style={{ minHeight: 36, fontSize: 14 }}
              aria-pressed={pr.hojas.length === hojas.length && pr.hojas.every((h) => hojas.includes(h))} onClick={() => setHojas(pr.hojas)}>
              {pr.nombre}
            </button>
          ))}
        </div>
        <div className="a-excel">
          {HOJAS.map((h) => (
            <label key={h.id} className="a-check a-excel__op">
              <input type="checkbox" checked={hojas.includes(h.id)} onChange={(e) => setHojas(e.target.checked ? [...hojas, h.id] : hojas.filter((x) => x !== h.id))} />
              <span><strong>{h.nombre}</strong><small>{h.texto}</small></span>
            </label>
          ))}
        </div>
        <div className="a-filtros" style={{ marginTop: 14, marginBottom: 0 }}>
          <label className="a-campo" style={{ minWidth: 220 }}>
            <span>¿De qué período?</span>
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value as Periodo)}>
              {PERIODOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <button className="a-btn a-btn--primario" type="button" onClick={descargar} disabled={bajando} style={{ alignSelf: 'end', minHeight: 44 }}>
            {bajando ? 'Armando el Excel…' : `Descargar Excel (${hojas.length} ${hojas.length === 1 ? 'hoja' : 'hojas'})`}
          </button>
        </div>
      </section>
      <section className="a-panel" style={{ marginTop: 16 }}>
        <h2>Datos de demostración</h2>
        <p className="a-sub" style={{ margin: '0 0 12px' }}>Mientras la página no esté conectada a la base de datos, todo se guarda en este navegador.</p>
        <button className="a-btn" type="button" onClick={reiniciar}>Volver a los datos de ejemplo</button>
      </section>
    </form>
  );
}
