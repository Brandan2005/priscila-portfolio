import { Check, Pencil, X } from 'lucide-react'

export interface Cambio {
  campo: string
  antes: string
  despues: string
}

const v = (x: unknown) => (x == null || x === '' ? '—' : String(x).replace('.', ','))

/** Junta lo que cambió entre dos valores: [campo, antes, después] */
export function difs(pares: [campo: string, antes: unknown, despues: unknown][]): Cambio[] {
  return pares.filter(([, a, b]) => (a ?? '') !== (b ?? '')).map(([campo, a, b]) => ({ campo, antes: v(a), despues: v(b) }))
}

/** Lista "antes → después" para mostrar en el "¿Seguro?" */
export function ListaCambios({ cambios }: { cambios: Cambio[] }) {
  return (
    <ul className="mt-3 space-y-1.5 rounded-xl bg-paper p-3 text-[13.5px]">
      {cambios.map((c) => (
        <li key={c.campo} className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-ink-3">{c.campo}:</span>
          <span className="text-ink-2 line-through decoration-ink-3/60">{c.antes}</span>
          <span aria-hidden>→</span>
          <b className="num text-ink">{c.despues}</b>
        </li>
      ))}
    </ul>
  )
}

/**
 * Botones de una fila bloqueada: "Editar" → (al editar) "Guardar" y "Cancelar".
 * `compacto` muestra sólo los íconos de Guardar / Cancelar (para columnas angostas).
 */
export function BotonesEdicion({
  editando,
  onEditar,
  onGuardar,
  onCancelar,
  compacto,
}: {
  editando: boolean
  onEditar: () => void
  onGuardar: () => void
  onCancelar: () => void
  compacto?: boolean
}) {
  return editando ? (
    <div className="flex items-center gap-1.5">
      <button type="button" className="btn btn-primary px-2.5 py-1.5 text-[13px]" onClick={onGuardar} title="Guardar los cambios">
        <Check className="size-4" /> <span className={compacto ? 'sr-only' : ''}>Guardar</span>
      </button>
      <button type="button" className="btn btn-ghost px-2.5 py-1.5 text-[13px]" onClick={onCancelar} title="Cancelar: dejar todo como estaba">
        <X className="size-4" /> <span className={compacto ? 'sr-only' : ''}>Cancelar</span>
      </button>
    </div>
  ) : (
    <button type="button" className="btn btn-secondary px-3 py-1.5 text-[13px]" onClick={onEditar}>
      <Pencil className="size-3.5" /> Editar
    </button>
  )
}
