# PMB English · copia demo

**Educación · aprender inglés**

👉 **[Entrar a la demo](https://priscila-demo-english.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
Las apps de idiomas no aprovechan el material que la persona ya tiene (libros, textos del trabajo) ni se adaptan a su profesión, y las que usan IA dependen de servidores caros.

## La solución
Una app web/móvil que arma una ruta según nivel, trabajo y objetivos, y que permite practicar con los propios libros. La IA y el OCR corren en el dispositivo.

## Funcionalidades
- Test de nivel y ruta de lecciones cortas (gramática, vocabulario, sonidos, escuchar, hablar, escribir)
- Escenas de la vida real y simulador de entrevista de trabajo
- Lectura de PDFs y fotos de libros con OCR en el dispositivo
- Tutor con IA local (WebLLM) y correcciones sin servidor
- Racha, puntos y repaso espaciado
- Funciona sin conexión; sincroniza la cuenta cuando hay internet

## Beneficios para el negocio
- Aprender con material propio y del propio rubro
- Privacidad: los libros nunca salen del dispositivo
- Casi sin costo de servidor por usuario

## Stack
- React + TypeScript + Vite, Zustand
- WebLLM (WebGPU/WebAssembly), Tesseract.js, PDF.js
- Capacitor para iPhone y Android (voz, notificaciones, anuncios)
- Firebase Auth + Firestore para cuentas y sincronización

## Arquitectura (alto nivel)
Offline-first: el dispositivo es la fuente de verdad y guarda al instante; la sincronización sube solo lo que cambió cada pocos segundos y une avances de varios dispositivos sin perder nada. Lo pesado (lector de PDF, IA) se descarga solo si se usa.

## Decisiones técnicas
- Un solo código para web, iPhone y Android con Capacitor
- IA en el navegador para no depender de API keys ni pagar por uso
- Política de contenido (CSP) estricta y moderación para menores
- Animaciones en CSS/SVG para teléfonos de gama baja

## Capturas
![english-home](../docs/capturas/english-home.png)

## Cómo verla
- En vivo: https://priscila-demo-english.web.app — atajo para entrar directo a un panel: ?rol=alumna (cuenta con progreso) · sin parámetro: empieza de cero
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
