import { useState } from 'react'
import { db } from '../../firebase'
import { ref, push, serverTimestamp } from 'firebase/database'
import toast from 'react-hot-toast'
import { Send, MessageCircle, Loader2, ChevronDown, MapPin } from 'lucide-react'

// ─── Constantes ────────────────────────────────────────────────────────────────
const ARTEFACTOS = ['Estufa', 'Cocina', 'Calefón']
const MARCAS_OFICIALES = ['Orbis', 'Universal', 'Domec']
const MARCAS_OPCIONES = [...MARCAS_OFICIALES, 'Otra']

// ⚠️ REEMPLAZAR con el número de WhatsApp real del negocio (sin + ni espacios)
const WHATSAPP_NUMBER = '5491100000000'

// ─── Clases reutilizables para el tema claro ───────────────────────────────────
const INPUT_CLASS =
  'w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-slate-800 ' +
  'placeholder-slate-400 text-sm outline-none transition-all duration-200 ' +
  'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'

const LABEL_CLASS = 'block text-sm font-semibold text-slate-700 mb-1.5'

// ─── Estado inicial del formulario ────────────────────────────────────────────
const INITIAL_STATE = {
  nombre: '',
  apellido: '',
  telefono: '',
  direccion: '',
  zona: '',
  tipoArtefacto: '',
  marca: '',
  marcaOtra: '',
  desperfecto: '',
}

