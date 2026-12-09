import { getServices, getCategories, getProfessionals } from '../firebase.js';
import { hasActiveStaff } from '../serviceStaff.js';
import { discountInfo } from '../pricing.js';
import { advanceLabel } from '../advance.js';

let allServices = [];
let activeCategoryNames = [];
window.cart = window.cart || [];

// Image Maps for Categories (Pinterest Links)
const CATEGORY_IMAGES = {
  'Uñas': [
    'https://i.pinimg.com/1200x/2c/82/b4/2c82b436a67acdfa52e69c649520fbe1.jpg',
    'https://i.pinimg.com/1200x/44/ea/97/44ea97d54912916b807fc6c34a983ea6.jpg',
    'https://i.pinimg.com/1200x/a1/9b/cf/a19bcf6ff030b23e611e84894feeb1be.jpg',
    'https://i.pinimg.com/736x/f9/6b/06/f96b06769a2ceae7a59448905cce2199.jpg',
    'https://i.pinimg.com/736x/4c/de/2d/4cde2dc3569742c00419795f600b0218.jpg',
    'https://i.pinimg.com/736x/30/b3/ae/30b3aec632cd0dfeda8c03aad99e4eff.jpg',
    'https://i.pinimg.com/1200x/87/cb/50/87cb5074aedac80c113117238d930f14.jpg'
  ],
  'Pies': [
    'https://i.pinimg.com/1200x/80/d9/26/80d9269182ca93f62461ad20f1e3de8d.jpg',
    'https://i.pinimg.com/736x/53/c6/e7/53c6e78bab7787bbf2418dc255e19248.jpg',
    'https://i.pinimg.com/736x/a0/0a/bc/a00abcb10f67f97b7c7ec63103eea8b7.jpg'
  ],
  'Peluquería': [
    'https://i.pinimg.com/1200x/98/cc/a6/98cca6632b649a6c2d46ca5ceffbe290.jpg',
    'https://i.pinimg.com/1200x/ff/2e/99/ff2e99681c93a112e4a845257a47bb15.jpg',
    'https://i.pinimg.com/736x/de/50/41/de50419de8ceed609b5dae990f09371d.jpg',
    'https://i.pinimg.com/736x/3d/95/2b/3d952bbe7deb6267c9fc6677119f5a4e.jpg',
    'https://i.pinimg.com/736x/4d/eb/d3/4debd3421efd539ca870d5ae6fd424db.jpg',
    'https://i.pinimg.com/736x/25/02/ee/2502ee8f5c459a5697fb53d071683e95.jpg',
    'https://i.pinimg.com/736x/bc/e9/99/bce999f3530fcea632b87f8ce61c5440.jpg',
    'https://i.pinimg.com/736x/3e/51/ba/3e51bafa15e80bce109c792e775d48fc.jpg'
  ],
  'Depilación Láser': [
    'https://i.pinimg.com/736x/fe/f1/9b/fef19ba0c14c1946ec0ad5a7c1b1b215.jpg',
    'https://i.pinimg.com/736x/94/5a/85/945a85b6128a4b51ff9f00ebf9e5e850.jpg',
    'https://i.pinimg.com/736x/7e/12/71/7e127100bc77d646b710dbe6a450d1d5.jpg',
    'https://i.pinimg.com/736x/c8/21/09/c82109dbc84f0b4d8dd0b353fe3da949.jpg',
    'https://i.pinimg.com/736x/ed/47/0a/ed470ad3fc15bf47e8af2a7c1d45f74f.jpg',
    'https://i.pinimg.com/736x/f8/73/a7/f873a7e3f67eebe378d6a6d997ace7bb.jpg',
    'https://i.pinimg.com/736x/88/07/21/8807210afe2f702f619ef46a6ff3b3e2.jpg',
    'https://i.pinimg.com/736x/15/bf/58/15bf58468bb856e8aed68215ab49c12a.jpg',
    'https://i.pinimg.com/1200x/6a/6c/49/6a6c4917bf58911a5b96179f2d8bcc26.jpg',
    'https://i.pinimg.com/736x/0e/61/29/0e612907623f2c9fece6bafb1847ff78.jpg',
    'https://i.pinimg.com/1200x/6e/6d/d5/6e6dd5ca8387eb0f08d969cdb3c03d4b.jpg',
    'https://i.pinimg.com/736x/c2/ed/de/c2edde94bbad9db0fb0c9253de3a5820.jpg',
    'https://i.pinimg.com/736x/5c/41/db/5c41db478dffb3be8fe39cc4f33ddeac.jpg'
  ],
  'Depilación con cera': [
    'https://i.pinimg.com/1200x/42/46/d9/4246d9776413081a0e1a6d1f6a7dd459.jpg',
    'https://i.pinimg.com/1200x/aa/96/13/aa9613fdc17401cb437d3d70f016c814.jpg',
    'https://i.pinimg.com/736x/a6/25/ee/a625ee6d9fc18366bdf51697dbad0ede.jpg',
    'https://i.pinimg.com/1200x/95/55/e0/9555e062724cc2ca83f0cb3e6b38c586.jpg',
    'https://i.pinimg.com/1200x/41/23/42/4123420c0d34fd42dfc793272b856016.jpg',
    'https://i.pinimg.com/736x/08/9b/b1/089bb15f7c0bbd7ab97be54831458dc9.jpg',
    'https://i.pinimg.com/1200x/c1/88/82/c188829fdfb0200fc7377f3b6d05d574.jpg',
    'https://i.pinimg.com/736x/e5/d4/66/e5d466b6b0e901b79c536257916f1667.jpg'
  ],
  'Cosmetología': [
    'https://i.pinimg.com/736x/cb/61/85/cb61850236f5e6a5acd9f38bf183ebf7.jpg',
    'https://i.pinimg.com/1200x/14/0f/f0/140ff07410b143fa89ce087dccba5acd.jpg',
    'https://i.pinimg.com/1200x/a3/54/76/a35476267a8c00313c2d6f1e13b6959c.jpg',
    'https://i.pinimg.com/1200x/8c/9f/a7/8c9fa7dbc6e87d9a2d83c5bf0acf7874.jpg',
    'https://i.pinimg.com/1200x/f8/57/10/f857103517b5ca6298e1fc5e8fdb4b2a.jpg',
    'https://i.pinimg.com/736x/ba/60/fb/ba60fb555a1b00a928525572427c96cc.jpg',
    'https://i.pinimg.com/736x/c4/7c/bc/c47cbcaea4d53c926ff396c3f0714142.jpg',
    'https://i.pinimg.com/1200x/19/d6/bd/19d6bd3774510b879665e8d17285c223.jpg'
  ],
  'PRP': [
    'https://i.pinimg.com/736x/ad/ed/1d/aded1dcfd02dfc6dc99a52d0a8b6f2e2.jpg',
    'https://i.pinimg.com/1200x/ee/ec/07/eeec07ebe0b3e8b12914742cb2d0df87.jpg',
    'https://i.pinimg.com/736x/4e/ec/da/4eecdadbdcc173620c253154ce3deecb.jpg'
  ],
  'Masajes': [
    'https://i.pinimg.com/736x/45/0a/52/450a52431963b2127b727d89bd7b72d8.jpg',
    'https://i.pinimg.com/736x/42/a1/3e/42a13e7ec541a5026e41700236a7b972.jpg',
    'https://i.pinimg.com/736x/58/a0/d2/58a0d2af422555da5fb5f1168cb933cf.jpg',
    'https://i.pinimg.com/1200x/53/6d/38/536d38fcd4e72d474fdd1c0f7452c2f7.jpg',
    'https://i.pinimg.com/1200x/0f/88/a6/0f88a6f1559bce9da501c65e43ba8748.jpg',
    'https://i.pinimg.com/1200x/e1/e9/58/e1e9588d7b9e949ddb48e2c55af8423e.jpg',
    'https://i.pinimg.com/736x/9a/2a/c3/9a2ac3665087c93b592b757d98f4911c.jpg',
    'https://i.pinimg.com/1200x/42/17/cb/4217cb301b2809dfa33a1181d91a5330.jpg'
  ],
  'Terapias Holisticas': [
    'https://i.pinimg.com/1200x/ef/2e/12/ef2e12733de87684c6ed25b2df037964.jpg',
    'https://i.pinimg.com/736x/d3/fe/9c/d3fe9c6bc91a42c45f9e81587f556392.jpg',
    'https://i.pinimg.com/736x/7f/ae/ae/7faeae62394ab5f5bc6f15a30660160b.jpg',
    'https://i.pinimg.com/736x/72/2d/4a/722d4aae2b0142aa5bc5d85e00583b6a.jpg'
  ],
  'Cejas y Pestañas': [
    'https://i.pinimg.com/1200x/d1/4a/b1/d14ab1be4e80dac4f3c7240b9744c727.jpg',
    'https://i.pinimg.com/736x/de/c9/07/dec907b4391732de62f247af5a281b8b.jpg',
    'https://i.pinimg.com/1200x/2c/b5/10/2cb5106a48964692fab9fb3280aa9280.jpg',
    'https://i.pinimg.com/736x/6d/01/51/6d01510111b98e74c6436a6c12ad0b44.jpg',
    'https://i.pinimg.com/736x/86/48/e6/8648e676d1767dcdf736e430ff1a0492.jpg',
    'https://i.pinimg.com/736x/09/49/76/094976d5d07b39b011b40c8c51e4c4b5.jpg',
    'https://i.pinimg.com/736x/93/b9/2c/93b92c66e9fd7685530f89a6a37f0bd4.jpg',
    'https://i.pinimg.com/1200x/b2/b8/da/b2b8da8c1afe87b3169f9940738ff400.jpg',
    'https://i.pinimg.com/736x/50/ba/de/50bade55f6d18d7c7ba605dc9b42812d.jpg',
    'https://i.pinimg.com/736x/56/31/01/563101555d90a1210aa41e0fe3123793.jpg',
    'https://i.pinimg.com/1200x/c4/5f/26/c45f2673a1e592a824a90af4181ff838.jpg',
    'https://i.pinimg.com/1200x/20/1a/a9/201aa9d213f3a037def9dcd591031e24.jpg',
    'https://i.pinimg.com/1200x/18/6e/22/186e2210952df0b335d6350daa4428c8.jpg',
    'https://i.pinimg.com/736x/27/4d/5f/274d5f6d12ea0849a5ca8f42da38b016.jpg',
    'https://i.pinimg.com/1200x/8b/bf/13/8bbf139b77d22a0ad22c48b8e2e04ba1.jpg'
  ],
  'Podología': [
    'https://i.pinimg.com/1200x/1a/ca/f8/1acaf881624c2ce2786336ee3a5c9cc9.jpg',
    'https://i.pinimg.com/1200x/7f/b4/7f/7fb47feb32cd8b450d425c92e37617d2.jpg',
    'https://i.pinimg.com/736x/22/82/6a/22826a82ed24d36948c8a27a7c274fc5.jpg',
    'https://i.pinimg.com/736x/2c/10/b9/2c10b9defaf5cbe8cc0406bd6fc8709e.jpg',
    'https://i.pinimg.com/1200x/d1/7d/fe/d17dfef5ad71cd158143fb83aed3c5aa.jpg',
    'https://i.pinimg.com/1200x/4b/56/5d/4b565ddcd4b0162c83c976d98584a965.jpg',
    'https://i.pinimg.com/736x/19/96/40/1996405b59fe8ed755c55231054a12e5.jpg',
    'https://i.pinimg.com/1200x/e2/5d/5b/e25d5b926c501e031edf482373d85399.jpg',
    'https://i.pinimg.com/736x/9d/0a/fd/9d0afd90e8815548cd57d25cb50c330a.jpg'
  ],
  'Gift Card': [
    'https://i.pinimg.com/736x/3f/5e/12/3f5e12f288e4e681ee06d1b46d901055.jpg',
    'https://i.pinimg.com/1200x/fd/90/89/fd9089ef886ead2a7ab4f0b520d09dc7.jpg'
  ],
  'Sol pleno': [
    'https://i.pinimg.com/736x/f3/a0/76/f3a076cffb61f4661086012fb41e40cd.jpg',
    'https://i.pinimg.com/1200x/01/74/76/01747683f401fab00e8b61e880d22309.jpg',
    'https://i.pinimg.com/736x/b5/a4/e6/b5a4e66d39808224b674daab7ff8a3b0.jpg'
  ]
};

