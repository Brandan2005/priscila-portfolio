import { Minus, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { clave, normalizarNombre, nuevoId } from '../data/repo'
import { useDatos } from '../data/store'
import type { Operario, Pieza } from '../data/types'
import { aHHMM, aMinutos } from '../lib/calc'
import { mascaraHora } from '../lib/numero'
import { n0, unidadCorta } from '../lib/format'
import { Combo, Confirmacion, type ComboItem } from './Combo'
import { useToast } from './ui'

/* ───────── Pieza (General primero) ───────── */
export function PiezaPicker({
  value,
  onChange,
  id,
  incluirInactivas,
  invalido,
  limpiable,
  placeholder = 'Buscar pieza o medida…',
}: {
  value: string | null
  onChange: (p: Pieza | undefined) => void
  id?: string
  incluirInactivas?: boolean
  invalido?: boolean
  limpiable?: boolean
  placeholder?: string
}) {
  const { piezas } = useDatos()
  const items: ComboItem[] = useMemo(
    () =>
      piezas
        .filter((p) => p.activa || incluirInactivas || p.id === value)
        .map((p) => ({
          id: p.id,
          label: p.medida ? `${p.nombre} · ${p.medida}` : p.nombre,
          sub: `${n0(p.estandarHora)} ${unidadCorta(p.unidad)}/h`,
          group: p.proceso,
        })),
    [piezas, incluirInactivas, value],
  )
  return (
    <Combo
      id={id}
      items={items}
      value={value}
      onChange={(i) => onChange(piezas.find((p) => p.id === i))}
      placeholder={placeholder}
      invalido={invalido}
      limpiable={limpiable}
    />
  )
}

/* ───────── Operario con alta en el momento ───────── */
export function OperarioPicker({
  value,
  onChange,
  id,
  invalido,
}: {
  value: string | null
  onChange: (o: Operario | null) => void
  id?: string
  invalido?: boolean
}) {
  const { operarios, repo } = useDatos()
  const toast = useToast()
  const [propuesto, setPropuesto] = useState<string | null>(null)
  const items: ComboItem[] = useMemo(
    () =>
      operarios
        .filter((o) => o.activo || o.id === value)
        .map((o) => ({ id: o.id, label: o.nombre, sub: o.legajo ? `Leg. ${o.legajo}` : undefined, extra: o.legajo })),
    [operarios, value],
  )
  // Nombres parecidos al que se quiere crear (para evitar duplicados: "Marta" vs "Marta Gómez")
  const parecidos = useMemo(() => {
    if (!propuesto) return []
    const q = clave(propuesto).split(' ')[0]
    return operarios.filter((o) => clave(o.nombre).includes(q)).slice(0, 3)
  }, [propuesto, operarios])

  async function crear() {
    if (!propuesto || !repo) return
    const nuevo: Operario = { id: nuevoId(), nombre: normalizarNombre(propuesto), activo: true, creado: Date.now() }
    await repo.guardarOperario(nuevo)
    onChange(nuevo)
    toast(`Operario agregado: ${nuevo.nombre}`)
    setPropuesto(null)
  }

  return (
    <div>
      <Combo
        id={id}
        items={items}
        value={value}
        onChange={(i) => {
          setPropuesto(null)
          onChange(operarios.find((o) => o.id === i) ?? null)
        }}
        placeholder={operarios.length ? `Buscar entre ${n0(operarios.filter((o) => o.activo).length)} operarios…` : 'Escribí el nombre'}
        onCrear={(t) => setPropuesto(t)}
        textoCrear={(t) => `Agregar nuevo operario “${normalizarNombre(t)}”`}
        vacio="No hay operarios con ese nombre"
        invalido={invalido}
      />
      <Confirmacion abierto={propuesto != null} onSi={crear} onNo={() => setPropuesto(null)} si="Sí, agregarlo" no="No, corregir">
        ¿Querés agregar a un nuevo operario llamado <b>{propuesto ? normalizarNombre(propuesto) : ''}</b>?
        {parecidos.length > 0 && (
          <span className="mt-1 block text-[13px] text-ink-2">
            Ojo, ya existen: {parecidos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className="font-semibold text-copper underline-offset-2 hover:underline"
                onClick={() => {
                  setPropuesto(null)
                  onChange(p)
                }}
              >
                {p.nombre}
                {i < parecidos.length - 1 ? ', ' : ''}
              </button>
            ))}
          </span>
        )}
      </Confirmacion>
    </div>
  )
}

