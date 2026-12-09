import { useState, useEffect } from 'react'
import { Users, Calendar, Flame, LogOut, Sun, Moon, Loader2 } from 'lucide-react'
import { useClientes } from '../hooks/useClientes'
import ClientesTable from '../components/admin/ClientesTable'
import ClienteModal from '../components/admin/ClienteModal'
import CalendarioView from '../components/admin/CalendarioView'

// ── Protección simple con contraseña (Beta) ────────────────────────────────────
const ADMIN_PASSWORD = 'demo' // copia demo: la contraseña real no se publica (también se entra con "Entrar como…")

const TABS = [
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'calendario', label: 'Calendario', icon: Calendar },
]

// ── Componente Dolar API ───────────────────────────────────────────────────────
function DolarWidget() {
  const [dolares, setDolares] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    Promise.all([
      fetch('https://dolarapi.com/v1/dolares/blue').then(r => r.json()),
      fetch('https://dolarapi.com/v1/dolares/tarjeta').then(r => r.json()),
      fetch('https://dolarapi.com/v1/dolares/oficial').then(r => r.json())
    ])
      .then(data => {
        setDolares(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching dolares:', err)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (dolares.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % dolares.length)
      }, 4000)
      return () => clearInterval(interval)
    }
  }, [dolares])

  if (loading) {
    return (
      <div className="flex items-center justify-center w-32 h-10 bg-slate-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 text-slate-400 dark:text-white/40">
        <Loader2 size={14} className="animate-spin" />
      </div>
    )
  }

  if (dolares.length === 0) return null

  const dolarActual = dolares[currentIndex]

  return (
    <div className="flex flex-col sm:flex-row items-center sm:gap-4 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-none min-w-[200px] justify-center overflow-hidden">
      <div key={dolarActual.nombre} className="flex flex-col sm:flex-row items-center sm:gap-4 animate-fade-in">
        <div className="flex items-center gap-1.5 min-w-[60px] justify-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-green-600 dark:text-green-400">
            {dolarActual.nombre === 'Oficial' ? 'Oficial' : dolarActual.nombre}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:gap-1 items-center">
            <span className="text-slate-500 dark:text-white/50 text-[10px] uppercase">Compra</span>
            <span className="font-bold text-slate-800 dark:text-white">${dolarActual.compra}</span>
          </div>
          <div className="w-px h-6 bg-gray-300 dark:bg-white/10 hidden sm:block" />
          <div className="flex flex-col sm:flex-row sm:gap-1 items-center">
            <span className="text-slate-500 dark:text-white/50 text-[10px] uppercase">Venta</span>
            <span className="font-bold text-slate-800 dark:text-white">${dolarActual.venta}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [autenticado, setAutenticado] = useState(
    () => sessionStorage.getItem('pmb_admin') === 'true'
  )
  const [passInput, setPassInput] = useState('')
  const [passError, setPassError] = useState('')
  const [activeTab, setActiveTab] = useState('clientes')
  const [modalOpen, setModalOpen] = useState(false)
  const [clienteEdit, setClienteEdit] = useState(null)

  // Theme state
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('pmb_theme') === 'dark' || false
  })

  useEffect(() => {
    localStorage.setItem('pmb_theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const { clientes, loading, agregarCliente, editarCliente, borrarCliente } = useClientes()

  // ── Login ────────────────────────────────────────────────────────────────
  const handleLogin = (e) => {
    e.preventDefault()
    if (passInput === ADMIN_PASSWORD) {
      sessionStorage.setItem('pmb_admin', 'true')
      setAutenticado(true)
    } else {
      setPassError('Contraseña incorrecta')
      setTimeout(() => setPassError(''), 2500)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('pmb_admin')
    setAutenticado(false)
  }

  // ── CRUD Handlers ────────────────────────────────────────────────────────
  const handleNuevo = () => {
    setClienteEdit(null)
    setModalOpen(true)
  }

  const handleEditar = (cliente) => {
    setClienteEdit(cliente)
    setModalOpen(true)
  }

  const handleSave = async (datos) => {
    if (clienteEdit) {
      await editarCliente(clienteEdit.id, datos)
    } else {
      await agregarCliente(datos)
    }
    setModalOpen(false)
  }

  const handleEstadoChange = async (id, nuevoEstado) => {
    await editarCliente(id, { estado: nuevoEstado })
  }

  // ── Wrapper class for dark mode ──────────────────────────────────────────
  const layoutClasses = isDark ? 'dark bg-slate-900 text-white min-h-screen' : 'bg-slate-50 text-slate-800 min-h-screen'

  // ── Login Screen ─────────────────────────────────────────────────────────
  if (!autenticado) {
    return (
      <div className={isDark ? 'dark' : ''}>
        <div className="min-h-screen bg-slate-50 dark:bg-dark-900 bg-grid flex items-center justify-center px-4 relative overflow-hidden transition-colors duration-300">
          {/* Theme Toggle Login */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-slate-500 dark:text-white/60 hover:text-blue-600 dark:hover:text-white shadow-sm"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Glow */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[500px] h-[500px] rounded-full bg-blue-500/10 dark:bg-brand-500/10 blur-[120px]" />
          </div>

          <div className="relative bg-white/80 dark:glass border border-gray-200 dark:border-white/10 rounded-3xl p-8 sm:p-12 
                          w-full max-w-sm shadow-2xl backdrop-blur-xl">
            {/* Logo */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 dark:bg-brand-500 flex items-center justify-center 
                              shadow-lg dark:glow-orange mb-4">
                <Flame size={26} className="text-white" />
              </div>
              <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">Panel Admin</h1>
              <p className="text-slate-500 dark:text-white/40 text-sm mt-1">PMB Servicios</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="form-label">Contraseña</label>
                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="En la demo: demo"
                  className="form-input"
                  autoFocus
                />
              </div>

              {passError && (
                <p className="text-red-500 dark:text-red-400 text-xs font-medium">{passError}</p>
              )}

              <button type="submit" className="btn-primary w-full py-3 mt-2">
                Ingresar
              </button>
            </form>

            <p className="text-center text-slate-400 dark:text-white/25 text-xs mt-6">
              Área restringida — Solo personal autorizado
            </p>
          </div>
        </div>
      </div>
    )
  }

  // ── Panel Principal ──────────────────────────────────────────────────────
  return (
    <div className={isDark ? 'dark' : ''}>
      <div className={`flex flex-col transition-colors duration-300 ${isDark ? 'bg-slate-900' : 'bg-slate-50'} min-h-screen`}>

        {/* Navbar Admin */}
        <nav className="sticky top-0 z-40 bg-white/95 dark:bg-dark-800/95 backdrop-blur-xl border-b border-gray-200 dark:border-white/8 px-4 py-3 shadow-sm dark:shadow-none transition-colors duration-300">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

            {/* Top row for mobile (Logo + Controls) */}
            <div className="w-full md:w-auto flex items-center justify-between">
              {/* Logo */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 dark:bg-brand-500 flex items-center justify-center">
                  <Flame size={15} className="text-white" />
                </div>
                <span className="font-display font-bold text-slate-800 dark:text-white text-sm">
                  PMB <span className="text-blue-600 dark:gradient-text">Admin</span>
                </span>
              </div>

              {/* Controls on Mobile */}
              <div className="flex items-center gap-2 md:hidden">
                <button
                  onClick={() => setIsDark(!isDark)}
                  className="p-2 rounded-lg text-slate-500 dark:text-white/60 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                >
                  {isDark ? <Sun size={16} /> : <Moon size={16} />}
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-red-500 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>

            {/* Dolar & Tabs Center Block */}
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto justify-between md:justify-center">

              {/* DolarAPI */}
              <DolarWidget />

              {/* Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 justify-center">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium 
                               transition-all duration-200 shrink-0
                               ${activeTab === id
                        ? 'bg-blue-50 text-blue-600 border border-blue-200 dark:bg-brand-500/20 dark:text-brand-400 dark:border-brand-500/30 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-white/50 dark:hover:text-white dark:hover:bg-white/5'
                      }`}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Controls on Desktop */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setIsDark(!isDark)}
                title="Alternar Modo Oscuro/Claro"
                className="btn-ghost flex items-center justify-center w-9 h-9 !p-0"
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                onClick={handleLogout}
                className="btn-ghost text-xs flex items-center gap-1.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <LogOut size={14} />
                Salir
              </button>
            </div>
          </div>
        </nav>

        {/* Content */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
          {activeTab === 'clientes' && (
            <div className="animate-fade-in">
              <div className="mb-6">
                <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">Clientes</h1>
                <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                  Gestión de solicitudes y servicios
                </p>
              </div>
              <ClientesTable
                clientes={clientes}
                loading={loading}
                onNuevo={handleNuevo}
                onEditar={handleEditar}
                onBorrar={borrarCliente}
                onEstadoChange={handleEstadoChange}
              />
            </div>
          )}

          {activeTab === 'calendario' && (
            <div className="animate-fade-in">
              <div className="mb-6">
                <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">Calendario</h1>
                <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                  Servicios agendados por fecha
                </p>
              </div>
              <CalendarioView
                clientes={clientes}
                onEditarCliente={handleEditar}
              />
            </div>
          )}
        </main>

        {/* Modal Nuevo/Editar Cliente */}
        <ClienteModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          clienteInicial={clienteEdit}
        />
      </div>
    </div>
  )
}