// State
let currentCategory = 'Todos';
let searchTerm = '';
let priceLimit = 200000;

window.toggleCartItem = (id) => {
  const idx = window.cart.findIndex(s => s.id === id);
  if (idx > -1) {
    window.cart.splice(idx, 1);
  } else {
    const item = allServices.find(s => s.id === id);
    if(item) window.cart.push(item);
  }
  window.updateCartUI();
  window.renderServicesGrid();
};

window.updateCartUI = () => {
  const cartEl = document.getElementById('floating-cart');
  if(!cartEl) return;
  if(!window.cart || window.cart.length === 0) {
    cartEl.style.display = 'none';
  } else {
    cartEl.style.display = 'flex';
    const total = window.cart.reduce((sum, item) => sum + (item.finalPrice || Number(item.price)), 0);
    const cartTotalEl = document.getElementById('cart-total');
    const cartCountEl = document.getElementById('cart-count');
    if(cartTotalEl) cartTotalEl.textContent = '$' + total.toLocaleString('es-AR');
    if(cartCountEl) cartCountEl.textContent = window.cart.length;
  }
};

window.setCategory = (cat) => {
  currentCategory = cat;
  // Update active state of buttons
  document.querySelectorAll('.cat-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-cat') === cat);
  });
  window.renderServicesGrid();
};

