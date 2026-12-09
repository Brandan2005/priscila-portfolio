import { AnimatePresence, motion } from 'motion/react'
import { DOCUMENTO, REVISION } from '../lib/documento'
import { BarChart3, CalendarCheck, ClipboardPen, Cloud, HardDrive, History, Moon, Settings2, Sun, Timer } from 'lucide-react'
import { NavLink, useLocation, useOutlet } from 'react-router-dom'
import { useDatos } from '../data/store'
import { usePrefs } from '../lib/prefs'
import { Segmentado } from './ui'

const NAV = [
  { to: '/', label: 'Cargar día', corto: 'Cargar', icon: ClipboardPen },
  { to: '/asistencia', label: 'Asistencia y producción', corto: 'Asistencia', icon: CalendarCheck },
  { to: '/historial', label: 'Historial', corto: 'Historial', icon: History },
  { to: '/dashboard', label: 'Dashboard', corto: 'Dashboard', icon: BarChart3 },
  { to: '/herramientas', label: 'Herramientas', corto: 'Herram.', icon: Timer },
  { to: '/configuracion', label: 'Fijos', corto: 'Fijos', icon: Settings2 },
]

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 32 32" className="size-9" aria-hidden>
        <circle cx="16" cy="16" r="11" fill="none" stroke="#3a342c" strokeWidth="4.5" />
        <motion.circle
          cx="16"
          cy="16"
          r="11"
          fill="none"
          stroke="#D2733C"
          strokeWidth="4.5"
          strokeLinecap="round"
          transform="rotate(-90 16 16)"
          initial={{ strokeDasharray: '0 70' }}
          animate={{ strokeDasharray: '52 70' }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle cx="16" cy="16" r="3" fill="#F7F4EE" />
      </svg>
      <div className="leading-tight">
        <div className="display text-[15px] font-bold text-[#F7F4EE]">Producción</div>
        <div className="hidden text-[11px] tracking-[0.12em] text-[#9a9285] uppercase sm:block lg:block">Control por segundos</div>
      </div>
    </div>
  )
}

const CREDITO_URL = 'https://pmbdesarrolloweb.com.ar/'

/** Código del documento para auditoría (el mismo que va en los Excel y en la planilla impresa) */
function CodigoDocumento({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-between gap-2 text-[11.5px] font-semibold tracking-wide num ${className}`} title="Código del documento (auditoría)">
      <span>{DOCUMENTO.codigo}</span>
      <span>{REVISION}</span>
      <span>{DOCUMENTO.fecha}</span>
    </div>
  )
}

function Credito({ className = '' }: { className?: string }) {
  return (
    <a
      href={CREDITO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-[11px] transition-colors hover:text-copper ${className}`}
    >
      Desarrollado por <span className="font-semibold underline-offset-2 hover:underline">PMB Desarrollo Web</span>
    </a>
  )
}

export function Layout() {
  const { modo, setModo, tema, setTema } = usePrefs()
  const { repo } = useDatos()
  const loc = useLocation()
  const outlet = useOutlet()

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      {/* Barra lateral (escritorio) */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-rail px-4 py-6 lg:flex">
        <Logo />
        <nav className="mt-10 flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-colors ${
                  isActive ? 'text-[#F7F4EE]' : 'text-[#9a9285] hover:text-[#F7F4EE]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-activo"
                      className="absolute inset-0 rounded-lg bg-[#2b2620]"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                  {isActive && (
                    <motion.span layoutId="nav-cobre" className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[#D2733C]" />
                  )}
                  <Icon className="relative size-[18px]" strokeWidth={1.8} />
                  <span className="relative">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="rounded-xl bg-[#24201b] p-3">
            <div className="mb-2 text-[11px] tracking-[0.1em] text-[#9a9285] uppercase">Vista</div>
            <div className="flex gap-1">
              {(['simple', 'completo'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setModo(m)}
                  className={`flex-1 rounded-md py-1.5 text-[12.5px] font-semibold capitalize transition-colors ${
                    modo === m ? 'bg-[#F7F4EE] text-[#1C1A17]' : 'text-[#9a9285] hover:text-[#F7F4EE]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between px-1 text-[12px] text-[#9a9285]">
            <span className="flex items-center gap-1.5">
              {repo?.modo === 'firebase' ? <Cloud className="size-3.5" /> : <HardDrive className="size-3.5" />}
              {repo?.modo === 'firebase' ? 'Firebase · en vivo' : 'Guardado local'}
            </span>
            <button
              onClick={() => setTema(tema === 'dark' ? 'light' : 'dark')}
              className="rounded-md p-1.5 hover:bg-[#2b2620] hover:text-[#F7F4EE]"
              aria-label="Cambiar tema"
            >
              {tema === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
          <div className="space-y-2 border-t border-[#2b2620] px-1 pt-3">
            <CodigoDocumento className="rounded-md bg-[#24201b] px-2.5 py-1.5 text-[#c9c1b3]" />
            <Credito className="text-[#6f685c]" />
          </div>
        </div>
      </aside>

      {/* Cabecera móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-rail px-4 py-3 lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <Segmentado
            nombre="modo-movil"
            valor={modo}
            onChange={setModo}
            opciones={[
              { valor: 'simple', label: 'Simple' },
              { valor: 'completo', label: 'Completo' },
            ]}
          />
          <button
            onClick={() => setTema(tema === 'dark' ? 'light' : 'dark')}
            className="rounded-md p-2 text-[#9a9285]"
            aria-label="Cambiar tema"
          >
            {tema === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </div>
      </header>

      <main className="min-w-0 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={loc.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-[1280px]"
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
        {/* Pie con el código del documento y el crédito (sólo celular; en la compu van fijos en la barra lateral) */}
        <div className="mx-auto mt-10 max-w-xs space-y-2 text-center lg:hidden">
          <CodigoDocumento className="rounded-lg border border-line bg-surface px-3 py-2 text-ink-2" />
          <Credito className="text-ink-3 opacity-70" />
        </div>
      </main>

      {/* Navegación inferior (móvil) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {NAV.map(({ to, corto, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold ${isActive ? 'text-copper' : 'text-ink-3'}`
            }
          >
            <Icon className="size-5" strokeWidth={1.8} />
            {corto}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
