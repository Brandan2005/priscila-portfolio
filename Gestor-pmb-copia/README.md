# GestorPMB · copia demo

**Finanzas personales**

👉 **[Entrar a la demo](https://priscila-demo-gestorpmb.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
Las apps de finanzas extranjeras no contemplan cuotas, varios tipos de dólar, inflación ni billeteras virtuales.

## La solución
Una web que junta ingresos, gastos, tarjetas, préstamos, suscripciones en dólares, presupuestos, metas y precios del súper.

## Funcionalidades
- Dashboard con widgets configurables y cotizaciones del día
- Gastos e ingresos por categoría y medio de pago
- Tarjetas con cuotas y simulación del pago mínimo
- Suscripciones en USD convertidas al dólar tarjeta
- Presupuestos, metas de ahorro y lista de deseos
- Historial de precios del súper y reportes anuales

## Beneficios para el negocio
- Una foto clara de las finanzas en un solo lugar
- Decisiones con el dólar real del día

## Stack
- JavaScript sin framework + Vite
- Router propio (History API) y store reactivo mínimo
- Tailwind CSS, Chart.js, GSAP, jsPDF
- Firebase Auth (Google) + Realtime Database

## Arquitectura (alto nivel)
Cada pantalla es un módulo con `render` y `afterRender`. Un store central se hidrata desde la base y emite eventos para que los módulos se vuelvan a dibujar.

## Decisiones técnicas
- Sin framework para entender a fondo router, estado y reactividad (base de lo que luego fue la app Pimbi)
- Tarjetas con solo los últimos 4 dígitos
- En la copia, el servicio externo de lenguaje natural se reemplazó por reglas locales

## Capturas
![gestorpmb-dashboard](../docs/capturas/gestorpmb-dashboard.png)

## Cómo verla
- En vivo: https://priscila-demo-gestorpmb.web.app — atajo para entrar directo a un panel: ?rol=usuario
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
