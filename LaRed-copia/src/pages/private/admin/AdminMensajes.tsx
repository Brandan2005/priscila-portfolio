// src/pages/private/admin/AdminMensajes.tsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, Phone, Clock, CheckCircle, Inbox, Bell, AlertTriangle, RefreshCw, Wrench } from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getContactMessages, markMessageRead, getServices } from '../../../lib/firestore';
import type { ContactMessage, Service } from '../../../types';
import { format, parseISO, isBefore, addDays, subDays, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

const TIPO_MAP: Record<string, { label: string; variant: any }> = {
  compra: { label: 'Compra', variant: 'orange' },
  mantenimiento: { label: 'Mantenimiento', variant: 'blue' },
  garantia: { label: 'Garantía', variant: 'green' },
  otro: { label: 'Otro', variant: 'gray' },
};

const formatDateObj = (val: any) => {
  if (!val) return new Date();
  if (typeof val === 'string') return parseISO(val);
  if (val.toDate) return val.toDate(); // Firestore Timestamp
  if (val instanceof Date) return val;
  if (typeof val === 'number') return new Date(val);
  return new Date();
};

interface SystemAlert {
  id: string;
  type: 'completado' | 'vencido' | 'proximo_programa';
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  date: string;
}

export default function AdminMensajes() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'todos' | 'nuevos'>('nuevos');
  const [activeTab, setActiveTab] = useState<'alertas' | 'mensajes'>('alertas');

  const load = async () => {
    const [data, svcs] = await Promise.all([getContactMessages(), getServices()]);
    setMessages(data);
    setServices(svcs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleOpen = async (msg: ContactMessage) => {
    setSelected(msg);
    if (!msg.leido) {
      await markMessageRead(msg.id);
      setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, leido: true } : m));
    }
  };

  const filtered = filter === 'nuevos' ? messages.filter((m) => !m.leido) : messages;
  const unreadCount = messages.filter((m) => !m.leido).length;

  // ── Build system alerts ─────────────────────────────────────────────────────
  const alerts: SystemAlert[] = [];
  const now = new Date();
  const yesterday = subDays(now, 1);
  const in30Days = addDays(now, 30);

  // a) Técnico completó planilla en las últimas 24h
  services
    .filter((s) => s.estado === 'completado' && s.fecha_completado && new Date(s.fecha_completado) > yesterday)
    .forEach((s) => {
      alerts.push({
        id: `comp-${s.id}`,
        type: 'completado',
        icon: <CheckCircle className="w-4 h-4" />,
        title: `Service completado: ${s.generator_modelo || s.generator_id}`,
        description: `Cliente: ${s.cliente_nombre || 'Desconocido'}\nTécnico: ${s.tecnico_nombres?.join(', ') || s.tecnico_nombre || '—'}\nCompletado el ${s.fecha_completado ? format(parseISO(s.fecha_completado), "dd MMM yyyy 'a las' HH:mm", { locale: es }) : '—'}`,
        color: 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-400',
        date: s.fecha_completado || s.updated_at,
      });
    });

  // b) Planillas pendientes con fecha vencida
  services
    .filter((s) => s.estado === 'pendiente' && s.fecha && isBefore(parseISO(s.fecha), now))
    .forEach((s) => {
      const daysOverdue = differenceInDays(now, parseISO(s.fecha));
      alerts.push({
        id: `venc-${s.id}`,
        type: 'vencido',
        icon: <AlertTriangle className="w-4 h-4" />,
        title: `Service pendiente vencido: ${s.generator_modelo || s.generator_id}`,
        description: `Cliente: ${s.cliente_nombre || 'Desconocido'}\nTécnico asignado: ${s.tecnico_nombres?.join(', ') || s.tecnico_nombre || '—'}\nProgramado para el ${format(parseISO(s.fecha), 'dd MMM yyyy', { locale: es })} (hace ${daysOverdue} días)`,
        color: 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400',
        date: s.fecha,
      });
    });

  // c) Programa A/B próximos a vencer (en los próximos 30 días)
  services
    .filter((s) =>
      s.estado === 'completado' &&
      s.proxima_fecha &&
      (s.tipo_servicio === 'Programa A' || s.tipo_servicio === 'Programa B') &&
      isBefore(parseISO(s.proxima_fecha), in30Days) &&
      !isBefore(parseISO(s.proxima_fecha), now)
    )
    .forEach((s) => {
      alerts.push({
        id: `prog-${s.id}`,
        type: 'proximo_programa',
        icon: <RefreshCw className="w-4 h-4" />,
        title: `${s.tipo_servicio} próximo a vencer: ${s.generator_modelo || s.generator_id}`,
        description: `Cliente: ${s.cliente_nombre || 'Desconocido'}\nVence el ${format(parseISO(s.proxima_fecha!), 'dd MMM yyyy', { locale: es })}`,
        color: 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900/30 text-blue-700 dark:text-blue-400',
        date: s.proxima_fecha!,
      });
    });

  // Sort alerts: vencidos first, then por fecha desc
  const ORDER: Record<string, number> = { vencido: 0, proximo_programa: 1, completado: 2 };
  alerts.sort((a, b) => (ORDER[a.type] ?? 9) - (ORDER[b.type] ?? 9));

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white transition-colors">Mensajes y Alertas</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">
              {unreadCount > 0 ? `${unreadCount} mensajes sin leer` : 'Sin mensajes nuevos'} · {alerts.filter(a => a.type === 'vencido').length} servicios vencidos
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 w-fit mb-6 transition-colors">
          <button onClick={() => setActiveTab('alertas')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'alertas' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
            <Bell className="w-4 h-4" />
            Alertas del Sistema
            {alerts.filter(a => a.type === 'vencido').length > 0 && (
              <span className="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {alerts.filter(a => a.type === 'vencido').length}
              </span>
            )}
          </button>
          <button onClick={() => setActiveTab('mensajes')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'mensajes' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
            <Mail className="w-4 h-4" />
            Consultas Web
            {unreadCount > 0 && (
              <span className="w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{unreadCount}</span>
            )}
          </button>
        </div>

        {/* ── ALERTAS TAB ─────────────────────────────────────────────── */}
        {activeTab === 'alertas' && (
          <div>
            {loading ? (
              <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />)}</div>
            ) : alerts.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <p className="font-semibold text-slate-900 dark:text-white mb-1">Todo en orden</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">No hay alertas activas en este momento.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {alerts.map((alert, i) => (
                    <motion.div key={alert.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      className={`flex items-start gap-4 p-4 border rounded-xl transition-colors shadow-sm ${alert.color}`}>
                      <div className="shrink-0 mt-0.5">{alert.icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold">{alert.title}</p>
                        <p className="text-xs opacity-80 mt-1 leading-relaxed whitespace-pre-line">{alert.description}</p>
                      </div>
                      <p className="text-xs opacity-60 whitespace-nowrap shrink-0">
                        {alert.date ? format(parseISO(alert.date), 'dd MMM', { locale: es }) : ''}
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* ── MENSAJES TAB ────────────────────────────────────────────── */}
        {activeTab === 'mensajes' && (
          <div>
            {/* Filter */}
            <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 w-fit mb-4 transition-colors">
              {(['nuevos', 'todos'] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === f ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
                  {f === 'nuevos' ? `Sin leer (${unreadCount})` : `Todos (${messages.length})`}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
                <Inbox className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
                <p className="text-slate-500 dark:text-slate-400 transition-colors">{filter === 'nuevos' ? 'No hay mensajes sin leer' : 'No hay mensajes'}</p>
              </div>
            ) : (
              <div className="space-y-2">
                <AnimatePresence>
                  {filtered.map((msg, i) => (
                    <motion.div key={msg.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      onClick={() => handleOpen(msg)}
                      className={`cursor-pointer p-4 border rounded-xl transition-all shadow-sm hover:shadow-md ${msg.leido ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700' : 'bg-orange-50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-900/30'}`}>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.leido ? 'bg-slate-100 dark:bg-slate-700' : 'bg-orange-500'}`}>
                            {msg.leido ? <MailOpen className="w-4 h-4 text-slate-500" /> : <Mail className="w-4 h-4 text-white" />}
                          </div>
                          <p className={`text-sm font-bold transition-colors ${msg.leido ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}`}>{msg.nombre}</p>
                          {!msg.leido && <span className="w-2 h-2 bg-orange-500 rounded-full shrink-0" />}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant={TIPO_MAP[msg.tipo_consulta]?.variant ?? 'gray'} size="sm">{TIPO_MAP[msg.tipo_consulta]?.label ?? msg.tipo_consulta}</Badge>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">
                            {msg.created_at ? format(formatDateObj(msg.created_at), 'dd MMM', { locale: es }) : '—'}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 transition-colors">{msg.email} · {msg.telefono}</p>
                      <p className={`text-sm line-clamp-2 transition-colors ${!msg.leido ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>{msg.mensaje}</p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* Detail Modal */}
        <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Consulta" size="md">
          {selected && (
            <div className="p-6 space-y-6">
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4 transition-colors">
                <div>
                  <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mb-2 transition-colors">{selected.nombre}</h3>
                  <Badge variant={TIPO_MAP[selected.tipo_consulta]?.variant ?? 'gray'}>{TIPO_MAP[selected.tipo_consulta]?.label ?? selected.tipo_consulta}</Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">
                  <Clock className="w-4 h-4" />
                  {selected.created_at ? format(formatDateObj(selected.created_at), "dd MMM yyyy 'a las' HH:mm", { locale: es }) : '—'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <a href={`mailto:${selected.email}`} className="flex items-center gap-2.5 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-orange-300 dark:hover:border-orange-600 transition-colors group">
                  <Mail className="w-4 h-4 text-orange-500 shrink-0" />
                  <div className="min-w-0"><p className="text-[10px] font-semibold text-slate-400 uppercase">Email</p><p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{selected.email}</p></div>
                </a>
                <a href={`https://wa.me/${selected.telefono}`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-green-300 dark:hover:border-green-600 transition-colors group">
                  <Phone className="w-4 h-4 text-green-500 shrink-0" />
                  <div className="min-w-0"><p className="text-[10px] font-semibold text-slate-400 uppercase">WhatsApp</p><p className="text-xs font-medium text-slate-700 dark:text-slate-300">{selected.telefono}</p></div>
                </a>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-xl p-4 transition-colors">
                <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Mensaje</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">{selected.mensaje}</p>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
