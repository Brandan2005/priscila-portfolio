// src/pages/private/admin/AdminServicios.tsx
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import {
  Wrench, Plus, Search, Eye, X,
  Calendar, CheckCircle, AlertCircle,
  Camera, User, Zap, RefreshCw, ChevronRight
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Badge, statusToBadge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import {
  getServices, createService, updateService,
  getGenerators, getUsers
} from '../../../lib/firestore';
import type { Service, Generator, AppUser, TipoServicio } from '../../../types';
import { format, parseISO, addMonths, isBefore } from 'date-fns';
import { es } from 'date-fns/locale';
import { getGeneratorImage } from '../../../data/catalog';

type StatusFilter = 'todos' | 'pendiente' | 'completado' | 'cancelado';

const TIPOS_SERVICIO: TipoServicio[] = ['Programa A', 'Programa B', 'Mantenimiento', 'Reparación'];
const ES_PROGRAMA = (t: string) => t === 'Programa A' || t === 'Programa B';

interface NewServiceForm {
  cliente_id: string;
  generator_id: string;
  tecnico_ids: string[];
  tipo_servicio: TipoServicio;
  fecha: string;
  notas: string;
}

export default function AdminServicios() {
  const [services, setServices] = useState<Service[]>([]);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [technicians, setTechnicians] = useState<AppUser[]>([]);
  const [clients, setClients] = useState<AppUser[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [loading, setLoading] = useState(true);
  const [viewService, setViewService] = useState<Service | null>(null);
  const [newModal, setNewModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Multi-step form state
  const [step, setStep] = useState(1);
  const [selectedClient, setSelectedClient] = useState<AppUser | null>(null);
  const [clientSearch, setClientSearch] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [clientGenerators, setClientGenerators] = useState<Generator[]>([]);
  const [selectedGenerator, setSelectedGenerator] = useState<Generator | null>(null);
  const [selectedTecnicos, setSelectedTecnicos] = useState<string[]>([]);
  const [tipoServicio, setTipoServicio] = useState<TipoServicio>('Mantenimiento');
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [notas, setNotas] = useState('');
  const clientDropdownRef = useRef<HTMLDivElement>(null);

  // Recurrence modal
  const [recurrenceModal, setRecurrenceModal] = useState<{ serviceId: string } | null>(null);
  const [recurrenceMeses, setRecurrenceMeses] = useState<number>(6);

  const load = async () => {
    const [s, g, u] = await Promise.all([
      getServices(),
      getGenerators(),
      getUsers(),
    ]);
    setServices(s);
    setGenerators(g);
    setTechnicians(u.filter((u) => u.rol === 'service'));
    setClients(u.filter((u) => u.rol === 'cliente'));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (clientDropdownRef.current && !clientDropdownRef.current.contains(e.target as Node)) {
        setShowClientDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredClients = clients.filter((c) =>
    clientSearch.length >= 1 &&
    (`${c.nombre} ${c.apellido} ${c.email}`.toLowerCase().includes(clientSearch.toLowerCase()))
  );

  const selectClient = (client: AppUser) => {
    setSelectedClient(client);
    setClientSearch(`${client.nombre} ${client.apellido}`);
    setShowClientDropdown(false);
    setClientGenerators(generators.filter((g) => g.owner_id === client.uid));
    setSelectedGenerator(null);
  };

  const filtered = services.filter((s) => {
    const statusMatch = statusFilter === 'todos' || s.estado === statusFilter;
    const searchLower = search.toLowerCase();
    const searchMatch =
      !search ||
      s.generator_modelo?.toLowerCase().includes(searchLower) ||
      s.tecnico_nombres?.join(' ').toLowerCase().includes(searchLower) ||
      s.tipo_servicio?.toLowerCase().includes(searchLower);
    return statusMatch && searchMatch;
  });

  const resetNewModal = () => {
    setStep(1);
    setSelectedClient(null);
    setClientSearch('');
    setClientGenerators([]);
    setSelectedGenerator(null);
    setSelectedTecnicos([]);
    setTipoServicio('Mantenimiento');
    setFecha(new Date().toISOString().slice(0, 10));
    setNotas('');
    setNewModal(false);
  };

  const handleSubmitService = async () => {
    if (!selectedClient || !selectedGenerator || selectedTecnicos.length === 0 || !fecha) return;
    setSaving(true);
    try {
      const techs = selectedTecnicos.map((id) => technicians.find((t) => t.uid === id)).filter(Boolean) as AppUser[];
      const serviceId = await createService({
        generator_id: selectedGenerator.id,
        generator_modelo: selectedGenerator.modelo,
        tecnico_ids: selectedTecnicos,
        tecnico_nombres: techs.map((t) => `${t.nombre} ${t.apellido || ''}`.trim()),
        // backward compat
        tecnico_id: selectedTecnicos[0],
        tecnico_nombre: techs[0] ? `${techs[0].nombre} ${techs[0].apellido || ''}`.trim() : '',
        cliente_id: selectedClient.uid,
        fecha,
        estado: 'pendiente',
        tipo_servicio: tipoServicio,
        fotos_urls: [],
        horas_motor: 0,
        aceite_cambiado: false,
        filtros_cambiados: false,
        bujias_cambiadas: false,
        correa_cambiada: false,
        refrigerante_nivel: 'ok',
        bateria_estado: 'ok',
        notas,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      await load();
      resetNewModal();
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (id: string, estado: Service['estado']) => {
    const svc = services.find((s) => s.id === id);
    await updateService(id, { estado, fecha_completado: estado === 'completado' ? new Date().toISOString() : undefined, updated_at: new Date().toISOString() });
    setServices((prev) => prev.map((s) => s.id === id ? { ...s, estado } : s));
    if (viewService?.id === id) setViewService((s) => s ? { ...s, estado } : s);

    // Si completa un Programa A o B, preguntar recurrencia
    if (estado === 'completado' && svc && ES_PROGRAMA(svc.tipo_servicio)) {
      setRecurrenceModal({ serviceId: id });
    }
  };

  const handleSetRecurrence = async () => {
    if (!recurrenceModal) return;
    const proxima = addMonths(new Date(), recurrenceMeses);
    await updateService(recurrenceModal.serviceId, {
      recurrencia_meses: recurrenceMeses,
      proxima_fecha: proxima.toISOString().slice(0, 10),
      updated_at: new Date().toISOString(),
    });
    setServices((prev) => prev.map((s) => s.id === recurrenceModal.serviceId
      ? { ...s, recurrencia_meses: recurrenceMeses, proxima_fecha: proxima.toISOString().slice(0, 10) }
      : s
    ));
    setRecurrenceModal(null);
  };

  const toggleTecnico = (uid: string) => {
    setSelectedTecnicos((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const getGenName = (id: string) => generators.find((g) => g.id === id)?.modelo ?? id;
  const getTechNames = (svc: Service) =>
    svc.tecnico_nombres?.join(', ') || svc.tecnico_nombre || technicians.find((t) => t.uid === svc.tecnico_id)?.nombre || svc.tecnico_id || '—';

  const STATUSES: { id: StatusFilter; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'pendiente', label: 'Pendientes' },
    { id: 'completado', label: 'Completados' },
    { id: 'cancelado', label: 'Cancelados' },
  ];

  const inputCls = 'w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors';

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white transition-colors">Servicios</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">{services.length} servicios registrados</p>
          </div>
          <Button variant="primary" size="md" icon={<Plus className="w-4 h-4" />} onClick={() => { resetNewModal(); setNewModal(true); }}>
            Nuevo Service
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Pendientes', value: services.filter(s => s.estado === 'pendiente').length, color: 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/20' },
            { label: 'Completados', value: services.filter(s => s.estado === 'completado').length, color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20' },
            { label: 'Programa A/B', value: services.filter(s => ES_PROGRAMA(s.tipo_servicio)).length, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20' },
            { label: 'Este mes', value: services.filter(s => { const d = parseISO(s.fecha || s.created_at); const n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); }).length, color: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20' },
          ].map((stat) => (
            <div key={stat.label} className={`border rounded-xl p-4 text-center ${stat.color} transition-colors shadow-sm`}>
              <p className="text-2xl font-bold mb-0.5">{stat.value}</p>
              <p className="text-xs font-medium opacity-80">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por técnico, generador, tipo..." className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 transition-colors shadow-sm" />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
            {STATUSES.map((s) => (
              <button key={s.id} onClick={() => setStatusFilter(s.id)} className={`px-4 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${statusFilter === s.id ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl animate-pulse shadow-sm" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
            <Wrench className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 transition-colors" />
            <p className="text-slate-500 dark:text-slate-400 transition-colors">No hay servicios con esos filtros</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm transition-colors">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 transition-colors">
                    {['Generador', 'Tipo', 'Técnico(s)', 'Fecha', 'Estado', ''].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-5 py-4 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((svc, i) => {
                    const badge = statusToBadge(svc.estado);
                    return (
                      <motion.tr key={svc.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 p-1 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                              {generators.find(g => g.id === svc.generator_id)?.imagen_url || getGeneratorImage(generators.find(g => g.id === svc.generator_id)?.tipo || '') ? (
                                <img src={generators.find(g => g.id === svc.generator_id)?.imagen_url || getGeneratorImage(generators.find(g => g.id === svc.generator_id)?.tipo || '')!} alt="Generador" className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                              ) : (
                                <Zap className="w-4 h-4 text-orange-500" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white transition-colors">{svc.generator_modelo || getGenName(svc.generator_id)}</p>
                              {svc.recurrencia_meses && (
                                <p className="text-xs text-blue-500 flex items-center gap-1"><RefreshCw className="w-2.5 h-2.5" />Cada {svc.recurrencia_meses} meses</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${ES_PROGRAMA(svc.tipo_servicio) ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                            {svc.tipo_servicio || '—'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-slate-700 dark:text-slate-300 transition-colors">{getTechNames(svc)}</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">
                            {svc.fecha ? format(parseISO(svc.fecha), 'dd MMM yyyy', { locale: es }) : '—'}
                          </p>
                          {svc.proxima_fecha && (
                            <p className="text-xs text-orange-500">Próx: {format(parseISO(svc.proxima_fecha), 'dd MMM yyyy', { locale: es })}</p>
                          )}
                        </td>
                        <td className="px-5 py-4"><Badge variant={badge.variant} dot size="sm">{badge.label}</Badge></td>
                        <td className="px-5 py-4">
                          <Button variant="ghost" size="sm" onClick={() => setViewService(svc)} title="Ver Detalle"><Eye className="w-4 h-4" /></Button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Detail Modal ────────────────────────────────────────────── */}
        <Modal isOpen={!!viewService} onClose={() => setViewService(null)} title="Detalle de Service" size="lg">
          {viewService && (
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 transition-colors">
                <div className="flex items-center gap-3">
                  <Badge variant={statusToBadge(viewService.estado).variant} dot>{statusToBadge(viewService.estado).label}</Badge>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${ES_PROGRAMA(viewService.tipo_servicio) ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'}`}>
                    {viewService.tipo_servicio}
                  </span>
                </div>
                <div className="flex gap-2">
                  {viewService.estado !== 'completado' && (
                    <Button variant="primary" size="sm" icon={<CheckCircle className="w-4 h-4" />} onClick={() => changeStatus(viewService.id, 'completado')}>
                      Marcar completo
                    </Button>
                  )}
                  {viewService.estado === 'pendiente' && (
                    <Button variant="ghost" size="sm" onClick={() => changeStatus(viewService.id, 'cancelado')}>Cancelar</Button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Generador', value: viewService.generator_modelo || viewService.generator_id },
                  { label: 'Técnico(s)', value: getTechNames(viewService) },
                  { label: 'Fecha', value: viewService.fecha ? format(parseISO(viewService.fecha), 'dd MMM yyyy', { locale: es }) : '—' },
                  { label: 'Horas Motor', value: viewService.horas_motor ? `${viewService.horas_motor} hs` : '—' },
                  { label: 'Próx. Service', value: viewService.proxima_fecha ? format(parseISO(viewService.proxima_fecha), 'dd MMM yyyy', { locale: es }) : '—' },
                  { label: 'Recurrencia', value: viewService.recurrencia_meses ? `Cada ${viewService.recurrencia_meses} meses` : '—' },
                ].map((item) => (
                  <div key={item.label} className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-xl p-3 transition-colors">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 transition-colors">{item.label}</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white transition-colors">{item.value}</p>
                  </div>
                ))}
              </div>
              {viewService.notas && (
                <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/20 rounded-xl p-4 transition-colors">
                  <p className="text-xs font-medium text-orange-800 dark:text-orange-300 mb-2 transition-colors">Observaciones</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed transition-colors">{viewService.notas}</p>
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* ── New Service Modal (multi-step) ──────────────────────────── */}
        <Modal isOpen={newModal} onClose={resetNewModal} title={`Nuevo Service — Paso ${step} de 3`} size="md">
          <div className="p-6">
            {/* Progress bar */}
            <div className="flex gap-1.5 mb-6">
              {[1,2,3].map((s) => (
                <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${step >= s ? 'bg-orange-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
              ))}
            </div>

            {/* Step 1: Seleccionar Cliente → Generador */}
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-orange-500" /> Seleccionar Cliente y Equipo
                </h3>
                {/* Client autocomplete */}
                <div ref={clientDropdownRef} className="relative">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Buscar cliente *</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="buscador_cliente_interno"
                      name="buscador_cliente_interno"
                      autoComplete="new-password"
                      spellCheck="false"
                      value={clientSearch}
                      onChange={(e) => { setClientSearch(e.target.value); setShowClientDropdown(true); setSelectedClient(null); }}
                      onFocus={() => setShowClientDropdown(true)}
                      placeholder="Nombre o email del cliente..."
                      className={`${inputCls} pl-10`}
                    />
                  </div>
                  <AnimatePresence>
                    {showClientDropdown && filteredClients.length > 0 && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                        className="absolute z-50 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">
                        {filteredClients.slice(0, 6).map((c) => (
                          <button key={c.uid} onClick={() => selectClient(c)} className="w-full text-left px-4 py-3 hover:bg-orange-50 dark:hover:bg-orange-900/10 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 last:border-0 transition-colors">
                            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {c.nombre?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">{c.nombre} {c.apellido}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{c.email}</p>
                            </div>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                {/* Generator selector */}
                {selectedClient && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Equipo del cliente *</label>
                    {clientGenerators.length === 0 ? (
                      <div className="text-center py-6 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <Zap className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm text-slate-500 dark:text-slate-400">Este cliente no tiene equipos registrados</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {clientGenerators.map((g) => (
                          <button key={g.id} onClick={() => setSelectedGenerator(g)} className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${selectedGenerator?.id === g.id ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-700 bg-slate-50 dark:bg-slate-800'}`}>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{g.modelo}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{g.serie} · {g.kva} KVA · {g.direccion}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
                <div className="flex justify-end pt-2">
                  <Button variant="primary" size="md" onClick={() => setStep(2)} disabled={!selectedClient || !selectedGenerator} icon={<ChevronRight className="w-4 h-4" />}>
                    Siguiente
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Técnicos + Tipo + Fecha */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-orange-500" /> Asignar Técnicos y Tipo de Tarea
                </h3>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2 block">Técnicos asignados *</label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {technicians.map((t) => (
                      <label key={t.uid} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${selectedTecnicos.includes(t.uid) ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-700'}`}>
                        <input type="checkbox" checked={selectedTecnicos.includes(t.uid)} onChange={() => toggleTecnico(t.uid)} className="w-4 h-4 accent-orange-500" />
                        <span className="text-sm font-medium text-slate-900 dark:text-white">{t.nombre} {t.apellido}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Tipo de Tarea *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {TIPOS_SERVICIO.map((tipo) => (
                      <button key={tipo} onClick={() => setTipoServicio(tipo)} className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${tipoServicio === tipo ? 'border-orange-500 bg-orange-500 text-white' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-orange-300 dark:hover:border-orange-700'}`}>
                        {tipo}
                      </button>
                    ))}
                  </div>
                  {ES_PROGRAMA(tipoServicio) && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" /> Al completar, se te pedirá la frecuencia de recurrencia
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Fecha de Service *</label>
                  <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={inputCls} />
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="ghost" size="md" onClick={() => setStep(1)}>Anterior</Button>
                  <Button variant="primary" size="md" onClick={() => setStep(3)} disabled={selectedTecnicos.length === 0 || !fecha} icon={<ChevronRight className="w-4 h-4" />}>Siguiente</Button>
                </div>
              </div>
            )}

            {/* Step 3: Notas y confirmación */}
            {step === 3 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-orange-500" /> Notas y Confirmación
                </h3>
                {/* Summary */}
                <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Cliente</span><span className="font-semibold text-slate-900 dark:text-white">{selectedClient?.nombre} {selectedClient?.apellido}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Equipo</span><span className="font-semibold text-slate-900 dark:text-white">{selectedGenerator?.modelo}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Tipo</span><span className="font-semibold text-slate-900 dark:text-white">{tipoServicio}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Técnicos</span><span className="font-semibold text-slate-900 dark:text-white text-right">{selectedTecnicos.map(id => { const t = technicians.find(t => t.uid === id); return t ? `${t.nombre}` : id; }).join(', ')}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Fecha</span><span className="font-semibold text-slate-900 dark:text-white">{fecha ? format(parseISO(fecha), 'dd MMM yyyy', { locale: es }) : '—'}</span></div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Instrucciones / Notas para el técnico</label>
                  <textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={3} placeholder="Indicaciones previas al service..."
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 transition-colors resize-none" />
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="ghost" size="md" onClick={() => setStep(2)}>Anterior</Button>
                  <Button variant="primary" size="md" loading={saving} onClick={handleSubmitService} icon={<CheckCircle className="w-4 h-4" />}>Crear Service</Button>
                </div>
              </div>
            )}
          </div>
        </Modal>

        {/* ── Recurrence Modal ────────────────────────────────────────── */}
        <Modal isOpen={!!recurrenceModal} onClose={() => setRecurrenceModal(null)} title="¿Cuándo se repite este servicio?" size="sm">
          <div className="p-6">
            <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 rounded-xl mb-6">
              <RefreshCw className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Al guardar la frecuencia, el sistema calculará automáticamente la fecha del próximo service y te avisará cuando esté por vencer.
              </p>
            </div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Repetir cada (meses)</label>
            <div className="grid grid-cols-4 gap-2 mb-6">
              {[3, 6, 12, 24].map((m) => (
                <button key={m} onClick={() => setRecurrenceMeses(m)} className={`py-3 rounded-xl text-sm font-bold border transition-all ${recurrenceMeses === m ? 'border-orange-500 bg-orange-500 text-white' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-orange-300'}`}>
                  {m}m
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 text-center">
              Próximo service estimado: <strong className="text-slate-900 dark:text-white">{format(addMonths(new Date(), recurrenceMeses), 'MMMM yyyy', { locale: es })}</strong>
            </p>
            <div className="flex gap-3">
              <Button variant="primary" size="md" fullWidth onClick={handleSetRecurrence} icon={<RefreshCw className="w-4 h-4" />}>Guardar recurrencia</Button>
              <Button variant="ghost" size="md" onClick={() => setRecurrenceModal(null)}>Omitir</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
