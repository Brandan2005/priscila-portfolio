// src/App.tsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import { ScrollToTop } from './components/layout/ScrollToTop';

// Public pages
const Home = lazy(() => import('./pages/public/Home'));
const Catalogo = lazy(() => import('./pages/public/Catalogo'));
const Calculadora = lazy(() => import('./pages/public/Calculadora'));
const QuienesSomos = lazy(() => import('./pages/public/QuienesSomos'));
const Contacto = lazy(() => import('./pages/public/Contacto'));

// Auth pages
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));

// Private: Client
const ClientDashboard = lazy(() => import('./pages/private/client/ClientDashboard'));
const ClientHistorial = lazy(() => import('./pages/private/client/ClientHistorial'));
const ClientGeneratorTimeline = lazy(() => import('./pages/private/client/ClientGeneratorTimeline'));
const ClientProfile = lazy(() => import('./pages/private/client/ClientProfile'));
// Private: Service
const ServiceDashboard = lazy(() => import('./pages/private/service/ServiceDashboard'));
const ServiceAgenda = lazy(() => import('./pages/private/service/ServiceAgenda'));
const ServiceClientePerfil = lazy(() => import('./pages/private/service/ServiceClientePerfil'));
const CompletarService = lazy(() => import('./pages/private/service/CompletarService'));
const NewService = lazy(() => import('./pages/private/service/NewService'));

// Private: Admin
const AdminDashboard = lazy(() => import('./pages/private/admin/AdminDashboard'));
const AdminClientes = lazy(() => import('./pages/private/admin/AdminClientes'));
const AdminGeneradores = lazy(() => import('./pages/private/admin/AdminGeneradores'));
const AdminServicios = lazy(() => import('./pages/private/admin/AdminServicios'));
const AdminCalendario = lazy(() => import('./pages/private/admin/AdminCalendario'));
const AdminStock = lazy(() => import('./pages/private/admin/AdminStock'));
const AdminMensajes = lazy(() => import('./pages/private/admin/AdminMensajes'));
const AdminClienteDetalle = lazy(() => import('./pages/private/admin/AdminClienteDetalle'));

// Spinner fallback
const PageSpinner = () => (
  <div className="min-h-screen bg-dark-950 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-dark-400 text-sm">Cargando...</p>
    </div>
  </div>
);

// Precarga en segundo plano (cuando el navegador está ocioso) el código de /catalogo y
// los modelos de Firestore, así cuando alguien entra desde Inicio u otra página ya
// está todo listo y no tiene que esperar.
const warmUpCatalog = () => {
  import('./pages/public/Catalogo');
  import('./lib/catalogCache').then((m) => m.prefetchPublicCatalog()).catch(() => {});
};

export default function App() {
  React.useEffect(() => {
    const idle = (window as any).requestIdleCallback as undefined | ((cb: () => void) => void);
    if (idle) idle(warmUpCatalog);
    else setTimeout(warmUpCatalog, 1500);
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageSpinner />}>
          <Routes>
            {/* ── Public ── */}
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/calculadora" element={<Calculadora />} />
            <Route path="/quienes-somos" element={<QuienesSomos />} />
            <Route path="/contacto" element={<Contacto />} />

            {/* ── Auth ── */}
            <Route path="/login" element={
              <PublicOnlyRoute><Login /></PublicOnlyRoute>
            } />
            <Route path="/register" element={
              <PublicOnlyRoute><Register /></PublicOnlyRoute>
            } />
            <Route path="/forgot-password" element={
              <PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>
            } />
            <Route path="/reset-password" element={
              <PublicOnlyRoute><ResetPassword /></PublicOnlyRoute>
            } />

            {/* ── Client ── */}
            <Route path="/cliente" element={
              <ProtectedRoute allowedRoles={['cliente']}><ClientDashboard /></ProtectedRoute>
            } />
            <Route path="/cliente/historial" element={
              <ProtectedRoute allowedRoles={['cliente']}><ClientHistorial /></ProtectedRoute>
            } />
            <Route path="/cliente/equipo/:id" element={
              <ProtectedRoute allowedRoles={['cliente']}><ClientGeneratorTimeline /></ProtectedRoute>
            } />
            <Route path="/cliente/perfil" element={
              <ProtectedRoute allowedRoles={['cliente']}><ClientProfile /></ProtectedRoute>
            } />

            {/* ── Service (Technicians) ── */}
            <Route path="/service" element={
              <ProtectedRoute allowedRoles={['service']}><ServiceDashboard /></ProtectedRoute>
            } />
            <Route path="/service/agenda" element={
              <ProtectedRoute allowedRoles={['service']}><ServiceAgenda /></ProtectedRoute>
            } />
            <Route path="/service/cliente/:clienteId" element={
              <ProtectedRoute allowedRoles={['service']}><ServiceClientePerfil /></ProtectedRoute>
            } />
            <Route path="/service/completar/:serviceId" element={
              <ProtectedRoute allowedRoles={['service']}><CompletarService /></ProtectedRoute>
            } />
            <Route path="/service/nuevo" element={
              <ProtectedRoute allowedRoles={['service']}><NewService /></ProtectedRoute>
            } />

            {/* ── Admin ── */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/clientes" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminClientes /></ProtectedRoute>
            } />
            <Route path="/admin/clientes/:id" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminClienteDetalle /></ProtectedRoute>
            } />
            <Route path="/admin/generadores" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminGeneradores /></ProtectedRoute>
            } />
            <Route path="/admin/servicios" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminServicios /></ProtectedRoute>
            } />
            <Route path="/admin/calendario" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminCalendario /></ProtectedRoute>
            } />
            <Route path="/admin/stock" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminStock /></ProtectedRoute>
            } />
            <Route path="/admin/mensajes" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminMensajes /></ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
