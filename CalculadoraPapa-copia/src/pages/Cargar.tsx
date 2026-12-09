import { AnimatePresence, motion } from 'motion/react'
import { CalendarX2, Clock, Hash, Info, Percent, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { Bobina } from '../components/Bobina'
import { CambiosAnteriores } from '../components/CambiosAnteriores'
import { DialogoConfirmar } from '../components/Dialogo'
import { LineaTurno } from '../components/LineaTurno'
import { OperarioPicker, PiezaPicker, TimeField } from '../components/Pickers'
import { aparecer, Ayuda, Campo, Encabezado, Guia, NumInput, Pildora, Segmentado, SiNo, Switch, useToast } from '../components/ui'
import { nuevoId } from '../data/repo'
import { piezaPorDefecto, useDatos } from '../data/store'
import type { DescansoTomado, EstadoDia, Parada, Pieza, Registro, Settings } from '../data/types'
import { calcularFilas } from '../lib/agg'
import { calcularDia, descansosParaTurno, estadoDe, horasNetasJornada, minutosPresente, type ResultadoDia } from '../lib/calc'
import { ESTADOS_ELEGIBLES, estadoDeRegistro, INFO_ESTADO, tieneProduccion as tieneProdReg } from '../lib/estados'
import { ahoraHHMM, duracion, fechaLarga, hoyISO, n0, n1, plata, unidadCorta } from '../lib/format'
import { usePrefs } from '../lib/prefs'
import { CargaRapida } from './CargaRapida'

/** Una producción / máquina dentro del día del operario */
interface ProdBorrador {
  /** Clave estable para las pestañas */
  key: string
  /** ID del registro si ya existe en la base; null si es nueva */
  id: string | null
  /** true = se carga el % directo (como la planilla del Excel) en lugar de la cantidad */
  modoPct: boolean
  pct: number | ''
  puesto: string
  piezaId: string
  estandarHora: number | ''
  estandarManual: boolean
  entrada: string
  salida: string
  descansos: DescansoTomado[]
  descansosManual: boolean
  paradas: Parada[]
  buenas: number | ''
  /** ¿Hubo piezas con falla? (si no, defectuosas = 0) */
  hayFallas: boolean
  defectuosas: number | ''
  tipoFalla: string
  notas: string
  creado?: number
}

interface BorradorDia {
  /** ID principal cuando se entra por /editar/:id (null al cargar nuevo) */
  editandoId: string | null
  fecha: string
  operarioId: string | null
  operario: string
  /** Cómo fue el día (antes sólo "vino / faltó") */
  estado: EstadoDia
  motivoAusencia: string
  /** Producciones del día (1 por defecto; se pueden sumar 2, 3, 4 o las que hagan falta) */
  producciones: ProdBorrador[]
  /** Índice de la producción seleccionada en pantalla */
  activa: number
}

function nuevaProd(s?: Settings, extra?: Partial<ProdBorrador>): ProdBorrador {
  const entrada = extra?.entrada ?? s?.turnoEntrada ?? '07:30'
  const salida = extra?.salida ?? s?.turnoSalida ?? '16:30'
  return {
    key: nuevoId(),
    id: null,
    modoPct: false,
    pct: '',
    puesto: '',
    piezaId: '',
    estandarHora: '',
    estandarManual: false,
    entrada,
    salida,
    descansos: s ? descansosParaTurno(s.descansos, entrada, salida) : [],
    descansosManual: false,
    paradas: [],
    buenas: '',
    hayFallas: false,
    defectuosas: '',
    tipoFalla: '',
    notas: '',
    ...extra,
  }
}

const vacio = (s?: Settings, piezaId = ''): BorradorDia => ({
  editandoId: null,
  fecha: hoyISO(),
  operarioId: null,
  operario: '',
  estado: 'produccion',
  motivoAusencia: s?.motivosAusencia[0] ?? 'Falta sin aviso',
  producciones: [nuevaProd(s, { piezaId })],
  activa: 0,
})

function prodDeRegistro(r: Registro, completarDia = false): ProdBorrador {
  return {
    key: r.id,
    id: r.id,
    modoPct: r.cumplimientoDirecto != null && !completarDia,
    pct: r.cumplimientoDirecto ?? '',
    puesto: r.puesto ?? '',
    piezaId: r.piezaId,
    // Un día cargado sólo con el % no tiene estándar: al completarlo se toma el de la pieza
    estandarHora: r.estandarHora || '',
    estandarManual: r.estandarHora > 0,
    entrada: r.entrada,
    salida: r.salida,
    descansos: r.descansos,
    descansosManual: true,
    paradas: r.paradas,
    buenas: tieneProdReg(r) && r.cumplimientoDirecto == null ? r.buenas : '',
    hayFallas: (r.defectuosas ?? 0) > 0,
    defectuosas: r.defectuosas || '',
    tipoFalla: r.tipoFalla ?? '',
    notas: r.notas ?? '',
    creado: r.creado,
  }
}

// v3: soporta varias producciones/máquinas en el mismo borrador
const CLAVE_BORRADOR = 'borrador-carga-v3'

function leerBorradorLocal(s?: Settings, piezaId = ''): BorradorDia {
  try {
    const raw = localStorage.getItem(CLAVE_BORRADOR)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BorradorDia>
      if (Array.isArray(parsed.producciones) && parsed.producciones.length > 0) {
        const prods = parsed.producciones.map((p) => ({ ...nuevaProd(s), ...p, id: null, key: p.key || nuevoId() }))
        return {
          ...vacio(s, piezaId),
          ...parsed,
          editandoId: null,
          producciones: prods,
          activa: Math.min(Math.max(0, parsed.activa ?? 0), prods.length - 1),
        }
      }
    }
  } catch {
    /* sin borrador */
  }
  return vacio(s, piezaId)
}

/** Calcula los números automáticos ("Máquina 1", "Máquina 2"…) sin repetir los que ya existen ese día */
function numerosMaquina(prods: ProdBorrador[], existentes: Registro[]): number[] {
  const usados = new Set<number>()
  const tomarNum = (t?: string) => {
    const m = /^m[aá]quina\s+(\d+)$/i.exec(t?.trim() ?? '')
    if (m) usados.add(Number(m[1]))
  }
  existentes.forEach((r) => tomarNum(r.puesto))
  prods.forEach((p) => tomarNum(p.puesto))
  let sig = 1
  return prods.map((p) => {
    const m = /^m[aá]quina\s+(\d+)$/i.exec(p.puesto.trim())
    if (m) return Number(m[1])
    while (usados.has(sig)) sig++
    usados.add(sig)
    return sig++
  })
}

