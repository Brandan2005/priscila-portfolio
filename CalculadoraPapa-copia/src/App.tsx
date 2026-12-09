import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/ui'
import { firebaseConfigurado } from './data/repo'
import { DataProvider } from './data/store'
import { PrefsProvider } from './lib/prefs'
import { Cargar } from './pages/Cargar'

// Las pantallas pesadas (gráficos) se cargan recién cuando se abren → primera carga más rápida
const Historial = lazy(() => import('./pages/Historial'))
const Asistencia = lazy(() => import('./pages/Asistencia'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Herramientas = lazy(() => import('./pages/Herramientas'))
const Configuracion = lazy(() => import('./pages/Configuracion'))
const AuthGate = lazy(() => import('./pages/Acceso'))

const Cargando = () => (
  <div className="grid h-64 place-items-center">
    <div className="size-8 animate-spin rounded-full border-[3px] border-line border-t-copper" />
  </div>
)
const L = (n: ReactNode) => <Suspense fallback={<Cargando />}>{n}</Suspense>

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Cargar /> },
      { path: 'editar/:id', element: <Cargar /> },
      { path: 'asistencia', element: L(<Asistencia />) },
      { path: 'historial', element: L(<Historial />) },
      { path: 'dashboard', element: L(<Dashboard />) },
      { path: 'herramientas', element: L(<Herramientas />) },
      { path: 'configuracion', element: L(<Configuracion />) },
    ],
  },
])

export function App() {
  const app = (
    <DataProvider>
      <RouterProvider router={router} />
    </DataProvider>
  )
  return (
    <PrefsProvider>
      <ToastProvider>{firebaseConfigurado ? L(<AuthGate>{app}</AuthGate>) : app}</ToastProvider>
    </PrefsProvider>
  )
}
