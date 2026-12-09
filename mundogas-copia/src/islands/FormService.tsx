import { useEffect, useState, type FormEvent } from 'react';
import { linkWhatsApp, mensajeService, registrarConsulta, type DatosService } from '../lib/consulta';
import { MARCAS_SERVICE, NEGOCIO } from '../config/negocio';
import { leerConfig } from '../lib/db';
import { Campo } from './ListaConsulta';
import { IcoWhatsApp } from '../components/Iconos';

const VACIO: DatosService = { nombre: '', apellido: '', telefono: '', artefacto: '', marca: '', falla: '', direccion: '', horario: '' };

// Paso 1: tocar el dibujo del artefacto. Sin desplegables ni palabras técnicas.
const OPCIONES = [
  { valor: 'Estufa / calefactor', texto: 'Estufa', ilus: 'estufa' },
  { valor: 'Calefón', texto: 'Calefón', ilus: 'calefon' },
  { valor: 'Termotanque', texto: 'Termotanque', ilus: 'anodo' },
  { valor: 'Cocina / horno', texto: 'Cocina u horno', ilus: 'anafe' },
  { valor: 'Instalación', texto: 'Instalar algo nuevo', ilus: 'llave' },
  { valor: 'Otro', texto: 'Otra cosa', ilus: 'herramienta' },
];

export default function FormService({ artefactoInicial = '' }: { artefactoInicial?: string }) {
  const [d, setD] = useState<DatosService>({ ...VACIO, artefacto: artefactoInicial });
  const [err, setErr] = useState<Record<string, string>>({});
  const [enviado, setEnviado] = useState(false);
  const [tel, setTel] = useState({ visible: NEGOCIO.telefonoVisible, link: NEGOCIO.whatsapp });
  useEffect(() => {
    const c = leerConfig();
    setTel({ visible: c.telefonoVisible, link: c.whatsapp });
  }, []);
  const set = (k: keyof DatosService) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value });
  const opcion = OPCIONES.find((o) => o.valor === d.artefacto);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!d.nombre.trim()) x.nombre = 'Escribí tu nombre.';
    if (!d.apellido.trim()) x.apellido = 'Escribí tu apellido.';
    if (d.telefono.replace(/\D/g, '').length < 8) x.telefono = 'Escribí tu teléfono con el código de área. Ejemplo: 11 2345 6789';
    setErr(x);
    if (Object.keys(x).length) return;
    const marca = d.marca || 'No sé';
    const falla = d.falla.trim() || 'Lo cuento por acá';
    const mensaje = mensajeService({ ...d, marca, falla });
    const v = window.open(linkWhatsApp(mensaje), '_blank');
    await registrarConsulta(d, { tipo: 'service', items: [], mensaje, artefacto: d.artefacto, marca, falla, zona: d.direccion });
    if (!v) location.href = linkWhatsApp(mensaje);
    setEnviado(true);
  };

  const llamar = (
    <p className="llamar">
      ¿Preferís hablar con alguien? <a href={`tel:+${tel.link}`}>Llamanos al {tel.visible}</a>
    </p>
  );

  if (enviado)
    return (
      <div className="form form--tarjeta" role="status">
        <h3 className="h3">¡Listo! Ya casi está</h3>
        <p style={{ margin: 0, color: 'var(--ink-2)' }}>
          Se abrió WhatsApp con tu pedido escrito. Tocá el botón de enviar ahí y te respondemos para acordar el día de la visita.
        </p>
        {llamar}
        <button className="btn btn--borde" type="button" onClick={() => { setD(VACIO); setEnviado(false); }}>Pedir otro técnico</button>
      </div>
    );

  if (!d.artefacto)
    return (
      <div className="form form--tarjeta" id="pedir-service">
        <h3 className="h3">¿Qué hay que arreglar?</h3>
        <p className="nota-form" style={{ marginTop: -6, fontSize: 15 }}>Tocá una opción.</p>
        <div className="artefactos">
          {OPCIONES.map((o) => (
            <button key={o.valor} type="button" className="artefacto" onClick={() => setD({ ...d, artefacto: o.valor })}>
              <img src={`/img/p/${o.ilus}.svg`} alt="" width="64" height="64" />
              <span>{o.texto}</span>
            </button>
          ))}
        </div>
        {llamar}
      </div>
    );

  return (
    <form className="form form--tarjeta" onSubmit={enviar} noValidate id="pedir-service">
      <div className="artefacto-elegido">
        {opcion && <img src={`/img/p/${opcion.ilus}.svg`} alt="" width="48" height="48" />}
        <div>
          <span className="nota-form">Técnico para</span>
          <strong>{opcion?.texto ?? d.artefacto}</strong>
        </div>
        <button type="button" className="btn btn--chico btn--borde" onClick={() => setD({ ...d, artefacto: '' })}>Cambiar</button>
      </div>
      <div className="fila-2">
        <Campo label="Nombre" error={err.nombre}><input value={d.nombre} onChange={set('nombre')} autoComplete="given-name" /></Campo>
        <Campo label="Apellido" error={err.apellido}><input value={d.apellido} onChange={set('apellido')} autoComplete="family-name" /></Campo>
      </div>
      <Campo label="Teléfono" error={err.telefono}><input value={d.telefono} onChange={set('telefono')} type="tel" inputMode="tel" autoComplete="tel" placeholder="11 2345 6789" /></Campo>
      <Campo label="¿Qué le pasa?" opcional><textarea value={d.falla} onChange={set('falla')} placeholder="Por ejemplo: no prende, se apaga, sale agua fría. Si no sabés, dejalo vacío." /></Campo>
      <details className="mas-datos">
        <summary>Agregar marca, dirección u horario (opcional)</summary>
        <div className="form" style={{ marginTop: 12 }}>
          <Campo label="Marca" opcional>
            <select value={d.marca} onChange={set('marca')}>
              <option value="">No sé</option>
              {MARCAS_SERVICE.map((m) => <option key={m}>{m}</option>)}
              <option>Otra marca</option>
            </select>
          </Campo>
          <Campo label="Dirección" opcional><input value={d.direccion} onChange={set('direccion')} autoComplete="street-address" /></Campo>
          <Campo label="¿Cuándo te queda bien?" opcional><input value={d.horario} onChange={set('horario')} placeholder="Por ejemplo: a la mañana" /></Campo>
        </div>
      </details>
      <button className="btn btn--wa" type="submit" style={{ minHeight: 56, fontSize: 17 }}><IcoWhatsApp />Enviar pedido por WhatsApp</button>
      {llamar}
    </form>
  );
}
