import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PRESENTACION, SUGERENCIAS, responder, type Boton, type Estado, type Mensaje } from './motor';

// Dictado por voz del navegador (Chrome, Edge y Safari). Si no está, se oculta el micrófono.
type Reconocedor = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
const crearReconocedor = (): Reconocedor | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Reconocedor; webkitSpeechRecognition?: new () => Reconocedor };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
};

const CLAVE_VISTO = 'mg:boti-visto';

function Cara() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="6" y="9" width="28" height="24" rx="9" fill="#fff" />
      <circle cx="15" cy="20" r="3" fill="#1B2533" />
      <circle cx="25" cy="20" r="3" fill="#1B2533" />
      <path d="M15 27c3 2 7 2 10 0" stroke="#1B2533" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M20 9V5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M20 5c-1.6-1.6-1.2-3.2 0-4.6 1.2 1.4 1.6 3 0 4.6z" fill="#F07B1D" />
    </svg>
  );
}

export default function Boti({ ruta }: { ruta: string }) {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState('');
  const [pensando, setPensando] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [voz, setVoz] = useState(false);
  const estado = useRef<Estado>({ ruta });
  const lista = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const reco = useRef<Reconocedor | null>(null);
  const [hayMicro, setHayMicro] = useState(false);

  estado.current.ruta = ruta;

  useEffect(() => {
    setHayMicro(!!crearReconocedor());
    let visto = true;
    try {
      visto = !!localStorage.getItem(CLAVE_VISTO);
    } catch {
      /* sin almacenamiento */
    }
    setMensajes([{ de: 'boti', texto: PRESENTACION, botones: [b('Mostrame cómo funciona el panel'), b('¿Qué podés hacer?'), ...SUGERENCIAS.slice(0, 3)] }]);
    if (!visto) {
      setTimeout(() => setAbierto(true), 900);
      try {
        localStorage.setItem(CLAVE_VISTO, '1');
      } catch {
        /* sin almacenamiento */
      }
    }
    const abrir = (e: Event) => {
      setAbierto(true);
      const t = (e as CustomEvent<string>).detail;
      if (t) enviar(t);
    };
    window.addEventListener('mg:boti', abrir);
    return () => window.removeEventListener('mg:boti', abrir);
  }, []);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: 'smooth' });
  }, [mensajes, pensando]);
  useEffect(() => {
    if (abierto) setTimeout(() => input.current?.focus(), 200);
  }, [abierto]);

  const hablar = (t: string) => {
    if (!voz || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(t.replace(/\n- /g, '. '));
    u.lang = 'es-AR';
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };

  async function enviar(t: string, mostrar = t) {
    if (!t.trim()) return;
    setMensajes((m) => [...m, { de: 'yo', texto: mostrar }]);
    setTexto('');
    setPensando(true);
    try {
      const r = await responder(estado.current, t);
      await new Promise((ok) => setTimeout(ok, 250));
      setMensajes((m) => [...m, ...r]);
      // Si la respuesta trae una acción (abrir un formulario o una ficha, señalar un botón), se hace sola.
      const accion = r.find((x) => x.accion)?.accion;
      if (accion) setTimeout(() => ejecutar(accion), 500);
      r.forEach((x) => hablar(x.texto));
    } catch {
      setMensajes((m) => [...m, { de: 'boti', texto: 'Uy, algo salió mal. Probá de nuevo o decímelo de otra forma.' }]);
    }
    setPensando(false);
  }

  /** Lleva a la pantalla y, si hace falta, señala el botón (espera a que la pantalla termine de cargar). */
  const ejecutar = (x: Boton) => {
    if (x.ir) {
      if (x.ir.startsWith('/')) window.open(x.ir, '_blank');
      else location.hash = x.ir;
    }
    const chico = window.innerWidth < 900;
    if (x.guia) {
      setAbierto(false); // que no tape lo que se señala; se vuelve a abrir con su botón
      const sel = Array.isArray(x.guia) ? x.guia[0]?.sel : null;
      const inicio = Date.now();
      const mostrar = () => {
        if (sel && !document.querySelector(`[data-tour="${sel}"]`) && Date.now() - inicio < 4000) return setTimeout(mostrar, 200);
        window.dispatchEvent(new CustomEvent('mg:tutorial', { detail: x.guia }));
      };
      setTimeout(mostrar, x.ir ? 400 : 50);
    } else if (x.ir && chico) {
      setTimeout(() => setAbierto(false), 600);
    }
  };

  const tocar = (x: Boton) => {
    if (x.ir || x.guia) {
      setMensajes((m) => [...m, { de: 'yo', texto: x.texto }]);
      ejecutar(x);
      return;
    }
    enviar(x.valor ?? x.texto, x.texto);
  };

  // Dictado paciente: escucha en modo continuo, junta todo lo que dice la persona y manda recién
  // después de SILENCIO_MS sin hablar (o cuando vuelve a tocar el micrófono). Si el navegador corta
  // solo, vuelve a escuchar hasta que haya algo dicho.
  const SILENCIO_MS = 3500;
  const ESPERA_MAX_MS = 25000;
  const dictado = useRef<{ texto: string; terminar: boolean; silencio?: number; tope?: number }>({ texto: '', terminar: false });

  const cerrarDictado = (mandar: boolean) => {
    const d = dictado.current;
    d.terminar = true;
    clearTimeout(d.silencio);
    clearTimeout(d.tope);
    reco.current?.stop();
    setEscuchando(false);
    const t = d.texto.trim();
    d.texto = '';
    if (mandar && t) enviar(t);
  };

  const dictar = () => {
    if (escuchando) return cerrarDictado(true);
    const d = dictado.current;
    d.texto = '';
    d.terminar = false;
    const arrancar = () => {
      const r = crearReconocedor();
      if (!r) return;
      reco.current = r;
      r.lang = 'es-AR';
      r.interimResults = true;
      r.continuous = true;
      const base = d.texto;
      r.onresult = (e) => {
        const partes = Array.from(e.results);
        const dicho = partes.map((x) => x[0].transcript.trim()).join(' ');
        const todo = `${base} ${dicho}`.trim();
        setTexto(todo);
        if (partes.some((x) => x.isFinal)) d.texto = `${base} ${partes.filter((x) => x.isFinal).map((x) => x[0].transcript.trim()).join(' ')}`.trim();
        // Cada vez que habla se reinicia la espera: le da tiempo a pensar.
        clearTimeout(d.silencio);
        d.silencio = window.setTimeout(() => {
          d.texto = todo;
          cerrarDictado(true);
        }, SILENCIO_MS);
      };
      r.onend = () => {
        if (!d.terminar) arrancar(); // el navegador cortó solo: seguimos escuchando
      };
      r.onerror = () => {};
      try {
        r.start();
      } catch {
        /* ya estaba escuchando */
      }
    };
    setEscuchando(true);
    setTexto('');
    arrancar();
    d.tope = window.setTimeout(() => cerrarDictado(true), ESPERA_MAX_MS);
  };

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    enviar(texto);
  };

  return (
    <>
      <button className="boti-btn" type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-label={abierto ? 'Cerrar a Boti' : 'Abrir a Boti, el ayudante'} data-tour="boti">
        <Cara />
        <span>{abierto ? 'Cerrar' : '¿Te ayudo?'}</span>
      </button>
      {abierto && (
        <section className="boti" aria-label="Boti, ayudante del panel">
          <header className="boti__cabeza">
            <span className="boti__avatar"><Cara /></span>
            <div>
              <strong>Boti</strong>
              <small>Ayudante de PMB, integrado al panel</small>
            </div>
            <label className="boti__voz" title="Leer las respuestas en voz alta">
              <input type="checkbox" checked={voz} onChange={(e) => { setVoz(e.target.checked); if (!e.target.checked) speechSynthesis?.cancel(); }} />
              Leer en voz alta
            </label>
          </header>
          <div className="boti__lista" ref={lista} aria-live="polite">
            {mensajes.map((m, i) => (
              <div key={i} className={`boti__msg boti__msg--${m.de}`}>
                <p>{m.texto}</p>
                {m.botones && i === mensajes.length - 1 && (
                  <div className="boti__botones">
                    {m.botones.map((x, j) => (
                      <button key={j} type="button" className={x.valor === 'cancelar' ? 'boti__chip boti__chip--suave' : 'boti__chip'} onClick={() => tocar(x)}>{x.texto}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {pensando && <div className="boti__msg boti__msg--boti boti__pensando"><span /><span /><span /></div>}
          </div>
          {escuchando && <p className="boti__escucha">Te escucho. Cuando termines, quedate callado unos segundos o tocá el micrófono.</p>}
          <form className="boti__form" onSubmit={alEnviar}>
            {hayMicro && (
              <button type="button" className="boti__mic" data-on={escuchando ? '1' : undefined} onClick={dictar} aria-label={escuchando ? 'Dejar de escuchar' : 'Dictar por voz'} title="Dictar por voz">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
              </button>
            )}
            <input ref={input} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={escuchando ? 'Te escucho, tomate tu tiempo...' : 'Escribí o dictame lo que necesitás'} aria-label="Mensaje para Boti" />
            <button type="submit" className="boti__enviar" disabled={!texto.trim()}>Enviar</button>
          </form>
        </section>
      )}
    </>
  );
}

function b(texto: string): Boton {
  return { texto };
}