/* ───────── Hora en formato 24 h (sin a.m./p.m.) ───────── */
export function TimeField({ value, onChange, id, invalido, disabled }: { value: string; onChange: (v: string) => void; id?: string; invalido?: boolean; disabled?: boolean }) {
  const [texto, setTexto] = useState(value)
  useEffect(() => setTexto(value), [value])

  /** Acepta "730", "7:30", "7.30", "16", "1630" → "HH:MM" */
  function normalizar(t: string): string | null {
    const s = t.replace(/[.,hH\s]/g, ':').replace(/[^\d:]/g, '')
    let h: number, m: number
    if (s.includes(':')) {
      const [a, b = '0'] = s.split(':')
      h = Number(a)
      m = Number(b.padEnd(2, '0').slice(0, 2))
    } else if (s.length <= 2) {
      h = Number(s)
      m = 0
    } else {
      h = Number(s.slice(0, s.length - 2))
      m = Number(s.slice(-2))
    }
    if (!Number.isFinite(h) || !Number.isFinite(m) || h > 23 || m > 59 || s === '') return null
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }
  const paso = (d: number) => {
    const m = aMinutos(value) ?? 0
    onChange(aHHMM(Math.round((m + d) / 15) * 15))
  }

  return (
    <div className={`field flex items-center gap-1 p-1 ${invalido ? 'border-bad' : ''} ${disabled ? 'bg-transparent' : ''}`}>
      {!disabled && (
        <button type="button" className="grid size-8 shrink-0 place-items-center rounded-md text-ink-2 hover:bg-line hover:text-ink" onClick={() => paso(-15)} aria-label="15 minutos menos">
          <Minus className="size-4" />
        </button>
      )}
      <input
        id={id}
        inputMode="numeric"
        size={5}
        readOnly={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={`w-full min-w-0 flex-1 bg-transparent text-center text-[17px] font-semibold tracking-wide outline-none num ${disabled ? 'cursor-default py-1' : ''}`}
        value={texto}
        placeholder="07:30"
        maxLength={5}
        pattern="[0-9:]*"
        onChange={(e) => {
          if (disabled) return
          // En el celular el teclado numérico no tiene ":", así que se agregan solos
          const t = mascaraHora(e.target.value)
          setTexto(t)
          // Hora completa (HH:MM o H:MM) → se aplica sin esperar a salir del campo
          if (/^\d{1,2}:\d{2}$/.test(t)) {
            const n = normalizar(t)
            if (n) onChange(n)
          }
        }}
        onFocus={(e) => !disabled && e.target.select()}
        onBlur={() => {
          if (disabled) return
          const n = normalizar(texto)
          if (n) onChange(n)
          else setTexto(value)
        }}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'ArrowUp') (e.preventDefault(), paso(15))
          if (e.key === 'ArrowDown') (e.preventDefault(), paso(-15))
        }}
        aria-label="Hora (24 h)"
      />
      <span className="pr-1 text-[11px] font-semibold text-ink-3">h</span>
      {!disabled && (
        <button type="button" className="grid size-8 shrink-0 place-items-center rounded-md text-ink-2 hover:bg-line hover:text-ink" onClick={() => paso(15)} aria-label="15 minutos más">
          <Plus className="size-4" />
        </button>
      )}
    </div>
  )
}