// ─── Componente ───────────────────────────────────────────────────────────────
export default function ContactForm() {
  const [form, setForm] = useState(INITIAL_STATE)
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    if (!form.nombre.trim())      return 'El nombre es obligatorio'
    if (!form.apellido.trim())    return 'El apellido es obligatorio'
    if (!form.telefono.trim())    return 'El teléfono es obligatorio'
    if (!form.direccion.trim())   return 'La dirección es obligatoria'
    if (!form.zona.trim())        return 'El barrio/zona es obligatorio'
    if (!form.tipoArtefacto)      return 'Seleccioná el tipo de artefacto'
    if (!form.marca)              return 'Seleccioná la marca'
    if (form.marca === 'Otra' && !form.marcaOtra.trim())
                                  return 'Indicá la marca del artefacto'
    if (!form.desperfecto.trim()) return 'Describí el desperfecto'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const error = validate()
    if (error) { toast.error(error); return }
    setLoading(true)

    const marcaFinal = form.marca === 'Otra' ? form.marcaOtra : form.marca

    // 1. ── GUARDAR EN FIREBASE ─────────────────────────────────────────────
    const clienteData = {
      nombre:           form.nombre.trim(),
      apellido:         form.apellido.trim(),
      telefono:         form.telefono.trim(),
      direccion:        form.direccion.trim(),
      zona:             form.zona.trim(),
      tipoArtefacto:    form.tipoArtefacto,
      marca:            marcaFinal,
      desperfecto:      form.desperfecto.trim(),
      estado:           'Pendiente',
      createdAt:        serverTimestamp(),
      pedido:           '',
      fecha:            '',
      horario:          '',
      observacion:      '',
      detalle:          '',
      monto:            '',
      senia:            '',
      visita:           '',
      fechaFinalizacion:'',
      garantia:         '',
      personalAsignado: '',
    }

    let guardado = false
    try {
      await push(ref(db, 'clientes'), clienteData)
      guardado = true
    } catch (err) {
      console.error('Error Firebase:', err)
      toast.error('Hubo un error al guardar. Intentá de nuevo.')
      setLoading(false)
      return
    }

    // 2. ── REDIRIGIR A WHATSAPP ────────────────────────────────────────────
    if (guardado) {
      const mensaje =
`Hola! Me gustaría solicitar un servicio técnico.

Nombre: ${form.nombre.trim()} ${form.apellido.trim()}
Teléfono: ${form.telefono.trim()}
Dirección: ${form.direccion.trim()}
Zona/Barrio: ${form.zona.trim()}
Artefacto: ${form.tipoArtefacto}
Marca: ${marcaFinal}
Desperfecto: ${form.desperfecto.trim()}

Quedo a la espera. ¡Gracias!`

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`
      toast.success('¡Solicitud enviada! Redirigiendo a WhatsApp...')
      setForm(INITIAL_STATE)
      setEnviado(true)
      setTimeout(() => { window.open(url, '_blank'); setEnviado(false) }, 1200)
    }
    setLoading(false)
  }

  return (
    <section id="contacto" className="bg-white py-20 px-4">
      <div className="max-w-3xl mx-auto">

        {/* ── Header de sección ── */}
        <div className="text-center mb-10">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold 
                           uppercase tracking-widest rounded-full px-4 py-1.5 mb-4">
            Contacto
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-800 mb-4">
            Solicitá tu turno
          </h2>
          <p className="text-slate-500 max-w-md mx-auto">
            Completá el formulario y nos ponemos en contacto. También te redirigimos
            automáticamente a WhatsApp para confirmar el turno.
          </p>

          {/* Badge CABA */}
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 
                          rounded-full px-4 py-2 mt-4">
            <MapPin size={13} className="text-blue-600" />
            <span className="text-blue-700 text-xs font-semibold">
              Solo atendemos en Capital Federal (CABA)
            </span>
          </div>
        </div>

        {/* ── Tarjeta del formulario ── */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-md p-6 sm:p-10">
          <form onSubmit={handleSubmit} noValidate>

            {/* Nombre + Apellido */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className={LABEL_CLASS}>Nombre *</label>
                <input name="nombre" value={form.nombre} onChange={handleChange}
                  placeholder="Ej: María" className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Apellido *</label>
                <input name="apellido" value={form.apellido} onChange={handleChange}
                  placeholder="Ej: González" className={INPUT_CLASS} />
              </div>
            </div>

            {/* Teléfono + Dirección */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className={LABEL_CLASS}>Teléfono *</label>
                <input name="telefono" value={form.telefono} onChange={handleChange}
                  placeholder="Ej: 11 3456-7890" type="tel" className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Dirección *</label>
                <input name="direccion" value={form.direccion} onChange={handleChange}
                  placeholder="Calle y número" className={INPUT_CLASS} />
              </div>
            </div>

            {/* Zona / Barrio */}
            <div className="mb-4">
              <label className={LABEL_CLASS}>Zona o Barrio (dentro de CABA) *</label>
              <input name="zona" value={form.zona} onChange={handleChange}
                placeholder="Ej: Palermo, Caballito, Villa Urquiza..."
                className={INPUT_CLASS} />
            </div>

            {/* Artefacto + Marca */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className={LABEL_CLASS}>Tipo de artefacto *</label>
                <div className="relative">
                  <select name="tipoArtefacto" value={form.tipoArtefacto}
                    onChange={handleChange}
                    className={`${INPUT_CLASS} appearance-none pr-10`}>
                    <option value="">Seleccioná...</option>
                    {ARTEFACTOS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 
                                                     text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Marca *</label>
                <div className="relative">
                  <select name="marca" value={form.marca} onChange={handleChange}
                    className={`${INPUT_CLASS} appearance-none pr-10`}>
                    <option value="">Seleccioná...</option>
                    {MARCAS_OPCIONES.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 
                                                     text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Marca libre (condicional) */}
            {form.marca === 'Otra' && (
              <div className="mb-4">
                <label className={LABEL_CLASS}>Especificá la marca *</label>
                <input name="marcaOtra" value={form.marcaOtra} onChange={handleChange}
                  placeholder="Ingresá la marca del artefacto"
                  className={INPUT_CLASS} autoFocus />
              </div>
            )}

            {/* Desperfecto */}
            <div className="mb-6">
              <label className={LABEL_CLASS}>Describí el desperfecto *</label>
              <textarea name="desperfecto" value={form.desperfecto}
                onChange={handleChange}
                placeholder="Ej: La cocina no enciende en dos quemadores, el horno no llega a temperatura..."
                rows={4} className={`${INPUT_CLASS} resize-none`} />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || enviado}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 
                         text-white font-semibold py-4 px-6 rounded-xl text-base 
                         shadow-md hover:shadow-lg transition-all duration-200 
                         flex items-center justify-center gap-3"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" />Enviando solicitud...</>
              ) : enviado ? (
                <><MessageCircle size={18} />Abriendo WhatsApp...</>
              ) : (
                <><Send size={18} />Enviar y Continuar por WhatsApp</>
              )}
            </button>

            {/* Disclaimer */}
            <p className="text-center text-slate-400 text-xs mt-4">
              Tu solicitud se guarda en nuestro sistema y serás redirigido a WhatsApp 
              con un mensaje pre-armado para confirmar el turno.
            </p>
          </form>
        </div>

      </div>
    </section>
  )
}
