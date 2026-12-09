// src/pages/private/service/ServiceClientePerfil.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Phone, MapPin, Zap, ChevronDown, ChevronRight, Wrench,
  History, CheckCircle2, Gauge, Camera, FileText, TrendingUp, CalendarDays,
} from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Button } from '../../../components/ui/Button';
import { Badge, statusToBadge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { useAuth } from '../../../context/AuthContext';
import { getUser, getGenerators, getServices } from '../../../lib/firestore';
import type { AppUser, Generator, Service } from '../../../types';
import { format, parseISO, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { getGeneratorImage } from '../../../data/catalog';

const CHECK_LABELS: { field: keyof Service; label: string }[] = [
  { field: 'aceite_cambiado', label: 'Aceite cambiado' },
  { field: 'filtros_cambiados', label: 'Filtros cambiados' },
  { field: 'bujias_cambiadas', label: 'Bujías cambiadas' },
  { field: 'correa_cambiada', label: 'Correa cambiada' },
];

// ── Generator card with historial ─────────────────────────────────────────
function GeneratorCard({
  gen, services, todayServiceId, myUid, onOpenDetail, onCompletar,
}: {
  gen: Generator;
  services: Service[];
  todayServiceId: string | null;
  myUid?: string;
  onOpenDetail: (svc: Service) => void;
  onCompletar: (svc: Service) => void;
}) {
  const genServices = services
    .filter((s) => s.generator_id === gen.id)
    .sort((a, b) => new Date(b.fecha || b.created_at).getTime() - new Date(a.fecha || a.created_at).getTime());

  const todayService = genServices.find((s) => s.id === todayServiceId);
  const [expanded, setExpanded] = useState(!!todayService);

  return (
    <motion.div
      layout
      className={`bg-white dark:bg-dark-800 border rounded-2xl overflow-hidden shadow-sm transition-colors ${
        todayService ? 'border-orange-500' : 'border-slate-200 dark:border-dark-700'
      }`}
    >
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-slate-50 dark:hover:bg-dark-700/50 transition-colors"
      >
        <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-dark-900 p-1.5 border border-slate-100 dark:border-dark-700 flex items-center justify-center shrink-0 overflow-hidden">
          {gen.imagen_url || getGeneratorImage(gen.tipo) ? (
            <img src={gen.imagen_url || getGeneratorImage(gen.tipo)!} alt={gen.modelo} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
          ) : (
            <Zap className="w-5 h-5 text-orange-500" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{gen.modelo}</p>
            {todayService && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500 text-white">HOY</span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-dark-400 font-mono mt-0.5">{gen.serie} · {gen.kva} KVA</p>
          {gen.direccion && (
            <p className="text-xs text-slate-400 dark:text-dark-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 shrink-0" />{gen.direccion}
            </p>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-slate-100 dark:border-dark-700/50">
              <div className="grid grid-cols-3 gap-2 my-4">
                {[
                  { label: 'Horas Motor', value: gen.horas_motor ? `${gen.horas_motor} hs` : '—', icon: Gauge },
                  { label: todayService ? 'Service de hoy' : 'Próx. Service', value: todayService ? format(parseISO(todayService.fecha), 'dd MMM', { locale: es }) : (gen.proxima_servicio ? format(parseISO(gen.proxima_servicio), 'dd MMM yy', { locale: es }) : '—'), icon: CalendarDays },
                  { label: 'Services previos', value: genServices.filter((s) => s.estado === 'completado').length.toString(), icon: CheckCircle2 },
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-50 dark:bg-dark-700/50 rounded-xl p-3 text-center border border-slate-100 dark:border-dark-700">
                    <div className="flex items-center justify-center gap-1 text-orange-500 mb-1"><stat.icon className="w-3.5 h-3.5" /></div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    <p className="text-[10px] text-slate-400 dark:text-dark-500">{stat.label}</p>
                  </div>
                ))}
              </div>

              <h4 className="text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" /> Historial — tocá uno para ver el detalle
              </h4>
              {genServices.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-dark-600 text-center py-4">Sin services registrados</p>
              ) : (
                <div className="space-y-1.5 mb-2">
                  {genServices.map((svc) => {
                    const badge = statusToBadge(svc.estado);
                    const isTodayOne = svc.id === todayServiceId;
                    return (
                      <button
                        key={svc.id}
                        onClick={() => svc.estado === 'completado' && onOpenDetail(svc)}
                        className={`w-full flex items-center justify-between gap-3 py-2.5 px-2 rounded-lg text-left transition-colors ${
                          svc.estado === 'completado' ? 'hover:bg-slate-50 dark:hover:bg-dark-700/50 cursor-pointer' : 'cursor-default'
                        } ${isTodayOne ? 'bg-orange-50 dark:bg-orange-900/10' : ''}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${svc.estado === 'completado' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{svc.tipo_servicio || 'Service'}</p>
                            <p className="text-xs text-slate-500 dark:text-dark-400">
                              {svc.fecha ? format(parseISO(svc.fecha), 'dd MMM yyyy', { locale: es }) : '—'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant={badge.variant} size="sm">{badge.label}</Badge>
                          {svc.estado === 'completado' && <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-dark-600" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {todayService && myUid && todayService.tecnico_ids?.includes(myUid) && (
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  className="mt-3"
                  icon={<Wrench className="w-4 h-4" />}
                  onClick={() => onCompletar(todayService)}
                >
                  Completar service de hoy
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────
export default function ServiceClientePerfil() {
  const { clienteId } = useParams<{ clienteId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { appUser } = useAuth();

  const [client, setClient] = useState<AppUser | null>(null);
  const [generators, setGenerators] = useState<Generator[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailSvc, setDetailSvc] = useState<Service | null>(null);

  const servicioParam = searchParams.get('servicio');

  useEffect(() => {
    if (!clienteId) return;
    Promise.all([
      getUser(clienteId),
      getGenerators(),
      getServices({ cliente_id: clienteId }),
    ]).then(([user, allGens, svcs]) => {
      setClient(user);
      setGenerators(allGens.filter((g) => g.owner_id === clienteId));
      setServices(svcs);
      setLoading(false);
    });
  }, [clienteId]);

  // "hoy" = el service pasado por query param, o el pendiente de hoy asignado a mí para este cliente
  const todayService = servicioParam
    ? services.find((s) => s.id === servicioParam) || null
    : services.find((s) => s.estado === 'pendiente' && s.fecha && isToday(parseISO(s.fecha)) && s.tecnico_ids?.includes(appUser?.uid || '')) || null;

  const openDetail = (svc: Service) => setDetailSvc(svc);
  const goCompletar = (svc: Service) => navigate(`/service/completar/${svc.id}`);

  // horas_motor delta: comparar contra el service completado anterior del mismo generador
  const getHorasDelta = (svc: Service): number | null => {
    const sameGen = services
      .filter((s) => s.generator_id === svc.generator_id && s.estado === 'completado')
      .sort((a, b) => new Date(a.fecha_completado || a.fecha).getTime() - new Date(b.fecha_completado || b.fecha).getTime());
    const idx = sameGen.findIndex((s) => s.id === svc.id);
    if (idx <= 0) return null;
    const prev = sameGen[idx - 1];
    if (prev.horas_motor == null || svc.horas_motor == null) return null;
    return svc.horas_motor - prev.horas_motor;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="h-28 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl animate-pulse" />
          {[1, 2].map((i) => <div key={i} className="h-24 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl animate-pulse" />)}
        </div>
      </DashboardLayout>
    );
  }

  if (!client) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto text-center py-20">
          <p className="text-slate-500 dark:text-dark-400">Cliente no encontrado</p>
          <Button variant="primary" size="md" className="mt-4" onClick={() => navigate('/service/agenda')}>Volver a mi agenda</Button>
        </div>
      </DashboardLayout>
    );
  }

  const delta = detailSvc ? getHorasDelta(detailSvc) : null;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a mi agenda
        </button>

        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl shadow-sm overflow-hidden mb-6"
        >
          <div className="h-1.5 bg-gradient-to-r from-orange-500 to-orange-400" />
          <div className="p-6 flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-orange-600 flex items-center justify-center text-white text-xl font-bold shrink-0">
              {client.nombre?.[0]?.toUpperCase() ?? 'C'}
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">{client.nombre} {client.apellido}</h1>
              <div className="grid sm:grid-cols-2 gap-2 mt-2">
                {client.telefono && (
                  <a href={`tel:${client.telefono}`} className="flex items-center gap-2 text-sm text-slate-600 dark:text-dark-400 hover:text-orange-500 transition-colors">
                    <Phone className="w-4 h-4 text-green-500 shrink-0" />{client.telefono}
                  </a>
                )}
                <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-dark-400">
                  <Zap className="w-4 h-4 text-orange-400 shrink-0" />{generators.length} equipo{generators.length === 1 ? '' : 's'} registrado{generators.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {todayService && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-900/30 rounded-2xl p-4 mb-6"
          >
            <CalendarDays className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {generators.length > 1 ? 'Hoy le toca el equipo destacado abajo' : 'Service programado para hoy'}
              </p>
              <p className="text-xs text-slate-500 dark:text-dark-400 mt-0.5">{todayService.tipo_servicio || 'Mantenimiento'}</p>
            </div>
          </motion.div>
        )}

        <h2 className="text-sm font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wide mb-3">Equipos</h2>
        {generators.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl shadow-sm">
            <p className="text-sm text-slate-500 dark:text-dark-400">Este cliente no tiene equipos registrados</p>
          </div>
        ) : (
          <div className="space-y-3">
            {[...generators]
              .sort((a, b) => {
                const aToday = a.id === todayService?.generator_id;
                const bToday = b.id === todayService?.generator_id;
                return aToday === bToday ? 0 : aToday ? -1 : 1;
              })
              .map((gen) => (
                <GeneratorCard
                  key={gen.id}
                  gen={gen}
                  services={services}
                  todayServiceId={todayService?.generator_id === gen.id ? todayService.id : null}
                  myUid={appUser?.uid}
                  onOpenDetail={openDetail}
                  onCompletar={goCompletar}
                />
              ))}
          </div>
        )}

        {/* ── Service detail modal ── */}
        <Modal isOpen={!!detailSvc} onClose={() => setDetailSvc(null)} title="Detalle del Service" size="lg">
          {detailSvc && (
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-dark-700">
                <div>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{detailSvc.tipo_servicio || 'Service'}</p>
                  <p className="text-sm text-slate-500 dark:text-dark-400">
                    {detailSvc.fecha_completado ? format(parseISO(detailSvc.fecha_completado), "dd 'de' MMMM 'de' yyyy", { locale: es }) : format(parseISO(detailSvc.fecha), 'dd MMM yyyy', { locale: es })}
                  </p>
                </div>
                <Badge variant="green" dot>Completado</Badge>
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-dark-400 mb-1">Realizado por</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{detailSvc.tecnico_nombres?.join(', ') || detailSvc.tecnico_nombre || '—'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-dark-700/50 border border-slate-100 dark:border-dark-700 rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-dark-400 mb-1">Horas motor</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    {detailSvc.horas_motor ?? '—'} hs
                    {delta !== null && delta > 0 && (
                      <span className="text-xs font-semibold text-orange-500 flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" />+{delta} hs
                      </span>
                    )}
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-dark-700/50 border border-slate-100 dark:border-dark-700 rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-dark-400 mb-1">Próximo service</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{detailSvc.proxima_fecha ? format(parseISO(detailSvc.proxima_fecha), 'dd MMM yyyy', { locale: es }) : '—'}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wide mb-2">Trabajos realizados</p>
                <div className="grid grid-cols-2 gap-2">
                  {CHECK_LABELS.map(({ field, label }) => {
                    const done = !!detailSvc[field];
                    return (
                      <div key={field} className="flex items-center gap-2 text-xs">
                        <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-green-500' : 'text-slate-300 dark:text-dark-600'}`} />
                        <span className={done ? 'text-slate-700 dark:text-dark-300' : 'text-slate-400 dark:text-dark-500'}>{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-dark-700/50 border border-slate-100 dark:border-dark-700 rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-dark-400 mb-1">Refrigerante</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white capitalize">{detailSvc.refrigerante_nivel || '—'}</p>
                </div>
                <div className="bg-slate-50 dark:bg-dark-700/50 border border-slate-100 dark:border-dark-700 rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-dark-400 mb-1">Batería</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white capitalize">{detailSvc.bateria_estado || '—'}</p>
                </div>
              </div>

              {detailSvc.notas && (
                <div className="bg-slate-50 dark:bg-dark-700/50 border border-slate-100 dark:border-dark-700 rounded-xl p-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-dark-400 mb-2 flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" />Observaciones</p>
                  <p className="text-sm text-slate-700 dark:text-dark-300 leading-relaxed">{detailSvc.notas}</p>
                </div>
              )}

              {detailSvc.fotos_urls && detailSvc.fotos_urls.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-dark-400 mb-2 flex items-center gap-1.5"><Camera className="w-3.5 h-3.5" />Fotos</p>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {detailSvc.fotos_urls.map((url, i) => (
                      <a key={i} href={url} target="_blank" rel="noreferrer" className="shrink-0 block w-20 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-dark-700">
                        <img src={url} alt="Foto service" className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
