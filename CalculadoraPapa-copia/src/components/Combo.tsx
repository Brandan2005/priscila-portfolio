import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { clave } from '../data/repo'

export interface ComboItem {
  id: string
  label: string
  /** Texto secundario a la derecha (estándar, legajo…) */
  sub?: string
  /** Encabezado de grupo (proceso) */
  group?: string
  /** Texto extra que también se busca (legajo, medida) */
  extra?: string
}

const MAX_VISIBLES = 80

/**
 * Selector con buscador: reemplaza al <select> nativo.
 * - Se escribe para filtrar (sin importar tildes ni mayúsculas).
 * - Flechas ↑ ↓ + Enter para elegir, Esc para cerrar.
 * - Con `onCrear`, si lo escrito no existe ofrece agregarlo.
 */
export function Combo({
  items,
  value,
  onChange,
  placeholder = 'Buscar…',
  id,
  onCrear,
  textoCrear = (t) => `Agregar “${t}”`,
  vacio = 'No hay coincidencias',
  invalido,
  limpiable,
}: {
  items: ComboItem[]
  value: string | null
  onChange: (id: string | null) => void
  placeholder?: string
  id?: string
  onCrear?: (texto: string) => void
  textoCrear?: (texto: string) => string
  vacio?: string
  invalido?: boolean
  limpiable?: boolean
}) {
  const autoId = useId()
  const inputId = id ?? autoId
  const listId = `${inputId}-lista`
  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState('')
  const [activo, setActivo] = useState(0)
  const caja = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const lista = useRef<HTMLUListElement>(null)

  const seleccionado = items.find((i) => i.id === value) ?? null

  const filtrados = useMemo(() => {
    const q = clave(texto)
    if (!q) return items
    const palabras = q.split(' ')
    return items.filter((i) => {
      const h = clave(`${i.label} ${i.sub ?? ''} ${i.group ?? ''} ${i.extra ?? ''}`)
      return palabras.every((w) => h.includes(w))
    })
  }, [items, texto])
  const visibles = filtrados.slice(0, MAX_VISIBLES)
  const exacto = items.some((i) => clave(i.label) === clave(texto))
  const ofrecerCrear = Boolean(onCrear && texto.trim().length >= 2 && !exacto)
  const total = visibles.length + (ofrecerCrear ? 1 : 0)

  useEffect(() => setActivo(0), [texto])

  // Cerrar al hacer clic afuera
  useEffect(() => {
    if (!abierto) return
    const f = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) cerrar()
    }
    document.addEventListener('pointerdown', f)
    return () => document.removeEventListener('pointerdown', f)
  })

  // Mantener visible la opción activa
  useEffect(() => {
    lista.current?.querySelector(`[data-i="${activo}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [activo])

  function cerrar() {
    setAbierto(false)
    setTexto('')
  }
  function elegir(i: number) {
    if (i < visibles.length) {
      onChange(visibles[i].id)
      cerrar()
      input.current?.blur()
    } else if (ofrecerCrear && onCrear) {
      onCrear(texto.trim())
      cerrar()
    }
  }

  let ultimoGrupo: string | undefined

  return (
    <div ref={caja} className="relative">
      <div
        className={`field flex items-center gap-2 py-0 pr-2 ${abierto ? 'border-copper shadow-[0_0_0_3px_color-mix(in_oklab,var(--copper)_22%,transparent)]' : ''} ${
          invalido ? 'border-bad' : ''
        }`}
        onClick={() => input.current?.focus()}
      >
        {abierto && <Search className="size-4 shrink-0 text-ink-3" />}
        <input
          ref={input}
          id={inputId}
          role="combobox"
          aria-expanded={abierto}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-[0.6rem] text-[15px] outline-none placeholder:text-ink-3"
          placeholder={abierto || !seleccionado ? placeholder : ''}
          value={abierto ? texto : (seleccionado?.label ?? '')}
          onFocus={() => setAbierto(true)}
          onChange={(e) => {
            setTexto(e.target.value)
            setAbierto(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setAbierto(true)
              setActivo((a) => Math.min(total - 1, a + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActivo((a) => Math.max(0, a - 1))
            } else if (e.key === 'Enter') {
              if (abierto && total > 0) {
                e.preventDefault()
                elegir(activo)
              }
            } else if (e.key === 'Escape') {
              cerrar()
              input.current?.blur()
            } else if (e.key === 'Tab') {
              cerrar()
            }
          }}
        />
        {!abierto && seleccionado?.sub && <span className="hidden shrink-0 text-[12.5px] text-ink-3 num sm:inline">{seleccionado.sub}</span>}
        {limpiable && seleccionado && !abierto && (
          <button
            type="button"
            className="rounded p-1 text-ink-3 hover:bg-line hover:text-ink"
            aria-label="Quitar selección"
            onClick={(e) => {
              e.stopPropagation()
              onChange(null)
            }}
          >
            <X className="size-3.5" />
          </button>
        )}
        <ChevronDown className={`size-4 shrink-0 text-ink-3 transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </div>

      <AnimatePresence>
        {abierto && (
          <motion.ul
            ref={lista}
            id={listId}
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-40 max-h-[min(340px,55vh)] overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-1.5 shadow-[0_12px_32px_-8px_rgba(28,26,23,0.25)]"
          >
            {visibles.map((it, i) => {
              const cab = it.group && it.group !== ultimoGrupo
              ultimoGrupo = it.group
              const sel = it.id === value
              return (
                <li key={it.id} role="presentation">
                  {cab && <div className="plate px-2.5 pt-2.5 pb-1 text-[10.5px]">{it.group}</div>}
                  <div
                    role="option"
                    aria-selected={sel}
                    data-i={i}
                    onMouseEnter={() => setActivo(i)}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => elegir(i)}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[14.5px] ${
                      i === activo ? 'bg-copper-wash' : ''
                    }`}
                  >
                    <span className="w-4 shrink-0">{sel && <Check className="size-4 text-copper" />}</span>
                    <span className="min-w-0 flex-1 truncate">{it.label}</span>
                    {it.sub && <span className="shrink-0 text-[12.5px] text-ink-3 num">{it.sub}</span>}
                  </div>
                </li>
              )
            })}
            {filtrados.length > MAX_VISIBLES && (
              <li className="px-3 py-2 text-[12.5px] text-ink-3">
                {filtrados.length - MAX_VISIBLES} más… seguí escribiendo para filtrar
              </li>
            )}
            {visibles.length === 0 && !ofrecerCrear && <li className="px-3 py-3 text-[13.5px] text-ink-3">{vacio}</li>}
            {ofrecerCrear && (
              <li role="presentation">
                <div
                  role="option"
                  aria-selected={false}
                  data-i={visibles.length}
                  onMouseEnter={() => setActivo(visibles.length)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => elegir(visibles.length)}
                  className={`mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-copper/50 px-2.5 py-2.5 text-[14px] font-semibold text-copper ${
                    activo === visibles.length ? 'bg-copper-wash' : ''
                  }`}
                >
                  <Plus className="size-4" /> {textoCrear(texto.trim())}
                </div>
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Tarjeta de confirmación con diseño (en lugar del alert del navegador). */
export function Confirmacion({
  abierto,
  children,
  onSi,
  onNo,
  si = 'Sí',
  no = 'No',
}: {
  abierto: boolean
  children: ReactNode
  onSi: () => void
  onNo: () => void
  si?: string
  no?: string
}) {
  return (
    <AnimatePresence initial={false}>
      {abierto && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
          role="alertdialog"
        >
          <div className="mt-2 rounded-xl border border-copper/40 bg-copper-wash p-3.5">
            <div className="text-[14px] leading-snug">{children}</div>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-primary px-3.5 py-2" onClick={onSi} autoFocus>
                {si}
              </button>
              <button type="button" className="btn btn-ghost px-3.5 py-2" onClick={onNo}>
                {no}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
