// src/pages/private/admin/AdminDashboard.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Users, Zap, Wrench, Archive, Bell, ArrowRight,
  TrendingUp, CheckCircle, Clock, AlertTriangle, UserX
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { StatCard } from '../../../components/ui/Card';
import { Badge, statusToBadge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { getUsers, getGenerators, getServices, getContactMessages } from '../../../lib/firestore';
import type { AppUser, Generator, Service, ContactMessage } from '../../../types';
import { format, parseISO, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function AdminDashboard() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getUsers(),
      getGenerators(),
      getServices(),
      getContactMessages(),
    ]).then(([u, g, s, m]) => {
      setUsers(u);
      setGenerators(g);
      setServices(s);
      setMessages(m);
      setLoading(false);
    });
  }, []);

  const clients = users.filter((u) => u.rol === 'cliente');
  const technicians = users.filter((u) => u.rol === 'service');
  const thisMonthServices = services.filter((s) => {
    const d = parseISO(s.fecha);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const unreadMessages = messages.filter((m) => !m.leido);

  // Alcahuete: Services pendientes atrasados
  const overdueServices = services.filter((s) => {
    if (s.estado !== 'pendiente') return false;
    const days = differenceInDays(parseISO(s.fecha), new Date());
    return days < 0; // Negative days means it's in the past
  }).sort((a, b) => differenceInDays(parseISO(a.fecha), parseISO(b.fecha))); // Most overdue first

  // Generators needing service soon (no scheduled service or service in < 30 days)
  const alertGenerators = generators.filter((g) => {
    if (!g.proxima_servicio) return false;
    return differenceInDays(parseISO(g.proxima_servicio), new Date()) <= 30;
  });

  const QUICK_LINKS = [
    { label: 'Nuevo Cliente', href: '/admin/clientes', icon: <Users className="w-5 h-5" />, color: 'text-blue-500' },
    { label: 'Nuevo Generador', href: '/admin/generadores', icon: <Zap className="w-5 h-5" />, color: 'text-orange-500' },
    { label: 'Nuevo Service', href: '/admin/servicios', icon: <Wrench className="w-5 h-5" />, color: 'text-green-500' },
    { label: 'Ver Stock', href: '/admin/stock', icon: <Archive className="w-5 h-5" />, color: 'text-purple-500' },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-8 gap-4">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 transition-colors">Panel de Control</p>
            <h1 className="font-display font-bold text-3xl lg:text-4xl text-slate-900 dark:text-white transition-colors">Administración</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">
              {format(new Date(), "EEEE d 'de' MMMM yyyy", { locale: es })}
            </p>
          </motion.div>
          {unreadMessages.length > 0 && (
            <Link to="/admin/mensajes">
              <Button variant="outline" size="sm" icon={<Bell className="w-4 h-4" />}>
                {unreadMessages.length} nuevos
              </Button>
            </Link>
          )}
        </div>

        {/* Alcahuete: Alertas de Técnicos / Services Atrasados */}
        {overdueServices.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-2xl p-5 shadow-sm transition-colors relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500" />
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center shrink-0">
                    <UserX className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-red-800 dark:text-red-200 text-lg">Técnicos con Services Atrasados</h3>
                    <p className="text-sm text-red-600 dark:text-red-400">Services programados que aún no se marcaron como completados.</p>
                  </div>
                </div>
                <Badge variant="red">{overdueServices.length}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {overdueServices.slice(0, 6).map((svc) => {
                  const tech = users.find(u => u.uid === svc.tecnico_id);
                  const client = users.find(u => u.uid === svc.cliente_id);
                  const days = Math.abs(differenceInDays(parseISO(svc.fecha), new Date()));
                  return (
                    <div key={svc.id} className="flex flex-col gap-2 bg-white dark:bg-slate-800 border border-red-100 dark:border-red-900/30 rounded-xl p-4 shadow-sm transition-colors">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                          <Wrench className="w-4 h-4 text-red-500" />
                          {tech ? `${tech.nombre} ${tech.apellido}` : 'Técnico desconocido'}
                        </p>
                        <Badge variant="red" size="sm">Atrasado {days} día{days !== 1 && 's'}</Badge>
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400 mt-1 pl-6">
                        <p><span className="font-medium text-slate-700 dark:text-slate-300">Cliente:</span> {client ? `${client.nombre} ${client.apellido}` : 'Desconocido'}</p>
                        <p><span className="font-medium text-slate-700 dark:text-slate-300">Equipo:</span> {svc.generator_modelo || 'Generador'} · {format(parseISO(svc.fecha), 'dd/MM/yyyy')}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {overdueServices.length > 6 && (
                <Link to="/admin/servicios" className="block text-center mt-4 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors">
                  Ver todos los {overdueServices.length} atrasados &rarr;
                </Link>
              )}
            </div>
          </motion.div>
        )}

        {/* Stats grid */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: 'Clientes', value: clients.length, icon: <Users className="w-5 h-5" />, color: 'blue' as const, href: '/admin/clientes' },
            { label: 'Generadores', value: generators.length, icon: <Zap className="w-5 h-5" />, color: 'orange' as const, href: '/admin/generadores' },
            { label: 'Services este mes', value: thisMonthServices.length, icon: <TrendingUp className="w-5 h-5" />, color: 'green' as const, href: '/admin/servicios' },
            { label: 'Técnicos', value: technicians.length, icon: <Wrench className="w-5 h-5" />, color: 'purple' as const, href: '/admin/clientes' },
          ].map((s, i) => (
            <motion.div key={s.label} variants={item}>
              <Link to={s.href}>
                <StatCard label={s.label} value={s.value} icon={s.icon} color={s.color} />
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Generadores Alert bar */}
        {alertGenerators.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800/30 rounded-2xl p-5 shadow-sm transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <h3 className="font-semibold text-slate-900 dark:text-white transition-colors">Equipos con service próximo o vencido</h3>
                <Badge variant="orange">{alertGenerators.length}</Badge>
              </div>
              <div className="space-y-3">
                {alertGenerators.slice(0, 4).map((gen) => {
                  const days = differenceInDays(parseISO(gen.proxima_servicio!), new Date());
                  return (
                    <div key={gen.id} className="flex items-center justify-between gap-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-sm transition-colors">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white transition-colors">{gen.modelo}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">{gen.direccion}</p>
                      </div>
                      <Badge variant={days < 0 ? 'red' : 'yellow'} dot size="sm">
                        {days < 0 ? `Atrasado ${Math.abs(days)}d` : `En ${days}d`}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quick actions */}
          <div className="lg:col-span-1">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white mb-4 transition-colors">Acciones rápidas</h2>
            <div className="space-y-3">
              {QUICK_LINKS.map((link, i) => (
                <motion.div key={link.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                  <Link
                    to={link.href}
                    className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-orange-500 dark:hover:border-orange-500 hover:shadow-md transition-all duration-300 group"
                  >
                    <div className={`p-2 rounded-lg bg-slate-50 dark:bg-slate-700 transition-colors ${link.color}`}>
                      {link.icon}
                    </div>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors">{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-orange-500 dark:group-hover:text-orange-400 ml-auto transition-colors" />
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Messages preview */}
            {unreadMessages.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm transition-colors">Mensajes nuevos</h3>
                  <Link to="/admin/mensajes" className="text-xs font-bold text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 transition-colors">Ver todos</Link>
                </div>
                <div className="space-y-3">
                  {unreadMessages.slice(0, 3).map((msg) => (
                    <div key={msg.id} className="p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800/30 rounded-xl transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 bg-orange-500 rounded-full" />
                        <p className="text-xs font-bold text-slate-900 dark:text-white transition-colors">{msg.nombre}</p>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 transition-colors">{msg.mensaje}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recent services */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white transition-colors">Últimos Services</h2>
              <Link to="/admin/servicios" className="text-sm font-bold text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 flex items-center gap-1 transition-colors">
                Ver todos <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />)}
              </div>
            ) : services.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
                <Wrench className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors">No hay services registrados</p>
              </div>
            ) : (
              <div className="space-y-3">
                {services.slice(0, 8).map((svc, i) => {
                  const badge = statusToBadge(svc.estado);
                  return (
                    <motion.div
                      key={svc.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-slate-300 dark:hover:border-slate-600 shadow-sm transition-colors"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center shrink-0 transition-colors">
                          <Wrench className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate transition-colors">
                            {svc.tipo_servicio || 'Service'} — {svc.generator_modelo || '—'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 transition-colors">
                            Técnico: {svc.tecnico_nombre || svc.tecnico_id} · {svc.fecha ? format(parseISO(svc.fecha), 'dd MMM yyyy', { locale: es }) : '—'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-3 shrink-0">
                        {svc.fotos_urls?.length > 0 && (
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md transition-colors">
                            📸 {svc.fotos_urls.length}
                          </span>
                        )}
                        <Badge variant={badge.variant} dot size="sm">{badge.label}</Badge>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
