const personSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#e2e8f0"/><circle cx="32" cy="25" r="11" fill="#94a3b8"/><path d="M10 58c2-12 11-19 22-19s20 7 22 19z" fill="#94a3b8"/></svg>`;
const imageSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#eef2f7"/><path d="M14 46l12-14 9 10 6-7 9 11z" fill="#cbd5e1"/><circle cx="24" cy="22" r="5" fill="#cbd5e1"/></svg>`;

export const DEFAULT_AVATAR = 'data:image/svg+xml,' + encodeURIComponent(personSvg);
export const DEFAULT_IMAGE = 'data:image/svg+xml,' + encodeURIComponent(imageSvg);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Las fotos de Google vienen en tamaño grande: se piden chicas (es lo que se muestra en los paneles).
export function avatarSrc(url) {
  if (!url) return DEFAULT_AVATAR;
  if (url.includes('googleusercontent.com') && /=s\d+(-c)?$/.test(url)) return url.replace(/=s\d+(-c)?$/, '=s96-c');
  return url;
}

// Si la foto falla (o no existe), se reemplaza por la imagen por defecto en vez de mostrar el ícono roto.
window.__avatarFallback = (img, fallback) => {
  img.onerror = null;
  img.src = fallback === 'image' ? DEFAULT_IMAGE : DEFAULT_AVATAR;
  img.classList.add('img-loaded');
};

// <img> con carga diferida, fade-in y fallback. cls = clases CSS; extraAttrs = atributos extra (ej. style)
export function avatarImg(url, cls = '', extraAttrs = '') {
  return `<img src="${esc(avatarSrc(url))}" class="${esc(cls)} img-fade" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="this.classList.add('img-loaded')" onerror="window.__avatarFallback(this)" ${extraAttrs}>`;
}

// Foto de servicio (no de persona): mismo comportamiento con imagen genérica.
export function serviceImg(url, cls = '', extraAttrs = '') {
  return `<img src="${esc(url || DEFAULT_IMAGE)}" class="${esc(cls)} img-fade" alt="" loading="lazy" decoding="async" onload="this.classList.add('img-loaded')" onerror="window.__avatarFallback(this, 'image')" ${extraAttrs}>`;
}

// Estilos del fade-in (se inyectan una sola vez)
if (typeof document !== 'undefined' && !document.getElementById('avatar-fade-style')) {
  const st = document.createElement('style');
  st.id = 'avatar-fade-style';
  st.textContent = '.img-fade { opacity: 0; transition: opacity .25s ease; background: #e2e8f0; } .img-fade.img-loaded { opacity: 1; }';
  document.head.appendChild(st);
}

// Reduce una foto subida (data URL) a un cuadrado chico en JPEG, para no guardar imágenes enormes en la base.
export function resizeImageDataUrl(dataUrl, size = 256, quality = 0.82) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
