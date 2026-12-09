/**
 * LandingPage.js
 * PMB Desarrollos Web - Corporate Financial Platform
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loginWithGoogle } from '../services/Firebase.js';

gsap.registerPlugin(ScrollTrigger);

export const LandingPage = {
  name: 'landing',
  protected: false,
  render: () => {
    return `
      <div class="relative min-h-screen bg-premium-gradient overflow-x-hidden text-white">
        <div class="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-premium-accent opacity-5 rounded-full blur-[120px] pointer-events-none z-0"></div>
        <div class="fixed bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-indigo-600 opacity-5 rounded-full blur-[150px] pointer-events-none z-0"></div>

        <nav class="fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center glass-card border-b border-white/5 !bg-premium-dark/80 backdrop-blur-xl">
          <div class="flex items-center gap-2 relative z-10">
            <img src="/favicon.svg" alt="GestorPMB" class="w-8 h-8 rounded-full">
            <span class="text-xl font-bold tracking-tight">Gestor<span class="text-premium-accent">PMB</span></span>
          </div>
          <div class="hidden md:flex gap-8 text-sm font-medium text-slate-300 relative z-10">
            <a href="#features" class="hover:text-premium-accent transition-colors">Herramientas</a>
            <a href="#reports" class="hover:text-premium-accent transition-colors">Reportes</a>
            <a href="#company" class="hover:text-premium-accent transition-colors">Empresa</a>
          </div>
          <button id="btn-login-nav" class="relative z-10 px-5 py-2 rounded-xl bg-premium-accent text-premium-dark font-bold text-sm hover:scale-105 transition-all shadow-lg shadow-premium-accent/20 cursor-pointer">
            Comenzar Gratis
          </button>
        </nav>

        <header class="relative pt-40 pb-20 px-6 max-w-7xl mx-auto text-center z-10">
          <div id="hero-badge" class="mb-8 inline-flex items-center gap-2 py-1.5 px-6 rounded-full glass-card text-premium-accent text-xs font-bold uppercase tracking-[0.2em] border border-premium-accent/20">
            <span class="w-1.5 h-1.5 rounded-full bg-premium-accent animate-pulse"></span>
            Versión Beta · Pensada para Argentina
          </div>
          <h1 id="hero-title" class="text-6xl md:text-8xl lg:text-9xl font-black mb-8 tracking-tighter leading-[0.9]">
            Domina tus <br/><span class="text-premium-accent italic">Finanzas</span>
          </h1>
          <p id="hero-text" class="text-lg md:text-2xl text-slate-400 mb-12 max-w-3xl mx-auto font-light leading-relaxed">
            Más que un gestor de gastos. Una suite corporativa adaptada a tu vida personal. <br/>
            <strong>PMB Desarrollos Web</strong> presenta la solución definitiva para quienes buscan control absoluto, precisión analítica y una experiencia sin precedentes.
          </p>
          
          <div id="hero-cta" class="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <button id="btn-login-hero" class="group relative px-10 py-5 rounded-2xl bg-premium-accent text-premium-dark font-black text-xl hover:scale-105 transition-all shadow-[0_0_40px_rgba(56,189,248,0.3)] cursor-pointer">
              Acceso con Google
              <span class="absolute -right-2 -top-2 w-4 h-4 bg-white rounded-full animate-ping opacity-20"></span>
            </button>
            <div class="flex items-center gap-2 text-slate-500 font-medium text-sm">
              <svg class="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-width="2" d="M5 13l4 4L19 7"/></svg>
              100% gratis · Sin tarjeta, sin letra chica
            </div>
          </div>
        </header>

        <section id="features" class="py-32 px-6 max-w-7xl mx-auto relative z-10">
          <div class="text-center mb-20">
            <h2 class="text-4xl md:text-5xl font-black mb-6">Herramientas <span class="text-premium-accent">Premium</span></h2>
            <p class="text-slate-400 max-w-2xl mx-auto">Nuestro ecosistema integra tecnologías de vanguardia para automatizar tu gestión financiera diaria.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
            <div class="feature-card glass-card p-8 md:p-10 rounded-[2.5rem] border border-white/5 group hover:border-premium-accent/30 flex flex-col h-full transition-colors duration-300 opacity-0">
              <div class="w-14 h-14 min-w-[3.5rem] min-h-[3.5rem] bg-premium-accent/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shrink-0">
                <svg class="w-7 h-7 text-premium-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h3 class="text-xl md:text-2xl font-bold mb-3">Comparador de Precios Comunitario</h3>
              <p class="text-slate-400 leading-relaxed flex-grow">Cargá lo que pagaste y compará con lo que compartió la comunidad — por zona, no por dirección exacta. Vas a ver dónde sale más barato y si fue por promoción. Esto no lo tiene ninguna otra app de finanzas personales.</p>
            </div>

            <div class="feature-card glass-card p-8 md:p-10 rounded-[2.5rem] border border-white/5 group hover:border-premium-accent/30 flex flex-col h-full transition-colors duration-300 opacity-0">
              <div class="w-14 h-14 min-w-[3.5rem] min-h-[3.5rem] bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shrink-0">
                <svg class="w-7 h-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 class="text-xl md:text-2xl font-bold mb-3">Préstamos a tu Ritmo Real</h3>
              <p class="text-slate-400 leading-relaxed flex-grow">Nada de cuotas fijas impuestas. Cargá lo que pediste y registrá lo que realmente pagás cada mes, aunque sea de más o de menos — el saldo pendiente se ajusta solo.</p>
            </div>

            <div class="feature-card glass-card p-8 md:p-10 rounded-[2.5rem] border border-white/5 group hover:border-premium-accent/30 flex flex-col h-full transition-colors duration-300 opacity-0">
              <div class="w-14 h-14 min-w-[3.5rem] min-h-[3.5rem] bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shrink-0">
                <svg class="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h3 class="text-xl md:text-2xl font-bold mb-3">¿Cuánto te cuesta pagar el mínimo?</h3>
              <p class="text-slate-400 leading-relaxed flex-grow">Cargá tus tarjetas con solo los últimos 4 dígitos (nunca el número completo) y simulá, mes a mes, cuánto interés real pagás si no llegás a cancelar todo.</p>
            </div>

            <div class="feature-card glass-card p-8 md:p-10 rounded-[2.5rem] border border-white/5 group hover:border-premium-accent/30 flex flex-col h-full transition-colors duration-300 opacity-0">
              <div class="w-14 h-14 min-w-[3.5rem] min-h-[3.5rem] bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shrink-0">
                <svg class="w-7 h-7 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 class="text-xl md:text-2xl font-bold mb-3">Mercado en Tiempo Real</h3>
              <p class="text-slate-400 leading-relaxed flex-grow">Dólar oficial, blue, MEP, CCL y tarjeta, más Bitcoin y Ethereum, integrados directo en tu Dashboard — sin salir de la app ni abrir otra pestaña.</p>
            </div>

            <div class="feature-card glass-card p-8 md:p-10 rounded-[2.5rem] border border-white/5 group hover:border-premium-accent/30 flex flex-col h-full transition-colors duration-300 opacity-0">
              <div class="w-14 h-14 min-w-[3.5rem] min-h-[3.5rem] bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shrink-0">
                <svg class="w-7 h-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 class="text-xl md:text-2xl font-bold mb-3">PWA Instalable</h3>
              <p class="text-slate-400 leading-relaxed flex-grow">Instalala en tu celular o PC como una app nativa, sin pasar por ninguna tienda. Tus datos se sincronizan en tiempo real mientras estás conectado.</p>
              <p class="mt-3 text-[10px] font-black uppercase tracking-widest text-premium-accent/70">🚀 Modo offline completo — próxima actualización</p>
            </div>

            <div class="feature-card glass-card p-8 md:p-10 rounded-[2.5rem] border border-white/5 group hover:border-premium-accent/30 flex flex-col h-full transition-colors duration-300 opacity-0">
              <div class="w-14 h-14 min-w-[3.5rem] min-h-[3.5rem] bg-rose-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shrink-0">
                <svg class="w-7 h-7 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 class="text-xl md:text-2xl font-bold mb-3">Metas con Fecha, no en el Aire</h3>
              <p class="text-slate-400 leading-relaxed flex-grow">Ponele una fecha objetivo a tu meta de ahorro — cumpleaños, viaje, lo que sea — y te decimos exactamente cuánto guardar por día, semana o mes para llegar a tiempo.</p>
            </div>

          </div>
        </section>

        <section id="reports" class="py-32 bg-white/5 backdrop-blur-3xl overflow-hidden relative z-10 border-y border-white/5">
          <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div class="report-content opacity-0">
              <h2 class="text-4xl md:text-5xl font-black mb-8 leading-tight">Analítica Visual <br/><span class="text-premium-accent">Nivel Dashboard</span></h2>
              <p class="text-xl text-slate-400 mb-10 leading-relaxed">
                Transformamos tus números fríos en decisiones estratégicas. Genera reportes anuales en PDF, visualiza gráficos interactivos y exporta toda tu data.
              </p>
              <ul class="space-y-6">
                <li class="flex items-center gap-4 text-lg">
                  <div class="w-6 h-6 rounded-full bg-premium-accent/20 flex items-center justify-center text-premium-accent shrink-0">✓</div>
                  Exportación masiva a PDF y Excel (CSV)
                </li>
                <li class="flex items-center gap-4 text-lg">
                  <div class="w-6 h-6 rounded-full bg-premium-accent/20 flex items-center justify-center text-premium-accent shrink-0">✓</div>
                  Gráfico de ingresos vs. gastos mes a mes
                </li>
                <li class="flex items-center gap-4 text-lg">
                  <div class="w-6 h-6 rounded-full bg-premium-accent/20 flex items-center justify-center text-premium-accent shrink-0">✓</div>
                  Metas de ahorro con progreso en tiempo real
                </li>
              </ul>
            </div>
            <div class="report-preview relative min-h-[300px] opacity-0">
              <div class="glass-card p-8 md:p-10 rounded-[2rem] border border-white/10 shadow-2xl flex flex-col justify-center gap-5">
                <p class="text-[10px] font-black text-premium-accent uppercase tracking-widest">📸 Captura en camino</p>
                <p class="text-slate-300 leading-relaxed">Todavía no subimos capturas reales del Dashboard — se están puliendo los últimos detalles visuales. Mientras tanto, así es lo que vas a encontrar al entrar:</p>
                <ul class="space-y-2 text-sm text-slate-400">
                  <li class="flex items-start gap-2"><span class="text-premium-accent">→</span> Saldo consolidado y gastos del mes, en vivo</li>
                  <li class="flex items-start gap-2"><span class="text-premium-accent">→</span> Cotizaciones y gráfico de patrimonio, sin salir de la pantalla</li>
                  <li class="flex items-start gap-2"><span class="text-premium-accent">→</span> Widgets que elegís vos, armados a tu medida</li>
                </ul>
              </div>
              <div class="absolute -bottom-6 -left-6 md:-bottom-10 md:-left-10 glass-card p-6 md:p-8 rounded-3xl border border-premium-accent/20 shadow-xl">
                <div class="text-2xl md:text-3xl font-black text-premium-accent">100%</div>
                <div class="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest">Tus datos, tuyos</div>
              </div>
            </div>

          </div>
        </section>

        <section id="company" class="py-40 text-center px-6 relative z-10">
          <div class="absolute inset-0 bg-premium-accent/5 blur-[120px] rounded-full w-2/3 mx-auto h-2/3 pointer-events-none z-0"></div>
          <div class="relative z-10">
            <h2 class="text-5xl md:text-7xl font-black mb-10 tracking-tight">¿Listo para el siguiente nivel?</h2>
            <p class="text-xl text-slate-400 mb-14 max-w-2xl mx-auto italic">
              "En PMB Desarrollos Web no solo escribimos código, diseñamos el futuro de tu tranquilidad financiera."
            </p>
            <button id="btn-login-footer" class="px-12 py-6 rounded-3xl bg-premium-accent text-premium-dark font-black text-2xl hover:scale-110 transition-all shadow-[0_0_50px_rgba(56,189,248,0.5)] cursor-pointer">
              Empezar Ahora
            </button>
          </div>
        </section>

        <section class="py-24 px-6 relative z-10 border-t border-white/5">
          <div class="max-w-2xl mx-auto text-center glass-card rounded-[2.5rem] p-10 md:p-14 border border-premium-accent/20">
            <div class="inline-block mb-4 py-1 px-4 rounded-full bg-premium-accent/10 text-premium-accent text-[10px] font-black uppercase tracking-widest border border-premium-accent/20">Estamos en Beta</div>
            <h3 class="text-2xl md:text-3xl font-black mb-4">Se sigue construyendo con lo que pide la gente</h3>
            <p class="text-slate-400 mb-8 leading-relaxed">Si encontrás un error, te falta algo o tenés una idea para sumar, escribinos directo — leemos todo.</p>
            <a href="mailto:pmbdesarrolloweb@gmail.com" class="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-premium-accent/10 hover:bg-premium-accent/20 text-premium-accent font-black text-sm border border-premium-accent/30 transition-all">
              ✉️ pmbdesarrolloweb@gmail.com
            </a>
          </div>
        </section>

        <footer class="pt-20 pb-10 px-6 border-t border-white/5 relative z-10">
          <div class="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
            <div class="col-span-2 md:col-span-1">
              <div class="flex items-center gap-2 mb-4">
                <img src="/favicon.svg" alt="GestorPMB" class="w-7 h-7 rounded-full">
                <span class="text-base font-black text-white">Gestor<span class="text-premium-accent">PMB</span></span>
              </div>
              <p class="text-xs text-slate-500 leading-relaxed">Un proyecto de PMB Desarrollos Web, hecho para cómo se maneja la plata en Argentina.</p>
            </div>
            <div>
              <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Empresa</p>
              <div class="flex flex-col gap-2.5 text-sm">
                <a href="/nosotros" data-link class="text-slate-400 hover:text-premium-accent transition-colors">Quiénes Somos</a>
                <a href="https://pmbdesarrolloweb.com.ar" target="_blank" rel="noopener" class="text-slate-400 hover:text-premium-accent transition-colors">Sitio Web ↗</a>
                <a href="mailto:pmbdesarrolloweb@gmail.com" class="text-slate-400 hover:text-premium-accent transition-colors">Contacto</a>
              </div>
            </div>
            <div>
              <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Legal</p>
              <div class="flex flex-col gap-2.5 text-sm">
                <a href="/terminos" data-link class="text-slate-400 hover:text-premium-accent transition-colors">Términos de Servicio</a>
                <a href="/privacidad" data-link class="text-slate-400 hover:text-premium-accent transition-colors">Política de Privacidad</a>
              </div>
            </div>
            <div>
              <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Apoyá el proyecto</p>
              <p class="text-xs text-slate-500 leading-relaxed mb-3">GestorPMB es y va a seguir siendo gratis. Si te sirve, podés invitarnos un cafecito para seguir mejorándolo.</p>
              <a href="https://cafecito.app/pmbdesarrollosweb" target="_blank" rel="noopener" class="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 font-bold text-sm transition-colors">☕ Invitar un cafecito</a>
            </div>
          </div>
          <div class="max-w-6xl mx-auto pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
            <p>&copy; 2026 PMB Desarrollos Web. Todos los derechos reservados.</p>
            <div class="flex gap-6 grayscale opacity-40 flex-wrap">
              <span class="font-bold">GSAP</span>
              <span class="font-bold">FIREBASE</span>
              <span class="font-bold">TAILWIND</span>
            </div>
          </div>
        </footer>
      </div>
    `;
  },
  afterRender: () => {
    // Hero Animations (Plays once on load)
    const tl = gsap.timeline();
    tl.fromTo('#hero-badge', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power4.out' })
      .fromTo('#hero-title', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'power4.out' }, '-=0.4')
      .fromTo('#hero-text', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'power4.out' }, '-=0.6')
      .fromTo('#hero-cta', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, '-=0.6');

    // Bulletproof Scroll Animations for Features using fromTo
    gsap.fromTo('.feature-card', 
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#features',
          start: 'top 75%',
          toggleActions: 'play reverse play reverse'
        }
      }
    );

    // Bulletproof Scroll Animation for Reports Content
    gsap.fromTo('.report-content', 
      { opacity: 0, x: -50 },
      {
        opacity: 1,
        x: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#reports',
          start: 'top 75%',
          toggleActions: 'play reverse play reverse'
        }
      }
    );

    // Bulletproof Scroll Animation for Reports Preview
    gsap.fromTo('.report-preview', 
      { opacity: 0, x: 50 },
      {
        opacity: 1,
        x: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#reports',
          start: 'top 75%',
          toggleActions: 'play reverse play reverse'
        }
      }
    );

    // Events
    const loginButtons = ['btn-login-nav', 'btn-login-hero', 'btn-login-footer'];
    loginButtons.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', async () => {
          try {
            if (loginWithGoogle) {
                await loginWithGoogle();
            } else {
                console.warn('loginWithGoogle no está definido en los servicios.');
            }
          } catch (err) {
            console.error('Login Error:', err);
          }
        });
      }
    });
  }
};