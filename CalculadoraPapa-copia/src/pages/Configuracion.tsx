import { AnimatePresence, motion } from 'motion/react'
import {
  ChevronDown,
  Clock3,
  Cloud,
  Database,
  Download,
  FileSpreadsheet,
  HardDrive,
  ListPlus,
  Package,
  Lock,
  Palette,
  Plus,
  Search,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Confirmacion } from '../components/Combo'
import { DialogoConfirmar } from '../components/Dialogo'
import { BotonesEdicion, difs, ListaCambios } from '../components/Edicion'
import { ImportarExcel } from '../components/ImportarExcel'
import type { Comparacion } from '../lib/importar'
import { TimeField } from '../components/Pickers'
import { aparecer, Ayuda, Campo, CampoNumero, Encabezado, Guia, NumInput, Segmentado, SiNo, Switch, useToast } from '../components/ui'
import { clave, normalizarNombre, nuevoId } from '../data/repo'
import { useDatos } from '../data/store'
import { PROCESOS, type Operario, type Pieza, type Proceso, type Registro, type Settings, type CategoriaPropia } from '../data/types'
import { descargar } from '../lib/agg'
import { ESTADOS_BASE, estadoDeRegistro, tieneProduccion } from '../lib/estados'
import { horasNetasJornada, minutosPresente } from '../lib/calc'
import { duracion, n0, n1 } from '../lib/format'

type Pestana = 'piezas' | 'operarios' | 'jornada' | 'datos'