window.clearCart = () => {
  if (window.cart.length === 0) return;

  const modalHtml = `
    <style>
      @keyframes popIn { 
        from { transform: scale(0.8); opacity: 0; } 
        to { transform: scale(1); opacity: 1; } 
      }
      #premium-confirm-modal {
        position: fixed; 
        top: 0; 
        left: 0; 
        width: 100vw; 
        height: 100vh; 
        background: rgba(0,0,0,0.4); 
        backdrop-filter: blur(5px); 
        z-index: 9999; 
        display: flex; 
        align-items: center; 
        justify-content: center;
      }
      .premium-modal-card {
        background: #fff; 
        border-radius: 24px; 
        padding: 30px; 
        width: 90%; 
        max-width: 360px; 
        text-align: center; 
        box-shadow: 0 20px 40px rgba(0,0,0,0.1); 
        animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      .premium-modal-icon-container {
        width: 60px;
        height: 60px;
        background: #fee2e2;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 20px;
      }
      .premium-modal-icon-container i {
        color: #dc2626;
        font-size: 32px;
      }
      .premium-modal-title {
        font-weight: 700; 
        color: #1e293b; 
        font-size: 1.3rem;
        margin-bottom: 10px;
      }
      .premium-modal-text {
        color: #64748b;
        font-size: 0.95rem;
        line-height: 1.5;
        margin-bottom: 25px;
      }
      .premium-modal-buttons {
        display: flex;
        gap: 12px;
        margin-top: 25px;
      }
      .btn-modal-cancel {
        flex: 1; 
        background: #f1f5f9; 
        color: #475569; 
        border-radius: 14px; 
        padding: 12px; 
        font-weight: 600; 
        border: none;
        cursor: pointer;
        transition: background 0.2s;
      }
      .btn-modal-cancel:hover {
        background: #e2e8f0;
      }
      .btn-modal-confirm {
        flex: 1; 
        background: #dc2626; 
        color: #fff; 
        border-radius: 14px; 
        padding: 12px; 
        font-weight: 600; 
        border: none; 
        box-shadow: 0 4px 10px rgba(220, 38, 38, 0.2);
        cursor: pointer;
        transition: background 0.2s, transform 0.2s;
      }
      .btn-modal-confirm:hover {
        background: #b91c1c;
        transform: translateY(-1px);
      }
    </style>
    <div id="premium-confirm-modal">
      <div class="premium-modal-card">
        <div class="premium-modal-icon-container">
          <i class="material-icons">delete_outline</i>
        </div>
        <h3 class="premium-modal-title">¿Vaciar selección?</h3>
        <p class="premium-modal-text">Se eliminarán todos los servicios que elegiste. Podrás volver a seleccionarlos luego.</p>
        <div class="premium-modal-buttons">
          <button id="btn-modal-cancel" class="btn-modal-cancel">Cancelar</button>
          <button id="btn-modal-confirm" class="btn-modal-confirm">Confirmar</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);

  document.getElementById('btn-modal-cancel').addEventListener('click', () => {
    document.getElementById('premium-confirm-modal').remove();
  });

  document.getElementById('btn-modal-confirm').addEventListener('click', () => {
    document.getElementById('premium-confirm-modal').remove();
    window.cart = [];
    localStorage.setItem('studio_cart', JSON.stringify(window.cart));
    localStorage.removeItem('cart_items'); // Para limpiar la key solicitada
    window.updateCartUI();
    window.renderServicesGrid();
  });
};

window.setPriceLimit = (limit) => {
  priceLimit = limit;
  const slider = document.getElementById('price-slider');
  if(slider) slider.value = limit;
  const label = document.getElementById('price-label');
  if(label) label.textContent = '$ ' + limit.toLocaleString('es-AR');
  
  // Update button active states
  document.querySelectorAll('.price-pill').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-price')) === limit);
  });
  
  window.renderServicesGrid();
};

window.renderServicesGrid = () => {
  const container = document.getElementById('services-grid-container');
  if(!container) return;
  
  const VALID_PROFS = ['Maritza', 'Daniela', 'Lorena', 'Virginia', 'Abril', 'Sofía', 'Mariel', 'Olga'];
  
  const filtered = allServices.filter(s => {
     const catName = s.category ? s.category.trim() : '';
     if (!activeCategoryNames.includes(catName)) return false;

     if(searchTerm && !s.title.toLowerCase().includes(searchTerm)) return false;
     // Si el límite está en su máximo (200000 = "Todos"), no filtramos por precio
     if(priceLimit < 200000 && s.price > priceLimit) return false;
     if(currentCategory !== 'Todos' && s.category !== currentCategory) return false;
     
     return true;
  });
  
  // Ordenar: Los servicios nuevos (isNew: true) siempre van primero
  filtered.sort((a, b) => {
    if (a.isNew && !b.isNew) return -1;
    if (!a.isNew && b.isNew) return 1;
    return 0; // Si ambos tienen el mismo estado, mantienen su orden relativo previo
  });
  
  document.getElementById('services-count').textContent = filtered.length;

  if(filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state text-center" style="grid-column: 1/-1; padding: 60px;">
        <i class="material-icons" style="font-size: 4rem; color: #ccc; margin-bottom: 20px;">search_off</i>
        <h3>No encontramos servicios</h3>
        <p style="color: #666;">Probá cambiando los filtros o la categoría.</p>
        <button class="btn btn-secondary mt-3" onclick="window.clearFiltersAndReload()">Limpiar filtros</button>
      </div>
    `;
    return;
  }

  const gridHtml = filtered.map((s, index) => {
     const isInCart = window.cart.some(c => c.id === s.id);
     
      // Priorizar la imagen de la base de datos, si no existe o es genérica, usar el mapa de categoría
     let displayImg = s.imageUrl;
     if (!displayImg || displayImg.includes('unsplash.com')) {
        const catImages = CATEGORY_IMAGES[s.category] || [];
        if (catImages.length > 0) {
          const imgIdx = (s.title.length + index) % catImages.length;
          displayImg = catImages[imgIdx];
        } else if (!displayImg) {
          displayImg = 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=400';
        }
     }

     let priceDisplay = `<span class="price-amount">$${Number(s.price).toLocaleString('es-AR')}</span>`;
     let badgeHtml = `<div class="category-badge">${s.category}</div>`;
     let finalPriceToUse = Number(s.price);

     if (s.discount && s.discount > 0) {
         const originalPrice = Number(s.price);
         const finalPrice = discountInfo(s).final;
         finalPriceToUse = finalPrice;
         priceDisplay = `
           <div style="display:flex; flex-direction:column; align-items: flex-end;">
             <span style="text-decoration: line-through; color: #94a3b8; font-size: 0.85rem; margin-bottom: -5px;">$${originalPrice.toLocaleString('es-AR')}</span>
             <span class="price-amount" style="color: #ef4444;">$${finalPrice.toLocaleString('es-AR')}</span>
           </div>
         `;
         badgeHtml = `
           <div class="category-badge">${s.category}</div>
           <div class="category-badge" style="background: #ef4444; color: white; top: 50px; transform: rotate(-5deg); border: 2px solid #fff; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.4);">
             OFERTA ${s.discount}%
           </div>
         `;
     }

     // Inject finalPriceToUse into the item object so updateCartUI gets the real price when added
     // We do this dynamically. We just let it render correctly and rely on s.price during cart calculate or update it here:
     // Well, s.finalPrice can be set to finalPriceToUse.
     s.finalPrice = finalPriceToUse;

     const cardClass = s.isNew ? 'service-full-card premium-new-card animate-up' : 'service-full-card animate-up';

     return `
      <div class="${cardClass}" style="animation-delay: ${index * 0.05}s">
        <div class="card-image-part" style="background-image: url('${displayImg}');">
          ${badgeHtml}
          ${s.isNew ? '<div class="new-shine"></div><div class="new-ribbon"><span>NUEVO</span></div>' : ''}
        </div>
        <div class="card-info-part">
          <div class="info-top">
            <h3 class="service-name">${String(s.title || '').replace(/\//g, '/<wbr>')}</h3>
            <p class="service-desc-short">${s.description || 'Tratamiento profesional personalizado para resaltar tu belleza natural.'}</p>
            ${advanceLabel(s) ? `<p class="service-advance-note"><i class="material-icons">event_busy</i> ${advanceLabel(s)}</p>` : ''}
          </div>
          <div class="info-bottom">
            <div class="price-side">
              <span class="price-label">Precio</span>
              ${priceDisplay}
            </div>
            <button class="btn ${isInCart ? 'btn-remove' : 'btn-add-action'}" onclick="window.toggleCartItem('${s.id}')">
              ${isInCart ? '<i class="material-icons">remove_shopping_cart</i> Quitar' : '<i class="material-icons">add_shopping_cart</i> Elegir'}
            </button>
          </div>
        </div>
      </div>
     `;
  }).join('');

  container.innerHTML = gridHtml;
};

