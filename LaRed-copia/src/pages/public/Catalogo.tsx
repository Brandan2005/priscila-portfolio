// src/pages/public/Catalogo.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, CheckCircle, Zap, ChevronRight, SlidersHorizontal, LayoutGrid, BatteryCharging, Home, Building2, Factory, Fuel, Star } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { getCategoryLabel, getFuelLabel, getGeneratorImage } from '../../data/catalog';
import { getCachedCatalog, prefetchPublicCatalog } from '../../lib/catalogCache';
import type { CatalogProduct, GeneratorType } from '../../types';
import { Link, useSearchParams } from 'react-router-dom';

const CATEGORIES: { id: GeneratorType | 'todos'; label: string; icon: React.ElementType }[] = [
  { id: 'todos', label: 'Todos', icon: LayoutGrid },
  { id: 'inverter', label: 'Inverter', icon: BatteryCharging },
  { id: 'residencial', label: 'Residencial', icon: Home },
  { id: 'comercial', label: 'Comercial', icon: Building2 },
  { id: 'industrial', label: 'Industrial', icon: Factory },
  { id: 'diesel', label: 'Diesel', icon: Fuel },
];

const FUEL_MAP: Record<string, string> = {
  gas_natural: 'Gas Natural',
  nafta: 'Nafta',
  diesel: 'Diésel',
  gas_licuado: 'GLP',
};

const CAT_COLORS: Record<string, string> = {
  inverter: 'blue',
  residencial: 'green',
  comercial: 'orange',
  industrial: 'red',
  diesel: 'yellow',
};



