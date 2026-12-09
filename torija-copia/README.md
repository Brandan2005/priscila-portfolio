# Torija Propiedades · copia demo

**Inmobiliaria**

👉 **[Entrar a la demo](https://priscila-demo-torija.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
La inmobiliaria no tenía una vidriera online profesional para mostrar sus propiedades.

## La solución
Un sitio institucional con intro animada, buscador y listado de propiedades con filtros, y contacto.

## Funcionalidades
- Intro animada de marca
- Buscador en la portada y listado con filtros por operación, tipo, barrio y estado
- Fichas de propiedades
- Quiénes somos y contacto

## Beneficios para el negocio
- Vidriera 24/7
- Consultas filtradas por propiedad
- Base lista para sumar un panel de carga

## Stack
- React 18 + Vite
- React Router
- GSAP

## Arquitectura (alto nivel)
SPA con datos de propiedades en un archivo, con la estructura lista para pasar a una base de datos.

## Decisiones técnicas
- Tipografía editorial y mucho aire para transmitir confianza
- Animaciones solo con transform/opacity

## Capturas
![torija-home](../docs/capturas/torija-home.png)

## Cómo verla
- En vivo: https://priscila-demo-torija.web.app — atajo para entrar directo a un panel: sitio público, sin roles
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
