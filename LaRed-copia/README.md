# LaRed Generadores · copia demo

**Energía · venta, instalación y service de generadores eléctricos**

👉 **[Entrar a la demo](https://priscila-demo-lared.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
Los services se anotaban en planillas sueltas, las garantías no se controlaban y las consultas de venta llegaban sin datos técnicos para cotizar.

## La solución
Una web de ventas con catálogo y calculadora de potencia, más un sistema que sigue cada generador instalado durante toda su vida útil, con paneles para cliente, técnico y administración.

## Funcionalidades
- Catálogo de 30+ modelos con filtros y fichas técnicas
- Calculadora de potencia que recomienda modelos
- Cliente: sus equipos, línea de tiempo, garantía y próximo service
- Técnico: agenda, ficha del cliente y formulario de service con checklist y fotos comprimidas
- Admin: dashboard, calendario de services, clientes, equipos con historial de dueños, stock de repuestos y mensajes
- Direcciones con provincias y municipios oficiales (API pública Georef)

## Beneficios para el negocio
- Services recurrentes que no se olvidan
- Garantías controladas
- Técnicos organizados desde el celular
- Consultas de venta con la potencia ya calculada

## Stack
- React 19 + TypeScript + Vite
- Tailwind CSS 4, Framer Motion, GSAP
- React Hook Form + Zod, React Big Calendar, date-fns
- Firebase: Authentication, Firestore, Hosting

## Arquitectura (alto nivel)
SPA con rutas protegidas por rol (cliente, service, admin). Una capa `lib/firestore.ts` concentra todas las lecturas y escrituras; las pantallas no hablan directo con la base. El catálogo público se precarga en segundo plano y se cachea para mostrarse al instante.

## Decisiones técnicas
- Roles validados también del lado del servidor, no solo en la interfaz
- Fotos comprimidas a WebP en el navegador antes de subirlas
- El precio interno vive separado del catálogo público
- Recurrencia de services (6/12 meses) para calcular la próxima fecha

## Capturas
![lared-home](../docs/capturas/lared-home.png)
![lared-admin](../docs/capturas/lared-admin.png)
![lared-tecnico](../docs/capturas/lared-tecnico.png)

## Cómo verla
- En vivo: https://priscila-demo-lared.web.app — atajo para entrar directo a un panel: ?rol=cliente · ?rol=service · ?rol=admin
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
