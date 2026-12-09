import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, MessageCircle, CheckCircle2, Loader2,
  MapPin, Phone, Mail, User, ChevronDown,
  ExternalLink, RotateCcw, Globe,
} from 'lucide-react';
import { ref, push } from 'firebase/database';
import { db, isFirebaseConfigured } from '../../lib/firebase';
import { useBatteries } from '../../hooks/useBatteries';

// ─── Config ───────────────────────────────────────────────────────────────────
// TODO: Replace with your real WhatsApp number (country code + number, no spaces or +)
const WA_NUMBER = '5491100000000';

const LOCATION_DATA: Record<string, string[]> = {
  "CABA": [
    "Agronomía", "Almagro", "Balvanera", "Barracas", "Belgrano", "Boedo",
    "Caballito", "Chacarita", "Coghlan", "Colegiales", "Constitución",
    "Flores", "Floresta", "La Boca", "La Paternal", "Liniers", "Mataderos",
    "Monte Castro", "Monserrat", "Nueva Pompeya", "Núñez", "Palermo",
    "Parque Avellaneda", "Parque Chacabuco", "Parque Chas", "Parque Patricios",
    "Puerto Madero", "Recoleta", "Retiro", "Saavedra", "San Cristóbal",
    "San Nicolás", "San Telmo", "Versalles", "Villa Crespo", "Villa del Parque",
    "Villa Devoto", "Villa General Mitre", "Villa Lugano", "Villa Luro",
    "Villa Ortúzar", "Villa Pueyrredón", "Villa Real", "Villa Riachuelo",
    "Villa Santa Rita", "Villa Soldati", "Villa Urquiza", "Villa Vélez Sarsfield",
  ],
  "Buenos Aires": [
    "Avellaneda", "Bahía Blanca", "Berazategui", "Campana", "Chascomús",
    "Esteban Echeverría", "Ezeiza", "Florencio Varela", "General Pueyrredón (Mar del Plata)",
    "General San Martín", "Hurlingham", "Ituzaingó", "José C. Paz", "La Matanza",
    "Lanús", "La Plata", "Lomas de Zamora", "Luján", "Malvinas Argentinas",
    "Marcos Paz", "Mercedes", "Merlo", "Moreno", "Morón", "Pergamino",
    "Pilar", "Quilmes", "San Fernando", "San Isidro", "San Nicolás de los Arroyos",
    "Tandil", "Tigre", "Tres de Febrero", "Vicente López", "Zárate",
  ],
  "Catamarca": ["San Fernando del Valle de Catamarca", "Andalgalá", "Belén", "Santa María", "Tinogasta"],
  "Chaco": ["Resistencia", "Barranqueras", "Fontana", "Presidencia Roque Sáenz Peña", "Villa Ángela"],
  "Chubut": ["Rawson", "Comodoro Rivadavia", "Esquel", "Puerto Madryn", "Trelew"],
  "Córdoba": [
    "Córdoba Capital", "Alta Gracia", "Bell Ville", "Jesús María", "La Calera",
    "Río Ceballos", "Río Cuarto", "San Francisco", "Villa Carlos Paz", "Villa María",
  ],
  "Corrientes": ["Corrientes", "Goya", "Mercedes", "Paso de los Libres", "Santo Tomé"],
  "Entre Ríos": ["Paraná", "Concepción del Uruguay", "Concordia", "Gualeguaychú", "Victoria"],
  "Formosa": ["Formosa", "Clorinda", "El Colorado", "Ingeniero Juárez", "Pirané"],
  "Jujuy": ["San Salvador de Jujuy", "La Quiaca", "Palpalá", "San Pedro de Jujuy", "Tilcara"],
  "La Pampa": ["Santa Rosa", "Eduardo Castex", "General Pico", "Guatraché", "Realicó"],
  "La Rioja": ["La Rioja", "Chamical", "Chilecito", "Chepes", "Aimogasta"],
  "Mendoza": ["Ciudad de Mendoza", "Godoy Cruz", "Guaymallén", "Las Heras", "Luján de Cuyo", "Maipú", "San Rafael"],
  "Misiones": ["Posadas", "Eldorado", "Oberá", "Puerto Iguazú", "San Vicente"],
  "Neuquén": ["Neuquén", "Cutral-Có", "Junín de los Andes", "Plottier", "San Martín de los Andes"],
  "Río Negro": ["Viedma", "Bariloche", "Cipolletti", "El Bolsón", "General Roca"],
  "Salta": ["Salta", "Cafayate", "Orán", "Tartagal", "Rosario de la Frontera"],
  "San Juan": ["San Juan", "Caucete", "Rawson", "Rivadavia", "Santa Lucía"],
  "San Luis": ["San Luis", "Merlo", "Villa Mercedes", "Junín", "Río Grande"],
  "Santa Cruz": ["Río Gallegos", "El Calafate", "Pico Truncado", "Puerto Deseado", "Caleta Olivia"],
  "Santa Fe": ["Rosario", "Santa Fe Capital", "Rafaela", "Reconquista", "Santo Tomé", "Venado Tuerto"],
  "Santiago del Estero": ["Santiago del Estero", "La Banda", "Añatuya", "Frías", "Termas de Río Hondo"],
  "Tierra del Fuego": ["Ushuaia", "Río Grande", "Tolhuin"],
  "Tucumán": ["San Miguel de Tucumán", "Banda del Río Salí", "Concepción", "Tafí Viejo", "Yerba Buena"],
};