export default function Configuracion() {
  const [params, setParams] = useSearchParams()
  const pestana = (params.get('p') as Pestana) || 'piezas'
  const { piezas, operarios } = useDatos()

  return (
    <div>
      <Encabezado
        titulo="Datos fijos"
        bajada="Lo que no cambia todos los días: piezas, operarios, horario y los datos. Están bloqueados para evitar cambios sin querer: tocá Editar para modificar y confirmá."
        ayuda={
          <>
            <p><b>Piezas</b>: el catálogo con el estándar por hora de cada una.</p>
            <p><b>Operarios</b>: la lista de personas.</p>
            <p><b>Jornada</b>: horario, descansos y semáforo de colores.</p>
            <p><b>Datos</b>: descargar todo en Excel, subir la planilla vieja y copias de seguridad.</p>
          </>
        }
      />
      <div className="mb-6 sm:max-w-xl">
        <Segmentado
          nombre="fijos"
          lleno
          valor={pestana}
          onChange={(v) => setParams({ p: v }, { replace: true })}
          opciones={[
            { valor: 'piezas', label: <Tab icon={<Package className="size-4" />} texto="Piezas" n={piezas.length} /> },
            { valor: 'operarios', label: <Tab icon={<Users className="size-4" />} texto="Operarios" n={operarios.filter((o) => o.activo).length} /> },
            { valor: 'jornada', label: <Tab icon={<Clock3 className="size-4" />} texto="Jornada" /> },
            { valor: 'datos', label: <Tab icon={<Database className="size-4" />} texto="Datos" /> },
          ]}
        />
      </div>
      <Guia key={pestana} id={`fijos-${pestana}`} pasos={GUIAS[pestana] ?? []} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={pestana} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22 }}>
          {pestana === 'piezas' && <Catalogo />}
          {pestana === 'operarios' && <Operarios />}
          {pestana === 'jornada' && <Jornada />}
          {pestana === 'datos' && <Datos />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

const AYUDA_PIEZA: Record<string, ReactNode> = {
  'Estándar / h': (
    <>
      <p>Cuántas piezas (o metros) por hora tiene que hacer una persona. Es la base para calcular el %.</p>
      <p>Si lo cambiás, afecta sólo lo que se cargue de ahora en adelante.</p>
    </>
  ),
  'Seg / u': <p>Lo mismo que el estándar, pero dicho en segundos por pieza. Se calcula solo.</p>,
  '¿Se usa?': (
    <>
      <p><b>Encendido</b>: la pieza aparece en la lista al cargar.</p>
      <p><b>Apagado</b>: se oculta (por ejemplo, si ya no se fabrica), pero lo cargado con ella se conserva.</p>
    </>
  ),
  Medida: <p>La medida del cable o terminal (opcional), para diferenciar piezas con el mismo nombre.</p>,
}

const GUIAS: Record<string, ReactNode[]> = {
  piezas: [
    <>Cada fila es una pieza con su <b>estándar por hora</b>. Los datos están <b>bloqueados</b> para que no se cambien sin querer: tocá <b>Editar</b> en esa fila, cambiá lo que haga falta y tocá <b>Guardar</b> (te pregunta si estás seguro).</>,
    <>Están agrupadas por proceso. Con <b>+ Agregar</b> sumás una pieza nueva a ese grupo.</>,
    <>Si una pieza no se fabrica más, apagá <b>¿Se usa?</b> en lugar de borrarla.</>,
    <><b>General</b> ("Pieza hoja Producción") es la que viene elegida por defecto al cargar.</>,
  ],
  operarios: [
    <>Buscá por nombre o legajo. Arriba elegís ver los que están <b>Trabajando</b>, <b>De baja</b> o <b>Todos</b>.</>,
    <>Los datos están <b>bloqueados</b> para que no se cambien sin querer. Para corregir el nombre, legajo o sector, tocá <b>Editar</b> en su tarjeta, y después <b>Guardar</b> (te pregunta si estás seguro).</>,
    <><b>¿Sigue trabajando?</b> — "De baja" lo saca de la lista para cargar, sin borrar su historial.</>,
    <><b>¿Entra en el promedio?</b> — "No" para quien no hace piezas medibles (no cambia el promedio del mes).</>,
  ],
  jornada: [
    <>El <b>horario habitual</b> es el que aparece puesto al cargar un día (se puede cambiar en cada día).</>,
    <>Los <b>descansos</b> se descuentan del tiempo para calcular cuánto tenía que producir.</>,
    <>El <b>semáforo</b> define desde qué % un día es verde, amarillo o rojo.</>,
    <>Los datos están <b>bloqueados</b> para que no se cambien sin querer. Tocá <b>Editar</b> arriba, hacé los cambios y tocá <b>Guardar</b> (te pregunta si estás seguro).</>,
  ],
  datos: [
    <><b>Descargar Excel completo</b>: toda la base en un Excel prolijo, para guardar o para una auditoría.</>,
    <><b>Subir la planilla</b>: pasa el Excel (una hoja por mes) a la página. Subilo cuando quieras: sólo agrega lo que falta y te pregunta si algo está distinto.</>,
    <><b>Respaldo técnico</b>: una copia de seguridad para volver a cargar todo si algo se borra. Bajala una vez por mes.</>,
    <>Lo cargado <b>no se puede borrar</b>. Se puede corregir, y cada corrección guarda una copia de cómo estaba antes.</>,
  ],
}

function Tab({ icon, texto, n }: { icon: ReactNode; texto: string; n?: number }) {
  return (
    <span className="flex flex-col items-center justify-center gap-0.5 whitespace-nowrap sm:flex-row sm:gap-1.5">
      {icon}
      <span className="text-[12px] sm:text-[13px]">{texto}</span>
      {n != null && <span className="hidden rounded-full bg-paper px-1.5 text-[11px] text-ink-3 num sm:inline">{n}</span>}
    </span>
  )
}

/* ═════════════ PIEZAS ═════════════ */
function Catalogo() {
  const { repo, piezas } = useDatos()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [cerrados, setCerrados] = useState<Set<string>>(new Set())
  const [nuevaId, setNuevaId] = useState<string | null>(null)
  const grupos = useMemo(() => {
    const m = new Map<string, Pieza[]>()
    piezas
      .filter((p) => !q || clave(`${p.nombre} ${p.medida ?? ''} ${p.proceso}`).includes(clave(q)))
      .forEach((p) => m.set(p.proceso, [...(m.get(p.proceso) ?? []), p]))
    return [...m.entries()]
  }, [piezas, q])

  const nueva = async (proceso: Proceso) => {
    const p: Pieza = { id: nuevoId(), proceso, nombre: 'Nueva pieza', medida: null, unidad: proceso === 'Extrusión' ? 'metros' : 'piezas', estandarHora: 100, activa: true }
    setNuevaId(p.id)
    await repo?.guardarPieza(p)
    toast('Pieza agregada: escribí el nombre y el estándar, y tocá Guardar')
  }

  return (
    <div className="space-y-4">
      <div className="panel flex flex-wrap items-center gap-3 p-4">
        <label className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input className="field pl-9" placeholder="Buscar pieza o medida" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <p className="text-[13px] text-ink-2">
          {piezas.length} piezas · <b>General</b> (“Pieza hoja Producción”) es la que aparece por defecto al cargar.
        </p>
      </div>

      {grupos.map(([proceso, ps], gi) => {
        const cerrado = cerrados.has(proceso) && !q
        return (
          <motion.section key={proceso} variants={aparecer} initial="hidden" animate="show" custom={gi} className="panel overflow-hidden">
            <header className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <button
                className="flex flex-1 items-center gap-2 text-left"
                onClick={() =>
                  setCerrados((s) => {
                    const n = new Set(s)
                    if (n.has(proceso)) n.delete(proceso)
                    else n.add(proceso)
                    return n
                  })
                }
                aria-expanded={!cerrado}
              >
                <ChevronDown className={`size-4 text-ink-3 transition-transform ${cerrado ? '-rotate-90' : ''}`} />
                <h2 className="display text-[17px] font-semibold">{proceso}</h2>
                <span className="text-[12.5px] text-ink-3">{ps.length}</span>
              </button>
              <button className="btn btn-ghost px-2.5 py-1.5 text-[13px]" onClick={() => nueva(proceso as Proceso)}>
                <Plus className="size-4" /> <span className="hidden sm:inline">Agregar</span>
              </button>
            </header>
            {!cerrado && (
              <div className="border-t border-line">
                {/* Encabezados sólo en pantallas grandes; en celular cada pieza es una tarjeta */}
                <div className="hidden grid-cols-[minmax(0,1fr)_90px_110px_120px_70px_130px_56px_96px] gap-3 px-5 py-2 lg:grid">
                  {['Pieza', 'Medida', 'Unidad', 'Estándar / h', 'Seg / u', 'Proceso', '¿Se usa?', 'Editar'].map((h, i) => (
                    <span key={i} className={`plate flex items-center gap-1 text-[10.5px] ${i === 1 || i === 3 || i === 4 || i === 7 ? 'justify-end' : ''}`}>
                      {h}
                      {AYUDA_PIEZA[h] && <Ayuda titulo={h}>{AYUDA_PIEZA[h]}</Ayuda>}
                    </span>
                  ))}
                </div>
                <ul>
                  {ps.map((p) => (
                    <FilaPieza
                      key={p.id}
                      p={p}
                      empezarEditando={p.id === nuevaId}
                      onSave={(x) => repo?.guardarPieza(x)}
                    />
                  ))}
                </ul>
              </div>
            )}
          </motion.section>
        )
      })}
      {PROCESOS.filter((p) => !grupos.some(([g]) => g === p)).length > 0 && !q && (
        <div className="flex flex-wrap gap-2">
          {PROCESOS.filter((p) => !grupos.some(([g]) => g === p)).map((p) => (
            <button key={p} className="btn btn-secondary" onClick={() => nueva(p)}>
              <Plus className="size-4" /> Pieza de {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function FilaPieza({ p, onSave, empezarEditando }: { p: Pieza; onSave: (p: Pieza) => void | Promise<void>; empezarEditando?: boolean }) {
  const toast = useToast()
  const [d, setD] = useState(p)
  const [editando, setEditando] = useState(Boolean(empezarEditando))
  const [confirmando, setConfirmando] = useState(false)
  // Mientras se edita, un cambio que llegue de afuera no pisa lo que se está escribiendo
  useEffect(() => {
    if (!editando) setD(p)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p])
  const cambios = difs([
    ['Pieza', p.nombre, d.nombre.trim()],
    ['Medida', p.medida, d.medida],
    ['Unidad', p.unidad, d.unidad],
    ['Estándar / h', p.estandarHora, d.estandarHora],
    ['Proceso', p.proceso, d.proceso],
    ['¿Se usa?', p.activa ? 'Sí' : 'No', d.activa ? 'Sí' : 'No'],
  ])

  const guardar = () => {
    if (!d.nombre.trim()) {
      toast('La pieza tiene que tener un nombre', 'warn')
      return
    }
    if (!cambios.length) {
      setEditando(false)
      toast('No cambiaste nada', 'info')
      return
    }
    setConfirmando(true)
  }
  const cancelar = () => {
    setD(p)
    setEditando(false)
    setConfirmando(false)
  }
  const confirmar = async () => {
    await onSave({ ...d, nombre: d.nombre.trim() })
    setConfirmando(false)
    setEditando(false)
    toast('Pieza actualizada (queda una copia de cómo estaba)')
  }

  const bloq = !editando
  const inp = editando
    ? 'w-full rounded-lg border border-line bg-paper px-2.5 py-2 text-[14px] outline-none focus:border-copper focus:ring-2 focus:ring-copper/25'
    : 'w-full cursor-default rounded-lg border border-transparent bg-transparent px-2.5 py-2 text-[14px] outline-none'
  // Bloqueado: el desplegable se ve como texto (sin flecha) y no se abre
  const sel = bloq ? 'pointer-events-none [background-image:none] !pr-2.5' : ''
  const etq = 'mb-1 block text-[11px] font-semibold tracking-wide text-ink-3 uppercase lg:hidden'

  return (
    <li className={`border-t border-line/70 px-4 py-3 first:border-t-0 sm:px-5 lg:py-1.5 ${d.activa ? '' : 'opacity-55'} ${editando ? 'bg-copper/[0.06] !opacity-100' : ''}`}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4 lg:grid-cols-[minmax(0,1fr)_90px_110px_120px_70px_130px_56px_96px] lg:items-center">
        <div className="col-span-2 sm:col-span-4 lg:col-span-1">
          <label className={etq}>Pieza</label>
          <input className={`${inp} font-semibold`} value={d.nombre} readOnly={bloq} tabIndex={bloq ? -1 : undefined} onChange={(e) => setD({ ...d, nombre: e.target.value })} aria-label="Nombre de la pieza" />
        </div>
        <div>
          <label className={etq}>Medida</label>
          <CampoNumero
            className={`${inp} text-right num`}
            value={d.medida ?? ''}
            placeholder="—"
            disabled={bloq}
            onChange={(v) => setD((x) => ({ ...x, medida: v === '' ? null : v }))}
            ariaLabel="Medida"
          />
        </div>
        <div>
          <label className={etq}>Unidad</label>
          <select className={`${inp} field-select ${sel}`} disabled={bloq} tabIndex={bloq ? -1 : undefined} value={d.unidad} onChange={(e) => setD({ ...d, unidad: e.target.value as Pieza['unidad'] })} aria-label="Unidad">
            <option value="piezas">piezas</option>
            <option value="metros">metros</option>
          </select>
        </div>
        <div>
          <label className={etq}>Estándar / h</label>
          <CampoNumero
            className={`${inp} text-right font-semibold num`}
            value={d.estandarHora}
            disabled={bloq}
            onChange={(v) => setD((x) => ({ ...x, estandarHora: v === '' ? 0 : v }))}
            ariaLabel="Estándar por hora"
          />
        </div>
        <div className="flex flex-col justify-end lg:block">
          <span className={etq}>Seg / u</span>
          <span className="block px-2.5 py-2 text-right text-[14px] text-ink-2 num lg:py-0">{d.estandarHora > 0 ? n1(3600 / d.estandarHora) : '—'}</span>
        </div>
        <div>
          <label className={etq}>Proceso</label>
          <select className={`${inp} field-select ${sel}`} disabled={bloq} tabIndex={bloq ? -1 : undefined} value={d.proceso} onChange={(e) => setD({ ...d, proceso: e.target.value as Proceso })} aria-label="Proceso">
            {PROCESOS.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <div className="col-span-2 flex items-center justify-between gap-2 sm:col-span-4 lg:col-span-1 lg:justify-start">
          <label className="flex items-center gap-2 text-[13px] text-ink-2 lg:hidden">
            <Switch on={d.activa} disabled={bloq} onChange={(v) => setD({ ...d, activa: v })} label="Se usa" /> {d.activa ? 'Se usa (aparece al cargar)' : 'No se usa (oculta al cargar)'}
          </label>
          <div className="hidden lg:block" title={d.activa ? 'Se usa: aparece al cargar' : 'No se usa: no aparece al cargar'}>
            <Switch on={d.activa} disabled={bloq} onChange={(v) => setD({ ...d, activa: v })} label="Se usa" />
          </div>
        </div>
        {/* No se borran piezas: si no se fabrica más, se apaga "¿Se usa?" */}
        <div className="col-span-2 flex justify-end sm:col-span-4 lg:col-span-1">
          <BotonesEdicion editando={editando} compacto onEditar={() => setEditando(true)} onGuardar={guardar} onCancelar={cancelar} />
        </div>
      </div>

      <DialogoConfirmar abierto={confirmando} onSi={confirmar} onNo={() => setConfirmando(false)}>
        <p>
          Vas a cambiar la pieza <b className="text-ink">{p.nombre}</b>:
        </p>
        <ListaCambios cambios={cambios} />
        <p className="mt-3 text-[13px]">Se usa de ahora en adelante. Los días ya cargados no cambian y queda una copia de cómo estaba.</p>
      </DialogoConfirmar>
    </li>
  )
}

/* ═════════════ OPERARIOS ═════════════ */
function Operarios() {
  const { repo, operarios, registros } = useDatos()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [filtro, setFiltro] = useState<'activos' | 'inactivos' | 'todos'>('activos')
  const [limite, setLimite] = useState(60)
  const [nuevo, setNuevo] = useState('')
  const [legajo, setLegajo] = useState('')
  const [masivo, setMasivo] = useState(false)
  const [texto, setTexto] = useState('')
  const [propuesto, setPropuesto] = useState<string | null>(null)

  const diasPorOperario = useMemo(() => {
    const prod = new Map<string, number>()
    const tot = new Map<string, number>()
    registros.forEach((r) => {
      const k = r.operarioId ?? `n:${clave(r.operario)}`
      tot.set(k, (tot.get(k) ?? 0) + 1)
      if (tieneProduccion(r)) prod.set(k, (prod.get(k) ?? 0) + 1)
    })
    return { prod, tot }
  }, [registros])

  const lista = useMemo(
    () =>
      operarios.filter(
        (o) =>
          (filtro === 'todos' || (filtro === 'activos' ? o.activo : !o.activo)) &&
          (!q || clave(`${o.nombre} ${o.legajo ?? ''}`).includes(clave(q))),
      ),
    [operarios, filtro, q],
  )
  const existe = (n: string) => operarios.find((o) => clave(o.nombre) === clave(n))

  async function agregarUno() {
    const n = nuevo.trim()
    if (n.length < 2 || !repo) return
    const ya = existe(n)
    if (ya) {
      toast(`${ya.nombre} ya existe`, 'warn')
      return
    }
    setPropuesto(n)
  }
  async function confirmarUno() {
    if (!propuesto || !repo) return
    await repo.guardarOperario({ id: nuevoId(), nombre: normalizarNombre(propuesto), legajo: legajo.trim() || undefined, activo: true, creado: Date.now() })
    toast(`Operario agregado: ${normalizarNombre(propuesto)}`)
    setNuevo('')
    setLegajo('')
    setPropuesto(null)
  }

  /** Pegado masivo: un operario por línea. Acepta "Nombre", "Legajo; Nombre" o "Nombre, Legajo". */
  const parseados = useMemo(() => {
    const out: { nombre: string; legajo?: string; repetido: boolean }[] = []
    const vistos = new Set<string>()
    texto
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .forEach((l) => {
        const partes = l.split(/[;\t,]/).map((x) => x.trim()).filter(Boolean)
        let nombre = l
        let leg: string | undefined
        if (partes.length >= 2) {
          const numIdx = partes.findIndex((x) => /^\d+$/.test(x))
          if (numIdx >= 0) {
            leg = partes[numIdx]
            nombre = partes.filter((_, i) => i !== numIdx).join(' ')
          }
        }
        nombre = normalizarNombre(nombre)
        const k = clave(nombre)
        out.push({ nombre, legajo: leg, repetido: vistos.has(k) || Boolean(existe(nombre)) })
        vistos.add(k)
      })
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, operarios])

  async function importarMasivo() {
    if (!repo) return
    const nuevos = parseados.filter((p) => !p.repetido)
    const ahora = Date.now()
    await repo.guardarOperarios(nuevos.map((p) => ({ id: nuevoId(), nombre: p.nombre, legajo: p.legajo, activo: true, creado: ahora })))
    toast(`${nuevos.length} operarios agregados`)
    setTexto('')
    setMasivo(false)
  }

  const activos = operarios.filter((o) => o.activo).length

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="panel min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:p-5">
          <div className="mr-auto">
            <h2 className="display text-[18px] font-semibold">Operarios</h2>
            <p className="text-[13px] text-ink-2">
              {n0(activos)} trabajando · {n0(operarios.length - activos)} de baja. Para corregir un nombre, legajo o sector, tocá Editar en su tarjeta.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3 sm:px-5">
          <label className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
            <input className="field py-2 pl-9" placeholder="Buscar por nombre o legajo" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <Segmentado
            nombre="filtro-op"
            valor={filtro}
            onChange={setFiltro}
            opciones={[
              { valor: 'activos', label: 'Trabajando' },
              { valor: 'inactivos', label: 'De baja' },
              { valor: 'todos', label: 'Todos' },
            ]}
          />
        </div>

        <NombresSueltos q={q} />
        {lista.length === 0 ? (
          <p className="p-8 text-center text-[14px] text-ink-2">{operarios.length ? (filtro !== 'todos' ? 'Nadie con ese nombre acá. Probá en "Todos".' : 'Nadie con ese nombre.') : 'Todavía no hay operarios. Agregalos a la derecha (uno o pegando la lista completa).'}</p>
        ) : (
          <>
          <datalist id="lista-sectores">
            {[...new Set(operarios.map((x) => x.sector).filter(Boolean))].map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
          <ul className="grid sm:grid-cols-2 2xl:grid-cols-3">
            {lista.slice(0, limite).map((o) => (
              <TarjetaOperario
                key={o.id}
                o={o}
                dias={(diasPorOperario.prod.get(o.id) ?? 0) + (diasPorOperario.prod.get(`n:${clave(o.nombre)}`) ?? 0)}
                total={(diasPorOperario.tot.get(o.id) ?? 0) + (diasPorOperario.tot.get(`n:${clave(o.nombre)}`) ?? 0)}
              />
            ))}
          </ul>
          </>
        )}
        {lista.length > limite && (
          <div className="border-t border-line p-3 text-center">
            <button className="btn btn-ghost" onClick={() => setLimite((l) => l + 120)}>
              Mostrar más ({lista.length - limite} restantes)
            </button>
          </div>
        )}
      </section>

      <div className="space-y-6">
        <section className="panel p-5">
          <h3 className="display mb-3 text-[16px] font-semibold">Agregar uno</h3>
          <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-2">
            <input
              className="field"
              placeholder="Nombre y apellido"
              value={nuevo}
              onChange={(e) => (setNuevo(e.target.value), setPropuesto(null))}
              onKeyDown={(e) => e.key === 'Enter' && agregarUno()}
            />
            <input className="field" placeholder="Legajo" value={legajo} onChange={(e) => setLegajo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && agregarUno()} />
          </div>
          <button className="btn btn-primary mt-3 w-full" onClick={agregarUno} disabled={nuevo.trim().length < 2}>
            <Plus className="size-4" /> Agregar operario
          </button>
          <Confirmacion abierto={propuesto != null} onSi={confirmarUno} onNo={() => setPropuesto(null)} si="Sí, agregarlo" no="Cancelar">
            ¿Querés agregar a un nuevo operario llamado <b>{propuesto ? normalizarNombre(propuesto) : ''}</b>
            {legajo ? ` (legajo ${legajo})` : ''}?
          </Confirmacion>
        </section>

        <section className="panel p-5">
          <button className="flex w-full items-center gap-2 text-left" onClick={() => setMasivo((v) => !v)} aria-expanded={masivo}>
            <ListPlus className="size-4 text-copper" />
            <h3 className="display flex-1 text-[16px] font-semibold">Pegar la lista completa</h3>
            <ChevronDown className={`size-4 text-ink-3 transition-transform ${masivo ? 'rotate-180' : ''}`} />
          </button>
          <p className="mt-1 text-[13px] text-ink-2">Para cargar los ~250 de una vez: copiá la columna de nombres de un Excel y pegala.</p>
          <AnimatePresence initial={false}>
            {masivo && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <textarea
                  className="field mt-3 h-40 resize-y font-mono text-[13px]"
                  placeholder={'Un operario por línea. Ej.:\nMarta Gómez\n1043; Julio Ruiz\nCarla Paz, 1077'}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                />
                {parseados.length > 0 && (
                  <p className="mt-2 text-[13px] text-ink-2">
                    <b className="text-ink">{parseados.filter((p) => !p.repetido).length}</b> nuevos
                    {parseados.some((p) => p.repetido) && <> · {parseados.filter((p) => p.repetido).length} ya existen o están repetidos (se saltean)</>}
                  </p>
                )}
                <button className="btn btn-primary mt-3 w-full" onClick={importarMasivo} disabled={!parseados.some((p) => !p.repetido)}>
                  <Upload className="size-4" /> Agregar {parseados.filter((p) => !p.repetido).length || ''} operarios
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  )
}

function TarjetaOperario({ o, dias, total }: { o: Operario; dias: number; total: number }) {
  const { repo } = useDatos()
  const toast = useToast()
  const base = { nombre: o.nombre, leg: o.legajo ?? '', sector: o.sector ?? '', activo: o.activo, productivo: o.productivo !== false }
  const [d, setD] = useState(base)
  const [editando, setEditando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  useEffect(() => {
    if (!editando) setD(base)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o.nombre, o.legajo, o.sector, o.activo, o.productivo])
  const nombreNuevo = normalizarNombre(d.nombre)
  const cambios = difs([
    ['Nombre', o.nombre, nombreNuevo],
    ['Legajo', o.legajo ?? '', d.leg.trim()],
    ['Sector', o.sector ?? '', d.sector.trim()],
    ['¿Sigue trabajando?', o.activo ? 'Sí' : 'De baja', d.activo ? 'Sí' : 'De baja'],
    ['¿Entra en el promedio?', o.productivo !== false ? 'Sí' : 'No', d.productivo ? 'Sí' : 'No'],
  ])

  const guardar = () => {
    if (d.nombre.trim().length < 2) {
      toast('El operario tiene que tener nombre', 'warn')
      return
    }
    if (!cambios.length) {
      setEditando(false)
      toast('No cambiaste nada', 'info')
      return
    }
    setConfirmando(true)
  }
  const cancelar = () => {
    setD(base)
    setEditando(false)
    setConfirmando(false)
  }
  const confirmar = async () => {
    await repo?.guardarOperario({ ...o, nombre: nombreNuevo, legajo: d.leg.trim() || undefined, sector: d.sector.trim() || undefined, activo: d.activo, productivo: d.productivo })
    setConfirmando(false)
    setEditando(false)
    toast('Operario actualizado (queda una copia de cómo estaba)')
  }

  const bloq = !editando
  const campo = editando
    ? 'border-line bg-paper outline-none focus:border-copper'
    : 'cursor-default border-transparent bg-transparent outline-none'

  return (
    <li className={`border-b border-line p-4 sm:border-r ${d.activo ? '' : 'bg-paper/60'} ${editando ? 'bg-copper/[0.06]' : ''}`}>
      <div className="flex items-center gap-2">
        <input
          className={`min-w-0 flex-1 rounded-md border px-1.5 py-1 text-[15px] font-semibold ${campo}`}
          value={d.nombre}
          readOnly={bloq}
          tabIndex={bloq ? -1 : undefined}
          onChange={(e) => setD({ ...d, nombre: e.target.value })}
          aria-label="Nombre"
        />
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${d.activo ? 'bg-ok/12 text-ok' : 'bg-line text-ink-2'}`}>
          {d.activo ? 'Trabajando' : 'De baja'}
        </span>
      </div>
      <div className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5 px-1.5 text-[12.5px] text-ink-3">
        <span>Legajo</span>
        <input
          className={`w-full rounded border px-1 py-0.5 text-ink-2 num ${campo}`}
          value={d.leg}
          readOnly={bloq}
          tabIndex={bloq ? -1 : undefined}
          placeholder={bloq ? 'sin legajo' : 'sin legajo (escribilo acá)'}
          onChange={(e) => setD({ ...d, leg: e.target.value })}
          aria-label="Legajo"
        />
        <span>Sector</span>
        <input
          className={`w-full rounded border px-1 py-0.5 text-ink-2 ${campo}`}
          value={d.sector}
          readOnly={bloq}
          tabIndex={bloq ? -1 : undefined}
          placeholder={bloq ? 'sin sector' : 'sin sector (escribilo acá)'}
          onChange={(e) => setD({ ...d, sector: e.target.value })}
          aria-label="Sector"
          list="lista-sectores"
        />
      </div>
      <div className="mt-3 space-y-2 rounded-lg bg-paper p-2.5">
        <SiNo
          pregunta="¿Sigue trabajando?"
          valor={d.activo}
          disabled={bloq}
          onChange={(v) => setD({ ...d, activo: v })}
          si="Sí"
          no="De baja"
          ayuda={
            <>
              <p><b>Sí</b>: aparece en la lista para cargar el día y en Asistencia y producción.</p>
              <p><b>De baja</b>: se fue o ya no trabaja. Deja de aparecer para cargar, pero <b>todo lo que ya tiene cargado se conserva</b> (promedios, faltas, Excel).</p>
            </>
          }
        />
        <SiNo
          pregunta="¿Entra en el promedio?"
          valor={d.productivo}
          disabled={bloq}
          onChange={(v) => setD({ ...d, productivo: v })}
          ayuda={
            <>
              <p>Define si sus % se usan para sacar el <b>promedio del mes</b> de la planilla.</p>
              <p>Poné <b>No</b> para encargados, ayudantes o gente que no hace piezas medibles: igual se le cargan las faltas y los días, pero no bajan (ni suben) el promedio.</p>
              <p>Es lo que en el Excel se hacía dejando a alguien afuera del rango del promedio.</p>
            </>
          }
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[12.5px] text-ink-3">
        <span className="num">
          {total} {total === 1 ? 'día cargado' : 'días cargados'}
          {total !== dias && ` · ${dias} con producción`}
        </span>
        <BotonesEdicion editando={editando} onEditar={() => setEditando(true)} onGuardar={guardar} onCancelar={cancelar} />
      </div>
      {!editando && <p className="mt-1 px-1 text-[11.5px] text-ink-3">Para que no se pierda su historial, no se borra: se da de baja.</p>}

      <DialogoConfirmar abierto={confirmando} onSi={confirmar} onNo={() => setConfirmando(false)}>
        <p>
          Vas a cambiar los datos de <b className="text-ink">{o.nombre}</b>:
        </p>
        <ListaCambios cambios={cambios} />
        <p className="mt-3 text-[13px]">Lo ya cargado se conserva. Queda una copia de cómo estaba.</p>
      </DialogoConfirmar>
    </li>
  )
}

/** Nombres que aparecen en registros pero no tienen ficha de operario (ej. se escribió mal, o se borró la ficha). */
function NombresSueltos({ q }: { q: string }) {
  const { repo, operarios, registros } = useDatos()
  const toast = useToast()
  const sueltos = useMemo(() => {
    const ids = new Set(operarios.map((o) => o.id))
    const nombres = new Set(operarios.map((o) => clave(o.nombre)))
    const m = new Map<string, { nombre: string; regs: Registro[] }>()
    for (const r of registros) {
      if (r.operarioId && ids.has(r.operarioId)) continue
      if (!r.operarioId && nombres.has(clave(r.operario))) continue
      const k = clave(r.operario)
      const x = m.get(k) ?? { nombre: r.operario, regs: [] }
      x.regs.push(r)
      m.set(k, x)
    }
    return [...m.values()].filter((x) => !q || clave(x.nombre).includes(clave(q)))
  }, [operarios, registros, q])
  if (!sueltos.length) return null
  return (
    <div className="border-b border-line bg-warn/[0.07] px-4 py-3 sm:px-5">
      <p className="flex items-center gap-1 text-[13.5px] font-semibold">
        Nombres cargados que no están en la lista ({sueltos.length})
        <Ayuda titulo="¿Qué es esto?">
          <p>Son nombres que tienen días cargados pero no tienen su ficha de operario. Pasa si se borró la ficha o si al cargar se escribió un nombre a mano.</p>
          <p><b>Agregar a la lista</b>: le crea la ficha y quedan sus días.</p>
          <p><b>Pasar sus días a…</b>: si el nombre estaba mal escrito, los días pasan a la persona correcta. No se borra nada.</p>
        </Ayuda>
      </p>
      <ul className="mt-2 space-y-2">
        {sueltos.map((x) => (
          <li key={x.nombre} className="flex flex-wrap items-center gap-2 rounded-lg bg-surface p-2.5 ring-1 ring-line">
            <span className="mr-auto text-[14px] font-medium">
              {x.nombre} <span className="text-[12.5px] font-normal text-ink-3 num">· {x.regs.length} {x.regs.length === 1 ? 'día' : 'días'}</span>
            </span>
            <button
              className="btn btn-secondary py-1.5"
              onClick={async () => {
                if (!repo) return
                const id = nuevoId()
                await repo.guardarOperario({ id, nombre: normalizarNombre(x.nombre), activo: true, creado: Date.now() })
                await repo.guardarRegistros(x.regs.map((r) => ({ ...r, operarioId: id })))
                toast(`${normalizarNombre(x.nombre)} agregado a la lista`)
              }}
            >
              <Plus className="size-3.5" /> Agregar a la lista
            </button>
            <select
              className="field w-auto py-1.5 text-[13px]"
              value=""
              aria-label={`Pasar los días de ${x.nombre} a otro operario`}
              onChange={async (e) => {
                const o = operarios.find((y) => y.id === e.target.value)
                if (!o || !repo) return
                await repo.guardarRegistros(x.regs.map((r) => ({ ...r, operario: o.nombre, operarioId: o.id })))
                toast(`Los ${x.regs.length} días de ${x.nombre} pasaron a ${o.nombre}`)
              }}
            >
              <option value="">Era un error: pasar sus días a…</option>
              {operarios.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nombre}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ═════════════ JORNADA, PLATA, LISTAS ═════════════ */
function Jornada() {
  const { settings, repo } = useDatos()
  const toast = useToast()
  const [s, setS] = useState<Settings>(settings)
  const [editando, setEditando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  // Mientras se edita, lo que llega de afuera no pisa lo que se está escribiendo
  useEffect(() => {
    if (!editando) setS(settings)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings])
  const upd = (f: (x: Settings) => Settings) => setS(f)
  const hayCambios = JSON.stringify(s) !== JSON.stringify(settings)

  const guardar = () => {
    if (!hayCambios) {
      setEditando(false)
      toast('No cambiaste nada', 'info')
      return
    }
    setConfirmando(true)
  }
  const cancelar = () => {
    setS(settings)
    setEditando(false)
    setConfirmando(false)
  }
  const confirmar = async () => {
    if (!repo) return
    // jornada = horas de presencia del horario habitual
    const conJornada = { ...s, jornadaHoras: minutosPresente(s.turnoEntrada, s.turnoSalida) / 60 || s.jornadaHoras }
    await repo.guardarSettings(conJornada)
    setConfirmando(false)
    setEditando(false)
    toast('Guardado (queda una copia de cómo estaba)')
  }
  const presente = minutosPresente(s.turnoEntrada, s.turnoSalida)
  const netas = horasNetasJornada({ jornadaHoras: presente / 60, descansos: s.descansos })

  return (
    <div>
      <div className={`mb-5 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${editando ? 'border-copper/40 bg-copper/[0.07]' : 'border-line bg-surface'}`}>
        <p className="mr-auto min-w-0 flex-1 text-[13.5px] text-ink-2">
          {editando ? (
            <>
              <b className="text-ink">Estás editando.</b> Cambiá lo que haga falta y tocá <b>Guardar</b>: te pregunta si estás seguro antes de cambiar nada.
            </>
          ) : (
            <>
              <Lock className="mr-1.5 inline size-4 align-text-bottom text-ink-3" />
              Esta información está <b className="text-ink">bloqueada</b> para que no se cambie sin querer. Tocá <b>Editar</b> para modificarla.
            </>
          )}
        </p>
        <BotonesEdicion editando={editando} onEditar={() => setEditando(true)} onGuardar={guardar} onCancelar={cancelar} />
      </div>
      <DialogoConfirmar abierto={confirmando} onSi={confirmar} onNo={() => setConfirmando(false)}>
        <p>Vas a cambiar los datos fijos de la jornada (horario, descansos, metas o listas).</p>
        <p className="mt-2">Se aplica a lo que se cargue de ahora en adelante. Queda una copia de cómo estaba.</p>
      </DialogoConfirmar>
    <div className="grid gap-6 lg:grid-cols-2">
      <motion.section variants={aparecer} initial="hidden" animate="show" custom={0} className="panel p-5">
        <h2 className="display mb-1 text-[18px] font-semibold">Horario habitual</h2>
        <p className="mb-4 text-[13px] text-ink-2">Es el que aparece por defecto en “Cargar día”. Cada registro se puede cambiar.</p>
        <div className="grid grid-cols-2 gap-4">
          <Campo label="Entrada">{(i) => <TimeField id={i} disabled={!editando} value={s.turnoEntrada} onChange={(v) => upd((x) => ({ ...x, turnoEntrada: v }))} />}</Campo>
          <Campo label="Salida">{(i) => <TimeField id={i} disabled={!editando} value={s.turnoSalida} onChange={(v) => upd((x) => ({ ...x, turnoSalida: v }))} />}</Campo>
        </div>
        <div className="mt-3 rounded-xl bg-paper px-4 py-3 text-[13.5px]">
          Presente <b className="num">{duracion(presente)}</b> − descansos <b className="num">{duracion(s.descansos.reduce((a, d) => a + d.minutos, 0))}</b> ={' '}
          <b className="num text-copper">{n1(netas)} h productivas</b>
        </div>
        <div className="mt-4">
          <SiNo
            pregunta="¿Se trabaja los sábados?"
            valor={s.trabajaSabado}
            disabled={!editando}
            onChange={(v) => upd((x) => ({ ...x, trabajaSabado: v }))}
            ayuda={<p>Si es <b>Sí</b>, los sábados aparecen en Asistencia y producción como día de trabajo y el planificador los cuenta.</p>}
          />
        </div>

        <div className="mt-6">
          <div className="mb-2 grid grid-cols-[minmax(0,1fr)_120px_84px_32px] gap-2 px-0.5">
            <span className="plate">Descanso</span>
            <span className="plate">Hora</span>
            <span className="plate">Min</span>
          </div>
          <AnimatePresence initial={false}>
            {s.descansos.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-2 grid grid-cols-[minmax(0,1fr)_120px_84px_32px] items-center gap-2">
                <input
                  className={`field ${editando ? '' : 'cursor-default bg-transparent'}`}
                  value={d.nombre}
                  readOnly={!editando}
                  tabIndex={!editando ? -1 : undefined}
                  aria-label="Nombre del descanso"
                  onChange={(e) => upd((x) => ({ ...x, descansos: x.descansos.map((y, j) => (j === i ? { ...y, nombre: e.target.value } : y)) }))}
                />
                <TimeField disabled={!editando} value={d.hora} onChange={(v) => upd((x) => ({ ...x, descansos: x.descansos.map((y, j) => (j === i ? { ...y, hora: v } : y)) }))} />
                <NumInput disabled={!editando} value={d.minutos} onChange={(v) => upd((x) => ({ ...x, descansos: x.descansos.map((y, j) => (j === i ? { ...y, minutos: Number(v) || 0 } : y)) }))} />
                {editando ? (
                  <button type="button" className="btn btn-ghost px-1.5" aria-label="Quitar" onClick={() => upd((x) => ({ ...x, descansos: x.descansos.filter((_, j) => j !== i) }))}>
                    <X className="size-4" />
                  </button>
                ) : (
                  <span />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {editando && (
            <button type="button" className="btn btn-secondary mt-1" onClick={() => upd((x) => ({ ...x, descansos: [...x.descansos, { id: nuevoId(), nombre: 'Pausa', minutos: 10, hora: '10:00' }] }))}>
              <Plus className="size-4" /> Agregar descanso
            </button>
          )}
        </div>
      </motion.section>

      <div className="space-y-6">
        <motion.section variants={aparecer} initial="hidden" animate="show" custom={1} className="panel p-5">
          <h2 className="display mb-4 text-[18px] font-semibold">Plata y meta</h2>
          <div className="grid grid-cols-2 gap-4">
            <Campo label="Costo por hora" ayuda={<p>Opcional. Cuánto cuesta una hora de trabajo (sueldo + máquina). Con este dato el Dashboard muestra cuánta plata se pierde por el tiempo perdido.</p>} hint="Mano de obra + máquina. Convierte minutos perdidos en $." className="col-span-2">
              {(i) => <NumInput id={i} disabled={!editando} value={s.costoHora} onChange={(v) => upd((x) => ({ ...x, costoHora: Number(v) || 0 }))} suffix={s.moneda} />}
            </Campo>
            <Campo
              label="Meta: alcanzó desde"
              ayuda={
                <>
                  <p>Desde qué % un día cuenta como <b>alcanzó</b> (verde). Por debajo, <b>no alcanzó</b> (rojo).</p>
                  <p>Hoy está en 95 %: si hizo 95 % o más de lo esperado, alcanzó.</p>
                </>
              }
            >{(i) => <NumInput id={i} disabled={!editando} value={s.umbralVerde} onChange={(v) => upd((x) => ({ ...x, umbralVerde: Number(v) || 0 }))} suffix="%" />}</Campo>
            <Campo
              label="Amarillo (cerca) desde"
              ayuda={
                <>
                  <p>Opcional: un color intermedio para "cerca de la meta".</p>
                  <p>Si es <b>igual a la meta</b> (como ahora), hay sólo dos resultados: alcanzó o no alcanzó.</p>
                </>
              }
            >
              {(i) => <NumInput id={i} disabled={!editando} value={s.umbralAmarillo} onChange={(v) => upd((x) => ({ ...x, umbralAmarillo: Number(v) || 0 }))} suffix="%" />}
            </Campo>
          </div>
        </motion.section>

        <motion.section variants={aparecer} initial="hidden" animate="show" custom={2} className="panel space-y-5 p-5">
          <h2 className="display text-[18px] font-semibold">Listas</h2>
          <Etiquetas titulo="Motivos de parada" items={s.motivosParada} bloqueado={!editando} onChange={(v) => upd((x) => ({ ...x, motivosParada: v }))} />
          <Etiquetas titulo="Tipos de falla (piezas falladas)" items={s.tiposFalla ?? []} bloqueado={!editando} onChange={(v) => upd((x) => ({ ...x, tiposFalla: v }))} />
          <Etiquetas titulo="Motivos de falta" items={s.motivosAusencia} bloqueado={!editando} onChange={(v) => upd((x) => ({ ...x, motivosAusencia: v }))} />
          <Etiquetas titulo="Puestos / máquinas" items={s.puestos} bloqueado={!editando} onChange={(v) => upd((x) => ({ ...x, puestos: v }))} />
        </motion.section>
      </div>

      <Categorias s={s} upd={upd} bloqueado={!editando} />
    </div>
      {editando && (
        <div className="sticky bottom-20 z-20 mt-5 flex flex-wrap items-center justify-end gap-2 rounded-xl border border-copper/40 bg-surface/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
          <span className="mr-auto text-[13px] text-ink-2">¿Terminaste de editar la jornada?</span>
          <BotonesEdicion editando={editando} onEditar={() => setEditando(true)} onGuardar={guardar} onCancelar={cancelar} />
        </div>
      )}
    </div>
  )
}

/* ─── Categorías del día (los colores de la planilla) ─── */

/** Colores para elegir. Los que ya usa una categoría se ven pero no se pueden elegir. */
const PALETA = [
  '#FF9900', '#FFC000', '#FFCC99', '#92D050', '#00B050', '#CCFFCC',
  '#00B0F0', '#99CCFF', '#0070C0', '#002060', '#7030A0', '#FF66CC',
  '#C00000', '#996633', '#808000', '#666666', '#000000', '#E6B8B7',
]
const FIJAS = ['produccion', 'falta', 'otro']
const slugCat = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')

function Paleta({ valor, usados, onChange }: { valor: string; usados: Map<string, string>; onChange: (c: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Color" className="grid grid-cols-9 gap-1.5 sm:grid-cols-[repeat(18,minmax(0,1fr))]">
      {PALETA.map((c) => {
        const quien = usados.get(c.toUpperCase())
        const sel = valor.toUpperCase() === c.toUpperCase()
        const bloqueado = !!quien && !sel
        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={sel}
            aria-label={bloqueado ? `${c}: ya lo usa ${quien}` : c}
            title={bloqueado ? `Ya lo usa "${quien}"` : 'Elegir este color'}
            disabled={bloqueado}
            onClick={() => onChange(c)}
            className={`relative grid aspect-square min-w-7 place-items-center rounded-md ring-1 ring-line transition-transform ${sel ? 'scale-110 ring-2 ring-ink' : bloqueado ? 'cursor-not-allowed opacity-35' : 'hover:scale-110'}`}
            style={{ background: c }}
          >
            {bloqueado && <Lock className="size-3" style={{ color: textoSobreFondo(c) }} />}
          </button>
        )
      })}
    </div>
  )
}
const textoSobreFondo = (c: string) => {
  const h = c.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.6 ? '#1C1A17' : '#FFFFFF'
}

function Categorias({ s, upd, bloqueado }: { s: Settings; upd: (f: (x: Settings) => Settings) => void; bloqueado?: boolean }) {
  const { registros, repo } = useDatos()
  const toast = useToast()
  const propias = s.categoriasPropias ?? []
  const textos = s.textosEstados ?? {}
  // Días cargados con cada categoría
  const usoPorEstado = useMemo(() => {
    const m = new Map<string, number>()
    registros.forEach((r) => {
      const e = estadoDeRegistro(r)
      m.set(e, (m.get(e) ?? 0) + 1)
    })
    return m
  }, [registros])
  const usados = useMemo(() => {
    const m = new Map<string, string>()
    ESTADOS_BASE.forEach((e) => m.set(e.color.toUpperCase(), textos[e.id]?.nombre || e.nombre))
    propias.forEach((c) => m.set(c.color.toUpperCase(), c.nombre))
    return m
  }, [propias, textos])

  // Días que vinieron del Excel como "Otro" con el mismo color que una categoría propia (ej.: naranja → Improductivo)
  const otrosDeColor = useMemo(
    () =>
      propias
        .map((c) => ({ c, regs: registros.filter((x) => estadoDeRegistro(x) === 'otro' && x.colorOriginal?.toUpperCase() === c.color.toUpperCase()) }))
        .filter((x) => x.regs.length > 0),
    [propias, registros],
  )
  const [pasando, setPasando] = useState(false)
  async function pasarA(c: CategoriaPropia, regs: Registro[]) {
    if (!repo) return
    setPasando(true)
    try {
      const ahora = Date.now()
      // Se modifica, no se borra: antes de cambiar cada día queda guardada una copia (Cambios anteriores)
      await repo.guardarRegistros(regs.map((x) => ({ ...x, estadoDia: c.id, notas: `${x.notas ? `${x.notas} · ` : ''}Pasado de "Otro" a "${c.nombre}" por el color`, actualizado: ahora })))
      toast(`Listo: ${regs.length} días pasaron a "${c.nombre}"`)
    } catch (e) {
      console.error(e)
      toast('No se pudo guardar. Revisá la conexión.', 'warn')
    } finally {
      setPasando(false)
    }
  }

  const setTexto = (id: string, c: { nombre?: string; explica?: string; activa?: boolean }) =>
    upd((x) => ({ ...x, textosEstados: { ...(x.textosEstados ?? {}), [id]: { ...(x.textosEstados?.[id] ?? {}), ...c } } }))
  const setPropia = (id: string, c: Partial<CategoriaPropia>) =>
    upd((x) => ({ ...x, categoriasPropias: (x.categoriasPropias ?? []).map((p) => (p.id === id ? { ...p, ...c } : p)) }))

  const [nueva, setNueva] = useState({ nombre: '', explica: '', color: '', falta: false, conPct: false })
  const [colorDe, setColorDe] = useState<string | null>(null)
  const nombres = new Set([...ESTADOS_BASE.map((e) => clave(textos[e.id]?.nombre || e.nombre)), ...propias.map((c) => clave(c.nombre))])
  const repetido = nueva.nombre.trim() !== '' && nombres.has(clave(nueva.nombre))
  const puedeAgregar = nueva.nombre.trim() !== '' && nueva.color !== '' && !repetido && !usados.has(nueva.color.toUpperCase())

  function agregar() {
    if (!puedeAgregar) return
    let id = slugCat(nueva.nombre) || 'categoria'
    const ids = new Set([...ESTADOS_BASE.map((e) => e.id), ...propias.map((c) => c.id)])
    while (ids.has(id)) id = `${id}_2`
    const cat: CategoriaPropia = {
      id,
      nombre: nueva.nombre.trim(),
      explica: nueva.explica.trim() || (nueva.conPct ? 'No es falta. Se le puede cargar el % del día si se tiene.' : 'No es falta y no cuenta para el promedio.'),
      color: nueva.color,
      falta: false,
      conPct: nueva.conPct,
      activa: true,
    }
    upd((x) => ({ ...x, categoriasPropias: [...(x.categoriasPropias ?? []), cat] }))
    setNueva({ nombre: '', explica: '', color: '', falta: false, conPct: false })
    toast(`Categoría "${cat.nombre}" agregada`)
  }

  const filas = [
    ...ESTADOS_BASE.filter((e) => e.id !== 'otro').map((e) => ({
      id: e.id,
      color: e.color,
      nombre: textos[e.id]?.nombre ?? e.nombre,
      nombreBase: e.nombre,
      explica: textos[e.id]?.explica ?? e.explica,
      explicaBase: e.explica,
      falta: e.falta,
      conPct: e.conPct,
      activa: FIJAS.includes(e.id) ? true : textos[e.id]?.activa !== false,
      propia: false,
    })),
    ...propias.map((c) => ({ id: c.id, color: c.color, nombre: c.nombre, nombreBase: c.nombre, explica: c.explica, explicaBase: '', falta: c.falta, conPct: c.conPct, activa: c.activa, propia: true })),
  ]

  return (
    <motion.section variants={aparecer} initial="hidden" animate="show" custom={3} className="panel p-5 lg:col-span-2">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <Palette className="size-4.5 text-copper" />
        <h2 className="display text-[18px] font-semibold">Categorías del día (colores)</h2>
        <Ayuda titulo="Categorías del día">
          <p>Son los colores de la planilla: cómo fue el día de cada persona (produjo, faltó, vacaciones…).</p>
          <p>Se les puede cambiar el <b>nombre</b> y la <b>explicación</b>. Las de la planilla mantienen su color porque ya hay días cargados con ellos.</p>
          <p>Para una categoría nueva se elige un color de la paleta. Los colores que ya usa otra categoría aparecen con un candado: no se pueden repetir, así nunca se confunden en la planilla.</p>
          <p>Las categorías <b>no se borran</b> (hay días cargados con ellas). Si ya no se usan, se pone <b>¿Se usa? No</b> y dejan de aparecer al cargar; los días viejos siguen igual.</p>
        </Ayuda>
      </div>
      <p className="mb-4 text-[13px] text-ink-2">Lo que se cambia acá aparece en Cargar día, Asistencia, la planilla impresa y el Excel.</p>
      {otrosDeColor.map(({ c, regs }) => (
        <div key={c.id} className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-copper/40 bg-copper/[0.07] p-3 text-[13.5px]">
          <span className="h-6 w-8 shrink-0 rounded-[4px] ring-1 ring-line" style={{ background: c.color }} />
          <span className="min-w-0 flex-1">
            Hay <b className="num">{regs.length} días</b> que vinieron del Excel con este mismo color y hoy figuran como <b>"Otro (sin leyenda)"</b>. ¿Son <b>{c.nombre}</b>?
            <span className="block text-[12px] text-ink-3">No se borra nada: de cada día queda una copia de cómo estaba, y se puede volver atrás desde Historial.</span>
          </span>
          <button className="btn btn-primary py-2" disabled={pasando} onClick={() => pasarA(c, regs)}>
            {pasando ? 'Guardando…' : `Sí, pasarlos a ${c.nombre}`}
          </button>
        </div>
      ))}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-[13.5px]">
          <thead>
            <tr className="plate border-b border-line text-left">
              <th className="w-16 py-2 pr-3 font-normal">Color</th>
              <th className="w-56 py-2 pr-3 font-normal">Nombre</th>
              <th className="py-2 pr-3 font-normal">Qué significa</th>
              <th className="w-40 py-2 pr-3 font-normal">Cómo cuenta</th>
              <th className="w-24 py-2 pr-3 text-right font-normal">Días</th>
              <th className="w-28 py-2 font-normal">¿Se usa?</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filas.map((f) => (
              <tr key={f.id} className={f.activa ? '' : 'opacity-55'}>
                <td className="py-2 pr-3 align-top">
                  {f.propia ? (
                    <button
                      type="button"
                      disabled={bloqueado}
                      className={`grid h-8 w-11 place-items-center rounded-md ring-1 ring-line ${bloqueado ? 'cursor-default' : 'hover:ring-2 hover:ring-copper'}`}
                      style={{ background: f.color }}
                      onClick={() => setColorDe(colorDe === f.id ? null : f.id)}
                      title={bloqueado ? 'Tocá Editar arriba para cambiar el color' : 'Cambiar el color'}
                      aria-label={`Cambiar el color de ${f.nombre}`}
                    >
                      {!bloqueado && <Palette className="size-3.5" style={{ color: textoSobreFondo(f.color) }} />}
                    </button>
                  ) : (
                    <span className="grid h-8 w-11 place-items-center rounded-md ring-1 ring-line" style={{ background: f.id === 'produccion' ? 'var(--surface)' : f.color }} title="Color de la planilla: queda fijo">
                      <Lock className="size-3" style={{ color: f.id === 'produccion' ? 'var(--ink-3)' : textoSobreFondo(f.color) }} />
                    </span>
                  )}
                </td>
                <td className="py-2 pr-3 align-top">
                  <input
                    className={`field py-1.5 ${bloqueado ? 'cursor-default border-transparent bg-transparent' : ''}`}
                    value={f.nombre}
                    readOnly={bloqueado}
                    tabIndex={bloqueado ? -1 : undefined}
                    placeholder={f.nombreBase}
                    aria-label={`Nombre de ${f.nombreBase}`}
                    onChange={(e) => (f.propia ? setPropia(f.id, { nombre: e.target.value }) : setTexto(f.id, { nombre: e.target.value }))}
                  />
                  {!bloqueado && colorDe === f.id && (
                    <div className="mt-2 rounded-lg border border-line bg-paper p-2">
                      <Paleta
                        valor={f.color}
                        usados={usados}
                        onChange={(c) => {
                          setPropia(f.id, { color: c })
                          setColorDe(null)
                        }}
                      />
                    </div>
                  )}
                </td>
                <td className="py-2 pr-3 align-top">
                  <textarea
                    rows={2}
                    className={`field resize-y py-1.5 text-[13px] leading-snug ${bloqueado ? 'cursor-default resize-none border-transparent bg-transparent' : ''}`}
                    value={f.explica}
                    readOnly={bloqueado}
                    tabIndex={bloqueado ? -1 : undefined}
                    placeholder={f.explicaBase}
                    aria-label={`Qué significa ${f.nombreBase}`}
                    onChange={(e) => (f.propia ? setPropia(f.id, { explica: e.target.value }) : setTexto(f.id, { explica: e.target.value }))}
                  />
                </td>
                <td className="py-2 pr-3 align-top text-[12.5px]">
                  {f.id === 'produccion' ? (
                    <span className="text-ok">Lleva el %</span>
                  ) : f.falta ? (
                    <span className="font-semibold text-bad">Cuenta como falta</span>
                  ) : f.conPct ? (
                    <span>No es falta · % opcional</span>
                  ) : (
                    <span className="text-ink-2">No es falta · sin %</span>
                  )}
                </td>
                <td className="py-2 pr-3 text-right align-top text-ink-2 num">{n0(usoPorEstado.get(f.id) ?? 0)}</td>
                <td className="py-2 align-top">
                  {FIJAS.includes(f.id) ? (
                    <span className="text-[12px] text-ink-3">Siempre</span>
                  ) : (
                    <div role="radiogroup" aria-label={`¿Se usa ${f.nombre || f.nombreBase}?`} className={`inline-flex rounded-lg border border-line bg-paper p-0.5 text-[12.5px] font-semibold ${bloqueado ? 'opacity-70' : ''}`}>
                      {[true, false].map((v) => (
                        <button
                          key={String(v)}
                          type="button"
                          role="radio"
                          disabled={bloqueado}
                          aria-checked={f.activa === v}
                          onClick={() => (f.propia ? setPropia(f.id, { activa: v }) : setTexto(f.id, { activa: v }))}
                          className={`rounded-md px-2.5 py-1 disabled:cursor-default ${f.activa === v ? 'bg-ink text-paper' : 'text-ink-3'}`}
                        >
                          {v ? 'Sí' : 'No'}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!bloqueado && (
      <div className="mt-5 rounded-xl border border-dashed border-ink-3/40 bg-paper/60 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-[15px] font-semibold">
          <Plus className="size-4 text-copper" /> Agregar una categoría
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo label="Nombre" error={repetido ? 'Ya hay una categoría con ese nombre' : null}>
            {(i) => <input id={i} className="field" placeholder="Ej.: Capacitación" value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} />}
          </Campo>
          <Campo label="Qué significa (opcional)">
            {(i) => <input id={i} className="field" placeholder="Una frase para la leyenda" value={nueva.explica} onChange={(e) => setNueva({ ...nueva, explica: e.target.value })} />}
          </Campo>
        </div>
        <div className="mt-3">
          <span className="plate mb-1.5 block">Color {nueva.color ? '' : '(elegí uno)'}</span>
          <Paleta valor={nueva.color} usados={usados} onChange={(c) => setNueva({ ...nueva, color: c })} />
          <p className="mt-1.5 text-[12px] text-ink-3">Con candado: ese color ya lo usa otra categoría.</p>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <p className="self-center text-[12.5px] text-ink-2">
            Las categorías nuevas <b>no cuentan como falta</b>. Para distintos tipos de falta (con aviso, médico…) se usan los <b>Motivos de falta</b> de la lista de arriba.
          </p>
          <div className="rounded-lg border border-line bg-surface p-2.5">
            <SiNo
              pregunta="¿Se le puede cargar el %?"
              valor={nueva.conPct}
              onChange={(v) => setNueva({ ...nueva, conPct: v })}
              ayuda={<p>Sí = como "Problemas al fabricar": trabajó y, si se tiene el %, cuenta para el promedio. No = es un día sin %.</p>}
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {nueva.nombre.trim() && nueva.color && (
            <span className="inline-flex items-center gap-2 text-[13px] text-ink-2">
              Así se va a ver:
              <span className="rounded-[4px] px-2 py-1 text-[12px] font-semibold ring-1 ring-line" style={{ background: nueva.color, color: textoSobreFondo(nueva.color) }}>
                {nueva.nombre.trim()}
              </span>
            </span>
          )}
          <button className="btn btn-primary ml-auto" disabled={!puedeAgregar} onClick={agregar}>
            <Plus className="size-4" /> Agregar categoría
          </button>
        </div>
      </div>
      )}
    </motion.section>
  )
}

function Etiquetas({ titulo, items, onChange, bloqueado }: { titulo: string; items: string[]; onChange: (v: string[]) => void; bloqueado?: boolean }) {
  const [nuevo, setNuevo] = useState('')
  const agregar = () => {
    const t = nuevo.trim()
    if (t && !items.includes(t)) onChange([...items, t])
    setNuevo('')
  }
  return (
    <div>
      <div className="plate mb-2">{titulo}</div>
      <div className="flex flex-wrap gap-1.5">
        <AnimatePresence initial={false}>
          {items.map((it) => (
            <motion.span
              key={it}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`inline-flex items-center gap-1 rounded-full border border-line bg-paper py-1 pl-3 text-[13px] ${bloqueado ? 'pr-3' : 'pr-1'}`}
            >
              {it}
              {!bloqueado && (
                <button type="button" className="rounded-full p-0.5 text-ink-3 hover:bg-line hover:text-ink" aria-label={`Quitar ${it}`} onClick={() => onChange(items.filter((x) => x !== it))}>
                  <X className="size-3.5" />
                </button>
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      {!bloqueado && (
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            agregar()
          }}
        >
          <input className="field py-1.5" placeholder="Agregar…" value={nuevo} onChange={(e) => setNuevo(e.target.value)} />
          <button className="btn btn-secondary px-3 py-1.5" aria-label="Agregar">
            <Plus className="size-4" />
          </button>
        </form>
      )}
    </div>
  )
}

/* ═════════════ DATOS ═════════════ */
function Datos() {
  const { repo, registros, registrosTodos, anulados, piezas, operarios, settings } = useDatos()
  const toast = useToast()
  const fileJson = useRef<HTMLInputElement>(null)
  const fileXlsx = useRef<HTMLInputElement>(null)
  const [ocupado, setOcupado] = useState<string | null>(null)
  type Paquete = { registros: Registro[]; piezas?: Pieza[]; operarios?: Operario[]; settings?: Settings }
  const [confirmar, setConfirmar] = useState<null | { paquete: Paquete; desc: ReactNode }>(null)
  const [importacion, setImportacion] = useState<null | {
    archivo: string
    comparacion: Comparacion
    operariosNuevos: Operario[]
    avisos: string[]
    historico?: { anio: number; anioPagina: number }
  }>(null)

  async function excelCompleto() {
    setOcupado('excel')
    try {
      const { descargarExcelCompleto } = await import('../lib/excel')
      await descargarExcelCompleto({ registros: registros.filter((r) => !r.demo), operarios: operarios.filter((o) => !o.legajo?.startsWith('DEMO')), piezas, settings })
      toast('Excel descargado')
    } catch (e) {
      console.error(e)
      toast('No se pudo armar el Excel', 'warn')
    } finally {
      setOcupado(null)
    }
  }
  function respaldoJson() {
    descargar(
      `respaldo-produccion-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify({ version: 2, exportado: new Date().toISOString(), settings, piezas, operarios, registros: registrosTodos }, null, 2),
      'application/json',
    )
  }
  async function leerJson(f: File) {
    try {
      const data = JSON.parse(await f.text())
      if (!Array.isArray(data.registros)) throw new Error('formato')
      setConfirmar({
        paquete: data,
        desc: (
          <>
            El respaldo tiene <b>{n0(data.registros.length)}</b> días. Se agregan <b>sólo los que hoy no están</b> en la página (
            {n0(data.registros.filter((x: Registro) => !registrosTodos.some((y) => y.id === x.id)).length)}). Lo que ya está cargado <b>no se toca</b>.
          </>
        ),
      })
    } catch {
      toast('El archivo no es un respaldo válido', 'warn')
    }
  }
  async function leerXlsx(f: File) {
    setOcupado('leyendo')
    try {
      const { leerPlanillaExcel } = await import('../lib/excel')
      const r = await leerPlanillaExcel(f)
      if (!r.registros.length) {
        toast(r.avisos[0] ?? 'No se encontraron datos en el Excel', 'warn')
        return
      }
      // Operarios que ya existen con el mismo nombre: se usa el existente (no se duplica)
      const porNombre = new Map(operarios.map((o) => [clave(o.nombre), o]))
      const remap = new Map<string, string>()
      const nuevos = r.operarios.filter((o) => {
        const ya = porNombre.get(clave(o.nombre))
        if (ya) remap.set(o.id, ya.id)
        return !ya
      })
      // Protección: días con fecha futura no se cargan (casi seguro es un error del archivo)
      const hoy = new Date().toISOString().slice(0, 10)
      const futuros = r.registros.filter((x) => x.fecha > hoy)
      if (futuros.length) r.avisos.push(`${futuros.length} días tienen fecha futura (después de hoy) y NO se van a cargar. Revisá el año del archivo.`)
      const regs = r.registros
        .filter((x) => x.fecha <= hoy)
        .map((x) => (x.operarioId && remap.has(x.operarioId) ? { ...x, operarioId: remap.get(x.operarioId) } : x))
      if (!regs.length) {
        toast('Este Excel no tiene días para cargar (¿todas las fechas son futuras?)', 'warn')
        return
      }
      // ¿Es un año anterior a lo que ya hay? Entonces es historial: la gente que no está en la página entra "de baja"
      const anioArchivo = Number(regs.map((x) => x.fecha.slice(0, 4)).sort().pop())
      const anioPagina = registros.filter((x) => !x.demo).reduce((m, x) => Math.max(m, Number(x.fecha.slice(0, 4))), 0)
      const historico = anioPagina > 0 && anioArchivo < anioPagina
      const opsNuevos = historico ? nuevos.map((o) => ({ ...o, activo: false })) : nuevos
      const { compararImportacion } = await import('../lib/importar')
      // Lo que alguien mandó a la papelera no vuelve solo al subir el Excel otra vez
      const enPapelera = new Set(anulados.map((x) => x.id))
      setImportacion({
        archivo: f.name,
        comparacion: compararImportacion(regs.filter((x) => !enPapelera.has(x.id)), registros, operarios, settings),
        operariosNuevos: opsNuevos,
        avisos: r.avisos,
        historico: historico ? { anio: anioArchivo, anioPagina } : undefined,
      })
    } catch (e) {
      toast(e instanceof Error ? e.message : 'No se pudo leer el Excel', 'warn')
    } finally {
      setOcupado(null)
    }
  }
  async function importar(d: Paquete) {
    if (!repo) return
    setOcupado('importando')
    try {
      // Un respaldo SÓLO agrega lo que falta: nunca reemplaza lo que ya está cargado (ni la configuración)
      const ya = new Set(registrosTodos.map((r) => r.id))
      const opsYa = new Set(operarios.map((o) => o.id))
      const pzYa = new Set(piezas.map((p) => p.id))
      for (const p of (d.piezas ?? []).filter((p) => !pzYa.has(p.id))) await repo.guardarPieza(p)
      const ops = (d.operarios ?? []).filter((o) => !opsYa.has(o.id))
      if (ops.length) await repo.guardarOperarios(ops)
      const nuevos = d.registros.filter((r) => !ya.has(r.id))
      if (nuevos.length) await repo.guardarRegistros(nuevos)
      toast(nuevos.length ? `${n0(nuevos.length)} días recuperados del respaldo` : 'El respaldo no tenía nada que no estuviera ya cargado', nuevos.length ? 'ok' : 'info')
    } catch (e) {
      console.error(e)
      toast('Se cortó la importación. Volvé a intentar: lo ya importado no se duplica.', 'warn')
    } finally {
      setOcupado(null)
      setConfirmar(null)
    }
  }
  const paquete = confirmar && typeof confirmar === 'object' ? confirmar : null

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="panel space-y-4 p-5 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="display flex items-center gap-2 text-[18px] font-semibold">
            <Database className="size-4.5 text-copper" /> Base de datos
          </h2>
          <div className="flex items-start gap-2 rounded-xl bg-paper px-3 py-2 text-[13px]">
            {repo?.modo === 'firebase' ? <Cloud className="mt-0.5 size-4 shrink-0 text-ok" /> : <HardDrive className="mt-0.5 size-4 shrink-0 text-warn" />}
            {repo?.modo === 'firebase' ? <span>Firebase conectado · en vivo</span> : <span>Modo local (sólo este navegador)</span>}
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-3 text-center">
          {[
            ['Registros', registros.length],
            ['Operarios', operarios.length],
            ['Piezas', piezas.length],
          ].map(([k, v]) => (
            <div key={k as string} className="rounded-xl border border-line p-3">
              <dd className="display text-[22px] font-bold num">{n0(v as number)}</dd>
              <dt className="text-[12px] text-ink-2">{k}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="panel space-y-3 p-5">
        <h3 className="display flex items-center gap-2 text-[17px] font-semibold">
          <FileSpreadsheet className="size-4.5 text-ok" /> Descargar todo en Excel
        </h3>
        <p className="text-[13.5px] text-ink-2">
          Un archivo con toda la base, ordenado como la planilla de siempre: <b>Resumen</b> anual, <b>una hoja por mes</b> (operario × día con los colores), <b>Asistencia</b>, <b>Operarios
          por mes</b>, todos los <b>Registros</b>, Operarios, Piezas y Configuración. Los promedios van con fórmulas, para que se vea de dónde sale cada número. Listo para imprimir.
        </p>
        <button className="btn btn-primary w-full" onClick={excelCompleto} disabled={!!ocupado || !registros.length}>
          <Download className="size-4" /> {ocupado === 'excel' ? 'Armando el Excel…' : 'Descargar Excel completo'}
        </button>
        <p className="text-[12px] text-ink-3">Los gráficos quedan en el Dashboard de la página; en el Excel van los números con colores.</p>
      </section>

      <section className="panel space-y-3 p-5">
        <h3 className="display flex items-center gap-2 text-[17px] font-semibold">
          <Upload className="size-4.5 text-copper" /> Subir la planilla de Excel
        </h3>
        <p className="text-[13.5px] text-ink-2">
          Pasa a la página los datos de la planilla mensual (PRODUCCION, una hoja por mes). Se puede subir <b>las veces que quieras</b>: sólo agrega los días que faltan y, si algún
          día está distinto, te pregunta cuál dejar.
        </p>
        <button className="btn btn-secondary w-full" onClick={() => fileXlsx.current?.click()} disabled={!!ocupado}>
          <FileSpreadsheet className="size-4" /> {ocupado === 'leyendo' ? 'Leyendo…' : 'Elegir archivo .xlsx'}
        </button>
        <input
          ref={fileXlsx}
          type="file"
          accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) leerXlsx(f)
          }}
        />
        <p className="text-[12px] text-ink-3">Si el archivo es .xls (Excel viejo), abrilo y guardalo como “Libro de Excel (.xlsx)”.</p>
      </section>

      {importacion && (
        <div className="lg:col-span-2">
          <ImportarExcel {...importacion} onCerrar={() => setImportacion(null)} />
        </div>
      )}
      <div className="lg:col-span-2">
        <Confirmacion abierto={!!paquete} onSi={() => paquete && importar(paquete.paquete)} onNo={() => setConfirmar(null)} si={ocupado === 'importando' ? 'Importando…' : 'Sí, importar'} no="Cancelar">
          {paquete?.desc}
        </Confirmacion>
      </div>

      <section className="panel space-y-3 p-5">
        <h3 className="display flex items-center gap-2 text-[17px] font-semibold">
          <HardDrive className="size-4.5 text-copper" /> Respaldo técnico
        </h3>
        <p className="text-[13.5px] text-ink-2">Archivo .json con todo, para volver a cargarlo en la página si algo se borra. Bajalo una vez por mes.</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button className="btn btn-secondary" onClick={respaldoJson}>
            <Download className="size-4" /> Descargar respaldo
          </button>
          <button className="btn btn-secondary" onClick={() => fileJson.current?.click()} disabled={!!ocupado}>
            <Upload className="size-4" /> Importar respaldo
          </button>
          <input
            ref={fileJson}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) leerJson(f)
            }}
          />
        </div>
      </section>

    </div>
  )
}
