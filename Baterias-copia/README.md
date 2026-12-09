# Bluetti ARG · copia demo

**Energía · distribuidor de baterías y estaciones de energía**

👉 **[Entrar a la demo](https://priscila-demo-bluetti.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
El stock se seguía en planillas, se reservaban unidades ya vendidas y los precios en pesos quedaban desactualizados con cada movimiento del dólar.

## La solución
Una web de ventas con catálogo, comparador y calculadora de autonomía, más una gestión interna que sigue cada unidad por número de serie.

## Funcionalidades
- Catálogo, comparador lado a lado y fichas de producto con galería
- Calculadora de autonomía según artefactos y horas, con gráficos
- Stock por número de serie con estados (disponible, reservada, vendida, garantía, en tránsito)
- Clientes y ventas con garantía calculada automáticamente
- Inventario con precios en USD y cotizaciones del día
- Calendario de entregas, estadísticas y reportes PDF

## Beneficios para el negocio
- Cada unidad con un solo estado: no más ventas dobles
- Garantías sin errores
- Precios al día sin tocarlos a mano

## Stack
- React + TypeScript + Vite, Tailwind CSS
- Recharts, Framer Motion, i18next, jsPDF
- Firebase Realtime Database + Auth

## Arquitectura (alto nivel)
SPA con rutas públicas y una zona de gestión protegida. Hooks dedicados por entidad (equipos, stock, clientes) escuchan la base en tiempo real.

## Decisiones técnicas
- El precio de venta se congela en cada orden
- Cotizaciones desde una API pública de dólar
- Direcciones con la API pública Georef

## Capturas
![bluetti-home](../docs/capturas/bluetti-home.png)
![bluetti-admin](../docs/capturas/bluetti-admin.png)

## Cómo verla
- En vivo: https://priscila-demo-bluetti.web.app — atajo para entrar directo a un panel: ?rol=admin
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