// ─── Custom Select Dropdown (evita el scroll bug de iOS con <select> nativo) ──
interface CustomSelectProps {
  id: string;
  name?: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
  disabled?: boolean;
  hasError?: boolean;
  hasIcon?: boolean;
  autoComplete?: string;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ id, name, value, onChange, options, placeholder, disabled, hasError, hasIcon, autoComplete }) => {
  const [open, setOpen] = useState(false);
  
  return (
    <div className="relative">
      <button
        id={id}
        name={name}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(v => !v)}
        className={`w-full py-3 rounded-xl border text-sm text-left transition-all duration-200 shadow-sm outline-none flex items-center justify-between ${
          hasIcon ? 'pl-9 pr-4' : 'px-4'
        } ${
          hasError
            ? 'border-red-300 bg-white text-slate-900'
            : 'border-slate-200 bg-white hover:border-slate-300'
        } ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'cursor-pointer'}`}
      >
        <span className={value ? 'text-slate-900' : 'text-slate-400'}>
          {value || placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>
      
      {/* Hidden select for standard HTML form parsing and autoComplete behavior */}
      <select 
        name={name} 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        autoComplete={autoComplete} 
        className="hidden" 
        aria-hidden="true"
        tabIndex={-1}
      >
        <option value=""></option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>

      {open && !disabled && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute z-30 top-full left-0 right-0 mt-1 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <div className="max-h-48 overflow-y-auto overscroll-contain py-1">
              {options.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => { onChange(opt); setOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                    opt === value
                      ? 'bg-brand-50 text-brand-600 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ─── Types ────────────────────────────────────────────────────────────────────
interface FormData {
  firstName: string;
  lastName: string;
  province: string;
  neighborhood: string;
  address: string;
  phone: string;
  email: string;
  interestedModel: string;
  query: string;
}

type FormErrors = Partial<Record<keyof FormData, string>>;
type FormStatus = 'idle' | 'loading' | 'success' | 'error';

const EMPTY: FormData = {
  firstName: '',
  lastName: '',
  province: '',
  neighborhood: '',
  address: '',
  phone: '',
  email: '',
  interestedModel: '',
  query: '',
};

// ─── WhatsApp message builder ─────────────────────────────────────────────────
function buildWhatsAppURL(f: FormData): string {
  const lines = [
    `🔋 *Nueva consulta desde la web BluettiAR*`,
    ``,
    `👤 *Nombre completo:* ${f.firstName} ${f.lastName}`,
    `📍 *Ubicación:* ${f.address}, ${f.neighborhood}, ${f.province}`,
    `📱 *Teléfono:* ${f.phone}`,
    `📧 *Email:* ${f.email}`,
    `🔌 *Producto de interés:* ${f.interestedModel}`,
    ``,
    `💬 *Consulta:*`,
    f.query,
    ``,
    `_Enviado desde el formulario web_`,
  ].join('\n');

  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines)}`;
}

// ─── Validation ───────────────────────────────────────────────────────────────
function validate(f: FormData): FormErrors {
  const errs: FormErrors = {};
  if (!f.firstName.trim()) errs.firstName = 'El nombre es requerido';
  if (!f.lastName.trim()) errs.lastName = 'El apellido es requerido';
  if (!f.province.trim()) errs.province = 'La provincia es requerida';
  if (!f.neighborhood.trim()) errs.neighborhood = 'El barrio o zona es requerido';
  if (!f.address.trim()) errs.address = 'La dirección es requerida';
  if (!f.phone.trim()) errs.phone = 'El teléfono es requerido';
  if (!f.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
    errs.email = 'Email inválido o requerido';
  if (!f.interestedModel) errs.interestedModel = 'Seleccioná un producto';
  if (!f.query.trim() || f.query.trim().length < 10)
    errs.query = 'Escribí tu consulta (mínimo 10 caracteres)';
  return errs;
}

// ─── Field wrapper ────────────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  icon?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ label, htmlFor, error, icon, required, children }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={htmlFor} className="flex items-center gap-1 text-slate-500 text-xs font-medium">
      {label}
      {required && <span className="text-brand-500 text-[10px]">*</span>}
    </label>
    <div className="relative">
      {icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10">
          {icon}
        </div>
      )}
      {children}
    </div>
    <AnimatePresence>
      {error && (
        <motion.p
          key="err"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="text-red-500 text-[11px] font-medium flex items-center gap-1"
        >
          <span className="inline-block w-1 h-1 rounded-full bg-red-500 flex-shrink-0" />
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
);

// ─── Styled input / textarea / select ────────────────────────────────────────
const inputClass = (hasIcon: boolean, hasError: boolean) =>
  [
    'w-full py-3 rounded-xl border text-slate-900 text-sm bg-white',
    'placeholder-slate-400 outline-none',
    'transition-all duration-200 shadow-sm',
    hasIcon ? 'pl-9 pr-4' : 'px-4',
    hasError
      ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500'
      : 'border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500',
  ].join(' ');

// ─── Success screen ───────────────────────────────────────────────────────────
const SuccessScreen: React.FC<{ waUrl: string; onReset: () => void }> = ({ waUrl, onReset }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.96 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.35 }}
    className="flex flex-col items-center text-center py-10 px-4"
  >
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 14 }}
      className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5 bg-emerald-50 border border-emerald-100 shadow-sm"
    >
      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
    </motion.div>

    <motion.h3
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="text-slate-900 font-bold text-2xl mb-2"
    >
      ¡Consulta enviada!
    </motion.h3>

    <motion.p
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.28 }}
      className="text-slate-600 text-sm leading-relaxed mb-7 max-w-xs"
    >
      Tus datos se guardaron correctamente. Te abrimos WhatsApp con tu consulta pre-armada para
      que podamos responderte más rápido.
    </motion.p>

    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="flex flex-col sm:flex-row gap-3 w-full max-w-xs"
    >
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary justify-center text-sm py-3 flex-1"
      >
        <MessageCircle className="w-4 h-4" />
        Abrir WhatsApp
        <ExternalLink className="w-3 h-3 opacity-60" />
      </a>
      <button
        onClick={onReset}
        className="btn-ghost-light justify-center text-sm py-3 flex-1"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Nueva consulta
      </button>
    </motion.div>
  </motion.div>
);

// ─── ContactSection ───────────────────────────────────────────────────────────
const ContactSection: React.FC = () => {
  const { batteries } = useBatteries();
  const uid = useId();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  const [waUrl, setWaUrl] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'province') {
        updated.neighborhood = '';
      }
      return updated;
    });

    if (touched[name as keyof FormData]) {
      const newErrs = validate({ ...form, [name]: value, ...(name === 'province' ? { neighborhood: '' } : {}) });
      setErrors((prev) => ({ ...prev, [name]: newErrs[name as keyof FormData] }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errs = validate(form);
    setErrors((prev) => ({ ...prev, [name]: errs[name as keyof FormData] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched for validation display
    const allTouched = Object.fromEntries(
      Object.keys(EMPTY).map((k) => [k, true])
    ) as Record<keyof FormData, boolean>;
    setTouched(allTouched);

    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setStatus('loading');
    const url = buildWhatsAppURL(form);
    setWaUrl(url);

    // If Firebase is configured, attempt to push with a strict 1.5s timeout
    if (isFirebaseConfigured) {
      try {
        const leadsRef = ref(db, 'leads');
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firebase RTDB timeout')), 1500)
        );

        await Promise.race([
          push(leadsRef, {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            province: form.province.trim(),
            municipality: form.neighborhood.trim(),
            address: form.address.trim(),
            city: form.neighborhood.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
            interestedModel: form.interestedModel,
            query: form.query.trim(),
            status: 'pending',
            archived: false,
            createdAt: new Date().toISOString(),
          }),
          timeoutPromise,
        ]);
        showToast('success', '¡Tu consulta fue registrada con éxito!');
      } catch (err: any) {
        console.warn('[ContactSection] Firebase write skipped or timed out:', err);
      }
    }

    // Always transition to success and open WhatsApp
    setStatus('success');
    setForm(EMPTY);
    setTouched({});
    setErrors({});

    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      // If browser blocks popup, SuccessScreen has direct clickable button
    }
  };

  return (
    <section id="contacto" className="relative py-20 md:py-28 overflow-hidden bg-slate-50">
      {/* ── Toast notification ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className={`fixed bottom-6 right-6 z-[999] flex items-start gap-3 px-5 py-4 rounded-2xl shadow-2xl
                        border max-w-sm text-sm font-medium
                        ${toast.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-700'
                        }`}
          >
            {toast.type === 'success'
              ? <span className="text-xl">✅</span>
              : <span className="text-xl">⚠️</span>
            }
            <span className="leading-relaxed">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center bottom, rgba(0,112,224,0.05) 0%, transparent 65%)',
        }}
      />

      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(226,232,240,1), transparent)',
        }}
      />

      <div className="max-w-6xl mx-auto px-4 md:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
          >
            <span className="section-label mb-5">
              Contacto
            </span>
            <h2 className="section-heading-light mb-4">
              ¿Listo para tener{' '}
              <span className="text-gradient">energía independiente?</span>
            </h2>
            <p className="section-sub-light mb-10">
              Completá el formulario y te contactamos por WhatsApp para asesorarte sin compromiso.
              Respuesta garantizada en menos de 24 horas.
            </p>

            <div className="flex flex-col gap-3">
              {[
                {
                  icon: <MessageCircle className="w-4 h-4 text-emerald-500" />,
                  bg: 'bg-emerald-50 border-emerald-100',
                  label: 'WhatsApp directo',
                  value: 'Respuesta inmediata en horario comercial',
                },
                {
                  icon: <Mail className="w-4 h-4 text-brand-500" />,
                  bg: 'bg-brand-50 border-brand-100',
                  label: 'Email',
                  value: 'ventas@generadoreslared.com.ar',
                },
                {
                  icon: <MapPin className="w-4 h-4 text-rose-500" />,
                  bg: 'bg-rose-50 border-rose-100',
                  label: 'Dirección física',
                  value: 'Ceretti 2241 PB 3, C1431 Cdad. Autónoma de Buenos Aires',
                },
                {
                  icon: <Globe className="w-4 h-4 text-cyan-500" />,
                  bg: 'bg-cyan-50 border-cyan-100',
                  label: 'Cobertura',
                  value: 'Todo el país · Envíos y retiro acordado',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${item.bg}`}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider">
                      {item.label}
                    </p>
                    <p className="text-slate-800 text-sm font-medium">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Mapa de Google Maps */}
            <div className="mt-6 rounded-2xl overflow-hidden border border-slate-200 shadow-md w-full h-64 md:h-72">
              <iframe
                title="Ubicación Bluetti ARG"
                src="https://maps.google.com/maps?q=Ceretti%202241%2C%20Cdad.%20Aut%C3%B3noma%20de%20Buenos%20Aires&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.4, 0, 0.2, 1] }}
          >
            <div
              className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-xl"
            >
              <div
                className="h-1 w-full"
                style={{
                  background:
                    'linear-gradient(90deg, #0ea5e9, #3b82f6)',
                }}
              />

              <AnimatePresence mode="wait">
                {status === 'success' ? (
                  <SuccessScreen
                    key="success"
                    waUrl={waUrl}
                    onReset={() => setStatus('idle')}
                  />
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="p-6 md:p-7 flex flex-col gap-4"
                  >
                    <div className="mb-1">
                      <h3 className="text-slate-900 font-bold text-lg">Enviá tu consulta</h3>
                      <p className="text-slate-500 text-xs mt-0.5">
                        Los campos con <span className="text-brand-500">*</span> son obligatorios
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        label="Nombre"
                        htmlFor={`${uid}-firstName`}
                        error={touched.firstName ? errors.firstName : undefined}
                        icon={<User className="w-3.5 h-3.5" />}
                        required
                      >
                        <input
                          id={`${uid}-firstName`}
                          name="firstName"
                          value={form.firstName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="Juan"
                          autoComplete="given-name"
                          className={inputClass(true, !!errors.firstName && !!touched.firstName)}
                        />
                      </Field>

                      <Field
                        label="Apellido"
                        htmlFor={`${uid}-lastName`}
                        error={touched.lastName ? errors.lastName : undefined}
                        required
                      >
                        <input
                          id={`${uid}-lastName`}
                          name="lastName"
                          value={form.lastName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="García"
                          autoComplete="family-name"
                          className={inputClass(false, !!errors.lastName && !!touched.lastName)}
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        label="Provincia"
                        htmlFor={`${uid}-province`}
                        error={touched.province ? errors.province : undefined}
                        icon={<MapPin className="w-3.5 h-3.5" />}
                        required
                      >
                        <CustomSelect
                          id={`${uid}-province`}
                          name="province"
                          value={form.province}
                          options={Object.keys(LOCATION_DATA)}
                          placeholder="Seleccioná tu provincia..."
                          hasError={!!errors.province && !!touched.province}
                          hasIcon
                          autoComplete="address-level1"
                          onChange={(val) => {
                            setForm(prev => ({ ...prev, province: val, neighborhood: '' }));
                            setTouched(prev => ({ ...prev, province: true }));
                          }}
                        />
                      </Field>

                      <Field
                        label="Barrio / Zona"
                        htmlFor={`${uid}-neighborhood`}
                        error={touched.neighborhood ? errors.neighborhood : undefined}
                        required
                      >
                        <CustomSelect
                          id={`${uid}-neighborhood`}
                          name="neighborhood"
                          value={form.neighborhood}
                          options={form.province ? (LOCATION_DATA[form.province] ?? []) : []}
                          placeholder={form.province ? 'Seleccioná tu barrio...' : 'Primero elegí una provincia'}
                          disabled={!form.province}
                          hasError={!!errors.neighborhood && !!touched.neighborhood}
                          autoComplete="address-level2"
                          onChange={(val) => {
                            setForm(prev => ({ ...prev, neighborhood: val }));
                            setTouched(prev => ({ ...prev, neighborhood: true }));
                          }}
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        label="Dirección"
                        htmlFor={`${uid}-address`}
                        error={touched.address ? errors.address : undefined}
                        icon={<MapPin className="w-3.5 h-3.5" />}
                        required
                      >
                        <input
                          id={`${uid}-address`}
                          name="address"
                          value={form.address}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="Av. Corrientes 1234"
                          autoComplete="street-address"
                          className={inputClass(true, !!errors.address && !!touched.address)}
                        />
                      </Field>

                      <Field
                        label="Teléfono"
                        htmlFor={`${uid}-phone`}
                        error={touched.phone ? errors.phone : undefined}
                        icon={<Phone className="w-3.5 h-3.5" />}
                        required
                      >
                        <input
                          id={`${uid}-phone`}
                          name="phone"
                          type="tel"
                          value={form.phone}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="+54 11 ..."
                          autoComplete="tel"
                          className={inputClass(true, !!errors.phone && !!touched.phone)}
                        />
                      </Field>
                    </div>

                    <Field
                      label="Email"
                      htmlFor={`${uid}-email`}
                      error={touched.email ? errors.email : undefined}
                      icon={<Mail className="w-3.5 h-3.5" />}
                      required
                    >
                      <input
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="juan@ejemplo.com"
                        autoComplete="email"
                        className={inputClass(true, !!errors.email && !!touched.email)}
                      />
                    </Field>

                    <Field
                      label="Producto de interés"
                      htmlFor={`${uid}-model`}
                      error={touched.interestedModel ? errors.interestedModel : undefined}
                      required
                    >
                      <div className="relative">
                        <select
                          id={`${uid}-model`}
                          name="interestedModel"
                          value={form.interestedModel}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={`${inputClass(false, !!errors.interestedModel && !!touched.interestedModel)} appearance-none cursor-pointer pr-9`}
                        >
                          <option value="" disabled>
                            Seleccioná un modelo...
                          </option>
                          <optgroup label="Portátiles">
                            {batteries.filter((b) => b.category === 'portatiles').map((b) => (
                              <option key={b.id} value={b.model}>
                                {b.model}
                                {b.capacityWh > 0 ? ` — ${b.capacityWh}Wh` : ''}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Para Casa">
                            {batteries.filter((b) => b.category === 'casa').map((b) => (
                              <option key={b.id} value={b.model}>
                                {b.model}
                                {b.capacityWh > 0 ? ` — ${b.capacityWh}Wh` : ''}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Expansión">
                            {batteries.filter((b) => b.category === 'expansion').map((b) => (
                              <option key={b.id} value={b.model}>
                                {b.model} — módulo
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Industrial / PyME">
                            {batteries.filter((b) => b.category === 'industrial').map((b) => (
                              <option key={b.id} value={b.model}>
                                {b.model}
                                {b.capacityWh > 0 ? ` — ${b.capacityWh.toLocaleString()}Wh` : ''}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="No estoy seguro/a">
                            <option value="Necesito asesoramiento">
                              Necesito asesoramiento para elegir
                            </option>
                          </optgroup>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </Field>

                    <Field
                      label="Tu consulta"
                      htmlFor={`${uid}-query`}
                      error={touched.query ? errors.query : undefined}
                      required
                    >
                      <textarea
                        id={`${uid}-query`}
                        name="query"
                        value={form.query}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        rows={4}
                        placeholder="¿Para qué necesitás la estación? ¿Qué electrodomésticos querés alimentar? ¿Cortes de luz frecuentes, camping, trabajo remoto...?"
                        autoComplete="off"
                        className={`${inputClass(false, !!errors.query && !!touched.query)} resize-none`}
                      />
                    </Field>

                    <AnimatePresence>
                      {status === 'error' && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="text-red-600 text-xs bg-red-50 border border-red-200
                                     rounded-xl px-4 py-3"
                        >
                          Ocurrió un error al guardar los datos. Tu consulta se enviará igualmente
                          por WhatsApp.
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="btn-primary justify-center text-sm py-3.5 mt-1
                                 disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none"
                    >
                      {status === 'loading' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Enviar y contactar por WhatsApp
                        </>
                      )}
                    </button>

                    <p className="text-slate-400 text-[10px] text-center leading-relaxed">
                      Al enviar aceptás que usemos tus datos para responder tu consulta.
                      No compartimos información con terceros.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
