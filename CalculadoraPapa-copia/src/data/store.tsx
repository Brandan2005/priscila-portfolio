import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { firebaseConfigurado, getRepo, type Repo } from './repo'
import { SETTINGS_INICIALES } from './seed'
import { aplicarCategorias } from '../lib/estados'
import { PROCESOS, type Operario, type Pieza, type Registro, type Settings, type Version } from './types'

interface Datos {
  repo: Repo | null
  /** Registros vigentes (sin los que están en la papelera) */
  registros: Registro[]
  /** Los que están en la papelera: se pueden recuperar */
  anulados: Registro[]
  /** Todos, para el respaldo técnico */
  registrosTodos: Registro[]
  piezas: Pieza[]
  operarios: Operario[]
  settings: Settings
  cargando: boolean
}

const Ctx = createContext<Datos | null>(null)

/** Orden de procesos: General primero (es la pieza de la hoja "Produccion" del Excel). */
const ordenProceso = (p: string) => (p === 'General' ? -1 : PROCESOS.indexOf(p as never))

// Mientras no llegó la configuración, valen las categorías por defecto (incluye "Improductivo")
aplicarCategorias(SETTINGS_INICIALES)

export function DataProvider({ children }: { children: ReactNode }) {
  const [repo, setRepo] = useState<Repo | null>(null)
  const [registros, setRegistros] = useState<Registro[] | null>(null)
  const [piezas, setPiezas] = useState<Pieza[] | null>(null)
  const [operarios, setOperarios] = useState<Operario[] | null>(null)
  const [settings, setSettings] = useState<Settings | null>(null)

  useEffect(() => {
    let unsubs: (() => void)[] = []
    let vivo = true
    getRepo().then((r) => {
      if (!vivo) return
      setRepo(r)
      unsubs = [r.subRegistros(setRegistros), r.subPiezas(setPiezas), r.subOperarios(setOperarios), r.subSettings((st) => {
          // Las categorías del día (Fijos → Listas) se aplican antes de dibujar
          aplicarCategorias(st)
          setSettings(st)
        })]
    })
    return () => {
      vivo = false
      unsubs.forEach((u) => u())
    }
  }, [])

  /*
   * SEGURIDAD — la información nunca se pierde:
   *  1. No existe ninguna función para borrar (ni en la página ni en la capa de datos).
   *  2. Antes de modificar algo que ya existe, se guarda una copia de cómo estaba ("versiones").
   *     Ese archivo sólo crece: las reglas de Firebase no dejan modificarlo ni borrarlo.
   *  3. Las reglas de Firebase rechazan cualquier borrado, aunque alguien lo intente por fuera de la página.
   */
  const todosRef = useRef<Registro[]>([])
  todosRef.current = registros ?? []
  const opsRef = useRef<Operario[]>([])
  opsRef.current = operarios ?? []
  const piezasRef = useRef<Pieza[]>([])
  piezasRef.current = piezas ?? []
  const settingsRef = useRef<Settings | null>(null)
  settingsRef.current = settings

  const repoSeguro = useMemo<Repo | null>(() => {
    if (!repo) return null
    const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
    const ahora = () => Date.now()
    const vid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
    /** Copias de lo que va a cambiar (sólo lo que ya existía y es distinto) */
    function copias<T extends { id: string }>(coleccion: Version['coleccion'], nuevos: T[], actuales: T[], motivo: string): Version[] {
      const porId = new Map(actuales.map((x) => [x.id, x]))
      return nuevos.flatMap((n) => {
        const antes = porId.get(n.id)
        if (!antes) return []
        const sinSello = (x: T) => ({ ...x, actualizado: undefined })
        if (igual(sinSello(antes), sinSello(n))) return []
        return [{ id: vid(), coleccion, docId: n.id, antes, guardado: ahora(), motivo }]
      })
    }
    const guardarRegs = async (regs: Registro[], motivo = 'corrección') => {
      const v = copias('registros', regs, todosRef.current, motivo)
      if (v.length) await repo.guardarVersiones(v) // primero la copia, después el cambio
      await repo.guardarRegistros(regs)
    }
    const marcar = async (ids: string[], anulado: number | undefined, motivo: string) => {
      const set = new Set(ids)
      const regs = todosRef.current.filter((r) => set.has(r.id)).map((r) => ({ ...r, anulado, actualizado: ahora() }))
      if (regs.length) await guardarRegs(regs, motivo)
    }
    return {
      ...repo,
      guardarRegistro: (r) => guardarRegs([r]),
      guardarRegistros: (rs) => guardarRegs(rs),
      anularRegistros: (ids, motivo) => marcar(ids, ahora(), motivo),
      restaurarRegistros: (ids) => marcar(ids, undefined, 'recuperado de la papelera'),
      guardarOperario: async (o) => {
        const v = copias('operarios', [o], opsRef.current, 'cambio de operario')
        if (v.length) await repo.guardarVersiones(v)
        await repo.guardarOperario(o)
      },
      guardarOperarios: async (os) => {
        const v = copias('operarios', os, opsRef.current, 'cambio de operario')
        if (v.length) await repo.guardarVersiones(v)
        await repo.guardarOperarios(os)
      },
      guardarPieza: async (p) => {
        const v = copias('piezas', [p], piezasRef.current, 'cambio de pieza')
        if (v.length) await repo.guardarVersiones(v)
        await repo.guardarPieza(p)
      },
      guardarSettings: async (st) => {
        const antes = settingsRef.current
        if (antes && !igual(antes, st)) await repo.guardarVersiones([{ id: vid(), coleccion: 'config', docId: 'settings', antes, guardado: ahora(), motivo: 'cambio de configuración' }])
        await repo.guardarSettings(st)
      },
    }
  }, [repo])

  const value = useMemo<Datos>(
    () => ({
      repo: repoSeguro,
      registros: (registros ?? []).filter((r) => !r.anulado),
      anulados: (registros ?? []).filter((r) => r.anulado).sort((a, b) => (b.anulado ?? 0) - (a.anulado ?? 0)),
      registrosTodos: registros ?? [],
      piezas: (piezas ?? []).slice().sort((a, b) => ordenProceso(a.proceso) - ordenProceso(b.proceso) || a.nombre.localeCompare(b.nombre, 'es')),
      operarios: (operarios ?? []).slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
      settings: settings ?? SETTINGS_INICIALES,
      cargando: !repo || registros == null || piezas == null || settings == null || operarios == null,
    }),
    [repo, repoSeguro, registros, piezas, operarios, settings],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDatos() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useDatos fuera de DataProvider')
  return c
}

/** Pieza por defecto: la "Pieza hoja Producción" (proceso General). */
export function piezaPorDefecto(piezas: Pieza[]): Pieza | undefined {
  return piezas.find((p) => p.proceso === 'General' && p.activa) ?? piezas.find((p) => p.activa)
}

export { firebaseConfigurado }
