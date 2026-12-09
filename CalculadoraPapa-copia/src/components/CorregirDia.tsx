import { CalendarDays, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useDatos } from '../data/store'
import { fechaLarga } from '../lib/format'
import { Dialogo } from './Dialogo'
import { useToast } from './ui'

/**
 * Corregir un día entero que se cargó mal (ej.: se cargó el domingo y era el viernes).
 *  - Pasar todo a otra fecha: no se pierde nada de lo cargado.
 *  - Quitar el día: va a la papelera (Historial → Papelera), se puede recuperar.
 * Siempre pregunta antes de tocar nada.
 */
export function CorregirDia({ fecha, onCerrar }: { fecha: string | null; onCerrar: () => void }) {
  const { registros, repo } = useDatos()
  const toast = useToast()
  const [paso, setPaso] = useState<'menu' | 'mover' | 'quitar'>('menu')
  const [destino, setDestino] = useState('')
  const [trabajando, setTrabajando] = useState(false)

  useEffect(() => {
    setPaso('menu')
    setDestino('')
    setTrabajando(false)
  }, [fecha])

  const delDia = useMemo(() => (fecha ? registros.filter((r) => r.fecha === fecha) : []), [registros, fecha])
  const operarios = useMemo(() => new Set(delDia.map((r) => r.operarioId ?? r.operario)).size, [delDia])
  // Operarios que ya tienen algo cargado en la fecha de destino (se sumaría como otra máquina)
  const chocan = useMemo(() => {
    if (!destino || destino === fecha) return 0
    const ops = new Set(delDia.map((r) => r.operarioId ?? r.operario))
    return new Set(registros.filter((r) => r.fecha === destino && ops.has(r.operarioId ?? r.operario)).map((r) => r.operarioId ?? r.operario)).size
  }, [registros, delDia, destino, fecha])

  const cerrar = () => {
    setPaso('menu')
    setDestino('')
    setTrabajando(false)
    onCerrar()
  }

  async function mover() {
    if (!repo || !destino) return
    setTrabajando(true)
    try {
      const ahora = Date.now()
      await repo.guardarRegistros(delDia.map((r) => ({ ...r, fecha: destino, actualizado: ahora })))
      toast(`Listo: ${delDia.length} ${delDia.length === 1 ? 'registro pasó' : 'registros pasaron'} al ${fechaLarga(destino)}`)
      cerrar()
    } catch (e) {
      console.error(e)
      toast('No se pudo cambiar. Revisá la conexión.', 'warn')
      setTrabajando(false)
    }
  }

  async function quitar() {
    if (!repo?.anularRegistros) return
    setTrabajando(true)
    try {
      await repo.anularRegistros(
        delDia.map((r) => r.id),
        'día cargado por error',
      )
      toast('Día quitado. Si fue sin querer, se recupera en Historial → Papelera')
      cerrar()
    } catch (e) {
      console.error(e)
      toast('No se pudo quitar. Revisá la conexión.', 'warn')
      setTrabajando(false)
    }
  }

  const resumen = (
    <p>
      <b className="text-ink capitalize">{fecha ? fechaLarga(fecha) : ''}</b>: {delDia.length} {delDia.length === 1 ? 'registro' : 'registros'} de {operarios} {operarios === 1 ? 'operario' : 'operarios'}.
    </p>
  )

  return (
    <Dialogo
      abierto={fecha != null}
      onCerrar={cerrar}
      titulo={paso === 'menu' ? '¿Qué hacemos con este día?' : paso === 'mover' ? '¿Seguro que querés cambiar la fecha?' : '¿Seguro que querés quitar este día?'}
      icono={paso === 'quitar' ? <Trash2 className="size-5" /> : <CalendarDays className="size-5" />}
    >
      {paso === 'menu' && (
        <div className="space-y-3">
          {resumen}
          <p>Si se cargó en un día equivocado, pasalo al día correcto: no se pierde nada de lo cargado.</p>
          <label className="block">
            <span className="plate mb-1.5 block">Pasar todo a esta fecha</span>
            <input type="date" className="field" value={destino} onChange={(e) => setDestino(e.target.value)} />
            {destino && <span className="mt-1 block text-[12.5px] text-ink-2 capitalize">{fechaLarga(destino)}</span>}
          </label>
          <button type="button" className="btn btn-primary w-full" disabled={!destino || destino === fecha || !delDia.length} onClick={() => setPaso('mover')}>
            <CalendarDays className="size-4" /> Cambiar la fecha
          </button>
          <div className="border-t border-line pt-3">
            <p className="mb-2 text-[13px]">Si no tendría que estar cargado y no hay otro día para pasarlo:</p>
            <button type="button" className="btn btn-secondary w-full text-bad" disabled={!delDia.length} onClick={() => setPaso('quitar')}>
              <Trash2 className="size-4" /> Quitar este día
            </button>
          </div>
          <button type="button" className="btn btn-ghost w-full" onClick={cerrar} autoFocus>
            Cerrar sin cambiar nada
          </button>
        </div>
      )}

      {paso === 'mover' && (
        <>
          {resumen}
          <p className="mt-2">
            Van a pasar al <b className="text-ink capitalize">{destino ? fechaLarga(destino) : ''}</b>. Se mantiene todo lo cargado (%, horarios, faltas) y queda una copia de cómo estaba.
          </p>
          {chocan > 0 && (
            <p className="mt-2 rounded-lg bg-warn-wash px-3 py-2 text-[13px] text-warn">
              Ojo: {chocan} {chocan === 1 ? 'operario ya tiene' : 'operarios ya tienen'} algo cargado ese día. Lo que pasás se va a sumar como otra máquina / producción.
            </p>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn btn-ghost px-4 py-2.5" onClick={() => setPaso('menu')} autoFocus>
              No, volver
            </button>
            <button type="button" className="btn btn-primary px-4 py-2.5" onClick={mover} disabled={trabajando}>
              Sí, cambiar la fecha
            </button>
          </div>
        </>
      )}

      {paso === 'quitar' && (
        <>
          {resumen}
          <p className="mt-2">
            Esos registros dejan de contar en la planilla y en los promedios. <b>No se borran</b>: quedan en <b>Historial → Papelera</b> y se pueden recuperar.
          </p>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn btn-ghost px-4 py-2.5" onClick={() => setPaso('menu')} autoFocus>
              No, volver
            </button>
            <button type="button" className="btn btn-primary px-4 py-2.5" onClick={quitar} disabled={trabajando}>
              Sí, quitar el día
            </button>
          </div>
        </>
      )}
    </Dialogo>
  )
}
