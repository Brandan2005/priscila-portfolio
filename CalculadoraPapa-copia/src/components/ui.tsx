import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, CircleHelp, Info, TriangleAlert } from 'lucide-react'

/* ───────── Ayuda: el "?" que explica qué es cada cosa ───────── */
export function Ayuda({ children, titulo, className }: { children: ReactNode; titulo?: string; className?: string }) {
  const [pos, setPos] = useState<{ left: number; top: number; arriba: boolean } | null>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const caja = useRef<HTMLDivElement>(null)
  const abrir = () => {
    const r = btn.current?.getBoundingClientRect()
    if (!r) return
    const ancho = Math.min(300, window.innerWidth - 24)
    const left = Math.min(Math.max(12, r.left + r.width / 2 - ancho / 2), window.innerWidth - ancho - 12)
    const arriba = r.bottom > window.innerHeight * 0.62
    setPos({ left, top: arriba ? r.top - 8 : r.bottom + 8, arriba })
  }
  useEffect(() => {
    if (!pos) return
    const cerrar = (e: Event) => {
      if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Escape') return
      if (e.type === 'pointerdown' && (caja.current?.contains(e.target as Node) || btn.current?.contains(e.target as Node))) return
      setPos(null)
    }
    window.addEventListener('pointerdown', cerrar)
    window.addEventListener('keydown', cerrar)
    window.addEventListener('scroll', cerrar, true)
    window.addEventListener('resize', cerrar)
    return () => {
      window.removeEventListener('pointerdown', cerrar)
      window.removeEventListener('keydown', cerrar)
      window.removeEventListener('scroll', cerrar, true)
      window.removeEventListener('resize', cerrar)
    }
  }, [pos])
  return (
    <>
      <button
        ref={btn}
        type="button"
        className={`ayuda-btn inline-grid size-[18px] shrink-0 place-items-center rounded-full align-middle text-ink-3 transition-colors hover:text-copper focus-visible:text-copper ${pos ? 'text-copper' : ''} ${className ?? ''}`}
        aria-label={titulo ? `Ayuda: ${titulo}` : 'Ayuda'}
        aria-expanded={!!pos}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (pos) setPos(null)
          else abrir()
        }}
      >
        <CircleHelp className="size-[15px]" strokeWidth={2.2} />
      </button>
      {createPortal(
        <AnimatePresence>
          {pos && (
            <motion.div
              ref={caja}
              role="tooltip"
              initial={{ opacity: 0, y: pos.arriba ? 4 : -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.16 }}
              style={{ left: pos.left, top: pos.top, width: Math.min(300, window.innerWidth - 24), translateY: pos.arriba ? '-100%' : 0 }}
              className="fixed z-[80] rounded-xl bg-ink px-4 py-3 text-left text-[13px] leading-snug font-normal tracking-normal normal-case text-paper shadow-xl"
            >
              {titulo && <div className="mb-1 text-[13.5px] font-semibold">{titulo}</div>}
              <div className="space-y-1.5 text-paper/85">{children}</div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}

/* ───────── Campo con etiqueta ───────── */
export function Campo({
  label,
  hint,
  children,
  className,
  error,
  ayuda,
}: {
  label: string
  hint?: ReactNode
  children: (id: string) => ReactNode
  className?: string
  error?: string | null
  /** Texto del "?" al lado de la etiqueta */
  ayuda?: ReactNode
}) {
  const id = useId()
  return (
    <div className={`min-w-0 ${className ?? ''}`}>
      <div className="mb-1.5 flex items-center gap-1">
        <label htmlFor={id} className="plate block">
          {label}
        </label>
        {ayuda && <Ayuda titulo={label}>{ayuda}</Ayuda>}
      </div>
      {children(id)}
      {error ? (
        <p className="mt-1 text-[12.5px] text-bad">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-[12.5px] text-ink-3">{hint}</p>
      ) : null}
    </div>
  )
}

/* ───────── Números ───────── */
import { aNumero, limpiarNumero } from '../lib/numero'
export { aNumero, limpiarNumero }

const mostrar = (v: number | '' | null | undefined) => (v === '' || v == null ? '' : String(v).replace('.', ','))

/**
 * Campo numérico de texto (no type="number"): así el navegador no deja ceros pegados adelante
 * ("020") ni rompe con la coma decimal. Guarda el texto mientras se escribe y avisa el número.
 */
export function CampoNumero({
  value,
  onChange,
  onBlur,
  id,
  placeholder,
  className,
  ariaLabel,
  disabled,
}: {
  value: number | '' | null | undefined
  onChange: (v: number | '') => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  className?: string
  ariaLabel?: string
  /** Bloqueado: se ve el dato pero no se puede cambiar */
  disabled?: boolean
}) {
  const [texto, setTexto] = useState(mostrar(value))
  // Si el valor cambia desde afuera (otra pieza, reiniciar), se refleja; si es el mismo número, se respeta lo escrito ("2," mientras se tipea)
  useEffect(() => {
    if (aNumero(texto) !== (value ?? '')) setTexto(mostrar(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={ariaLabel}
      className={className}
      readOnly={disabled}
      tabIndex={disabled ? -1 : undefined}
      value={texto}
      placeholder={placeholder}
      onChange={(e) => {
        const t = limpiarNumero(e.target.value)
        setTexto(t)
        onChange(aNumero(t))
      }}
      onFocus={(e) => e.target.select()}
      onBlur={() => {
        // "2," → "2"
        setTexto(mostrar(aNumero(texto)))
        onBlur?.()
      }}
    />
  )
}

export function NumInput({
  value,
  onChange,
  id,
  placeholder,
  className,
  suffix,
  disabled,
}: {
  value: number | ''
  onChange: (v: number | '') => void
  id?: string
  min?: number
  placeholder?: string
  className?: string
  suffix?: string
  disabled?: boolean
}) {
  return (
    <div className="relative">
      <CampoNumero
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`field num text-right ${suffix ? 'pr-10' : ''} ${disabled ? 'cursor-default bg-transparent' : ''} ${className ?? ''}`}
      />
      {suffix && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink-3">{suffix}</span>}
    </div>
  )
}

/* ───────── Control segmentado con indicador animado ───────── */
export function Segmentado<T extends string>({
  opciones,
  valor,
  onChange,
  nombre,
  lleno,
}: {
  opciones: { valor: T; label: ReactNode }[]
  valor: T
  onChange: (v: T) => void
  nombre: string
  /** Ocupa todo el ancho y reparte las opciones en partes iguales */
  lleno?: boolean
}) {
  return (
    <div role="radiogroup" className={`${lleno ? 'flex w-full' : 'inline-flex'} rounded-xl border border-line bg-paper p-1`}>
      {opciones.map((o) => {
        const activo = o.valor === valor
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={activo}
            onClick={() => onChange(o.valor)}
            className={`relative rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${lleno ? 'min-w-0 flex-1 px-1.5 sm:px-3' : ''} ${
              activo ? 'text-ink' : 'text-ink-2 hover:text-ink'
            }`}
          >
            {activo && (
              <motion.span
                layoutId={`seg-${nombre}`}
                className="absolute inset-0 rounded-lg bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ───────── Interruptor ───────── */
export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors disabled:cursor-default ${on ? 'bg-copper' : 'bg-line'} ${disabled ? 'opacity-60' : ''}`}
    >
      <motion.span
        className="absolute top-0.5 left-0.5 size-5 rounded-full bg-surface shadow"
        animate={{ x: on ? 16 : 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 35 }}
      />
    </button>
  )
}

/* ───────── Pregunta Sí / No (más clara que un interruptor suelto) ───────── */
export function SiNo({
  pregunta,
  valor,
  onChange,
  ayuda,
  si = 'Sí',
  no = 'No',
  disabled,
}: {
  pregunta: string
  valor: boolean
  onChange: (v: boolean) => void
  ayuda?: ReactNode
  si?: string
  no?: string
  disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-1 text-[13px] text-ink-2">
        {pregunta}
        {ayuda && <Ayuda titulo={pregunta}>{ayuda}</Ayuda>}
      </span>
      <div role="radiogroup" aria-label={pregunta} className="inline-flex shrink-0 rounded-lg border border-line bg-paper p-0.5 text-[12.5px] font-semibold">
        {[
          { v: true, t: si },
          { v: false, t: no },
        ].map((o) => (
          <button
            key={o.t}
            type="button"
            role="radio"
            aria-checked={valor === o.v}
            disabled={disabled}
            onClick={() => valor !== o.v && onChange(o.v)}
            className={`rounded-md px-2.5 py-1 transition-colors disabled:cursor-default ${
              valor === o.v ? (o.v ? 'bg-copper text-paper' : 'bg-ink text-paper') : 'text-ink-3 hover:text-ink'
            } ${disabled ? 'opacity-70' : ''}`}
          >
            {o.t}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ───────── "¿Cómo se usa esta pantalla?" (se puede cerrar; se acuerda) ───────── */
export function Guia({ id, pasos }: { id: string; pasos: ReactNode[] }) {
  const k = `guia-${id}`
  const [abierta, setAbierta] = useState(() => {
    try {
      return localStorage.getItem(k) !== 'cerrada'
    } catch {
      return true
    }
  })
  const cambiar = (v: boolean) => {
    setAbierta(v)
    try {
      localStorage.setItem(k, v ? 'abierta' : 'cerrada')
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
  }
  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() => cambiar(!abierta)}
        aria-expanded={abierta}
        className="inline-flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-[13.5px] font-semibold text-copper hover:underline"
      >
        <CircleHelp className="size-4" /> {abierta ? 'Ocultar la explicación' : '¿Cómo se usa esta pantalla?'}
      </button>
      <AnimatePresence initial={false}>
        {abierta && (
          <motion.ol
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 grid gap-2 overflow-hidden sm:grid-cols-2 xl:grid-cols-4"
          >
            {pasos.map((p, i) => (
              <li key={i} className="flex gap-3 rounded-xl border border-dashed border-copper/40 bg-copper/[0.06] p-3 text-[13.5px] leading-snug text-ink-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-copper text-[12px] font-bold text-paper num">{i + 1}</span>
                <span>{p}</span>
              </li>
            ))}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────── Encabezado de página ───────── */
export function Encabezado({ titulo, bajada, acciones, ayuda }: { titulo: string; bajada?: ReactNode; acciones?: ReactNode; ayuda?: ReactNode }) {
  return (
    <header className="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display flex items-center gap-2 text-[28px] leading-tight font-bold sm:text-[34px]">
          {titulo}
          {ayuda && <Ayuda titulo={titulo}>{ayuda}</Ayuda>}
        </h1>
        {bajada && <p className="mt-1 max-w-2xl text-[14.5px] text-ink-2">{bajada}</p>}
      </div>
      {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
    </header>
  )
}

/* ───────── Toasts ───────── */
type TipoToast = 'ok' | 'info' | 'warn'
interface Toast {
  id: number
  texto: string
  tipo: TipoToast
}
const ToastCtx = createContext<(texto: string, tipo?: TipoToast) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((texto: string, tipo: TipoToast = 'ok') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x, { id, texto, tipo }])
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-[14px] font-medium text-paper shadow-lg"
            >
              {t.tipo === 'ok' ? (
                <CheckCircle2 className="size-4 text-[#7fd19e]" />
              ) : t.tipo === 'warn' ? (
                <TriangleAlert className="size-4 text-[#f0c060]" />
              ) : (
                <Info className="size-4" />
              )}
              {t.texto}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

/* ───────── Píldora de estado ───────── */
export function Pildora({ estado, children }: { estado: 'ok' | 'warn' | 'bad' | 'vacio'; children: ReactNode }) {
  const cls = {
    ok: 'bg-ok-wash text-ok',
    warn: 'bg-warn-wash text-warn',
    bad: 'bg-bad-wash text-bad',
    vacio: 'bg-paper text-ink-3',
  }[estado]
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[12px] font-semibold num ${cls}`}>{children}</span>
}

/* ───────── Entrada escalonada ───────── */
export const aparecer = {
  hidden: { opacity: 0, y: 10 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] as const } }),
}
