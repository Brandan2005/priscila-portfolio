import { useState, useEffect } from 'react'
import { X, Save, ChevronDown } from 'lucide-react'

const ARTEFACTOS = ['Estufa', 'Cocina', 'Calefón']
const MARCAS_OPCIONES = ['Orbis', 'Universal', 'Domec', 'Otra']
const ESTADOS = ['Pendiente', 'Agendado', 'En proceso', 'Finalizado', 'Cancelado']

const EMPTY_FORM = {
  nombre: '', apellido: '', telefono: '', direccion: '', zona: '',
  tipoArtefacto: '', marca: '', desperfecto: '',
  pedido: '', fecha: '', horario: '', observacion: '',
  detalle: '', monto: '', senia: '', visita: '',
  fechaFinalizacion: '', garantia: '', personalAsignado: '',
  estado: 'Pendiente',
}

export default function ClienteModal({ isOpen, onClose, onSave, clienteInicial }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [marcaOtra, setMarcaOtra] = useState('')
  const [saving, setSaving] = useState(false)

  const cliente = clienteInicial
  const esNuevo = !cliente

  useEffect(() => {
    if (cliente) {
      // Detectar si la marca no es oficial → ponerla en "Otra"
      const esOficial = ['Orbis', 'Universal', 'Domec'].includes(cliente.marca)
      setForm({
        ...EMPTY_FORM,
        ...cliente,
        marca: esOficial ? cliente.marca : 'Otra',
      })
      if (!esOficial) setMarcaOtra(cliente.marca || '')
    } else {
      setForm(EMPTY_FORM)
      setMarcaOtra('')
    }
  }, [cliente, isOpen])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.apellido.trim()) return
    setSaving(true)
    const marcaFinal = form.marca === 'Otra' ? marcaOtra : form.marca
    await onSave({ ...form, marca: marcaFinal })
    setSaving(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="glass border border-white/10 rounded-3xl w-full max-w-3xl max-h-[90vh] 
                      flex flex-col overflow-hidden shadow-2xl">
        {/* Header modal */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-gray-200 dark:border-white/8">
          <h2 className="font-display font-bold text-xl text-slate-800 dark:text-white">
            {esNuevo ? 'Nuevo Cliente' : `Editar — ${cliente.nombre} ${cliente.apellido}`}
          </h2>
          <button type="button" onClick={onClose} className="btn-ghost p-2 rounded-xl">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-7 py-6 space-y-5">

          {/* ── Sección: Datos del cliente ── */}
          <Section title="Datos del Cliente">
            <Row2>
              <Field label="Nombre *">
                <input name="nombre" value={form.nombre} onChange={handleChange}
                  placeholder="Nombre" className="form-input" required />
              </Field>
              <Field label="Apellido *">
                <input name="apellido" value={form.apellido} onChange={handleChange}
                  placeholder="Apellido" className="form-input" required />
              </Field>
            </Row2>
            <Row2>
              <Field label="Teléfono">
                <input name="telefono" value={form.telefono} onChange={handleChange}
                  placeholder="Teléfono" className="form-input" />
              </Field>
              <Field label="Dirección">
                <input name="direccion" value={form.direccion} onChange={handleChange}
                  placeholder="Dirección" className="form-input" />
              </Field>
            </Row2>
            <Field label="Zona/Barrio">
              <input name="zona" value={form.zona} onChange={handleChange}
                placeholder="Barrio / Zona de CABA" className="form-input" />
            </Field>
          </Section>

          {/* ── Sección: Artefacto ── */}
          <Section title="Artefacto">
            <Row2>
              <Field label="Tipo de Artefacto">
                <SelectField name="tipoArtefacto" value={form.tipoArtefacto} onChange={handleChange}
                  options={['', ...ARTEFACTOS]} labels={['Seleccioná...', ...ARTEFACTOS]} />
              </Field>
              <Field label="Marca">
                <SelectField name="marca" value={form.marca} onChange={handleChange}
                  options={['', ...MARCAS_OPCIONES]} labels={['Seleccioná...', ...MARCAS_OPCIONES]} />
              </Field>
            </Row2>
            {form.marca === 'Otra' && (
              <Field label="Especificá la marca">
                <input value={marcaOtra} onChange={(e) => setMarcaOtra(e.target.value)}
                  placeholder="Marca del artefacto" className="form-input" />
              </Field>
            )}
            <Field label="Desperfecto">
              <textarea name="desperfecto" value={form.desperfecto} onChange={handleChange}
                placeholder="Describí el desperfecto..." rows={3}
                className="form-input resize-none" />
            </Field>
          </Section>

          {/* ── Sección: Gestión Administrativa ── */}
          <Section title="Gestión Administrativa">
            <Row2>
              <Field label="Nro. de Pedido">
                <input name="pedido" value={form.pedido} onChange={handleChange}
                  placeholder="Ej: #001" className="form-input" />
              </Field>
              <Field label="Estado">
                <SelectField name="estado" value={form.estado} onChange={handleChange}
                  options={ESTADOS} labels={ESTADOS} />
              </Field>
            </Row2>
            <Row2>
              <Field label="Fecha">
                <input name="fecha" value={form.fecha} onChange={handleChange}
                  type="date" className="form-input" />
              </Field>
              <Field label="Horario">
                <input name="horario" value={form.horario} onChange={handleChange}
                  type="time" className="form-input" />
              </Field>
            </Row2>
            <Field label="Personal Asignado">
              <input name="personalAsignado" value={form.personalAsignado} onChange={handleChange}
                placeholder="Nombre del técnico" className="form-input" />
            </Field>
            <Field label="Observación">
              <textarea name="observacion" value={form.observacion} onChange={handleChange}
                placeholder="Observaciones adicionales..." rows={2}
                className="form-input resize-none" />
            </Field>
          </Section>

          {/* ── Sección: Cierre ── */}
          <Section title="Cierre del Servicio">
            <Row2>
              <Field label="Monto">
                <input name="monto" value={form.monto} onChange={handleChange}
                  placeholder="$ 0.00" className="form-input" />
              </Field>
              <Field label="Seña / Gastos">
                <input name="senia" value={form.senia} onChange={handleChange}
                  placeholder="$ 0.00" className="form-input" />
              </Field>
            </Row2>
            <Row2>
              <Field label="Visita">
                <input name="visita" value={form.visita} onChange={handleChange}
                  placeholder="Ej: Primera visita" className="form-input" />
              </Field>
              <Field label="Fecha Finalización">
                <input name="fechaFinalizacion" value={form.fechaFinalizacion} onChange={handleChange}
                  type="date" className="form-input" />
              </Field>
            </Row2>
            <Field label="Garantía">
              <input name="garantia" value={form.garantia} onChange={handleChange}
                placeholder="Ej: 90 días" className="form-input" />
            </Field>
            <Field label="Detalle del trabajo">
              <textarea name="detalle" value={form.detalle} onChange={handleChange}
                placeholder="Detalle técnico del trabajo realizado..." rows={2}
                className="form-input resize-none" />
            </Field>
          </Section>
        </form>

        {/* Footer modal */}
        <div className="px-7 py-5 border-t border-white/8 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            <Save size={16} />
            {saving ? 'Guardando...' : esNuevo ? 'Crear Cliente' : 'Guardar Cambios'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Sub-componentes de formulario ──────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-3 pb-2 
                     border-b border-white/8">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

function Row2({ children }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
}

function Field({ label, children }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      {children}
    </div>
  )
}

function SelectField({ name, value, onChange, options, labels }) {
  return (
    <div className="relative">
      <select name={name} value={value} onChange={onChange}
        className="form-input appearance-none pr-10">
        {options.map((opt, i) => (
          <option key={opt} value={opt}>{labels[i]}</option>
        ))}
      </select>
      <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
    </div>
  )
}