export default function Catalogo() {
  const [searchParams] = useSearchParams();
  const initialCat = (searchParams.get('categoria') as GeneratorType) ?? 'todos';

  const [selectedCategory, setSelectedCategory] = useState<GeneratorType | 'todos'>(initialCat as any);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);
  const [kvaRange, setKvaRange] = useState<[number, number]>([0, 800]);
  // Arrancamos con lo que ya se precargó (memoria / localStorage): si existe, los
  // modelos aparecen al instante y la consulta a Firestore solo los refresca.
  const [products, setProducts] = useState<CatalogProduct[]>(() => getCachedCatalog() ?? []);
  const [loading, setLoading] = useState(() => getCachedCatalog() === null);
  const [error, setError] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const loadCatalog = React.useCallback(() => {
    setError(false);
    prefetchPublicCatalog()
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('No se pudo cargar el catálogo:', err);
        setLoading(false);
        setError(true);
      });
  }, []);

  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  const retry = () => { setLoading(true); loadCatalog(); };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const catMatch = selectedCategory === 'todos' || p.categoria === selectedCategory;
      const searchLower = search.toLowerCase();
      const searchMatch = !search || 
        (p.nombre?.toLowerCase() || '').includes(searchLower) || 
        (p.modelo?.toLowerCase() || '').includes(searchLower) || 
        (p.descripcion?.toLowerCase() || '').includes(searchLower);
      
      const kvaVal = parseFloat(String(p.kva).replace(',', '.'));
      const kvaMatch = !isNaN(kvaVal) 
        ? kvaVal >= kvaRange[0] && (kvaRange[1] >= 800 ? true : kvaVal <= kvaRange[1])
        : true; // si no tiene kva válido, no lo filtramos por KVA

      return catMatch && searchMatch && kvaMatch;
    });
  }, [products, selectedCategory, search, kvaRange]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Header */}
      <div className="pt-28 pb-12 px-4 sm:px-6 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-orange-500 text-sm font-semibold uppercase tracking-wider">Catálogo Completo</span>
            <h1 className="font-display font-bold text-4xl lg:text-6xl text-slate-900 mt-2 mb-4">
              {loading || error ? 'Nuestros' : products.length} modelos<br />
              <span className="text-orange-500">disponibles</span>
            </h1>
            <p className="text-slate-600 text-lg max-w-xl">
              Desde 2.5 KVA hasta 750 KVA. Encontrá el generador ideal para tu proyecto.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          {CATEGORIES.map((cat) => (
            <motion.button
              key={cat.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedCategory(cat.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border ${
                selectedCategory === cat.id
                  ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/25'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <cat.icon className="w-4 h-4" />
              {cat.label}
              {cat.id !== 'todos' && !loading && !(error && products.length === 0) && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  selectedCategory === cat.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {products.filter((p) => p.categoria === cat.id).length}
                </span>
              )}
            </motion.button>
          ))}
        </div>

        {/* Search and filters row */}
        <div className="flex gap-3 mb-8">
          <div className="flex-1 relative shadow-sm rounded-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por modelo, KVA, características..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 border shadow-sm ${
              showFilters 
                ? 'bg-orange-50 border-orange-500 text-orange-600' 
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
          </button>
        </div>

        {/* KVA filter */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-5 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
            >
              <p className="text-sm font-medium text-slate-900 mb-4">
                Rango de potencia: <span className="text-orange-500 font-bold">{kvaRange[0]} – {kvaRange[1]} KVA</span>
              </p>
              <input
                type="range"
                min={0}
                max={800}
                value={kvaRange[1]}
                onChange={(e) => setKvaRange([kvaRange[0], Number(e.target.value)])}
                className="w-full accent-orange-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-2">
                <span>0 KVA</span>
                <span>800 KVA</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results count */}
        <div className={`flex items-center justify-between mb-6 ${loading || (error && products.length === 0) ? 'invisible' : ''}`}>
          <p className="text-sm text-slate-600">
            <span className="text-slate-900 font-semibold">{filtered.length}</span> equipos
            {selectedCategory !== 'todos' && <span> en <span className="text-orange-500 font-medium">{getCategoryLabel(selectedCategory)}</span></span>}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-96 bg-white border border-slate-200 rounded-2xl animate-pulse shadow-sm" />
              ))}
            </motion.div>
          ) : error && products.length === 0 ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-sm"
            >
              <Zap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-900 font-semibold mb-1">No pudimos cargar el catálogo</p>
              <p className="text-slate-500 text-sm">Revisá tu conexión e intentá de nuevo.</p>
              <Button variant="primary" className="mt-5" onClick={retry}>Reintentar</Button>
            </motion.div>
          ) : filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-sm"
            >
              <Zap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No se encontraron equipos con esos filtros.</p>
              <Button variant="ghost" className="mt-4 text-orange-500 hover:text-orange-600 hover:bg-orange-50" onClick={() => { setSearch(''); setSelectedCategory('todos'); setKvaRange([0, 800]); }}>
                Limpiar filtros
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filtered.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.4) }}
                  onClick={() => setSelectedProduct(product)}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden cursor-pointer hover:border-orange-500/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  {/* Image */}
                  <div className="aspect-video bg-slate-100 relative overflow-hidden flex items-center justify-center p-4">
                    {product.imagen_url || getGeneratorImage(product.categoria) ? (
                      <img 
                        src={product.imagen_url || getGeneratorImage(product.categoria)!} 
                        alt={product.nombre}
                        className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <Zap className="w-12 h-12 text-slate-300 group-hover:text-orange-500/40 transition-colors duration-300" />
                    )}
                    {product.destacado && (
                      <div className="absolute top-3 right-3 z-10">
                        <Badge variant="orange" size="sm" className="shadow-sm"><Star className="w-3 h-3 fill-current" />Destacado</Badge>
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 z-10">
                      <Badge variant={CAT_COLORS[product.categoria] as any} size="sm" className="shadow-sm">{getCategoryLabel(product.categoria)}</Badge>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-orange-500 font-mono font-bold tracking-wide mb-1.5">{product.modelo}</p>
                    <h3 className="font-display font-bold text-base text-slate-900 leading-tight mb-2 line-clamp-2">{product.nombre}</h3>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg font-bold text-slate-900">{product.kva} <span className="text-sm font-medium text-slate-500">KVA</span></span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">{FUEL_MAP[product.combustible]}</span>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">{product.descripcion}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-auto">
                      <span className="text-xs font-medium text-slate-500">{product.fase === 'monofasica' ? 'Monofásico' : 'Trifásico'} • {product.voltaje}</span>
                      <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors">
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-orange-500 transition-colors" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Product Detail Modal */}
      <Modal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.nombre}
        size="lg"
      >
        {selectedProduct && (
          <div className="p-6">
            {/* Image */}
            <div className="aspect-video bg-slate-50 rounded-xl flex items-center justify-center mb-6 overflow-hidden p-6 border border-slate-100">
                {selectedProduct.imagen_url || getGeneratorImage(selectedProduct.categoria) ? (
                  <img
                    src={selectedProduct.imagen_url || getGeneratorImage(selectedProduct.categoria)!}
                    alt={selectedProduct.nombre}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                ) : (
                  <Zap className="w-16 h-16 text-slate-300" />
                )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Potencia', value: `${selectedProduct.kva} KVA` },
                { label: 'Combustible', value: FUEL_MAP[selectedProduct.combustible] },
                { label: 'Fase', value: selectedProduct.fase === 'monofasica' ? 'Monofásico' : 'Trifásico' },
                { label: 'Voltaje', value: selectedProduct.voltaje },
              ].map((spec) => (
                <div key={spec.label} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                  <p className="text-xs text-slate-500 mb-1">{spec.label}</p>
                  <p className="text-sm font-bold text-slate-900">{spec.value}</p>
                </div>
              ))}
            </div>

            {selectedProduct.nivel_ruido && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                {[
                  selectedProduct.nivel_ruido && { label: 'Ruido', value: selectedProduct.nivel_ruido },
                  selectedProduct.peso && { label: 'Peso', value: selectedProduct.peso },
                  selectedProduct.autonomia && { label: 'Autonomía', value: selectedProduct.autonomia },
                ].filter(Boolean).map((spec: any) => (
                  <div key={spec.label} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                    <p className="text-xs text-slate-500 mb-1">{spec.label}</p>
                    <p className="text-sm font-bold text-slate-900">{spec.value}</p>
                  </div>
                ))}
              </div>
            )}

            <p className="text-sm text-slate-600 leading-relaxed mb-6">{selectedProduct.descripcion}</p>

            <div className="mb-8">
              <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">Características</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedProduct.caracteristicas?.map((f) => (
                  <div key={f} className="flex items-start gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <CheckCircle className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-700">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/contacto" className="flex-1">
                <Button variant="primary" size="lg" fullWidth iconRight={<ChevronRight className="w-4 h-4" />}>
                  Solicitar Cotización
                </Button>
              </Link>
              <Button variant="secondary" size="lg" onClick={() => setSelectedProduct(null)} className="w-full sm:w-auto bg-white border-slate-200 text-slate-700 hover:bg-slate-50">
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}
