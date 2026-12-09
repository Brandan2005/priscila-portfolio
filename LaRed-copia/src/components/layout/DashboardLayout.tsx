// src/components/layout/DashboardLayout.tsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, LayoutDashboard, Package, Users, Wrench,
  Calendar, Archive, LogOut, Menu, X, Bell, ChevronRight,
  Settings, ClipboardList, Home, Sun, Moon, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';
import { hasServiceCoverage } from '../../utils/coverage';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: UserRole[];
  badge?: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-5 h-5" />, roles: ['admin'] },
  { label: 'Clientes', href: '/admin/clientes', icon: <Users className="w-5 h-5" />, roles: ['admin'] },
  { label: 'Generadores', href: '/admin/generadores', icon: <Zap className="w-5 h-5" />, roles: ['admin'] },
  { label: 'Servicios', href: '/admin/servicios', icon: <Wrench className="w-5 h-5" />, roles: ['admin'] },
  { label: 'Calendario', href: '/admin/calendario', icon: <Calendar className="w-5 h-5" />, roles: ['admin'] },
  { label: 'Stock', href: '/admin/stock', icon: <Archive className="w-5 h-5" />, roles: ['admin'] },
  { label: 'Mensajes', href: '/admin/mensajes', icon: <Bell className="w-5 h-5" />, roles: ['admin'] },

  { label: 'Mis Equipos', href: '/cliente', icon: <Package className="w-5 h-5" />, roles: ['cliente'] },
  { label: 'Historial', href: '/cliente/historial', icon: <ClipboardList className="w-5 h-5" />, roles: ['cliente'] },
  { label: 'Mi Perfil', href: '/cliente/perfil', icon: <User className="w-5 h-5" />, roles: ['cliente'] },

  { label: 'Resumen', href: '/service', icon: <LayoutDashboard className="w-5 h-5" />, roles: ['service'] },
  { label: 'Mi Agenda', href: '/service/agenda', icon: <Calendar className="w-5 h-5" />, roles: ['service'] },
  { label: 'Service no programado', href: '/service/nuevo', icon: <Wrench className="w-5 h-5" />, roles: ['service'] },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { appUser, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Theme Toggle Logic
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return role === 'cliente' ? 'light' : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const roleLabels: Record<UserRole, string> = {
    admin: 'Administrador',
    cliente: 'Cliente',
    service: 'Técnico',
  };

  // Fallback for preview mode when Auth is disabled
  let currentRole = role;
  if (!currentRole) {
    if (location.pathname.startsWith('/admin')) currentRole = 'admin';
    else if (location.pathname.startsWith('/cliente')) currentRole = 'cliente';
    else if (location.pathname.startsWith('/service')) currentRole = 'service';
  }

  const isCovered = role === 'cliente' ? hasServiceCoverage(appUser?.direccion_provincia, appUser?.direccion_barrio) : true;

  const filtered = navItems.filter((item) => {
    if (!currentRole || !item.roles.includes(currentRole as UserRole)) return false;
    if (!isCovered && item.href === '/cliente/historial') return false;
    return true;
  });

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-dark-950 transition-colors duration-300">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-200 dark:border-dark-700">
        <img src="/logo.png" alt="La Red" className="h-8 w-auto object-contain dark:invert dark:brightness-0 transition-all" />
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-slate-200 dark:border-dark-700">
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
          <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0 ring-2 ring-orange-500/20 ring-offset-1 ring-offset-white dark:ring-offset-slate-800">
            {appUser?.nombre?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{appUser?.nombre ?? 'Usuario'}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{currentRole ? roleLabels[currentRole] : ''}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto no-scrollbar">
        <div className="space-y-1">
          {filtered.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-dark-400 dark:hover:text-white dark:hover:bg-dark-700'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:text-dark-500 dark:group-hover:text-dark-300'}>
                  {item.icon}
                </span>
                {item.label}
                {item.badge && (
                  <span className="ml-auto bg-orange-500 text-white text-xs rounded-full px-2 py-0.5">{item.badge}</span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-4 border-t border-slate-200 dark:border-dark-700 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-dark-400 dark:hover:text-white dark:hover:bg-dark-700 transition-all duration-200"
        >
          <Home className="w-5 h-5 text-slate-400 dark:text-dark-500" />
          Ver Sitio
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-dark-400 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 dark:border-dark-800 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 dark:border-dark-800 lg:hidden"
            >
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-dark-400 dark:hover:text-white dark:hover:bg-dark-800 z-50"
              >
                <X className="w-4 h-4" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 lg:ml-64 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-dark-800 flex items-center justify-between px-4 lg:px-8 h-16 transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-dark-400 dark:hover:text-white dark:hover:bg-dark-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <img src="/logo.png" alt="La Red" className="h-6 w-auto object-contain dark:invert dark:brightness-0 transition-all" />
            </div>
          </div>
          
          <div className="ml-auto flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-dark-800 dark:text-dark-300 dark:hover:text-white dark:hover:bg-dark-700 transition-colors"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500 dark:text-dark-400">
              <span>Hola,</span>
              <span className="text-slate-900 dark:text-white font-bold">{appUser?.nombre}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-orange-500/20 ring-offset-2 ring-offset-white dark:ring-offset-dark-950">
              {appUser?.nombre?.[0]?.toUpperCase() ?? 'U'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8 text-slate-900 dark:text-white">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