window.clearFiltersAndReload = () => {
  currentCategory = 'Todos';
  searchTerm = '';
  priceLimit = 200000;
  
  // Reset UI elements
  const searchInput = document.getElementById('search-service-input');
  if(searchInput) searchInput.value = '';
  const slider = document.getElementById('price-slider');
  if(slider) slider.value = 200000;
  const label = document.getElementById('price-label');
  if(label) label.textContent = '$ 200.000';
  
  document.querySelectorAll('.cat-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-cat') === 'Todos');
  });
  
  window.renderServicesGrid();
};

export default async function ServicesView() {
  // Reset state to ensure clean entry
  currentCategory = 'Todos';
  searchTerm = '';
  priceLimit = 200000;
  window.scrollTo(0, 0);

  const [rawServices, dbCategories, staff] = await Promise.all([getServices(), getCategories(), getProfessionals()]);
  // Sin profesional en Staff no hay quien haga el servicio: no se ofrece.
  allServices = rawServices.filter(sv => hasActiveStaff(sv, staff));
  const catsWithOffer = new Set(allServices.map(sv => (sv.category || '').trim()));
  const catsFullyUnstaffed = new Set(rawServices.map(sv => (sv.category || '').trim()).filter(c => c && !catsWithOffer.has(c)));
  
  const hiddenCategoryNames = new Set(dbCategories.filter(c => c.visible === false || c.isHidden === true).map(c => (c.name || '').trim()));
  catsFullyUnstaffed.forEach(c => hiddenCategoryNames.add(c)); // una categoría donde ninguna profesional sigue activa tampoco aparece
  const allCategoryNames = new Set(dbCategories.map(c => (c.name || '').trim()));
  activeCategoryNames = Array.from(allCategoryNames).filter(name => name && !hiddenCategoryNames.has(name));
  const categories = ['Todos', ...activeCategoryNames];

  setTimeout(() => {
    window.renderServicesGrid();
    window.updateCartUI();
    
    // Attach event listeners
    document.getElementById('search-service-input')?.addEventListener('input', (e) => {
      searchTerm = e.target.value.toLowerCase();
      window.renderServicesGrid();
    });

    document.getElementById('price-slider')?.addEventListener('input', (e) => {
      priceLimit = parseInt(e.target.value);
      document.getElementById('price-label').textContent = '$ ' + priceLimit.toLocaleString('es-AR');
      window.renderServicesGrid();
    });
  }, 50);

  return `
    <style>
      @keyframes badge-pulse {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); }
        50%        { transform: scale(1.1); box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
      }
      .badge-new-cat {
        position: absolute;
        top: -9px;
        right: -9px;
        background: #ef4444;
        color: #fff;
        font-size: 0.6rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        padding: 2px 6px;
        border-radius: 20px;
        line-height: 1.4;
        pointer-events: none;
        animation: badge-pulse 1.5s ease-in-out infinite;
        white-space: nowrap;
      }
      /* Ensure the pill has relative positioning so the badge anchors correctly */
      .cat-pill { position: relative; }

      /* =========================================================
         SERVICIO NUEVO: cinta de esquina + borde de color + destello sobre la foto
         ========================================================= */
      @keyframes newGlow {
        0%, 100% { box-shadow: 0 0 0 2px #9ca3af, 0 8px 24px rgba(17, 17, 17, 0.14); }
        50%      { box-shadow: 0 0 0 2px #111, 0 12px 32px rgba(17, 17, 17, 0.30); }
      }
      .premium-new-card {
        position: relative;
        animation: newGlow 3.6s ease-in-out infinite;
        border-radius: 20px;
      }
      .premium-new-card .card-image-part { overflow: hidden; }

      /* Cinta diagonal en la esquina superior izquierda */
      .new-ribbon {
        position: absolute;
        top: 26px;
        left: -44px;
        width: 160px;
        padding: 6px 0;
        text-align: center;
        background: #111;
        color: #fff;
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 2px;
        text-transform: uppercase;
        transform: rotate(-40deg);
        box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35);
        z-index: 5;
        pointer-events: none;
        overflow: hidden;
      }
      .new-ribbon span { position: relative; z-index: 2; }
      .new-ribbon::after {
        content: '';
        position: absolute;
        top: 0; left: -40%;
        width: 30%; height: 100%;
        background: rgba(209, 213, 219, 0.7);
        transform: skewX(-20deg);
        animation: newSweepRibbon 2.8s ease-in-out infinite;
      }

      /* Destello que cruza la foto */
      .new-shine {
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        z-index: 3;
      }
      .new-shine::after {
        content: '';
        position: absolute;
        top: 0; left: -60%;
        width: 35%; height: 100%;
        background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.45), transparent);
        transform: skewX(-20deg);
        animation: newSweepPhoto 4s ease-in-out 1s infinite;
      }
      @keyframes newSweepRibbon { 0%, 55% { left: -40%; } 100% { left: 130%; } }
      @keyframes newSweepPhoto { 0%, 50% { left: -60%; } 100% { left: 140%; } }
      @media (prefers-reduced-motion: reduce) {
        .premium-new-card, .new-ribbon::after, .new-shine::after { animation: none !important; }
        .premium-new-card { box-shadow: 0 0 0 2px #9ca3af; }
      }
    </style>
    <div class="services-premium-header">
      <div class="container text-center pt-5 pb-4">
        <h1 class="display-4 fw-bold">Nuestros Servicios</h1>
        <p class="lead" style="max-width: 700px; margin: 0 auto; opacity: 0.9;">
          Elegí el tratamiento perfecto para vos. Navegá por nuestras categorías y reservá tu momento de bienestar.
        </p>
      </div>
    </div>

    <!-- Top Navigation (Professional & Easy to understand) -->
    <div class="filter-navigation-sticky">
      <div class="container">
        <div class="category-tabs-container">
          ${['Todos', ...activeCategoryNames].map(catName => {
             const catObj = dbCategories.find(c => c.name === catName);
             const isCatNew = catObj ? catObj.isNew : false;
             return `
            <button class="cat-pill ${catName === currentCategory ? 'active' : ''}" 
                    data-cat="${catName}" 
                    onclick="window.setCategory('${catName}')">
              ${catName}
              ${isCatNew ? '<span class="badge-new-cat">NUEVO</span>' : ''}
            </button>
          `}).join('')}
        </div>
        
        <div class="quick-filters-row mt-3">
          <div class="search-box-luxury">
            <i class="material-icons">search</i>
            <input type="text" id="search-service-input" placeholder="¿Qué estás buscando hoy?" />
          </div>
          <div class="secondary-filters">
             <div class="price-filter-wrapper">
               <div class="price-slider-group">
                 <div class="d-flex justify-content-between align-items-center mb-1">
                   <span class="filter-label-mini">Presupuesto máx.</span>
                   <span id="price-label" class="price-val-display">$ 200.000</span>
                 </div>
                 <input type="range" id="price-slider" min="0" max="200000" step="1000" value="200000" />
               </div>
               <div class="price-quick-options">
                 <button class="price-pill" data-price="25000" onclick="window.setPriceLimit(25000)">Hasta $25k</button>
                 <button class="price-pill" data-price="50000" onclick="window.setPriceLimit(50000)">Hasta $50k</button>
                 <button class="price-pill" data-price="200000" onclick="window.setPriceLimit(200000)">Todos</button>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>

    <div class="container pb-5 mt-4">
      <div class="results-info mb-4" style="color: #666; font-weight: 500;">
        <span>Encontramos <strong id="services-count">0</strong> servicios disponibles</span>
      </div>

      <div class="detailed-services-grid" id="services-grid-container">
        <!-- Populated via JS -->
        <div class="text-center" style="grid-column: 1/-1; padding: 40px;"><div class="spinner"></div> Cargando experiencias...</div>
      </div>
    </div>

    <!-- Floating Shopping Cart (Enhanced with Actions) -->
    <div id="floating-cart" class="floating-cart-premium" style="display: none;">
       <div class="cart-left-group">
          <button class="btn-clear-cart" title="Limpiar Carrito" onclick="window.clearCart()">
             <i class="material-icons">delete_sweep</i>
          </button>
          <div class="cart-icon-circle">
             <i class="material-icons">shopping_bag</i>
             <span class="cart-count-badge" id="cart-count">0</span>
          </div>
          <div class="cart-text">
            <span class="cart-label">Tu Selección</span>
            <span id="cart-total" class="cart-amount">$0</span>
          </div>
       </div>
       <div class="cart-actions-right">
         <button class="btn btn-checkout-premium" onclick="window.location.hash='#book'">
            SACAR TURNO <i class="material-icons">calendar_month</i>
         </button>
       </div>
    </div>
  `;
}
