// src/routes/ProtectedRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-dark-300 text-sm">Cargando...</p>
        </div>
      </div>
    );
  }

  // TEMPORARILY DISABLED FOR PREVIEW
  // if (!user) {
  //   return <Navigate to="/login" state={{ from: location }} replace />;
  // }

  // if (allowedRoles && role && !allowedRoles.includes(role)) {
  //   // Redirect to their proper dashboard
  //   if (role === 'admin') return <Navigate to="/admin" replace />;
  //   if (role === 'cliente') return <Navigate to="/cliente" replace />;
  //   if (role === 'service') return <Navigate to="/service" replace />;
  // }

  return <>{children}</>;
};

export const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // TEMPORARILY DISABLED FOR PREVIEW
  // if (user && role) {
  //   if (role === 'admin') return <Navigate to="/admin" replace />;
  //   if (role === 'cliente') return <Navigate to="/cliente" replace />;
  //   if (role === 'service') return <Navigate to="/service" replace />;
  // }

  return <>{children}</>;
};
