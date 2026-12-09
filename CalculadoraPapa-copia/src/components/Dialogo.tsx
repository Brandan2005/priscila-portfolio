import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

/** Ventana emergente centrada (se cierra con Esc o tocando afuera). */
export function Dialogo({
  abierto,
  onCerrar,
  titulo,
  icono,
  children,
}: {
  abierto: boolean
  onCerrar: () => void
  titulo: string
  icono?: ReactNode
  children: ReactNode
}) {
  useEffect(() => {
    if (!abierto) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [abierto, onCerrar])

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div className="absolute inset-0 bg-black/50" onClick={onCerrar} aria-hidden />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-label={titulo}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="panel relative max-h-[90dvh] w-full max-w-md overflow-y-auto p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-warn-wash text-warn">{icono ?? <AlertTriangle className="size-5" />}</span>
              <h2 className="display pt-1.5 text-[18px] leading-tight font-semibold">{titulo}</h2>
            </div>
            <div className="mt-3 text-[14px] leading-snug text-ink-2">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** "¿Seguro?": dos botones, el de confirmar a la izquierda y el de cancelar con el foco inicial (para que no se confirme de casualidad). */
export function DialogoConfirmar({
  abierto,
  titulo = '¿Seguro que querés cambiar esta información?',
  children,
  si = 'Sí, cambiar',
  no = 'No, volver',
  onSi,
  onNo,
  cargando,
}: {
  abierto: boolean
  titulo?: string
  children?: ReactNode
  si?: string
  no?: string
  onSi: () => void
  onNo: () => void
  cargando?: boolean
}) {
  return (
    <Dialogo abierto={abierto} onCerrar={onNo} titulo={titulo}>
      {children}
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-ghost px-4 py-2.5" onClick={onNo} autoFocus>
          {no}
        </button>
        <button type="button" className="btn btn-primary px-4 py-2.5" onClick={onSi} disabled={cargando}>
          {si}
        </button>
      </div>
    </Dialogo>
  )
}
