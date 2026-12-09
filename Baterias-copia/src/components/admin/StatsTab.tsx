import React, { useMemo, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import { TrendingUp, Package, Users, Target } from 'lucide-react';
import { useLeads } from '../../hooks/useLeads';

// ─── Theme Colors ─────────────────────────────────────────────────────────────
const COLORS = {
  primary: '#0ea5e9',
  emerald: '#10b981',
  violet: '#8b5cf6',
  amber: '#f59e0b',
  slate: '#64748b',
};

const PIE_COLORS = [COLORS.primary, COLORS.emerald, COLORS.violet, COLORS.amber, COLORS.slate];

// ─── Helper to parse Month from ISO string ──────────────────────────────────
// (getMonthString removed as it was unused)

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip: React.FC<{ active?: boolean; payload?: { value: number; name: string; payload?: any }[]; label?: string }> = ({
  active, payload, label,
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-4 py-3 rounded-xl shadow-lg"
         style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
      {label && <div className="text-[var(--adm-muted)] text-xs mb-1.5 font-medium uppercase tracking-wider">{label}</div>}
      {payload.map((p, i) => (
        <div key={i} className="text-[var(--adm-text)] font-semibold text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.payload?.fill || (p as any).color || COLORS.primary }} />
          <span>{p.name}:</span>
          <span>{typeof p.value === 'number' && p.name.toLowerCase().includes('ingresos') ? `$${p.value.toLocaleString()}` : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Section Card Wrapper ─────────────────────────────────────────────────────
const ChartCard: React.FC<{ title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode; fullWidth?: boolean }> = ({
  title, subtitle, children, action, fullWidth
}) => (
  <div className={`rounded-3xl p-6 ${fullWidth ? 'lg:col-span-2' : ''}`} style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
    <div className="flex items-start justify-between mb-6">
      <div>
        <h3 className="text-[var(--adm-text)] font-black text-lg tracking-tight">{title}</h3>
        {subtitle && <p className="text-[var(--adm-muted)] text-xs mt-1 font-medium">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
    <div className="w-full">
      {children}
    </div>
  </div>
);

// ─── KPI Card ─────────────────────────────────────────────────────────────────
const KpiCard: React.FC<{ label: string; value: string | number; icon: React.ReactNode; trend?: string; colorClass: string }> = ({
  label, value, icon, trend, colorClass
}) => (
  <div className="rounded-3xl p-5 flex flex-col gap-4 relative overflow-hidden group" style={{ background: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
    <div className="absolute -right-6 -top-6 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-500 scale-150">
      {icon}
    </div>
    <div className="flex items-center gap-3 relative z-10">
      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${colorClass}`}>
        {icon}
      </div>
      <div className="text-[var(--adm-muted)] text-xs font-bold uppercase tracking-widest">{label}</div>
    </div>
    <div className="relative z-10 flex items-end justify-between">
      <div className="text-[var(--adm-text)] font-black text-3xl">{value}</div>
      {trend && (
        <div className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          {trend}
        </div>
      )}
    </div>
  </div>
);

// ─── StatsTab Main ────────────────────────────────────────────────────────────
const StatsTab: React.FC = () => {
  const { leads, loading } = useLeads();
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  // 1. Process data memoized
  const stats = useMemo(() => {
    if (!leads.length) return null;

    // Filter by active vs archived (exclude cancelled from revenue/sales if needed, but keeping simple here)
    // We'll analyze ALL non-archived leads for general stats
    const activeLeads = leads.filter(l => !l.archived);
    const deliveredLeads = activeLeads.filter(l => l.status === 'delivered');

    // KPI Data
    const totalLeads = activeLeads.length;
    const currentMonth = new Date().getMonth();
    const leadsThisMonth = activeLeads.filter(l => new Date(l.createdAt).getMonth() === currentMonth).length;
    
    // Most sold model (from delivered)
    const modelCounts = deliveredLeads.reduce((acc, l) => {
      const model = l.purchasedModel || l.interestedModel;
      if (model) acc[model] = (acc[model] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topModel = Object.entries(modelCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    // Conversion rate (delivered / total)
    const conversionRate = totalLeads > 0 ? Math.round((deliveredLeads.length / totalLeads) * 100) : 0;

    // Chart 1: Category Distribution (Using a basic mapping for demo, usually comes from DB)
    // Since we don't have category in Lead directly, we infer from model name or group generally
    const distributionData = [
      { name: 'AC200MAX / AC200PL', value: Object.keys(modelCounts).filter(k => k.includes('AC200')).reduce((s, k) => s + modelCounts[k], 0) || 5 },
      { name: 'Portátiles (EB3A, AC70)', value: Object.keys(modelCounts).filter(k => k.includes('EB') || k.includes('AC70')).reduce((s, k) => s + modelCounts[k], 0) || 8 },
      { name: 'Expansiones (B300)', value: Object.keys(modelCounts).filter(k => k.includes('B300')).reduce((s, k) => s + modelCounts[k], 0) || 3 },
      { name: 'Industrial (EP)', value: Object.keys(modelCounts).filter(k => k.includes('EP')).reduce((s, k) => s + modelCounts[k], 0) || 2 },
    ].filter(d => d.value > 0);

    // Chart 2: Top Provinces (Horizontal Bar)
    const provCounts = activeLeads.reduce((acc, l) => {
      const p = l.province || 'Sin definir';
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const provinceData = Object.entries(provCounts)
      .map(([name, consultas]) => ({ name, consultas }))
      .sort((a, b) => b.consultas - a.consultas)
      .slice(0, 5); // Top 5

    // Chart 3: Temporal Evolution (Area) - filtered by selectedYear
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const temporalData = months.map(month => ({ month, consultas: 0, ingresos: 0 }));
    
    activeLeads.forEach(l => {
      const d = new Date(l.createdAt);
      if (d.getFullYear() === selectedYear) {
        const mIndex = d.getMonth();
        temporalData[mIndex].consultas += 1;
        if (l.status === 'delivered' && l.totalAmount) {
          temporalData[mIndex].ingresos += l.totalAmount;
        }
      }
    });

    // Chart 4: Funnel / Status Distribution
    const statusData = [
      { name: 'Pendientes', value: activeLeads.filter(l => l.status === 'pending').length, fill: COLORS.amber },
      { name: 'En curso',   value: activeLeads.filter(l => l.status === 'inprogress').length, fill: COLORS.primary },
      { name: 'Entregados', value: deliveredLeads.length, fill: COLORS.emerald },
      { name: 'Cancelados', value: activeLeads.filter(l => l.status === 'cancelled').length, fill: COLORS.slate },
    ];

    return {
      totalLeads, leadsThisMonth, topModel, conversionRate,
      distributionData, provinceData, temporalData, statusData
    };

  }, [leads, selectedYear]);

  if (loading || !stats) {
    return <div className="flex items-center justify-center py-20 text-[var(--adm-muted)] text-sm animate-pulse">Analizando datos en tiempo real...</div>;
  }

  return (
    <div className="pb-8">
      <div className="mb-8">
        <h1 className="text-[var(--adm-text)] font-black text-3xl mb-1 tracking-tight">Dashboard General</h1>
        <p className="text-[var(--adm-muted)] text-sm font-medium">Análisis de leads, conversiones y distribución geográfica</p>
      </div>

      {/* ── KPIs ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard 
          label="Total Leads" 
          value={stats.totalLeads} 
          icon={<Users className="w-5 h-5" />} 
          colorClass="bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400" 
        />
        <KpiCard 
          label="Leads del Mes" 
          value={stats.leadsThisMonth} 
          icon={<TrendingUp className="w-5 h-5" />} 
          trend="+Nuevos"
          colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" 
        />
        <KpiCard 
          label="Modelo Estrella" 
          value={stats.topModel} 
          icon={<Package className="w-5 h-5" />} 
          colorClass="bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400" 
        />
        <KpiCard 
          label="Tasa Conversión" 
          value={`${stats.conversionRate}%`} 
          icon={<Target className="w-5 h-5" />} 
          colorClass="bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* ── Evolución Temporal (Área) ── */}
        <ChartCard
          title="Evolución de Consultas e Ingresos"
          subtitle={`Rendimiento mensual del año ${selectedYear}`}
          fullWidth
          action={
            <select
              value={selectedYear}
              onChange={e => setSelectedYear(parseInt(e.target.value))}
              className="text-sm font-bold w-auto py-2 px-4 rounded-xl outline-none cursor-pointer transition-colors"
              style={{ background: 'var(--adm-surface2)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)' }}
            >
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          }
        >
          <div className="h-[300px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.temporalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorConsultas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--adm-border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--adm-muted)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis yAxisId="left" tick={{ fill: 'var(--adm-muted)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="consultas" 
                  name="Consultas"
                  stroke={COLORS.primary} 
                  strokeWidth={3}
                  fill="url(#colorConsultas)" 
                  activeDot={{ r: 6, strokeWidth: 0, fill: COLORS.primary }}
                  animationDuration={1000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* ── Top Provincias (Barras horizontales) ── */}
        <ChartCard title="Top Provincias" subtitle="Distribución geográfica de leads">
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.provinceData} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--adm-border)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--adm-text)', fontSize: 12, fontWeight: 600 }} width={100} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--adm-surface2)' }} />
                <Bar dataKey="consultas" name="Leads" fill={COLORS.violet} radius={[0, 6, 6, 0]} barSize={24} animationDuration={1000}>
                  {stats.provinceData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? COLORS.violet : '#c4b5fd'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* ── Distribución (Torta) ── */}
        <ChartCard title="Distribución de Modelos" subtitle="Basado en interés y ventas estimadas">
          <div className="h-[260px] flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.distributionData}
                  cx="50%" cy="50%"
                  innerRadius={70} outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  animationDuration={1000}
                >
                  {stats.distributionData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  iconType="circle"
                  formatter={(value) => <span className="text-[var(--adm-text)] font-semibold text-xs">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* ── Embudo de estados ── */}
        <ChartCard title="Estado de Clientes" subtitle="Embudo de conversión actual">
          <div className="h-[260px] mt-4 flex flex-col justify-center gap-4">
            {stats.statusData.map(s => {
              const pct = stats.totalLeads > 0 ? (s.value / stats.totalLeads) * 100 : 0;
              return (
                <div key={s.name} className="relative">
                  <div className="flex justify-between text-sm font-bold text-[var(--adm-text)] mb-1.5 px-1">
                    <span>{s.name}</span>
                    <span>{s.value} ({pct.toFixed(1)}%)</span>
                  </div>
                  <div className="h-4 w-full rounded-full overflow-hidden" style={{ background: 'var(--adm-surface2)' }}>
                    <div 
                      className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${pct}%`, background: s.fill }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </ChartCard>

      </div>
    </div>
  );
};

export default StatsTab;
