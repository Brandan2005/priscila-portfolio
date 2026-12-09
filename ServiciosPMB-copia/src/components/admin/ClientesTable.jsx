import { useState, useMemo } from 'react'
import { 
  Plus, Search, Pencil, Trash2, Copy, Check, 
  ChevronDown, Loader2, HelpCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

const ESTADOS = ['Pendiente', 'Agendado', 'En proceso', 'Finalizado', 'Cancelado']

const BADGE_CLASS = {
  'Pendiente':  'badge-pendiente',
  'Agendado':   'badge-agendado',
  'En proceso': 'badge-en-proceso',
  'Finalizado': 'badge-finalizado',
  'Cancelado':  'badge-cancelado',
}

// ── Genera el texto del resumen para copiar ─────────────────────────────────
function generarResumen(c) {
  return [
    `Pedido: ${c.pedido || '-'}`,
    `Fecha: ${c.fecha || '-'}`,
    `Horario: ${c.horario || '-'}`,
    `Nombre: ${c.nombre || ''} ${c.apellido || ''}`.trim(),
    `Telefono: ${c.telefono || '-'}`,
    `Direccion: ${c.direccion || '-'}`,
    `Desperfecto: ${c.tipoArtefacto || ''} ${c.marca || ''} - ${c.desperfecto || '-'}`.trim(),
    `Observacion: ${c.observacion || '-'}`,
    `Estado: ${c.estado || '-'}`,
    `Detalle: ${c.detalle || '-'}`,
    `Monto: ${c.monto || '-'}`,
    `Seña/Gastos: ${c.senia || '-'}`,
    `Visita: ${c.visita || '-'}`,
    `Fecha Finalizacion: ${c.fechaFinalizacion || '-'}`,
    `Garantia: ${c.garantia || '-'}`,
  ].join('\n')
}

export default function ClientesTable({ clientes, loading, onNuevo, onEditar, onBorrar, onEstadoChange }) {
  const [busqueda, setBusqueda] = useState('')
  const [copiado, setCopiado] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  // ── Filtrado por búsqueda ───────────────────────────────────────────────────
  const clientesFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim()
    if (!q) return clientes
    return clientes.filter((c) =>
      `${c.nombre} ${c.apellido} ${c.telefono}`.toLowerCase().includes(q)
    )
  }, [clientes, busqueda])

  // ── Copiar resumen al portapapeles ─────────────────────────────────────────
  const copiarResumen = async (cliente) => {
    const texto = generarResumen(cliente)
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(cliente.id)
      toast.success('Resumen copiado al portapapeles')
      setTimeout(() => setCopiado(null), 2500)
    } catch {
      // Fallback para navegadores sin clipboard API
      const ta = document.createElement('textarea')
      ta.value = texto
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopiado(cliente.id)
      toast.success('Resumen copiado')
      setTimeout(() => setCopiado(null), 2500)
    }
  }

  // ── Confirmar borrado ──────────────────────────────────────────────────────
  const handleBorrar = (cliente) => {
    if (confirmDelete === cliente.id) {
      onBorrar(cliente.id)
      setConfirmDelete(null)
    } else {
      setConfirmDelete(cliente.id)
      setTimeout(() => setConfirmDelete(null), 3000)
    }
  }

  return (
    <div className="space-y-4">
      {/* ── Toolbar ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Buscador */}
        <div className="relative w-full sm:max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/40" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, apellido o teléfono..."
            className="form-input pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
          {/* Contador */}
          <span className="text-slate-500 dark:text-white/40 text-sm">
            {clientesFiltrados.length} registro{clientesFiltrados.length !== 1 ? 's' : ''}
          </span>
          {/* Nuevo */}
          <button onClick={onNuevo} className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4">
            <Plus size={16} />
            Nuevo Cliente
          </button>
        </div>
      </div>

      {/* ── Tabla ── */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500 dark:text-white/40">
          <Loader2 size={28} className="animate-spin mr-3" />
          Cargando clientes...
        </div>
      ) : clientesFiltrados.length === 0 ? (
        <div className="text-center py-20 text-slate-500 dark:text-white/40">
          {busqueda ? 'No se encontraron resultados' : 'No hay clientes registrados aún'}
        </div>
      ) : (
        <div className="table-wrapper relative min-w-full bg-white dark:bg-slate-800 rounded-2xl overflow-x-auto shadow-sm dark:shadow-none border border-gray-200 dark:border-white/10">
          <table className="data-table min-w-full">
            <thead>
              <tr className="text-slate-800 dark:text-slate-200">
                <th className="text-slate-800 dark:text-slate-200">Cliente</th>
                <th className="text-slate-800 dark:text-slate-200">Teléfono</th>
                <th className="text-slate-800 dark:text-slate-200">Zona</th>
                <th className="text-slate-800 dark:text-slate-200">Artefacto</th>
                <th className="text-slate-800 dark:text-slate-200">Fecha</th>
                <th className="text-slate-800 dark:text-slate-200">Estado</th>
                <th className="text-slate-800 dark:text-slate-200">Personal</th>
                <th className="text-right text-slate-800 dark:text-slate-200">
                  <div className="flex items-center justify-end gap-1.5 relative group">
                    Acciones
                    <HelpCircle size={14} className="text-slate-400 dark:text-white/30 cursor-help" />
                    {/* Tooltip UX */}
                    <div className="absolute right-0 bottom-full mb-2 w-48 p-2 bg-slate-800 dark:bg-slate-700 text-white text-[11px] rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 font-normal normal-case tracking-normal text-left">
                      Usa el icono <Copy size={10} className="inline mx-0.5" /> para copiar un resumen listo para enviar por WhatsApp.
                    </div>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.map((cliente) => (
                <tr key={cliente.id}>
                  {/* Nombre */}
                  <td>
                    <div className="font-semibold text-slate-800 dark:text-white">
                      {cliente.nombre} {cliente.apellido}
                    </div>
                    {cliente.pedido && (
                      <div className="text-xs text-blue-600 dark:text-brand-400 mt-0.5">#{cliente.pedido}</div>
                    )}
                  </td>

                  {/* Teléfono */}
                  <td>
                    <a
                      href={`tel:${cliente.telefono}`}
                      className="text-slate-600 dark:text-white/70 hover:text-blue-600 dark:hover:text-white transition-colors"
                    >
                      {cliente.telefono || '—'}
                    </a>
                  </td>

                  {/* Zona */}
                  <td className="text-slate-500 dark:text-white/60 max-w-[120px] truncate">
                    {cliente.zona || '—'}
                  </td>

                  {/* Artefacto */}
                  <td>
                    <div className="text-slate-700 dark:text-white/80 font-medium">{cliente.tipoArtefacto}</div>
                    <div className="text-xs text-slate-400 dark:text-white/40">{cliente.marca}</div>
                  </td>

                  {/* Fecha */}
                  <td className="text-slate-600 dark:text-white/60">
                    {cliente.fecha ? (
                      <>
                        <div className="font-medium">{cliente.fecha}</div>
                        {cliente.horario && (
                          <div className="text-xs text-slate-400 dark:text-white/40">{cliente.horario}</div>
                        )}
                      </>
                    ) : '—'}
                  </td>

                  {/* Estado con dropdown */}
                  <td>
                    <div className="relative">
                      <select
                        value={cliente.estado || 'Pendiente'}
                        onChange={(e) => onEstadoChange(cliente.id, e.target.value)}
                        className={`badge appearance-none pr-6 cursor-pointer 
                                   ${BADGE_CLASS[cliente.estado] || 'badge-pendiente'}
                                   bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500/30`}
                      >
                        {ESTADOS.map((e) => (
                          <option key={e} value={e} className="bg-white dark:bg-dark-700 text-slate-800 dark:text-white">
                            {e}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                    </div>
                  </td>

                  {/* Personal */}
                  <td className="text-slate-600 dark:text-white/60 max-w-[100px] truncate">
                    {cliente.personalAsignado || '—'}
                  </td>

                  {/* Acciones */}
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      {/* Copiar Resumen */}
                      <button
                         onClick={() => copiarResumen(cliente)}
                         title="Copiar resumen"
                         className={`p-2 rounded-lg transition-all duration-200 
                           ${copiado === cliente.id
                             ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400'
                             : 'hover:bg-slate-100 text-slate-400 hover:text-blue-600 dark:hover:bg-white/5 dark:text-white/50 dark:hover:text-white'
                           }`}
                       >
                        {copiado === cliente.id ? <Check size={16} /> : <Copy size={16} />}
                      </button>

                      {/* Editar */}
                      <button
                        onClick={() => onEditar(cliente)}
                        title="Editar cliente"
                        className="p-2 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 dark:hover:bg-blue-500/15 dark:text-white/50 dark:hover:text-blue-400 transition-all duration-200"
                      >
                        <Pencil size={16} />
                      </button>

                      {/* Borrar */}
                      <button
                         onClick={() => handleBorrar(cliente)}
                         title={confirmDelete === cliente.id ? 'Clic de nuevo para confirmar' : 'Eliminar cliente'}
                         className={`p-2 rounded-lg transition-all duration-200 
                           ${confirmDelete === cliente.id
                             ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400 animate-pulse'
                             : 'hover:bg-red-50 text-slate-400 hover:text-red-600 dark:hover:bg-red-500/15 dark:text-white/50 dark:hover:text-red-400'
                           }`}
                       >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
