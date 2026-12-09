// src/pages/private/admin/AdminClienteDetalle.tsx
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, User, Mail, Phone, MapPin, Zap, Wrench,
  ChevronDown, ChevronRight, ArrowRightLeft, History,
  Package, Search, AlertTriangle, CheckCircle, Clock,
  Building2
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Badge, statusToBadge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import {
  getUser, getGenerators, getServices, getUsers, transferirEquipo
} from '../../../lib/firestore';
import type { AppUser, Generator, Service } from '../../../types';
import { format, parseISO, isPast, isBefore, addDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { getGeneratorImage } from '../../../data/catalog';

// ── Small ServiceHistory sub-component ───────────────────────────────────────
function ServiceHistoryRow({ svc }: { svc: Service }) {
  const badge = statusToBadge(svc.estado);
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0 gap-3">
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full shrink-0 ${svc.estado === 'completado' ? 'bg-green-500' : svc.estado === 'cancelado' ? 'bg-slate-400' : isPast(parseISO(svc.fecha)) ? 'bg-red-500' : 'bg-yellow-500'}`} />
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {svc.tipo_servicio || 'Service'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {svc.fecha ? format(parseISO(svc.fecha), 'dd MMM yyyy', { locale: es }) : '—'}
            {svc.tecnico_nombres?.length ? ` · ${svc.tecnico_nombres.join(', ')}` : svc.tecnico_nombre ? ` · ${svc.tecnico_nombre}` : ''}
          </p>
        </div>
      </div>
      <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
    </div>
  );
}

// ── Equipo card with expandable services ──────────────────────────────────────
function EquipoCard({
  gen,
  services,
  onTransfer,
}: {
  gen: Generator;
  services: Service[];
  onTransfer: (gen: Generator) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const genServices = services.filter((s) => s.generator_id === gen.id);

  const garantiaVence = gen.garantia_hasta
    ? isBefore(parseISO(gen.garantia_hasta), addDays(new Date(), 30))
    : false;
  const garantiaVencida = gen.garantia_hasta ? isPast(parseISO(gen.garantia_hasta)) : false;

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm transition-colors">
      {/* Card header */}
      <div
        className="flex items-center justify-between p-5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 p-1 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
            {gen.imagen_url || getGeneratorImage(gen.tipo) ? (
              <img src={gen.imagen_url || getGeneratorImage(gen.tipo)!} alt={gen.modelo} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
            ) : (
              <Zap className="w-5 h-5 text-orange-500" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{gen.modelo}</p>
              {gen.condicion === 'usado' && (
                <span className="text-[10px] font-semibold bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded">USADO</span>
              )}
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase ${
                gen.estado === 'entregado' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400' :
                gen.estado === 'exterior' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' :
                gen.estado === 'disponible' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' :
                'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}>
                {gen.estado}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {gen.serie} · {gen.kva} KVA · {gen.tipo}
            </p>
            {gen.direccion && (
              <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3" />{gen.direccion}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowRightLeft className="w-4 h-4" />}
            onClick={(e) => { e.stopPropagation(); onTransfer(gen); }}
            title="Transferir equipo"
          />
          {expanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {/* Warnings */}
      {(garantiaVence || garantiaVencida) && (
        <div className={`mx-4 mb-3 px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 ${garantiaVencida ? 'bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400' : 'bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 text-amber-700 dark:text-amber-400'}`}>
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          {garantiaVencida
            ? `Garantía vencida el ${format(parseISO(gen.garantia_hasta!), 'dd MMM yyyy', { locale: es })}`
            : `Garantía vence el ${format(parseISO(gen.garantia_hasta!), 'dd MMM yyyy', { locale: es })}`}
        </div>
      )}

      {/* Expanded: service history */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-700/50">
              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-2 my-4">
                {[
                  { label: 'Horas Motor', value: gen.horas_motor ? `${gen.horas_motor} hs` : '—', icon: <Clock className="w-3.5 h-3.5" /> },
                  { label: 'Próx. Service', value: gen.proxima_servicio ? format(parseISO(gen.proxima_servicio), 'dd MMM yy', { locale: es }) : '—', icon: <Wrench className="w-3.5 h-3.5" /> },
                  { label: 'Services', value: genServices.length.toString(), icon: <CheckCircle className="w-3.5 h-3.5" /> },
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3 text-center border border-slate-100 dark:border-slate-700">
                    <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">{stat.icon}</div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Historial de services */}
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" /> Historial de Services
              </h4>
              {genServices.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-slate-600 text-center py-4">Sin services registrados</p>
              ) : (
                <div>
                  {genServices
                    .sort((a, b) => new Date(b.fecha || b.created_at).getTime() - new Date(a.fecha || a.created_at).getTime())
                    .map((svc) => <ServiceHistoryRow key={svc.id} svc={svc} />)
                  }
                </div>
              )}

              {/* Historial de propietarios */}
              {gen.historial_propietarios && gen.historial_propietarios.length > 0 && (
                <>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3 mt-5 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" /> Ex-Propietarios
                  </h4>
                  <div className="space-y-2">
                    {gen.historial_propietarios.map((h, idx) => (
                      <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700/50 last:border-0">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-600 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                            {h.nombre?.[0]?.toUpperCase()}
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300">{h.nombre}</p>
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          Salida: {format(parseISO(h.fecha_salida), 'dd MMM yyyy', { locale: es })}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AdminClienteDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [client, setClient] = useState<AppUser | null>(null);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [allClients, setAllClients] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Transfer modal state
  const [transferGen, setTransferGen] = useState<Generator | null>(null);
  const [transferMode, setTransferMode] = useState<'cliente' | 'empresa'>('cliente');
  const [clientSearch, setClientSearch] = useState('');
  const [selectedNewOwner, setSelectedNewOwner] = useState<AppUser | null>(null);
  const [transferring, setTransferring] = useState(false);
  const [transferDone, setTransferDone] = useState(false);

  const load = async () => {
    if (!id) return;
    const [user, allGens, svcs, clients] = await Promise.all([
      getUser(id),
      getGenerators(),
      getServices({ cliente_id: id }),
      getUsers('cliente'),
    ]);
    setClient(user);
    setGenerators(allGens.filter((g) => g.owner_id === id));
    setServices(svcs);
    setAllClients(clients.filter((c) => c.uid !== id));
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const openTransfer = (gen: Generator) => {
    setTransferGen(gen);
    setTransferMode('cliente');
    setClientSearch('');
    setSelectedNewOwner(null);
    setTransferDone(false);
  };

  const handleTransfer = async () => {
    if (!transferGen || !client) return;
    const nuevoOwnerId = transferMode === 'empresa' ? '' : (selectedNewOwner?.uid ?? '');
    const nuevoOwnerNombre = transferMode === 'empresa' ? 'La Empresa' : (selectedNewOwner ? `${selectedNewOwner.nombre} ${selectedNewOwner.apellido || ''}`.trim() : '');
    const anteriorNombre = `${client.nombre} ${client.apellido || ''}`.trim();

    setTransferring(true);
    try {
      await transferirEquipo(transferGen.id, client.uid, anteriorNombre, nuevoOwnerId, nuevoOwnerNombre);
      setTransferDone(true);
      await load();
    } finally {
      setTransferring(false);
    }
  };

  const filteredClients = allClients.filter((c) =>
    clientSearch.length >= 1 &&
    `${c.nombre} ${c.apellido} ${c.email}`.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const canTransfer = transferMode === 'empresa' || selectedNewOwner != null;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="h-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl animate-pulse" />
          {[1, 2].map((i) => <div key={i} className="h-24 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl animate-pulse" />)}
        </div>
      </DashboardLayout>
    );
  }

  if (!client) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto text-center py-20">
          <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-slate-400">Cliente no encontrado</p>
          <Button variant="primary" size="md" className="mt-4" onClick={() => navigate('/admin/clientes')}>Volver</Button>
        </div>
      </DashboardLayout>
    );
  }

  const ROL_COLORS: Record<string, any> = {
    cliente: 'blue', service: 'green', admin: 'orange',
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate('/admin/clientes')}
          className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a Usuarios
        </button>

        {/* Client Info Card */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden mb-6 transition-colors"
        >
          {/* Header band */}
          <div className="h-2 bg-gradient-to-r from-orange-500 to-orange-400" />
          <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              {/* Avatar */}
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-sm shrink-0 ${client.rol === 'service' ? 'bg-green-600' : 'bg-orange-600'}`}>
                {client.nombre?.[0]?.toUpperCase() ?? 'U'}
              </div>
              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {client.nombre} {client.apellido}
                  </h1>
                  <Badge variant={ROL_COLORS[client.rol] ?? 'gray'}>{client.rol}</Badge>
                  {client.estado === 'pendiente' && (
                    <Badge variant="orange" size="sm">Falta Registro</Badge>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-2 mt-3">
                  <a href={`mailto:${client.email}`} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-orange-500 transition-colors">
                    <Mail className="w-4 h-4 text-orange-400 shrink-0" />{client.email}
                  </a>
                  {client.telefono && (
                    <a href={`https://wa.me/${client.telefono}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-green-500 transition-colors">
                      <Phone className="w-4 h-4 text-green-400 shrink-0" />{client.telefono}
                    </a>
                  )}
                  {client.direccion_calle && (
                    <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 sm:col-span-2">
                      <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                      {client.direccion_calle}, {client.direccion_barrio}, {client.direccion_provincia}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Equipos', value: generators.length, color: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20' },
            { label: 'Services', value: services.length, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20' },
            { label: 'Completados', value: services.filter(s => s.estado === 'completado').length, color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20' },
          ].map((s) => (
            <div key={s.label} className={`border rounded-xl p-4 text-center ${s.color} transition-colors shadow-sm`}>
              <p className="text-2xl font-bold mb-0.5">{s.value}</p>
              <p className="text-xs font-medium opacity-80">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Equipos Section */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-orange-500" /> Equipos Asignados
          </h2>
          {generators.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm transition-colors">
              <Package className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Este cliente no tiene equipos asignados</p>
            </div>
          ) : (
            <div className="space-y-3">
              {generators.map((gen) => (
                <EquipoCard
                  key={gen.id}
                  gen={gen}
                  services={services}
                  onTransfer={openTransfer}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Transfer Modal ──────────────────────────────────────────── */}
        <Modal
          isOpen={!!transferGen}
          onClose={() => setTransferGen(null)}
          title="Transferir Equipo"
          size="md"
        >
          <div className="p-6">
            {transferDone ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white mb-2">¡Traspaso realizado!</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                  El equipo fue marcado como <strong>usado</strong> y el historial de propietarios fue actualizado.
                </p>
                <Button variant="primary" size="md" fullWidth onClick={() => setTransferGen(null)}>Cerrar</Button>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Transfiriendo <strong className="text-slate-900 dark:text-white">{transferGen?.modelo}</strong> — actualmente de <strong className="text-slate-900 dark:text-white">{client.nombre} {client.apellido}</strong>
                </p>

                {/* Mode selector */}
                <div className="grid grid-cols-2 gap-2 mb-5">
                  <button
                    onClick={() => { setTransferMode('cliente'); setSelectedNewOwner(null); }}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${transferMode === 'cliente' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-700'}`}
                  >
                    <User className={`w-6 h-6 ${transferMode === 'cliente' ? 'text-orange-500' : 'text-slate-400'}`} />
                    <span className={`text-sm font-semibold ${transferMode === 'cliente' ? 'text-orange-600 dark:text-orange-400' : 'text-slate-600 dark:text-slate-400'}`}>A otro cliente</span>
                  </button>
                  <button
                    onClick={() => { setTransferMode('empresa'); setSelectedNewOwner(null); setClientSearch(''); }}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${transferMode === 'empresa' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-700'}`}
                  >
                    <Building2 className={`w-6 h-6 ${transferMode === 'empresa' ? 'text-orange-500' : 'text-slate-400'}`} />
                    <span className={`text-sm font-semibold ${transferMode === 'empresa' ? 'text-orange-600 dark:text-orange-400' : 'text-slate-600 dark:text-slate-400'}`}>A la empresa</span>
                  </button>
                </div>

                {/* Client search (mode = cliente) */}
                {transferMode === 'cliente' && (
                  <div className="relative mb-4">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Buscar nuevo propietario *</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        value={clientSearch}
                        onChange={(e) => { setClientSearch(e.target.value); setSelectedNewOwner(null); }}
                        placeholder="Nombre o email del cliente..."
                        className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors"
                      />
                    </div>
                    {/* Dropdown */}
                    <AnimatePresence>
                      {filteredClients.length > 0 && !selectedNewOwner && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="absolute z-50 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden"
                        >
                          {filteredClients.slice(0, 6).map((c) => (
                            <button
                              key={c.uid}
                              onClick={() => { setSelectedNewOwner(c); setClientSearch(`${c.nombre} ${c.apellido || ''}`.trim()); }}
                              className="w-full text-left px-4 py-3 hover:bg-orange-50 dark:hover:bg-orange-900/10 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 last:border-0 transition-colors"
                            >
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
                    {selectedNewOwner && (
                      <div className="mt-2 flex items-center gap-2 px-3 py-2 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-900/30 rounded-xl">
                        <CheckCircle className="w-4 h-4 text-orange-500 shrink-0" />
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{selectedNewOwner.nombre} {selectedNewOwner.apellido}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Empresa mode info */}
                {transferMode === 'empresa' && (
                  <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 rounded-xl mb-4">
                    <Building2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">El equipo vuelve a la empresa</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">El equipo se desvinculará del cliente y quedará en stock interno como "usado". Podrás reasignarlo desde el panel de inventario.</p>
                    </div>
                  </div>
                )}

                {/* Warning */}
                <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 rounded-xl mb-5">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    Esta acción marcará el equipo como <strong>usado</strong> y guardará a <strong>{client.nombre}</strong> en el historial de ex-propietarios. Esta operación no se puede deshacer desde la UI.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    loading={transferring}
                    disabled={!canTransfer}
                    onClick={handleTransfer}
                    icon={<ArrowRightLeft className="w-4 h-4" />}
                  >
                    Confirmar Traspaso
                  </Button>
                  <Button variant="ghost" size="md" onClick={() => setTransferGen(null)}>Cancelar</Button>
                </div>
              </>
            )}
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
