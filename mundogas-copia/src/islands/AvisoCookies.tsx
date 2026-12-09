import { useEffect, useState } from 'react';
import { guardarConsentimiento, leerConsentimiento, puedeMedir } from '../lib/consentimiento';
import { registrar } from '../lib/db';

/**
 * Aviso de cookies de la tienda. Aparece la primera vez; se puede volver a abrir desde el pie
 * ("Configurar cookies"). Mientras no se acepten las estadísticas, no se cuenta nada.
 * También cuenta la visita (una vez por visita) y los clics a cualquier botón de WhatsApp.
 */
export default function AvisoCookies() {
  const [visible, setVisible] = useState(false);
  const [detalle, setDetalle] = useState(false);
  const [estadisticas, setEstadisticas] = useState(true);

  useEffect(() => {
    const c = leerConsentimiento();
    if (!c) setTimeout(() => setVisible(true), 1200);
    else setEstadisticas(c.estadisticas);

    const contarVisita = () => {
      if (!puedeMedir()) return; // sin permiso no se cuenta (y se cuenta recién al aceptar)
      try {
        if (sessionStorage.getItem('mg:visita')) return;
        sessionStorage.setItem('mg:visita', '1');
      } catch {
        return;
      }
      registrar('visita');
    };
    contarVisita();
    window.addEventListener('mg:cookies', contarVisita);

    const abrir = () => {
      setDetalle(true);
      setVisible(true);
    };
    window.addEventListener('mg:configurar-cookies', abrir);

    // Cualquier enlace a WhatsApp (botón flotante, "Mandar foto", etc.) suma un clic.
    const alClic = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href*="wa.me"]');
      if (a) registrar('whatsapp');
    };
    document.addEventListener('click', alClic);
    return () => {
      window.removeEventListener('mg:cookies', contarVisita);
      window.removeEventListener('mg:configurar-cookies', abrir);
      document.removeEventListener('click', alClic);
    };
  }, []);

  // Mientras el aviso está abierto, el botón de WhatsApp sube para no taparlo.
  useEffect(() => {
    document.body.classList.toggle('con-cookies', visible);
  }, [visible]);

  const decidir = (stats: boolean) => {
    guardarConsentimiento(stats);
    setEstadisticas(stats);
    setVisible(false);
    setDetalle(false);
  };

  if (!visible) return null;
  return (
    <section className="cookies" data-abierto={detalle ? '1' : undefined} role="dialog" aria-label="Aviso de cookies" aria-live="polite">
      <div className="cookies__llama" aria-hidden="true">
        <span /><span /><span />
      </div>
      <div className="cookies__cuerpo">
        <p className="cookies__corto">
          <strong>¿Aceptás las cookies?</strong> Las usamos para que la página funcione y contar visitas.{' '}
          {!detalle && <button type="button" className="cookies__mas" onClick={() => setDetalle(true)}>Leer más</button>}
        </p>
        {detalle && (
          <>
            <p className="cookies__largo">
              Guardamos algunos datos en tu navegador para que la página funcione (por ejemplo, tu pedido armado) y, si nos dejás, para contar visitas de forma anónima.{' '}
              <a href="/privacidad/">Política de privacidad</a>
            </p>
            <div className="cookies__opciones">
              <label className="cookies__op">
                <input type="checkbox" checked disabled />
                <span><strong>Necesarias</strong> Guardan tu pedido y tus datos para mandarlo por WhatsApp. Siempre activas.</span>
              </label>
              <label className="cookies__op">
                <input type="checkbox" checked={estadisticas} onChange={(e) => setEstadisticas(e.target.checked)} />
                <span><strong>Estadísticas</strong> Cuentan visitas y clics, sin tu nombre ni tus datos.</span>
              </label>
            </div>
          </>
        )}
        <div className="cookies__botones">
          {detalle ? (
            <>
              <button className="btn btn--accion btn--chico" type="button" onClick={() => decidir(estadisticas)}>Guardar</button>
              <button className="btn btn--borde btn--chico" type="button" onClick={() => setDetalle(false)}>Volver</button>
            </>
          ) : (
            <>
              <button className="btn btn--accion btn--chico" type="button" onClick={() => decidir(true)}>Aceptar</button>
              <button className="btn btn--borde btn--chico" type="button" onClick={() => decidir(false)}>Solo necesarias</button>
              <button className="cookies__config" type="button" onClick={() => setDetalle(true)}>Configurar</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