export function Cargar() {
  const { id } = useParams()
  const [qs] = useSearchParams()
  const completar = qs.get('completar') === '1'
  const nav = useNavigate()
  const toast = useToast()
  const { modo } = usePrefs()
  const completo = modo === 'completo'
  const { repo, piezas, settings, registros, operarios, cargando } = useDatos()
  const [modoCarga, setModoCarga] = useState<'uno' | 'todos'>(() => {
    try {
      return (localStorage.getItem('modo-carga') as 'uno' | 'todos') || 'uno'
    } catch {
      return 'uno'
    }
  })
  const cambiarModo = (m: 'uno' | 'todos') => {
    setModoCarga(m)
    try {
      localStorage.setItem('modo-carga', m)
    } catch {
      /* ignorar */
    }
  }

  const [b, setB] = useState<BorradorDia>(() => (id ? vacio() : leerBorradorLocal()))
  const [quitarConfirm, setQuitarConfirm] = useState<null | { idx: number; regId: string; nombre: string }>(null)
  const [quitando, setQuitando] = useState(false)
  const [intento, setIntento] = useState(false)

  const idxActiva = Math.min(Math.max(0, b.activa), b.producciones.length - 1)
  const prod = b.producciones[idxActiva] ?? b.producciones[0]
  const original = prod?.id ? registros.find((x) => x.id === prod.id) : undefined

  const setDia = <K extends keyof BorradorDia>(k: K, v: BorradorDia[K]) => setB((x) => ({ ...x, [k]: v }))
  const updProd = (fn: (p: ProdBorrador) => ProdBorrador, idx = idxActiva) =>
    setB((x) => ({
      ...x,
      producciones: x.producciones.map((p, i) => (i === idx ? fn(p) : p)),
    }))
  const setProd = <K extends keyof ProdBorrador>(k: K, v: ProdBorrador[K]) => updProd((p) => ({ ...p, [k]: v }))

  // Al salir de /editar/:id hacia / se vuelve a carga nueva limpia
  const prevId = useRef(id)
  useEffect(() => {
    if (prevId.current && !id) {
      setB(leerBorradorLocal(settings, piezaPorDefecto(piezas)?.id ?? ''))
      setIntento(false)
    }
    prevId.current = id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // Cargar un registro (y todas las producciones de esa persona en ese día) para editar
  useEffect(() => {
    if (!id || cargando) return
    const r = registros.find((x) => x.id === id)
    if (!r) return
    const mismoOp = (x: Registro) =>
      r.operarioId ? x.operarioId === r.operarioId || (!x.operarioId && x.operario === r.operario) : x.operario === r.operario
    const delDia = tieneProdReg(r)
      ? registros
          .filter((x) => x.fecha === r.fecha && mismoOp(x) && tieneProdReg(x))
          .sort((a, c) => a.creado - c.creado || a.entrada.localeCompare(c.entrada) || a.id.localeCompare(c.id))
      : [r]
    const lista = delDia.length ? delDia : [r]
    const idx = Math.max(0, lista.findIndex((x) => x.id === r.id))
    setB({
      editandoId: r.id,
      fecha: r.fecha,
      operarioId: r.operarioId ?? operarios.find((o) => o.nombre === r.operario)?.id ?? null,
      operario: r.operario,
      estado: estadoDeRegistro(r),
      motivoAusencia: r.motivoAusencia ?? settings.motivosAusencia[0] ?? '',
      producciones: lista.map((x) => prodDeRegistro(x, x.id === r.id && completar)),
      activa: idx,
    })
    setIntento(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, cargando])

  // Viene desde Asistencia: /?op=<id>&fecha=YYYY-MM-DD
  const [params, setParams] = useSearchParams()
  useEffect(() => {
    const op = params.get('op')
    if (!op || cargando) return
    const o = operarios.find((x) => x.id === op)
    setB((x) => ({ ...x, operarioId: o?.id ?? null, operario: o?.nombre ?? '', fecha: params.get('fecha') || x.fecha, estado: 'produccion' }))
    setParams({}, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, cargando])

  // Pieza por defecto en la producción activa si todavía no tiene
  useEffect(() => {
    if (!prod.piezaId && piezas.length && (!prod.id || !prod.modoPct)) {
      const p = piezaPorDefecto(piezas)
      if (p) setProd('piezaId', p.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [piezas.length, prod.key, prod.piezaId])

  // Guardar borrador mientras se escribe (sólo para registros nuevos)
  useEffect(() => {
    if (b.editandoId) return
    try {
      localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(b))
    } catch {
      /* ignorar */
    }
  }, [b])

  const pieza: Pieza | undefined = piezas.find((p) => p.id === prod.piezaId)

  // Estándar: sale del catálogo salvo que se haya editado a mano
  useEffect(() => {
    if (pieza && !prod.estandarManual) setProd('estandarHora', pieza.estandarHora)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prod.key, pieza?.id, pieza?.estandarHora, prod.estandarManual])

  // Descansos: se marcan solos según la hora de entrada/salida, salvo que se toquen a mano
  useEffect(() => {
    if (prod.descansosManual) return
    setProd('descansos', descansosParaTurno(settings.descansos, prod.entrada, prod.salida))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prod.key, prod.entrada, prod.salida, settings.descansos, prod.descansosManual])

  // Cálculo de todas las producciones cargadas en pantalla
  const resultados = useMemo(
    () =>
      b.producciones.map((p) =>
        calcularDia(
          {
            entrada: p.entrada,
            salida: p.salida,
            estandarHora: Number(p.estandarHora) || 0,
            buenas: Number(p.buenas) || 0,
            defectuosas: Number(p.defectuosas) || 0,
            descansos: p.descansos,
            paradas: p.paradas,
            cumplimientoDirecto: p.modoPct && p.pct !== '' ? Number(p.pct) : null,
          },
          settings,
        ),
      ),
    [b.producciones, settings],
  )
  const r = resultados[idxActiva] ?? resultados[0]

  // "Produjo" lleva % obligatorio; "Primera vez" y "Problemas al fabricar" lo aceptan pero es opcional; el resto, no.
  const conPct = INFO_ESTADO[b.estado].conPct
  const pctOpcional = conPct && b.estado !== 'produccion'
  const sinDatosProd = (p: ProdBorrador) => (p.modoPct ? p.pct === '' : p.buenas === '')
  const sinDatos = sinDatosProd(prod)
  const sinProd = !conPct
  const todasVacias = b.producciones.every(sinDatosProd)
  const guardarSinPct = sinProd || (pctOpcional && todasVacias && b.producciones.length === 1)
  const sinEstandarProd = (p: ProdBorrador) => !guardarSinPct && !p.modoPct && !(Number(p.estandarHora) > 0)
  const sinEstandar = sinEstandarProd(prod)
  const tieneProduccion = !guardarSinPct && !sinEstandar && (prod.modoPct ? prod.pct !== '' : prod.buenas !== '' && pieza != null)
  const u = pieza ? unidadCorta(pieza.unidad) : 'pz'

  // ¿Ya hay otros registros cargados en la base para este operario y fecha (que no están ya abiertos en pestañas)?
  const idsEnForm = useMemo(() => new Set(b.producciones.map((p) => p.id).filter(Boolean) as string[]), [b.producciones])
  const yaCargados = useMemo(
    () => registros.filter((x) => x.fecha === b.fecha && !idsEnForm.has(x.id) && b.operarioId && (x.operarioId === b.operarioId || x.operario === b.operario)),
    [registros, b.fecha, idsEnForm, b.operarioId, b.operario],
  )
  const yaConProd = useMemo(() => yaCargados.filter((x) => tieneProdReg(x)).sort((a, c) => a.creado - c.creado), [yaCargados])
  const nrosAuto = useMemo(() => numerosMaquina(b.producciones, yaConProd), [b.producciones, yaConProd])
  const nombreTab = (i: number) => b.producciones[i]?.puesto.trim() || `Máquina ${nrosAuto[i] ?? i + 1}`

  // Promedio del día juntando todas las producciones (las ya guardadas + todas las pestañas en pantalla)
  const resumenDia = useMemo(() => {
    let plan = 0
    let gan = 0
    let contadas = 0
    const yaPartes = calcularFilas(yaConProd, settings).map((f) => {
      if (f.r.cumplimiento != null && f.r.planificadoMin > 0) {
        plan += f.r.planificadoMin
        gan += f.r.cumplimiento * f.r.planificadoMin
        contadas++
      }
      return { reg: f.reg, pct: f.r.cumplimiento != null ? f.r.cumplimiento * 100 : null }
    })
    const hasta = plan > 0 ? (gan / plan) * 100 : null
    if (!guardarSinPct) {
      b.producciones.forEach((p, i) => {
        const res = resultados[i]
        if (!sinDatosProd(p) && res && res.cumplimiento != null && res.planificadoMin > 0) {
          plan += res.planificadoMin
          gan += res.cumplimiento * res.planificadoMin
          contadas++
        }
      })
    }
    const promedio = plan > 0 ? (gan / plan) * 100 : null
    return { yaPartes, hasta, promedio, contadas }
  }, [yaConProd, settings, b.producciones, resultados, guardarSinPct])

  const erroresDeProd = (p: ProdBorrador, res: ResultadoDia) => {
    const vacioP = sinDatosProd(p)
    const sinStd = !guardarSinPct && !p.modoPct && !(Number(p.estandarHora) > 0)
    const obligatoria = conPct && (!pctOpcional || b.producciones.length > 1)
    return {
      pieza: !guardarSinPct && !p.modoPct && !p.piezaId ? 'Elegí la pieza' : null,
      horario: !guardarSinPct && res.presenteMin <= 0 ? 'La salida tiene que ser distinta de la entrada' : null,
      buenas: obligatoria && vacioP ? (p.modoPct ? 'Cargá el %' : 'Cargá la cantidad producida') : null,
      estandar: sinStd && !vacioP ? 'Poné el estándar por hora. Si no lo sabés, a la derecha está el ritmo real para usarlo de base.' : null,
    }
  }

  const errOperario = !b.operarioId ? 'Elegí o agregá el operario' : null
  const errProd = erroresDeProd(prod, r)
  const errores = { operario: errOperario, ...errProd }

  function agregarProduccion() {
    const ultima = b.producciones[b.producciones.length - 1]
    const siguePorHora = ultima && !ultima.modoPct && ultima.salida < settings.turnoSalida && ultima.salida > ultima.entrada
    const defPieza = piezaPorDefecto(piezas)
    const entrada = siguePorHora ? ultima.salida : settings.turnoEntrada
    const salida = settings.turnoSalida
    const nueva = nuevaProd(settings, {
      modoPct: ultima?.modoPct ?? false,
      piezaId: defPieza?.id ?? '',
      estandarHora: defPieza?.estandarHora ?? '',
      entrada,
      salida,
    })
    setB((x) => ({
      ...x,
      producciones: [...x.producciones, nueva],
      activa: x.producciones.length,
    }))
  }

  function pedirQuitarProd(idx: number) {
    const p = b.producciones[idx]
    if (!p) return
    if (p.id) {
      setQuitarConfirm({ idx, regId: p.id, nombre: nombreTab(idx) })
      return
    }
    if (b.producciones.length <= 1) return
    setB((x) => {
      const next = x.producciones.filter((_, j) => j !== idx)
      return { ...x, producciones: next, activa: Math.min(x.activa, next.length - 1) }
    })
  }

  async function confirmarQuitarProd() {
    if (!quitarConfirm || !repo?.anularRegistros) return
    setQuitando(true)
    try {
      await repo.anularRegistros([quitarConfirm.regId], 'quitado al corregir')
      const quedan = b.producciones.filter((_, j) => j !== quitarConfirm.idx)
      setQuitarConfirm(null)
      setQuitando(false)
      if (!quedan.length) {
        toast('Registro quitado. Si fue sin querer, se recupera en Historial → Papelera')
        nav('/historial')
        return
      }
      setB((x) => ({ ...x, producciones: quedan, activa: Math.min(x.activa, quedan.length - 1) }))
      toast(`${quitarConfirm.nombre} quitada (quedó en Historial → Papelera)`)
    } catch (e) {
      console.error(e)
      toast('No se pudo quitar. Revisá la conexión.', 'warn')
      setQuitando(false)
    }
  }

  async function guardar() {
    setIntento(true)
    if (!repo) return
    if (errOperario) {
      toast('Faltan datos: elegí o agregá el operario', 'warn')
      return
    }
    if (!guardarSinPct) {
      for (let i = 0; i < b.producciones.length; i++) {
        const ep = erroresDeProd(b.producciones[i], resultados[i])
        if (Object.values(ep).some(Boolean)) {
          setB((x) => ({ ...x, activa: i }))
          toast(
            b.producciones.length > 1
              ? `Faltan datos en ${nombreTab(i)}: revisá lo marcado en rojo`
              : 'Faltan datos: revisá lo marcado en rojo',
            'warn',
          )
          return
        }
      }
    }

    const ahora = Date.now()
    const varias = b.producciones.length > 1 || yaConProd.length > 0

    try {
      if (guardarSinPct) {
        const p0 = b.producciones[0]
        const reg: Registro = {
          id: p0.id ?? nuevoId(),
          fecha: b.fecha,
          operario: b.operario,
          operarioId: b.operarioId ?? undefined,
          estadoDia: b.estado,
          ausente: b.estado === 'falta' || undefined,
          motivoAusencia: b.estado === 'falta' ? b.motivoAusencia : undefined,
          notas: p0.notas.trim() || undefined,
          piezaId: '',
          piezaNombre: '',
          proceso: 'General',
          unidad: 'piezas',
          estandarHora: 0,
          entrada: p0.entrada,
          salida: p0.entrada,
          descansos: [],
          paradas: [],
          buenas: 0,
          defectuosas: 0,
          creado: p0.creado ?? ahora,
          actualizado: ahora,
        }
        await repo.guardarRegistro(reg)
        // Si antes había más producciones guardadas ese día y se pasó el día a falta/otro estado, van a papelera
        const sobrantes = b.producciones.slice(1).map((p) => p.id).filter(Boolean) as string[]
        if (sobrantes.length) await repo.anularRegistros?.(sobrantes, 'cambiado a otro estado del día')
      } else {
        const regs: Registro[] = b.producciones.map((p, i) => {
          const pz = piezas.find((x) => x.id === p.piezaId)
          return {
            id: p.id ?? nuevoId(),
            fecha: b.fecha,
            operario: b.operario,
            operarioId: b.operarioId ?? undefined,
            puesto: p.puesto.trim() || (varias ? `Máquina ${nrosAuto[i]}` : undefined),
            notas: p.notas.trim() || undefined,
            estadoDia: b.estado,
            piezaId: pz?.id ?? '',
            piezaNombre: pz?.nombre ?? 'Sin pieza (% directo)',
            proceso: pz?.proceso ?? 'General',
            unidad: pz?.unidad ?? 'piezas',
            estandarHora: pz ? Number(p.estandarHora) || pz.estandarHora : 0,
            cumplimientoDirecto: p.modoPct ? Number(p.pct) || 0 : undefined,
            entrada: p.entrada,
            salida: p.salida,
            descansos: p.descansos,
            paradas: p.paradas.filter((x) => x.minutos > 0),
            buenas: Number(p.buenas) || 0,
            defectuosas: p.hayFallas ? Number(p.defectuosas) || 0 : 0,
            tipoFalla: p.hayFallas && p.tipoFalla ? p.tipoFalla : undefined,
            creado: p.creado ?? ahora + i,
            actualizado: ahora,
          }
        })
        await repo.guardarRegistros(regs)
      }

      setIntento(false)
      if (b.editandoId) {
        toast(b.producciones.length > 1 && !guardarSinPct ? `${b.producciones.length} producciones actualizadas` : 'Registro actualizado')
        nav('/historial')
      } else {
        if (guardarSinPct) {
          toast(`${INFO_ESTADO[b.estado].nombre} · ${b.operario}`)
        } else if (b.producciones.length > 1) {
          toast(`Guardado · ${b.operario} · ${b.producciones.length} producciones (${resumenDia.promedio != null ? `${n1(resumenDia.promedio)} %` : 'OK'})`)
        } else {
          toast(`Guardado · ${b.operario} · ${Math.round((r.cumplimiento ?? 0) * 100)} %`)
        }
        // Se mantiene fecha y pieza por defecto para cargar al siguiente operario
        const defPieza = piezaPorDefecto(piezas)
        setB((x) => ({
          ...vacio(settings, defPieza?.id ?? ''),
          fecha: x.fecha,
          producciones: [
            nuevaProd(settings, {
              piezaId: x.producciones[0]?.piezaId || defPieza?.id || '',
              estandarHora: piezas.find((p) => p.id === (x.producciones[0]?.piezaId || defPieza?.id))?.estandarHora ?? '',
              modoPct: x.producciones[0]?.modoPct ?? false,
            }),
          ],
        }))
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch (e) {
      console.error(e)
      toast('No se pudo guardar. Revisá la conexión.', 'warn')
    }
  }

  function limpiar() {
    setB(vacio(settings, piezaPorDefecto(piezas)?.id ?? ''))
    setIntento(false)
  }

  const hayVarias = b.producciones.length > 1 || yaConProd.length > 0
  const savedExtrasCount = b.producciones.slice(1).filter((p) => p.id).length

  return (
    <div>
      <Encabezado
        titulo={b.editandoId ? (completar ? 'Completar el día' : 'Corregir un día cargado') : 'Cargar día'}
        ayuda={
          <>
            <p><b>Uno por uno</b>: para cargar con detalle a una persona (cantidad, horario, paradas). Si estuvo en varias máquinas, sumás todas con <b>+ Agregar otra producción</b>.</p>
            <p><b>Todos juntos</b>: la lista de todos los operarios de un día, para poner rápido el % o si faltó, como en la planilla de papel.</p>
            <p>Todo se guarda en la base y lo ven todos los que tienen el link.</p>
          </>
        }
        bajada={
          b.editandoId
            ? `${b.operario} · ${fechaLarga(b.fecha)}. Cambiá lo que haga falta, sumá otra máquina si corresponde y tocá “Guardar cambios” abajo.`
            : modoCarga === 'todos'
              ? 'Todos los operarios del día en una pantalla, como la planilla: estado y % de cada uno.'
              : 'Un operario por vez, con cantidad, horario y paradas. Si estuvo en varias máquinas, cargá todas juntas en el mismo día.'
        }
        acciones={
          b.editandoId ? (
            <div className="flex flex-wrap items-center gap-2">
              {b.producciones.length === 1 && prod.id && (
                <button type="button" className="btn btn-ghost text-bad" onClick={() => pedirQuitarProd(0)}>
                  <Trash2 className="size-4" /> Quitar día
                </button>
              )}
              <button className="btn btn-ghost" onClick={() => nav('/historial')}>
                <X className="size-4" /> Volver sin cambiar
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Segmentado
                nombre="modo-carga-dia"
                valor={modoCarga}
                onChange={cambiarModo}
                opciones={[
                  { valor: 'uno', label: 'Uno por uno' },
                  { valor: 'todos', label: 'Todos juntos' },
                ]}
              />
              {modoCarga === 'uno' && (
                <button className="btn btn-ghost" onClick={limpiar}>
                  <RotateCcw className="size-4" /> Limpiar
                </button>
              )}
            </div>
          )
        }
      />

      {!b.editandoId && modoCarga === 'uno' && (
        <Guia
          id="cargar-uno"
          pasos={[
            <>Elegí <b>la fecha</b> y <b>el operario</b> (escribí parte del nombre y tocá el que aparece).</>,
            <>Tocá <b>cómo fue su día</b>: Produjo, Faltó, Vacaciones, etc. Cada opción tiene su color, igual que en la planilla.</>,
            <>Si produjo en <b>más de una máquina</b> (2, 3, 4 o las que sean), tocá <b>+ Agregar otra producción</b> y cargá cada una en su pestaña.</>,
            <>Revisá el horario y tocá <b>Guardar</b> abajo. La página saca el promedio del día sola.</>,
          ]}
        />
      )}
      {!b.editandoId && modoCarga === 'todos' && (
        <Guia
          id="cargar-todos"
          pasos={[
            <>Elegí <b>el día</b> con las flechas. Aparecen todos los operarios que están trabajando.</>,
            <>A cada uno ponele el <b>%</b> del día (o tocá <b>+ Otro %</b> si estuvo en varias máquinas), o cambiá el estado si <b>faltó</b>.</>,
            <>Tocá <b>Guardar día</b> abajo. Los que dejás vacíos no se guardan. Si ya estaba cargado, se actualiza.</>,
            <>Después, si alguien tiene la cantidad de piezas o las fallas, tocá <b>Completar</b> al lado de esa persona.</>,
          ]}
        />
      )}

      {!b.editandoId && modoCarga === 'todos' ? (
        <CargaRapida />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
          {/* ───────── Formulario ───────── */}
          <div className="min-w-0 space-y-5">
            {prod.id && original?.cumplimientoDirecto != null && (
              <div className="rounded-xl border border-copper/40 bg-copper/[0.07] p-4 text-[14px]">
                {prod.modoPct ? (
                  <>
                    <p>
                      Este registro se cargó <b>sólo con el %</b> ({n1(original.cumplimientoDirecto)} %). Si tenés la cantidad de piezas, el horario o las fallas, podés completarlo.
                    </p>
                    <button type="button" className="btn btn-primary mt-2 py-2" onClick={() => setProd('modoPct', false)}>
                      <Hash className="size-4" /> Sí, cargar cuántas piezas hizo
                    </button>
                  </>
                ) : (
                  <p>
                    Completando el día: elegí la <b>pieza</b> y poné <b>cuántas hizo</b>. El % se calcula solo y reemplaza al que estaba ({n1(original.cumplimientoDirecto)} %).{' '}
                    <button type="button" className="font-semibold text-copper underline" onClick={() => setProd('modoPct', true)}>
                      Dejar el % como estaba
                    </button>
                  </p>
                )}
              </div>
            )}

            <motion.section variants={aparecer} initial="hidden" animate="show" custom={0} className="panel relative z-10 p-5 sm:p-6">
              <Paso
                n={1}
                titulo="Quién"
                ayuda={
                  <>
                    <p>Elegí el día y la persona. Escribí parte del nombre para buscarla.</p>
                    <p>Si no existe, te pregunta si querés agregarla.</p>
                    <p><b>Produjo</b>: trabajó y se le mide el %. <b>Faltó</b>: no vino. <b>Otro estado</b>: vino pero no se le mide (vacaciones, sin producción, trabajos varios…).</p>
                  </>
                }
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                <Campo label="Fecha" hint={fechaLarga(b.fecha)}>
                  {(i) => <input id={i} type="date" className="field" value={b.fecha} onChange={(e) => setDia('fecha', e.target.value)} />}
                </Campo>
                <Campo label="Operario" error={intento ? errores.operario : null}>
                  {(i) => (
                    <OperarioPicker
                      id={i}
                      value={b.operarioId}
                      invalido={intento && !!errores.operario}
                      onChange={(o) => setB((x) => ({ ...x, operarioId: o?.id ?? null, operario: o?.nombre ?? '' }))}
                    />
                  )}
                </Campo>
              </div>

              <AnimatePresence>
                {yaCargados.length > 0 && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    {yaConProd.length > 0 ? (
                      <div className="mt-3 rounded-xl border border-copper/40 bg-copper/[0.07] p-3 text-[14px]">
                        <p>
                          <b>{b.operario}</b> ya tiene cargado este día:
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {resumenDia.yaPartes.map(({ reg: x, pct }, k) => (
                            <li key={x.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
                              <b>{x.puesto || `Máquina ${k + 1}`}</b>
                              <span className="text-ink-2">
                                {x.cumplimientoDirecto != null ? 'cargado con el %' : `${x.piezaNombre} · ${x.entrada}–${x.salida}`}
                              </span>
                              {pct != null && <Pildora estado={estadoDe(pct / 100, settings)}>{n1(pct)} %</Pildora>}
                              <Link className="text-copper underline" to={`/editar/${x.id}${x.cumplimientoDirecto != null ? '?completar=1' : ''}`}>
                                {x.cumplimientoDirecto != null ? 'Completar' : 'Corregir'}
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 text-[13px] text-ink-2">
                          {b.producciones.length === 1 ? (
                            <>
                              Lo que cargues ahora se suma como <b>{nombreTab(0)}</b> (otra máquina u otra producción del mismo día).{' '}
                            </>
                          ) : (
                            <>
                              Se van a sumar <b>{b.producciones.length} producciones más</b> a este día.{' '}
                            </>
                          )}
                          {resumenDia.promedio != null ? (
                            <>
                              Promedio del día con esto: <b className="num">{n1(resumenDia.promedio)} %</b>.
                            </>
                          ) : resumenDia.hasta != null ? (
                            <>
                              Promedio del día hasta ahora: <b className="num">{n1(resumenDia.hasta)} %</b>.
                            </>
                          ) : null}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-start gap-2 rounded-lg bg-warn-wash px-3 py-2 text-[13px] text-warn">
                        <Info className="mt-0.5 size-4 shrink-0" />
                        <span>
                          {b.operario} ya tiene este día cargado como <b>{INFO_ESTADO[estadoDeRegistro(yaCargados[0])].nombre.toLowerCase()}</b>.{' '}
                          <Link className="font-semibold underline" to={`/editar/${yaCargados[0].id}`}>
                            Abrirlo para corregir
                          </Link>
                        </span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-5">
                <div className="mb-2 flex items-center gap-1">
                  <span className="plate">¿Cómo fue su día?</span>
                  <Ayuda titulo="¿Cómo fue su día?">
                    <p>Tocá la opción que corresponde. Si trabajó y se le puede medir lo que hizo, es <b>Produjo</b>.</p>
                    <p>Las demás opciones son para días en que no se le mide el % (faltó, vacaciones, hizo otras tareas…). Son los mismos colores de la planilla.</p>
                  </Ayuda>
                </div>
                <div role="radiogroup" aria-label="¿Cómo fue su día?" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {ESTADOS_ELEGIBLES.map((e) => {
                    const sel = b.estado === e.id
                    return (
                      <button
                        key={e.id}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        title={e.explica}
                        onClick={() => setDia('estado', e.id)}
                        className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 py-2 text-left text-[13.5px] leading-tight transition-all ${
                          sel ? 'border-copper bg-copper/[0.08] font-semibold shadow-sm ring-2 ring-copper/40' : 'border-line bg-surface hover:border-ink-3'
                        }`}
                      >
                        <span className="h-5 w-5 shrink-0 rounded-[5px] ring-1 ring-line" style={{ background: e.id === 'produccion' ? 'var(--ok)' : e.color }} />
                        <span className="min-w-0">{e.renombrado ? e.nombre : (ETIQUETA_ESTADO[e.id] ?? e.nombre)}</span>
                      </button>
                    )
                  })}
                </div>
                <AnimatePresence initial={false}>
                  {b.estado !== 'produccion' && (
                    <motion.p key="exp" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 overflow-hidden text-[13px] text-ink-2">
                      {INFO_ESTADO[b.estado].explica}
                    </motion.p>
                  )}
                  {sinProd && savedExtrasCount > 0 && (
                    <motion.p key="aviso-extra" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 overflow-hidden rounded-lg bg-warn-wash px-3 py-2 text-[13px] text-warn">
                      Este día tiene {b.producciones.length} producciones guardadas. Si guardás como <b>{INFO_ESTADO[b.estado].nombre}</b>, las demás pasan a la papelera (se pueden recuperar).
                    </motion.p>
                  )}
                  {b.estado === 'falta' && (
                    <motion.div key="motivo" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="mt-3">
                        <span className="plate mb-1.5 block">¿Por qué faltó?</span>
                        <div role="radiogroup" aria-label="Motivo de la falta" className="flex flex-wrap gap-2">
                          {settings.motivosAusencia.map((m) => (
                            <button
                              key={m}
                              type="button"
                              role="radio"
                              aria-checked={b.motivoAusencia === m}
                              onClick={() => setDia('motivoAusencia', m)}
                              className={`rounded-full border px-3 py-1.5 text-[13px] ${b.motivoAusencia === m ? 'border-bad bg-bad text-paper' : 'border-line hover:border-ink-3'}`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.section>

            <AnimatePresence initial={false} mode="popLayout">
              {!sinProd && (
                <motion.div key="produccion" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
                  {/* Barra de producciones / máquinas del día (1, 2, 3, 4 o más) */}
                  <section className="panel border-copper/30 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="plate">Producciones del día</span>
                          {b.producciones.length > 1 && (
                            <span className="rounded-full bg-copper-wash px-2 py-0.5 text-[11.5px] font-semibold text-copper num">
                              {b.producciones.length} máquinas / producciones
                            </span>
                          )}
                          <Ayuda titulo="Varias máquinas o producciones en el mismo día">
                            <p>Si en el mismo día la persona estuvo en <b>2, 3, 4 o más máquinas</b> (o hizo distintas piezas), agregá una pestaña por cada una.</p>
                            <p>El día queda con el <b>promedio</b> de todas. Si cargás el horario de cada máquina, la que usó más tiempo pesa más; si dejás el horario completo en todas, es el promedio simple.</p>
                          </Ayuda>
                        </div>
                        {b.producciones.length === 1 && (
                          <p className="mt-0.5 text-[13px] text-ink-2">
                            ¿Estuvo en más de una máquina o hizo otra pieza hoy? Sumá 2, 3, 4 o las que hagan falta.
                          </p>
                        )}
                      </div>
                      <button type="button" className="btn btn-secondary py-2 text-[13px] text-copper" onClick={agregarProduccion}>
                        <Plus className="size-4" /> Agregar otra producción
                      </button>
                    </div>

                    {b.producciones.length > 1 && (
                      <>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {b.producciones.map((p, i) => {
                            const res = resultados[i]
                            const sel = i === idxActiva
                            const vacia = sinDatosProd(p)
                            const conError = intento && Object.values(erroresDeProd(p, res)).some(Boolean)
                            const pctVal = !vacia && res?.cumplimiento != null ? res.cumplimiento * 100 : null
                            const nombre = nombreTab(i)
                            return (
                              <div
                                key={p.key}
                                className={`inline-flex items-center rounded-xl border transition-all ${
                                  sel
                                    ? 'border-copper bg-copper/[0.1] shadow-sm ring-2 ring-copper/35'
                                    : conError
                                      ? 'border-bad bg-bad-wash/40'
                                      : 'border-line bg-paper hover:border-ink-3'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setDia('activa', i)}
                                  className="flex items-center gap-2 px-3 py-2 text-left text-[13px]"
                                >
                                  <span className={`font-semibold ${sel ? 'text-ink' : 'text-ink-2'}`}>{nombre}</span>
                                  {pctVal != null ? (
                                    <Pildora estado={estadoDe(pctVal / 100, settings)}>{n1(pctVal)} %</Pildora>
                                  ) : (
                                    <span className={`text-[11.5px] ${conError ? 'font-semibold text-bad' : 'text-ink-3'}`}>
                                      {conError ? 'faltan datos' : 'sin cargar'}
                                    </span>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => pedirQuitarProd(i)}
                                  title={p.id ? `Quitar ${nombre} (va a la papelera)` : `Sacar ${nombre}`}
                                  aria-label={`Quitar ${nombre}`}
                                  className="mr-1 grid size-6 place-items-center rounded-lg text-ink-3 hover:bg-bad/15 hover:text-bad"
                                >
                                  <X className="size-3.5" />
                                </button>
                              </div>
                            )
                          })}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-paper px-3 py-2 text-[13px] text-ink-2">
                          <span>
                            Editando: <b className="text-ink">{nombreTab(idxActiva)}</b>
                          </span>
                          {resumenDia.promedio != null && (
                            <span className="ml-auto flex items-center gap-1.5">
                              Promedio del día ({resumenDia.contadas}) <Pildora estado={estadoDe(resumenDia.promedio / 100, settings)}>{n1(resumenDia.promedio)} %</Pildora>
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </section>

                  <div key={prod.key} className="space-y-5">
                  <section className="panel p-5 sm:p-6">
                    <Paso
                      n={2}
                      titulo={b.producciones.length > 1 ? `Qué hizo · ${nombreTab(idxActiva)}` : 'Qué hizo'}
                      ayuda={
                        <>
                          <p><b>Cuántas piezas hizo</b>: ponés la cantidad y la página calcula el % según el estándar de la pieza y el horario. Es lo más completo.</p>
                          <p><b>El % del día</b>: ponés directamente el % que se anotaba en la planilla (100 = cumplió justo). Más rápido, pero con menos detalle.</p>
                          <p>Un día cargado con el % se puede completar después con la cantidad: buscalo en Historial y tocá <b>Completar</b>.</p>
                        </>
                      }
                    />
                    {pctOpcional && (
                      <p className="mb-3 rounded-lg px-3 py-2 text-[13px]" style={{ background: `${INFO_ESTADO[b.estado].color}22` }}>
                        <b>{INFO_ESTADO[b.estado].nombre}</b>: el % es <b>opcional</b>. Si lo tenés, cargalo y cuenta para el promedio. Si no, dejalo vacío y se guarda sólo el estado del día.
                      </p>
                    )}
                    <span className="plate mb-2 block">¿Qué dato tenés de esta producción?</span>
                    <div role="radiogroup" aria-label="¿Qué dato tenés de esta producción?" className="mb-5 grid gap-2 sm:grid-cols-2">
                      {[
                        { pct: false, t: 'Cuántas piezas hizo', d: 'Ponés la cantidad y la página calcula el % sola.', icon: <Hash className="size-5" /> },
                        { pct: true, t: 'El % del día', d: 'Ya lo tenés calculado, como en la planilla de papel.', icon: <Percent className="size-5" /> },
                      ].map((o) => {
                        const sel = prod.modoPct === o.pct
                        return (
                          <button
                            key={o.t}
                            type="button"
                            role="radio"
                            aria-checked={sel}
                            onClick={() => setProd('modoPct', o.pct)}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                              sel ? 'border-copper bg-copper/[0.08] ring-2 ring-copper/40' : 'border-line hover:border-ink-3'
                            }`}
                          >
                            <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${sel ? 'bg-copper text-paper' : 'bg-paper text-ink-2'}`}>{o.icon}</span>
                            <span>
                              <span className="block text-[14.5px] font-semibold">{o.t}</span>
                              <span className="block text-[12.5px] text-ink-2">{o.d}</span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {((completo && !prod.modoPct) || hayVarias) && (
                        <Campo
                          label="Máquina / puesto"
                          className="sm:col-span-2"
                          hint={hayVarias ? `Si lo dejás vacío queda "${nombreTab(idxActiva)}".` : undefined}
                        >
                          {(i) => (
                            <>
                              <input
                                id={i}
                                list="lista-puestos"
                                className="field"
                                placeholder={hayVarias ? nombreTab(idxActiva) : 'Opcional'}
                                value={prod.puesto}
                                onChange={(e) => setProd('puesto', e.target.value)}
                              />
                              <datalist id="lista-puestos">
                                {settings.puestos.map((o) => (
                                  <option key={o} value={o} />
                                ))}
                              </datalist>
                            </>
                          )}
                        </Campo>
                      )}
                      <Campo
                        label={prod.modoPct ? 'Pieza (opcional)' : 'Pieza'}
                        className="sm:col-span-2"
                        error={intento ? errores.pieza : null}
                      >
                        {(i) => (
                          <PiezaPicker
                            id={i}
                            value={prod.piezaId || null}
                            invalido={intento && !!errores.pieza}
                            limpiable={prod.modoPct}
                            onChange={(p) => updProd((x) => ({ ...x, piezaId: p?.id ?? '', estandarManual: false }))}
                          />
                        )}
                      </Campo>
                      {prod.modoPct ? (
                        <Campo label="% del día" error={intento ? errores.buenas : null} hint="El % que se anota en la planilla (100 = cumplió justo)." ayuda={<p>Ejemplo: si debía hacer 100 piezas y hizo 95, ponés 95. Si hizo de más, puede pasar de 100.</p>}>
                          {(i) => <NumInput id={i} value={prod.pct} onChange={(v) => setProd('pct', v)} placeholder="0" suffix="%" className="text-lg font-semibold" />}
                        </Campo>
                      ) : (
                        <>
                          <Campo label={pieza?.unidad === 'metros' ? 'Cantidad producida (metros)' : 'Cantidad producida'} error={intento ? errores.buenas : null} ayuda={<p>Las piezas buenas que hizo. Las falladas van aparte, abajo.</p>}>
                            {(i) => <NumInput id={i} value={prod.buenas} onChange={(v) => setProd('buenas', v)} placeholder="0" suffix={u} className="text-lg font-semibold" />}
                          </Campo>
                          <Campo
                            label="Estándar por hora"
                            error={intento ? errores.estandar : null}
                            ayuda={
                              <>
                                <p>Cuántas piezas por hora tiene que hacer una persona en esta pieza. Viene del catálogo (Fijos → Piezas).</p>
                                <p>Si lo cambiás acá, cambia sólo para este registro.</p>
                              </>
                            }
                            hint={
                              prod.estandarManual && pieza && Number(prod.estandarHora) !== pieza.estandarHora ? (
                                <button type="button" className="text-copper underline-offset-2 hover:underline" onClick={() => setProd('estandarManual', false)}>
                                  Cambiado a mano · volver a {n0(pieza.estandarHora)}
                                </button>
                              ) : (
                                'Dato fijo de la pieza; se puede cambiar sólo acá.'
                              )
                            }
                          >
                            {(i) => (
                              <NumInput id={i} value={prod.estandarHora} onChange={(v) => updProd((x) => ({ ...x, estandarHora: v, estandarManual: true }))} suffix={`${u}/h`} />
                            )}
                          </Campo>
                        </>
                      )}
                      <div className="rounded-xl border border-line bg-paper/60 p-3 sm:col-span-2">
                        <SiNo
                          pregunta="¿Hubo piezas con falla?"
                          valor={prod.hayFallas}
                          onChange={(v) => setProd('hayFallas', v)}
                          si="Sí, hubo"
                          no="No"
                          ayuda={
                            <>
                              <p>Piezas que salieron mal y hay que descartar o rehacer.</p>
                              <p>No suman a la cantidad producida (no suben el %), pero sirven para ver la <b>calidad</b> en el Dashboard: qué pieza y qué tipo de falla se repite.</p>
                            </>
                          }
                        />
                        <AnimatePresence initial={false}>
                          {prod.hayFallas && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                              <div className="mt-3 grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                                <Campo label="¿Cuántas con falla?">
                                  {(i) => <NumInput id={i} value={prod.defectuosas} onChange={(v) => setProd('defectuosas', v)} placeholder="0" suffix={u} />}
                                </Campo>
                                <div>
                                  <span className="plate mb-1.5 block">¿Qué falla tuvieron?</span>
                                  <div role="radiogroup" aria-label="Tipo de falla" className="flex flex-wrap gap-1.5">
                                    {(settings.tiposFalla ?? []).map((t) => (
                                      <button
                                        key={t}
                                        type="button"
                                        role="radio"
                                        aria-checked={prod.tipoFalla === t}
                                        onClick={() => setProd('tipoFalla', prod.tipoFalla === t ? '' : t)}
                                        className={`rounded-full border px-3 py-1.5 text-[13px] ${prod.tipoFalla === t ? 'border-ink bg-ink text-paper' : 'border-line bg-surface hover:border-ink-3'}`}
                                      >
                                        {t}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </section>

                  <section className="panel p-5 sm:p-6">
                    <Paso
                      n={3}
                      titulo={b.producciones.length > 1 ? `Horario · ${nombreTab(idxActiva)}` : 'Horario'}
                      ayuda={
                        <>
                          <p>A qué hora entró y salió. Viene puesto el horario normal (se cambia en Fijos → Jornada).</p>
                          <p>Los descansos marcados se descuentan del tiempo: si no tomó el almuerzo, destildalo.</p>
                          <p>Si llegó tarde o se fue antes, cambiá la hora: la meta se ajusta sola y el % es justo.</p>
                        </>
                      }
                      extra={r.presenteMin > 0 ? `Presente ${duracion(r.presenteMin)}` : undefined}
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Campo label="Entrada" error={intento ? errores.horario : null}>
                        {(i) => <TimeField id={i} value={prod.entrada} onChange={(v) => updProd((x) => ({ ...x, entrada: v, descansosManual: false }))} />}
                      </Campo>
                      <Campo label="Salida">
                        {(i) => (
                          <div className="flex gap-2">
                            <div className="min-w-0 flex-1">
                              <TimeField id={i} value={prod.salida} onChange={(v) => updProd((x) => ({ ...x, salida: v, descansosManual: false }))} />
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary px-3"
                              onClick={() => updProd((x) => ({ ...x, salida: ahoraHHMM(), descansosManual: false }))}
                              title="Usar la hora actual"
                            >
                              <Clock className="size-4" /> <span className="hidden sm:inline">Ahora</span>
                            </button>
                          </div>
                        )}
                      </Campo>
                    </div>
                    {(prod.entrada !== settings.turnoEntrada || prod.salida !== settings.turnoSalida) && (
                      <button
                        type="button"
                        className="mt-2 text-[12.5px] text-copper hover:underline"
                        onClick={() => updProd((x) => ({ ...x, entrada: settings.turnoEntrada, salida: settings.turnoSalida, descansosManual: false }))}
                      >
                        Volver al horario habitual ({settings.turnoEntrada} a {settings.turnoSalida})
                      </button>
                    )}

                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="plate">Descansos</span>
                        {prod.descansosManual && (
                          <button type="button" className="text-[12.5px] text-copper hover:underline" onClick={() => setProd('descansosManual', false)}>
                            Recalcular según horario
                          </button>
                        )}
                      </div>
                      <ul className="divide-y divide-line rounded-xl border border-line">
                        {prod.descansos.length === 0 && <li className="p-3 text-sm text-ink-3">No hay descansos configurados.</li>}
                        {prod.descansos.map((d, idx) => {
                          const plan = settings.descansos.find((x) => x.id === d.id)
                          return (
                            <li key={d.id} className="flex items-center gap-3 px-3 py-2.5">
                              <Switch
                                on={d.tomado}
                                label={`Tomó ${d.nombre}`}
                                onChange={(v) => updProd((x) => ({ ...x, descansosManual: true, descansos: x.descansos.map((y, j) => (j === idx ? { ...y, tomado: v } : y)) }))}
                              />
                              <div className={`min-w-0 flex-1 text-[14px] ${d.tomado ? '' : 'text-ink-3 line-through decoration-ink-3/50'}`}>
                                {d.nombre}
                                {plan && <span className="ml-2 text-[12px] text-ink-3 num">{plan.hora} h</span>}
                              </div>
                              <div className="w-24">
                                <NumInput
                                  value={d.minutos}
                                  suffix="min"
                                  onChange={(v) =>
                                    updProd((x) => ({ ...x, descansosManual: true, descansos: x.descansos.map((y, j) => (j === idx ? { ...y, minutos: Number(v) || 0 } : y)) }))
                                  }
                                />
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                      <p className="mt-1.5 text-[12.5px] text-ink-3">Se descuenta solo si la hora del descanso cae dentro del horario. Si salió antes del almuerzo, no se le descuenta.</p>
                    </div>
                  </section>

                  <section className="panel p-5 sm:p-6">
                    <Paso
                      n={4}
                      titulo="Paradas no planificadas"
                      ayuda={
                        <>
                          <p>Tiempo que no pudo producir por algo ajeno a él: máquina rota, falta de material, cambio de herramienta…</p>
                          <p>Es opcional. Sirve para ver en el Dashboard en qué se pierde el tiempo.</p>
                        </>
                      }
                      extra="Cada minuto acá es plata perdida"
                    />
                    <AnimatePresence initial={false}>
                      {prod.paradas.map((p, idx) => (
                        <motion.div
                          key={p.id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="grid grid-cols-[minmax(0,1fr)_104px_40px] items-center gap-2 pb-2">
                            <select
                              className="field"
                              value={p.motivo}
                              aria-label="Motivo"
                              onChange={(e) => updProd((x) => ({ ...x, paradas: x.paradas.map((y, j) => (j === idx ? { ...y, motivo: e.target.value } : y)) }))}
                            >
                              {settings.motivosParada.map((m) => (
                                <option key={m}>{m}</option>
                              ))}
                            </select>
                            <NumInput
                              value={p.minutos}
                              suffix="min"
                              onChange={(v) => updProd((x) => ({ ...x, paradas: x.paradas.map((y, j) => (j === idx ? { ...y, minutos: Number(v) || 0 } : y)) }))}
                            />
                            <button
                              type="button"
                              className="btn btn-ghost px-2.5"
                              aria-label="Quitar parada"
                              onClick={() => updProd((x) => ({ ...x, paradas: x.paradas.filter((_, j) => j !== idx) }))}
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => updProd((x) => ({ ...x, paradas: [...x.paradas, { id: nuevoId(), motivo: settings.motivosParada[0] ?? 'Otro', minutos: 10 }] }))}
                    >
                      <Plus className="size-4" /> Agregar parada
                    </button>
                  </section>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {prod.id && (
              <CambiosAnteriores
                id={prod.id}
                onVolver={(reg) => {
                  updProd(() => prodDeRegistro(reg))
                  if (b.producciones.length === 1) {
                    setB((x) => ({
                      ...x,
                      fecha: reg.fecha,
                      estado: estadoDeRegistro(reg),
                      motivoAusencia: reg.motivoAusencia ?? x.motivoAusencia,
                    }))
                  }
                }}
              />
            )}

            {(completo || sinProd) && (
              <section className="panel p-5 sm:p-6">
                <Campo label="Notas">
                  {(i) => (
                    <textarea
                      id={i}
                      rows={2}
                      className="field resize-y"
                      placeholder={sinProd ? 'Ej.: avisó por teléfono, certificado médico, qué hizo ese día…' : 'Opcional'}
                      value={prod.notas}
                      onChange={(e) => setProd('notas', e.target.value)}
                    />
                  )}
                </Campo>
              </section>
            )}

            <div className="sticky bottom-20 z-20 lg:bottom-4">
              <button className="btn btn-primary w-full py-3.5 text-[15px] shadow-lg" onClick={guardar} disabled={!repo}>
                <Save className="size-4" />{' '}
                {b.editandoId
                  ? b.producciones.length > 1 && !guardarSinPct
                    ? `Guardar cambios (${b.producciones.length} producciones)`
                    : 'Guardar cambios'
                  : b.estado === 'falta'
                    ? 'Registrar falta'
                    : guardarSinPct
                      ? 'Guardar estado del día'
                      : b.producciones.length > 1
                        ? `Guardar ${b.producciones.length} producciones`
                        : 'Guardar registro'}
                {!guardarSinPct && (b.producciones.length > 1 ? resumenDia.promedio != null : tieneProduccion && r.cumplimiento != null) && (
                  <span className="ml-1 rounded-md bg-black/15 px-2 py-0.5 text-[13px] num">
                    {b.producciones.length > 1
                      ? `${n1(resumenDia.promedio!)} % prom.`
                      : `${Math.round((r.cumplimiento ?? 0) * 1000) / 10} %`}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ───────── Resultado en vivo ───────── */}
          <aside className="min-w-0">
            <div className="panel space-y-5 p-5 sm:p-6 xl:sticky xl:top-8">
              <div className="flex items-center justify-between gap-3">
                <span className="plate">{b.producciones.length > 1 ? `Resultado · ${nombreTab(idxActiva)}` : 'Resultado del día'}</span>
                {pieza && !sinProd && !prod.modoPct && (
                  <span className="truncate text-[12.5px] text-ink-2">
                    {pieza.proceso} · {pieza.nombre}
                  </span>
                )}
              </div>

              {!guardarSinPct && b.producciones.length > 1 && (
                <div className="rounded-xl border border-copper/35 bg-copper/[0.07] p-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="plate">Promedio del día</span>
                    {resumenDia.promedio != null ? (
                      <Pildora estado={estadoDe(resumenDia.promedio / 100, settings)}>{n1(resumenDia.promedio)} %</Pildora>
                    ) : (
                      <span className="text-[12.5px] text-ink-3">—</span>
                    )}
                  </div>
                  <ul className="mt-2 space-y-1 text-[12.5px]">
                    {b.producciones.map((p, i) => {
                      const res = resultados[i]
                      const pctVal = !sinDatosProd(p) && res?.cumplimiento != null ? res.cumplimiento * 100 : null
                      const sel = i === idxActiva
                      return (
                        <li key={p.key}>
                          <button
                            type="button"
                            onClick={() => setDia('activa', i)}
                            className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left transition-colors ${sel ? 'bg-surface font-semibold text-ink ring-1 ring-copper/40' : 'text-ink-2 hover:bg-surface/60'}`}
                          >
                            <span className="truncate">
                              {nombreTab(i)}
                              {!p.modoPct && <span className="ml-1.5 text-[11px] font-normal text-ink-3 num">{p.entrada}–{p.salida}</span>}
                            </span>
                            <span className="ml-2 shrink-0 num">{pctVal != null ? `${n1(pctVal)} %` : '—'}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              {guardarSinPct ? (
                <div className="grid place-items-center gap-3 py-10 text-center">
                  <div
                    className="grid size-16 place-items-center rounded-full ring-1 ring-line"
                    style={{ background: INFO_ESTADO[b.estado].color, color: INFO_ESTADO[b.estado].texto }}
                  >
                    <CalendarX2 className="size-7" />
                  </div>
                  <div className="display text-xl font-bold">
                    {b.operario || 'El operario'}: {INFO_ESTADO[b.estado].nombre.toLowerCase()}
                  </div>
                  <p className="max-w-64 text-[13.5px] text-ink-2">
                    {b.estado === 'falta' ? `${b.motivoAusencia}. ` : ''}
                    {pctOpcional ? (
                      <>Sin % no cuenta para el cumplimiento. Si cargás el % del día (o la cantidad), sí cuenta.</>
                    ) : (
                      <>
                        No cuenta para el cumplimiento; se ve en <b>Asistencia y producción</b> y en la planilla del mes.
                      </>
                    )}
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col">
                    <Bobina valor={tieneProduccion ? r.cumplimiento : null} estado={tieneProduccion ? r.estado : 'vacio'} size={210} />
                    <dl className="grid w-full grid-cols-2 gap-x-4 gap-y-3">
                      <Dato label="Meta según horario" valor={sinEstandar ? null : r.meta} fmt={n0} unidad={u} sub={sinEstandar ? 'falta el estándar' : undefined} />
                      <Dato label="Producido" valor={tieneProduccion || (sinEstandar && !sinDatos) ? r.buenas : null} fmt={n0} unidad={u} />
                      <Dato
                        label={r.excedente > 0 ? 'Excedente' : 'Faltante'}
                        valor={tieneProduccion ? (r.excedente > 0 ? r.excedente : r.faltantes) : null}
                        fmt={n0}
                        unidad={u}
                        tono={tieneProduccion ? (r.excedente > 0 ? 'ok' : r.faltantes > 0 ? 'bad' : undefined) : undefined}
                      />
                      <Dato label="Tiempo productivo" valor={r.planificadoMin} fmt={(v) => duracion(v)} />
                    </dl>
                  </div>

                  {!prod.modoPct && !sinDatos && r.planificadoMin > 0 && (completo || sinEstandar) && (
                    <RitmoEnVivo
                      buenas={Number(prod.buenas) || 0}
                      planificadoMin={r.planificadoMin}
                      marchaMin={r.marchaMin}
                      estandar={Number(prod.estandarHora) || 0}
                      unidad={u}
                      pieza={pieza}
                      onUsar={(v) => updProd((x) => ({ ...x, estandarHora: v, estandarManual: true }))}
                    />
                  )}

                  {tieneProduccion && (
                    <div className="rounded-xl bg-paper p-4">
                      <div className="flex items-baseline justify-between">
                        <span className="plate">Minutos perdidos</span>
                        <span className={`display text-2xl font-bold ${r.minutosPerdidos > 0.5 ? 'text-bad' : 'text-ok'}`}>
                          <AnimatedNumber value={Math.max(0, r.minutosPerdidos)} format={(v) => duracion(v)} />
                        </span>
                      </div>
                      {settings.costoHora > 0 && (
                        <div className="mt-1 flex items-baseline justify-between text-[13.5px]">
                          <span className="text-ink-2">Equivale a</span>
                          <span className="num font-semibold">{plata(r.costoPerdido, settings.moneda)}</span>
                        </div>
                      )}
                      {completo && r.minutosPerdidos > 0.5 && (
                        <div className="mt-2 grid grid-cols-2 gap-2 text-[12.5px] text-ink-2">
                          <span>
                            Por paradas: <b className="num text-ink">{duracion(r.perdidaParadasMin)}</b>
                          </span>
                          <span>
                            Por ritmo: <b className="num text-ink">{duracion(Math.max(0, r.perdidaRitmoMin))}</b>
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {completo && (
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4">
                      <Dato label={`Real ${u}/h`} valor={tieneProduccion || (sinEstandar && !sinDatos) ? r.porHoraReal : null} fmt={n1} sub={`Estándar ${n0(Number(prod.estandarHora) || null)}`} />
                      <Dato label="Seg / pieza real" valor={tieneProduccion || (sinEstandar && !sinDatos) ? r.segPorPiezaReal : null} fmt={n1} sub={`Estándar ${n1(r.segPorPiezaStd)}`} />
                      <Dato label="Ritmo en marcha" valor={tieneProduccion && r.ritmoMarcha != null ? r.ritmoMarcha * 100 : null} fmt={(v) => `${n1(v)} %`} sub="Sin contar paradas" />
                      <Dato label="Calidad" valor={tieneProduccion && r.calidad != null ? r.calidad * 100 : null} fmt={(v) => `${n1(v)} %`} sub="Producida / (producida + falla)" />
                    </dl>
                  )}

                  <div className="border-t border-line pt-4">
                    <div className="plate mb-3">¿Dónde se fue el tiempo?</div>
                    <LineaTurno r={r} entrada={prod.entrada} salida={prod.salida} sinProduccion={!tieneProduccion} />
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      <DialogoConfirmar
        abierto={quitarConfirm != null}
        titulo={b.producciones.length > 1 ? `¿Seguro que querés quitar ${quitarConfirm?.nombre ?? 'esta producción'}?` : '¿Seguro que querés quitar este registro?'}
        si="Sí, quitar"
        no="No, dejarlo"
        cargando={quitando}
        onSi={confirmarQuitarProd}
        onNo={() => setQuitarConfirm(null)}
      >
        <p>
          Deja de contar en la planilla y en los promedios. <b>No se borra</b>: queda en <b>Historial → Papelera</b> y se puede recuperar cuando quieras.
        </p>
      </DialogoConfirmar>
    </div>
  )
}

/** Textos cortos para los botones de "¿Cómo fue su día?" */
const ETIQUETA_ESTADO: Partial<Record<EstadoDia, string>> = {
  produccion: 'Produjo',
  falta: 'Faltó',
  trabajos_varios: 'Trabajos varios',
  problemas: 'Problemas al fabricar',
}

function Paso({ n, titulo, extra, ayuda }: { n: number; titulo: string; extra?: string; ayuda?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline gap-3">
      <span className="display text-[13px] font-bold text-copper num">0{n}</span>
      <h2 className="display flex items-center gap-1.5 text-[18px] font-semibold">
        {titulo}
        {ayuda && <Ayuda titulo={titulo}>{ayuda}</Ayuda>}
      </h2>
      {extra && <span className="ml-auto text-[12.5px] text-ink-3">{extra}</span>}
    </div>
  )
}

function Dato({
  label,
  valor,
  fmt,
  unidad,
  sub,
  tono,
}: {
  label: string
  valor: number | null
  fmt: (v: number) => string
  unidad?: string
  sub?: string
  tono?: 'ok' | 'bad'
}) {
  return (
    <div>
      <dt className="text-[12px] text-ink-2">{label}</dt>
      <dd className={`display text-[22px] leading-tight font-bold ${tono === 'ok' ? 'text-ok' : tono === 'bad' ? 'text-bad' : ''}`}>
        <AnimatedNumber value={valor} format={fmt} />
        {unidad && valor != null && <span className="ml-1 text-[13px] font-medium text-ink-3">{unidad}</span>}
      </dd>
      {sub && <div className="text-[11.5px] text-ink-3 num">{sub}</div>}
    </div>
  )
}

/**
 * Ritmo real en vivo: cuántas piezas por hora está haciendo según la cantidad y el horario.
 * Sirve sobre todo cuando una pieza no tiene estándar: da una base para fijarlo.
 */
function RitmoEnVivo({
  buenas,
  planificadoMin,
  marchaMin,
  estandar,
  unidad,
  pieza,
  onUsar,
}: {
  buenas: number
  planificadoMin: number
  marchaMin: number
  estandar: number
  unidad: string
  pieza?: Pieza
  onUsar: (v: number) => void
}) {
  const { repo, settings } = useDatos()
  const toast = useToast()
  const [confirmar, setConfirmar] = useState(false)
  if (buenas <= 0) return null
  const porHora = buenas / (planificadoMin / 60)
  const enMarcha = marchaMin > 0 && marchaMin < planificadoMin - 0.5 ? buenas / (marchaMin / 60) : null
  const seg = 3600 / porHora
  const netas = horasNetasJornada({ jornadaHoras: minutosPresente(settings.turnoEntrada, settings.turnoSalida) / 60, descansos: settings.descansos })
  const redondo = Math.round(porHora)
  const sinStd = !(estandar > 0)
  return (
    <div className={`rounded-xl border p-4 ${sinStd ? 'border-copper/40 bg-copper/[0.07]' : 'border-line bg-paper'}`}>
      <div className="flex items-center gap-1.5">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-copper opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-copper" />
        </span>
        <span className="plate">Ritmo real (en vivo)</span>
        <Ayuda titulo="Ritmo real">
          <p>Se calcula con lo que cargaste: <b>cantidad producida ÷ tiempo productivo</b> (horario menos descansos).</p>
          <p>Si la pieza no tiene estándar, este número sirve de base. Ojo: un solo día no alcanza para fijarlo; conviene mirar varios días o medir con el cronómetro (Herramientas).</p>
        </Ayuda>
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="display text-[30px] font-bold num">{n1(porHora)}</span>
        <span className="text-[14px] text-ink-2">{unidad} por hora</span>
      </div>
      <ul className="mt-1 space-y-0.5 text-[13px] text-ink-2">
        <li>
          1 {unidad === 'm' ? 'metro' : 'pieza'} cada <b className="num text-ink">{n1(seg)} segundos</b>
        </li>
        <li>
          En una jornada completa ({n1(netas)} h productivas) serían unas <b className="num text-ink">{n0(porHora * netas)}</b> {unidad}
        </li>
        {enMarcha && (
          <li>
            Sin contar las paradas: <b className="num text-ink">{n1(enMarcha)}</b> {unidad}/h
          </li>
        )}
        {!sinStd && (
          <li>
            El estándar es <b className="num text-ink">{n0(estandar)}</b> {unidad}/h:{' '}
            <b className={porHora >= estandar ? 'text-ok' : 'text-bad'}>
              {porHora >= estandar ? `${n1(porHora - estandar)} más por hora` : `${n1(estandar - porHora)} menos por hora`}
            </b>
          </li>
        )}
      </ul>
      {sinStd && (
        <div className="mt-3 space-y-2">
          <p className="text-[13px]">Esta pieza no tiene estándar, así que no se puede sacar el %. Podés usar este ritmo:</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary py-1.5 text-[13px]" onClick={() => onUsar(redondo)}>
              Usar {n0(redondo)} {unidad}/h en este día
            </button>
            {pieza && (
              <button type="button" className="btn btn-secondary py-1.5 text-[13px]" onClick={() => setConfirmar(true)}>
                Guardarlo como estándar de la pieza
              </button>
            )}
          </div>
          {confirmar && pieza && (
            <div className="rounded-lg border border-line bg-surface p-3 text-[13px]">
              <p>
                ¿Guardar <b>{n0(redondo)} {unidad}/h</b> como estándar de <b>{pieza.nombre}</b>? Se usa de acá en adelante; los días ya cargados no cambian (y el valor anterior queda guardado).
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary py-1.5"
                  onClick={async () => {
                    await repo?.guardarPieza({ ...pieza, estandarHora: redondo })
                    onUsar(redondo)
                    setConfirmar(false)
                    toast(`Estándar de ${pieza.nombre}: ${n0(redondo)} ${unidad}/h`)
                  }}
                >
                  Sí, guardar
                </button>
                <button type="button" className="btn btn-ghost py-1.5" onClick={() => setConfirmar(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
