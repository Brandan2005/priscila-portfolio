import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from './lib/firebase';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ScrollToTop from './components/common/ScrollToTop';
import BackToTop from './components/common/BackToTop';

// Lazy-loaded pages
const AdminPage         = React.lazy(() => import('./pages/AdminPage'));
const ProductDetailPage = React.lazy(() => import('./pages/ProductDetailPage'));
const AboutPage         = React.lazy(() => import('./pages/AboutPage'));
const CalculatorPage    = React.lazy(() => import('./pages/CalculatorPage'));

// ─── Spinner fallback ─────────────────────────────────────────────────────────
const PageSpinner: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

// ─── Protected route ────────────────────────────────────────────────────────────
const ProtectedRoute: React.FC<{ isAuthenticated: boolean | null, children: React.ReactNode }> = ({ isAuthenticated, children }) => {
  if (isAuthenticated === null) return <PageSpinner />;
  if (!isAuthenticated) return <Navigate to="/acceso-privado-glr" replace />;
  return <>{children}</>;
};

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsAuthenticated(localStorage.getItem('bluetti_demo_admin') === 'true');
      return;
    }

    try {
      const unsub = onAuthStateChanged(
        auth,
        (user) => setIsAuthenticated(!!user),
        () => setIsAuthenticated(localStorage.getItem('bluetti_demo_admin') === 'true')
      );
      return unsub;
    } catch {
      setIsAuthenticated(localStorage.getItem('bluetti_demo_admin') === 'true');
    }
  }, []);
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
      <BackToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/acceso-privado-glr" 
          element={isAuthenticated ? <Navigate to="/gestion-interna" replace /> : <LoginPage />} 
        />
        <Route
          path="/quienes-somos"
          element={
            <React.Suspense fallback={<PageSpinner />}>
              <AboutPage />
            </React.Suspense>
          }
        />
        
        {/* Calculator page */}
        <Route
          path="/calculadora"
          element={
            <React.Suspense fallback={<PageSpinner />}>
              <CalculatorPage />
            </React.Suspense>
          }
        />

        {/* Product detail page */}
        <Route
          path="/producto/:id"
          element={
            <React.Suspense fallback={<PageSpinner />}>
              <ProductDetailPage />
            </React.Suspense>
          }
        />

        {/* Protected admin routes */}
        <Route
          path="/gestion-interna/*"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <React.Suspense fallback={<PageSpinner />}>
                <AdminPage />
              </React.Suspense>
            </ProtectedRoute>
          }
        />
        
        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
