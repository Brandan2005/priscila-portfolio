import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  Battery, Users, BarChart2, DollarSign, Menu, X, Zap,
  LogOut, Sun, Moon, RefreshCw, TrendingDown, TrendingUp, PackageOpen, Calendar
} from 'lucide-react';
import InventoryTab from '../components/admin/InventoryTab';
import StockTab from '../components/admin/StockTab';
import CalendarTab from '../components/admin/CalendarTab';
import ClientsTab from '../components/admin/ClientsTab';
import StatsTab from '../components/admin/StatsTab';
import type { DolarRate } from '../types';

// ─── Dollar rates config ──────────────────────────────────────────────────────
const RATES_TO_FETCH = [
  { key: 'oficial',  name: 'Oficial', url: 'https://dolarapi.com/v1/dolares/oficial' },
  { key: 'blue',     name: 'Blue',    url: 'https://dolarapi.com/v1/dolares/blue' },
  { key: 'mep',      name: 'MEP',     url: 'https://dolarapi.com/v1/dolares/bolsa' },
  { key: 'ccl',      name: 'CCL',     url: 'https://dolarapi.com/v1/dolares/contadoconliqui' },
];

interface RateData {
  name: string;
  compra: number;
  venta: number;
}

// ─── Rate Card ────────────────────────────────────────────────────────────────
const RateCard: React.FC<{ rate: RateData }> = ({ rate }) => (
  <div
    className="flex flex-col px-3 py-1.5 rounded-xl"
    style={{ background: 'var(--adm-surface2)', border: '1px solid var(--adm-border)' }}
  >
    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--adm-muted)]">{rate.name}</span>
    <div className="flex items-center gap-2 mt-0.5">
      <span className="flex items-center gap-0.5 text-emerald-500 text-xs font-semibold">
        <TrendingDown className="w-2.5 h-2.5" />
        ${rate.compra.toLocaleString('es-AR')}
      </span>
      <span className="text-[var(--adm-muted)] text-xs">/</span>
      <span className="flex items-center gap-0.5 text-sky-400 text-xs font-semibold">
        <TrendingUp className="w-2.5 h-2.5" />
        ${rate.venta.toLocaleString('es-AR')}
      </span>
    </div>
  </div>
);

// ─── TopBar ───────────────────────────────────────────────────────────────────
const TopBar: React.FC<{
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  isDark: boolean;
  toggleTheme: () => void;
}> = ({ sidebarOpen, setSidebarOpen, isDark, toggleTheme }) => {
  const [rates, setRates] = useState<RateData[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const results = await Promise.all(
        RATES_TO_FETCH.map(async (r) => {
          const res = await fetch(r.url);
          if (!res.ok) throw new Error('API error');
          const data: DolarRate = await res.json();
          return { name: r.name, compra: data.compra, venta: data.venta };
        })
      );
      setRates(results);
      setLastUpdated(new Date());
    } catch {
      // silent fail — keep stale data
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
    const interval = setInterval(fetchRates, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between px-4 md:px-6 h-auto min-h-16 py-2 gap-4 flex-nowrap"
      style={{
        background: 'var(--adm-topbar)',
        borderBottom: '1px solid var(--adm-border)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg
                     text-[var(--adm-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface2)] transition-all"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <div className="text-[var(--adm-muted)] text-xs font-medium hidden sm:flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5 text-brand-500" />
          <span className="text-brand-500 font-bold">Compra</span>
          <span className="opacity-60">/</span>
          <span className="text-sky-400 font-bold">Venta</span>
          {lastUpdated && (
            <span className="opacity-50 ml-1">· {lastUpdated.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}</span>
          )}
        </div>
      </div>

      {/* Center: Rate cards */}
      <div className="flex items-center gap-2 flex-nowrap overflow-x-auto justify-start md:justify-center flex-1" style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
        <style>{`
          div::-webkit-scrollbar { display: none; }
        `}</style>
        {loading && rates.length === 0 ? (
          <span className="text-[var(--adm-muted)] text-xs animate-pulse">Cargando cotizaciones...</span>
        ) : (
          rates.map((r) => <RateCard key={r.name} rate={r} />)
        )}
      </div>

      {/* Right: Refresh + Theme */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={fetchRates}
          disabled={loading}
          className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-[var(--adm-surface2)] transition-colors disabled:opacity-50"
          title="Actualizar cotizaciones"
        >
          <RefreshCw className={`w-4 h-4 text-[var(--adm-muted)] ${loading ? 'animate-spin' : ''}`} />
        </button>
        <button
          onClick={toggleTheme}
          className="w-8 h-8 flex items-center justify-center rounded-xl transition-colors hover:bg-[var(--adm-surface2)] text-[var(--adm-text)]"
          title={isDark ? 'Modo claro' : 'Modo oscuro'}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};

// ─── Nav items ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Catálogo',      path: '/gestion-interna/inventario',   icon: <Battery className="w-4 h-4" /> },
  { label: 'Unidades',      path: '/gestion-interna/unidades',     icon: <PackageOpen className="w-4 h-4" /> },
  { label: 'Clientes',      path: '/gestion-interna/clientes',     icon: <Users className="w-4 h-4" /> },
  { label: 'Calendario',    path: '/gestion-interna/calendario',   icon: <Calendar className="w-4 h-4" /> },
  { label: 'Estadísticas',  path: '/gestion-interna/estadisticas', icon: <BarChart2 className="w-4 h-4" /> },
];

// ─── AdminPage ────────────────────────────────────────────────────────────────
const AdminPage: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const navigate = useNavigate();

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.removeItem('bluetti_demo_admin');
    try {
      if (isFirebaseConfigured) await signOut(auth);
      navigate('/login');
    } catch {
      navigate('/login');
    }
  };

  return (
    <div className={`admin-root min-h-screen ${isDark ? 'dark' : ''}`} style={{ background: 'var(--adm-bg)' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col
                   transition-transform duration-300 md:translate-x-0
                   ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          width: 240,
          background: 'var(--adm-surface)',
          borderRight: '1px solid var(--adm-border)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-16 border-b flex-shrink-0" style={{ borderColor: 'var(--adm-border)' }}>
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-md">
            <Zap className="w-4 h-4 text-white" fill="white" />
          </div>
          <span className="font-bold text-[var(--adm-text)] text-sm">
            Admin<span className="text-brand-500">Panel</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--adm-muted)] mb-2 px-3">
            Principal
          </span>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'text-[var(--adm-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface2)]'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t flex-shrink-0" style={{ borderColor: 'var(--adm-border)' }}>
          <a
            href="/"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[var(--adm-muted)]
                       hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface2)] transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </a>
        </div>
      </aside>

      {/* Main */}
      <div className="md:ml-[240px] min-h-screen flex flex-col">
        <TopBar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          isDark={isDark}
          toggleTheme={() => setIsDark(!isDark)}
        />

        <main className="flex-1 p-6 text-[var(--adm-text)]">
          <Routes>
            {/* Auto-redirect index → inventario */}
            <Route index element={<Navigate to="inventario" replace />} />
            <Route path="inventario" element={<InventoryTab />} />
            <Route path="unidades" element={<StockTab />} />
            <Route path="clientes/*" element={<ClientsTab />} />
            <Route path="calendario" element={<CalendarTab />} />
            <Route path="estadisticas" element={<StatsTab />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
