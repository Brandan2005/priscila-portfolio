import imgAbril from '../images/staff/Abril.jpeg';
import imgDaniela from '../images/staff/Daniela.jpeg';
import imgLorena from '../images/staff/Lorena.jpeg';
import imgMaritza from '../images/staff/Maritza.jpeg';
import imgSofia from '../images/staff/Sofia.jpeg';
import imgPaula from '../images/staff/Paula.jpeg';
import imgZoe from '../images/staff/zoe.jpeg';
import imgVir from '../images/staff/vir.jpeg';
import imgCamila from '../images/staff/camila.jpeg';
import { getProfessionals } from '../firebase.js';
import { DEFAULT_AVATAR } from '../avatar.js';

export default function HomeView() {
  const isNewLocation = new Date() >= new Date('2026-08-29T00:00:00');
  const addressText = isNewLocation ? "Av. Nazca 867, Piso 2 Departamento A, C1406AJH Cdad. Autónoma de Buenos Aires" : "Tres Arroyos 3839, C1407EZK, CABA";
  const mapSrc = isNewLocation 
    ? "https://maps.google.com/maps?q=Av.%20Nazca%20867,%20C1406AJH%20Cdad.%20Aut%C3%B3noma%20de%20Buenos%20Aires&t=&z=16&ie=UTF8&iwloc=&output=embed"
    : "https://maps.google.com/maps?q=Tres%20Arroyos%203839,%20CABA&t=&z=16&ie=UTF8&iwloc=&output=embed";


  // Carrusel del equipo: se arma con lo que se carga en Admin > Staff & Horarios (foto + categorías).
  // Si no hay conexión o no hay profesionales cargadas, se muestra el equipo anterior (fotos de la app).
  const LEGACY_TEAM = [
    ['Maritza', imgMaritza, 'Cosmetología'], ['Camila', imgCamila, 'Cosmetología'], ['Daniela', imgDaniela, 'Manicura, pedicura, depiladora con cera'],
    ['Lorena', imgLorena, 'Manicura y pedicura'], ['Sofía', imgSofia, 'Depilación Láser'], ['Abril', imgAbril, 'Cejas y Pestañas'],
    ['Paula', imgPaula, 'Masajes y Reflexología'], ['Zoe', imgZoe, 'Manicura'], ['Virginia', imgVir, 'Masajes, Terapias Holísticas']
  ];
  const normName = (n) => String(n || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const legacyIndex = (n) => LEGACY_TEAM.findIndex(l => normName(l[0]) === normName(n));
  const paintTeam = (team) => {
    const track = document.getElementById('home-profs-track');
    if (!track) return;
    track.innerHTML = '';
    team.forEach(({ name, photo, fallback, cats }) => {
      const card = document.createElement('div'); card.className = 'prof-card';
      const av = document.createElement('div'); av.className = 'prof-avatar';
      const setBg = (u) => { av.style.backgroundImage = u ? 'url("' + String(u).replace(/["\\\n\r]/g, encodeURIComponent) + '")' : ''; };
      if (photo) {
        setBg(fallback || DEFAULT_AVATAR);
        const probe = new Image(); probe.onload = () => setBg(photo); probe.src = photo; // si la URL no carga, queda la foto anterior
      } else setBg(fallback || DEFAULT_AVATAR); // profesional nueva sin foto: ícono de persona hasta que carguen la URL en Staff
      const h = document.createElement('h4'); h.textContent = name;
      const p = document.createElement('p'); p.textContent = cats.join(', ');
      card.append(av, h, p); track.appendChild(card);
    });
  };
  const legacyTeam = () => LEGACY_TEAM.map(([name, fallback, c]) => ({ name, fallback, cats: [c] }));
  const teamFromDb = async () => {
    const list = await getProfessionals();
    if (!list.length) return legacyTeam();
    return list.map(p => {
      const i = legacyIndex(p.name);
      return { order: i === -1 ? 999 : i, name: String(p.name || '').trim(), photo: (p.photoURL || '').trim(), fallback: i === -1 ? '' : LEGACY_TEAM[i][1], cats: (p.categoriesAssigned || []).filter(Boolean) };
    }).filter(t => t.name).sort((a, b) => a.order - b.order);
  };
  setTimeout(() => teamFromDb().catch(() => legacyTeam()).then(paintTeam), 0); // espera a que el home esté en pantalla

  return `
    <style>
      /* BASE & REVIEWS */
      .vertical-review-card {
        background: #ffffff;
        border-radius: 20px;
        padding: 28px;
        min-width: 320px;
        max-width: 320px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.03);
        display: flex;
        flex-direction: column;
        gap: 15px;
        border: 1px solid #f8fafc;
        white-space: normal;
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        margin-right: 20px;
      }
      .vertical-review-card:hover {
        transform: translateY(-8px);
        box-shadow: 0 20px 40px rgba(0,0,0,0.08);
      }
      .review-user-info { display: flex; align-items: center; gap: 14px; }
      .review-avatar { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; }
      .review-author-name { font-weight: 800; color: #0f172a; font-size: 1.1rem; margin: 0; line-height: 1.2; }
      .review-author-meta { font-size: 0.8rem; color: #64748b; margin: 0; margin-top: 2px; }
      .review-stars-row { display: flex; align-items: center; gap: 8px; }
      .review-stars { color: #111111; font-size: 1.1rem; letter-spacing: 2px; }
      .review-time { color: #94a3b8; font-size: 0.85rem; font-weight: 500; }
      .review-content { font-size: 1rem; color: #334155; line-height: 1.7; font-style: italic; margin: 0; flex-grow: 1; }

      /* =========================================
         HERO SLIDER INTERACTIVO
         ========================================= */
      .hero-slider-wrapper {
        position: relative;
        width: 100%;
        height: 85vh;
        margin-top: 85px; /* <--- NUEVO: Empuja el banner debajo del header en Desktop */
        overflow: hidden;
        background: #000;
      }
      .hero-slide {
        position: absolute; top: 0; left: 0; width: 100%; height: 100%;
        display: flex; align-items: center; justify-content: center;
        transition: opacity 0.6s ease-in-out, transform 0.6s ease-in-out;
      }
      .slide-bg {
        position: absolute; top: 0; left: 0; width: 100%; height: 100%;
        background-size: cover; background-position: center;
        opacity: 0.55; 
      }
      
      .hero-slide.slide-1 .slide-bg { background-image: url('/images/banner.jpeg'); }
      .hero-slide.slide-2 .slide-bg { background-image: url('/images/banner1.jpeg'); }

      .hero-content {
        position: relative; 
        z-index: 2; 
        text-align: center; 
        color: white;
        padding: 0 20px; 
        max-width: 900px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        margin: 0 auto;
      }

      /* Lógica del slider (Toggle de clases) */
      .hero-slider-wrapper:not(.show-slide-2) .slide-1 { opacity: 1; transform: scale(1); z-index: 2; }
      .hero-slider-wrapper:not(.show-slide-2) .slide-2 { opacity: 0; transform: scale(1.05); z-index: 1; pointer-events: none;}
      .hero-slider-wrapper.show-slide-2 .slide-1 { opacity: 0; transform: scale(1.05); z-index: 1; pointer-events: none;}
      .hero-slider-wrapper.show-slide-2 .slide-2 { opacity: 1; transform: scale(1); z-index: 2; }

      /* Controles del Slider */
      .hero-arrow {
        position: absolute; top: 50%; transform: translateY(-50%);
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(255,255,255,0.3);
        border-radius: 50%; color: white; font-size: 1.5rem;
        width: 56px; height: 56px; cursor: pointer; z-index: 10;
        transition: all 0.3s ease;
        display: flex; align-items: center; justify-content: center;
      }
      .hero-arrow:hover { background: rgba(255, 255, 255, 0.25); transform: translateY(-50%) scale(1.05); }
      .hero-arrow.left { left: 30px; }
      .hero-arrow.right { right: 30px; }

      @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }

      /* =========================================
         MODO RESPONSIVE (CELULARES Y TABLETS)
         ========================================= */
      @media (max-width: 768px) {
        /* Ajustamos la altura para matar el bloque negro inferior y empujamos hacia abajo */
        .hero-slider-wrapper { 
          height: 65vh; 
          min-height: 500px; 
          margin-top: 75px; /* <--- NUEVO: Empuja el banner debajo del header en Celulares */
        }
        
        /* SOLUCIÓN FOTO 1: Cubrir el contenedor alineado hacia arriba para salvar los rostros */
        .hero-slide.slide-1 .slide-bg {
          background-size: center;
          background-position: center top; 
          background-repeat: no-repeat;
        }

        /* SOLUCIÓN FOTO 2: Zoom automático a las uñas */
        .hero-slide.slide-2 .slide-bg {
          background-size: 140%;
          background-position: 50% 80%; /* Centra en el eje X, baja al eje Y (manos) */
        }

        .hero-main-title { font-size: 2rem !important; line-height: 1.2; }
        .hero-subtitle { font-size: 1rem !important; padding: 0 10px; }
        
        /* Flechas ajustadas para celular */
        .hero-arrow {
          display: flex !important;
          width: 44px; height: 44px;
          font-size: 1.2rem;
          background: rgba(255, 255, 255, 0.2);
        }
        .hero-arrow.left { left: 10px; }
        .hero-arrow.right { right: 10px; }
        
        
        .services-grid-premium {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
          padding: 0 15px;
        }
        
        .contact-grid-premium {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }
        .contact-info-side, .contact-visual-side { padding: 0 15px; width: 100%; box-sizing: border-box; }
        
        .reviews-track-container, .profs-carousel-container {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          padding: 10px 15px 20px 15px;
        }
        .reviews-track, .profs-track {
          display: flex;
          gap: 15px;
        }
        .vertical-review-card {
          min-width: 280px;
          max-width: 280px;
          margin-right: 0;
        }
        .about-content-card { margin: 0 15px; padding: 25px 20px; }
      }
    </style>

    <!-- HERO SLIDER -->
    <div id="main-hero-slider" class="hero-slider-wrapper">
      
      <!-- SLIDE 1: Collage -->
      <div class="hero-slide slide-1">
        <div class="slide-bg"></div>
        <div class="hero-content">
          <div class="hero-brand animate-fade">
            <span class="hero-brand-name">Studio By Lo <span class="reg-symbol-clear">®</span></span>
          </div>
          <h1 class="hero-main-title animate-up">Donde la estética se convierte en experiencia</h1>
          <p class="hero-subtitle animate-up">Un espacio diseñado para realzar tu belleza con detalle, dedicación y estilo.</p>
          <div class="hero-actions mt-5 animate-up">
            <button class="btn btn-primary btn-lg" onclick="window.location.hash='#book'">Sacar Turno Online</button>
          </div>
        </div>
      </div>

    </div>

    

    <div class="container">
      <!-- Nuestros Servicios Divider -->
      <div class="section-divider mb-4 mt-5">
        <h2>Nuestros Servicios Unisex</h2>
      </div>

      <div class="services-grid-premium mb-5">
        <div class="service-card-premium animate-up">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/736x/dd/78/31/dd7831b4cf7cb1fa895429f3684a8b42.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Uñas</h3>
              <p>Manicuría rusa, capping y diseños exclusivos para resaltar tus manos.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
 
        <div class="service-card-premium animate-up" style="animation-delay: 0.2s">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/736x/09/ac/fd/09acfd343ab870455403c4de22bbb81c.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Depilación Láser</h3>
              <p>Tecnología de vanguardia para una piel suave y libre de vello.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
        <div class="service-card-premium animate-up" style="animation-delay: 0.3s">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/736x/f6/db/d8/f6dbd820a902758f79a0e3d9ab45a8bc.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Cosmetología</h3>
              <p>Limpiezas profundas y tratamientos faciales personalizados.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
        
        <div class="service-card-premium animate-up" style="animation-delay: 0.4s">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/736x/91/3f/73/913f73fb9b8671ffbc6840e896dce72b.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Estética Avanzada</h3>
              <p>Plasma Rico en Plaquetas y procedimientos de rejuvenecimiento.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
        <div class="service-card-premium animate-up" style="animation-delay: 0.5s">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/1200x/e9/4a/94/e94a9469a2cb1a1be00346d713a5baf7.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Masajes</h3>
              <p>Descontracturantes y relajantes para renovar tu energía.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
        <div class="service-card-premium animate-up" style="animation-delay: 0.6s">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/1200x/e0/00/ab/e000abcf957f16449e22f55a304deab4.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Holísticas</h3>
              <p>Terapias para el equilibrio integral de mente y cuerpo.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
        <div class="service-card-premium animate-up" style="animation-delay: 0.7s">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/736x/57/f6/3f/57f63f61d7a157762abdaa684c1120ae.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Mirada</h3>
              <p>Diseño de cejas y lifting de pestañas para potenciar tu expresión.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
        <div class="service-card-premium animate-up" style="animation-delay: 0.8s">
          <div class="service-img-premium" style="background-image: url('https://i.pinimg.com/736x/26/0d/78/260d781fca16a05948471ce599a8a057.jpg');"></div>
          <div class="service-overlay-premium">
            <div class="service-content-premium">
              <h3>Bronceado Natural</h3>
              <p>Un bronceado uniforme y natural, cuidando tu piel.</p>
              <button class="btn-link-premium" onclick="window.location.hash='#services'">Descubrir <i class="material-icons">arrow_forward</i></button>
            </div>
          </div>
        </div>
      </div>

      <!-- About Section Redesign -->
      <section class="about-section-premium mb-5 animate-fade mt-5">
        <div class="about-content-card">
          <h2 class="editorial-title">Sobre Nosotras</h2>
          <div class="editorial-separator"></div>
          <p><strong>Studio By Lo</strong> es un espacio de estética integral pensado para que cada persona pueda relajarse, disfrutar y dedicarse un momento para sí misma.</p>
          <p>Contamos con un equipo de profesionales especializadas en distintas áreas, ofreciendo una experiencia completa en un ambiente cuidado, cálido y agradable.</p>
          <p>Queremos que te sientas cómodo/a, disfrutes de cada visita y te vayas feliz con tus resultados, ¡con ganas de volver!</p>
        </div>
        <!-- Professionals Carousel -->
        <div class="profs-carousel-container mt-5">
          <div class="profs-track" id="home-profs-track" aria-live="polite">
          </div>
        </div>
      </section>

      <!-- Opiniones Divider -->
      <div class="section-divider mb-5 mt-5">
        <h2>Opiniones de Clientes</h2>
      </div>

      <!-- Reviews Carousel -->
      <section class="reviews-section-premium mb-5">
        <div class="reviews-track-container">
          <div class="reviews-track">
            
            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Penelope+Glamour&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Penelope Glamour</p>
                    <p class="review-author-meta">Local Guide · 12 opiniones</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace un año</span>
              </div>
              <p class="review-content">"Las chicas unas divinas, siempre me atienden de 10!!! Mis uñitas están hermosas!! Siempre me voy contenta con el resultado."</p>
            </div>

            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Julieta+Mauri&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Julieta Mauri</p>
                    <p class="review-author-meta">Local Guide</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace 5 meses</span>
              </div>
              <p class="review-content">"Super recomendable. Me encanta su laburo. Siempre que vas te reís y salís con unas re buenas vibras ✨"</p>
            </div>

            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Valentina+R&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Valentina R.</p>
                    <p class="review-author-meta">Clienta Frecuente</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace 2 meses</span>
              </div>
              <p class="review-content">"Las mejores uñas de Buenos Aires, super detallistas y prolijas. Studio By Lo es mi lugar favorito para relajarme."</p>
            </div>

            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Daniela+M&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Daniela M.</p>
                    <p class="review-author-meta">Clienta</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace 3 días</span>
              </div>
              <p class="review-content">"Excelente el esmaltado semipermanente con Lorena. Muy prolijo y me duró un montón intacto. Súper recomendable el servicio de uñas."</p>
            </div>

            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Sofia+T&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Sofía T.</p>
                    <p class="review-author-meta">Clienta Frecuente</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace 2 semanas</span>
              </div>
              <p class="review-content">"Me hice un masaje descontracturante con Paula y salí renovada. El ambiente es súper relajante, todo impecable y ella es una genia."</p>
            </div>

            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Mariana+G&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Mariana G.</p>
                    <p class="review-author-meta">Clienta</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace 1 mes</span>
              </div>
              <p class="review-content">"Excelente atención de todas las chicas. Me hice limpieza facial con Maritza y mi piel quedó increíble, se nota la calidad."</p>
            </div>

            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Florencia+C&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Florencia C.</p>
                    <p class="review-author-meta">Local Guide</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace 3 weeks</span>
              </div>
              <p class="review-content">"Fui a hacerme el perfilado de cejas y lifting con Abril. Quedé encantada, es súper detallista y amable. Vuelvo sin dudas."</p>
            </div>

            <div class="vertical-review-card">
              <div class="review-user-info">
                 <img src="https://ui-avatars.com/api/?name=Camila+S&background=random&color=fff" class="review-avatar">
                 <div>
                    <p class="review-author-name">Camila S.</p>
                    <p class="review-author-meta">Clienta Frecuente</p>
                 </div>
              </div>
              <div class="review-stars-row">
                <span class="review-stars">★★★★★</span>
                <span class="review-time">Hace 2 meses</span>
              </div>
              <p class="review-content">"Arranqué con depilación láser con Sofía y ya noto los cambios desde la primera sesión. El lugar es hermoso y la atención un 10."</p>
            </div>
            
          </div>
        </div>
      </section>

      <!-- Premium CTA Section -->
      <section class="cta-banner-premium animate-fade mb-5">
        <div class="cta-content">
          <h2 class="mb-3">Tu transformación comienza hoy</h2>
          <p class="mb-4">Elegí la experiencia Studio By Lo y regalate un momento único.</p>
          <button class="btn btn-primary btn-lg" onclick="window.location.hash='#book'">
            Reservar Turno Online <i class="material-icons" style="vertical-align: middle; margin-left: 8px;">calendar_today</i>
          </button>
        </div>
      </section>

      <!-- Premium Contact Section -->
      <section class="contact-section-premium mb-5 animate-up">
        <div class="contact-grid-premium">
          <div class="contact-info-side">
            <h2 class="mb-4">Visitá nuestro Studio</h2>
            <div class="contact-items-list">
              <div class="contact-item-new">
                <div class="item-icon"><i class="material-icons">location_on</i></div>
                <div class="item-text">
                  <h3>Ubicación</h3>
                  <p>${addressText}</p>
                </div>
              </div>
              <div class="contact-item-new">
                <div class="item-icon"><i class="material-icons">phone</i></div>
                <div class="item-text">
                  <h3>Teléfono</h3>
                  <p>011 2553-5016</p>
                </div>
              </div>
              <div class="contact-item-new">
                <div class="item-icon"><i class="material-icons">schedule</i></div>
                <div class="item-text">
                  <h3>Horarios</h3>
                  <p>Martes a Sábado: 10:00 - 20:00</p>
                </div>
              </div>
            </div>
            
            <div class="social-connect mt-4">
              <h3>Seguinos en redes</h3>
              <div class="social-links-premium" style="display: flex; gap: 15px; margin-top: 15px;">
                <a href="https://www.instagram.com/studio_bylo?igshid=MzRlODBiNWFlZA%3D%3D" target="_blank" class="social-btn instagram" style="display: flex; align-items: center; gap: 8px; text-decoration: none; color: #111; font-weight: 600; padding: 10px 20px; border-radius: 50px; background: #fdf2f8; border: 1px solid #fbcfe8; transition: transform 0.2s ease;">
                  <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: #db2777;"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                  Instagram
                </a>
                <a href="https://wa.me/5491125535016" target="_blank" class="social-btn whatsapp" style="display: flex; align-items: center; gap: 8px; text-decoration: none; color: #111; font-weight: 600; padding: 10px 20px; border-radius: 50px; background: #f0fdf4; border: 1px solid #bbf7d0; transition: transform 0.2s ease;">
                  <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: #16a34a;"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.492L0 24l6.637-1.74a11.808 11.808 0 005.41 1.325h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
          
          <div class="contact-visual-side">
            <div class="contact-map-container">
              <iframe 
                src="${mapSrc}" 
                width="100%" 
                height="100%" 
                style="border:0;" 
                allowfullscreen="" 
                loading="lazy">
              </iframe>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}