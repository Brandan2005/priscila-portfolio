# StudioByLo · copia demo

**Estética y belleza · estudio de uñas y estética en CABA**

👉 **[Entrar a la demo](https://priscila-demo-studiobylo.web.app)** · [Ver original](https://studiobylo.web.app)

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
El estudio daba los turnos por WhatsApp y en una agenda de papel. Había turnos superpuestos, clientas que no se presentaban y ningún dato confiable sobre cuánto facturaba cada mes o cada profesional.

## La solución
Una web de reservas online con seña y un sistema interno con tres roles (clienta, empleada y administración) que comparten la misma agenda en tiempo real.

## Funcionalidades
- Catálogo por categorías con fotos, duración, precio y descuentos
- Carrito con varios servicios, elección de profesional y horarios libres reales
- Seña online con Mercado Pago (simulada en la demo)
- "Mis turnos" para la clienta, con historial y estado de la seña
- Panel de empleadas: agenda del día/semana con colores por profesional, turnos manuales, notas privadas por clienta, bloqueos de horario
- Dashboard admin: ingresos y turnos por mes y año, servicios más pedidos, rendimiento por profesional, clientas en riesgo, cumpleaños
- Gestión de catálogo, staff y horarios, ausencias y llegadas tarde, alertas
- Gift cards con código y decoración automática por temporada (Navidad / Año Nuevo)

## Beneficios para el negocio
- Reservas 24/7 sin depender de WhatsApp
- Menos ausencias gracias a la seña
- Agenda sin superposiciones
- Números del negocio por mes y por profesional

## Stack
- JavaScript (ES Modules) + Vite, sin framework
- Firebase: Authentication, Realtime Database, Storage, Hosting
- Cloud Functions + servidor Express para pagos y mails (no incluidos en la copia)
- Mercado Pago, Nodemailer

## Arquitectura (alto nivel)
Router propio por hash y vistas que se cargan bajo demanda (`import()` dinámico). La agenda se escucha en tiempo real, así todas las pantallas se actualizan solas. El cobro de la seña lo hace un pequeño backend que crea la orden de pago y confirma el turno cuando el pago se acredita.

## Decisiones técnicas
- JavaScript sin framework para que cargue muy rápido en celulares de gama media
- Cada turno guarda una "foto" del precio (original, descuento, final) para que las estadísticas no cambien si se edita el catálogo
- La disponibilidad combina duración del servicio, horario de cada profesional y bloqueos
- Si una profesional deja el staff, sus servicios se ocultan solos y el admin recibe una alerta

## Capturas
![studiobylo-home](../docs/capturas/studiobylo-home.png)
![studiobylo-admin](../docs/capturas/studiobylo-admin.png)
![studiobylo-empleada](../docs/capturas/studiobylo-empleada.png)

## Cómo verla
- En vivo: https://priscila-demo-studiobylo.web.app — atajo para entrar directo a un panel: ?rol=cliente · ?rol=empleado · ?rol=admin
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
