# Mundo Gas · copia demo

**Comercio · repuestos, artefactos y service de gas**

👉 **[Entrar a la demo](https://priscila-demo-mundogas.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
El local vendía por WhatsApp sin catálogo online y llevaba los services y las ventas en cuadernos.

## La solución
Una tienda online con 3.000+ productos que arma el pedido por WhatsApp, una página de service técnico y un panel de administración pensado para personas no técnicas.

## Funcionalidades
- Catálogo con buscador y filtros, una página por producto
- "Mi consulta": arma la lista y abre WhatsApp con el mensaje listo
- Pedido de service por marca y artefacto
- Panel: resumen, consultas → ventas, clientes con ficha única, services con cronómetro y garantía, agenda, equipo
- Precios desde la lista mayorista con margen e IVA
- Exportación a Excel y "Boti", un ayudante por palabras clave

## Beneficios para el negocio
- Vende online sin cambiar su forma de trabajar
- Pedidos y services ordenados
- Números claros del negocio

## Stack
- Astro (páginas estáticas) + islas de React
- TypeScript, ExcelJS
- Capa de datos asíncrona lista para Firebase

## Arquitectura (alto nivel)
Astro genera una página estática por producto (rápida y buena para buscadores) y React se usa solo en las partes interactivas. El panel es una app React con una capa de datos por colecciones.

## Decisiones técnicas
- WhatsApp como canal de venta en lugar de un checkout
- Nada se borra: todo se archiva y se restaura
- Aviso de cookies y estadísticas anónimas solo con consentimiento

## Capturas
![mundogas-home](../docs/capturas/mundogas-home.png)
![mundogas-admin](../docs/capturas/mundogas-admin.png)

## Cómo verla
- En vivo: https://priscila-demo-mundogas.web.app — atajo para entrar directo a un panel: ?rol=admin
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
