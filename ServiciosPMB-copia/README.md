# PMB Servicios · copia demo

**Servicios · técnico de gas matriculado en CABA**

👉 **[Entrar a la demo](https://priscila-demo-serviciospmb.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
Los pedidos llegaban por varios canales y se perdían; no había registro de señas, cobros ni garantías.

## La solución
Una landing que genera pedidos de visita y un panel para seguir cada trabajo desde la consulta hasta la garantía.

## Funcionalidades
- Landing con servicios y formulario de pedido
- Tabla de clientes/trabajos con búsqueda y estados
- Ficha con monto, seña, visita, técnico asignado y garantía
- Calendario mensual y semanal de visitas
- Modo oscuro

## Beneficios para el negocio
- Todos los pedidos en un solo lugar
- Agenda clara por día
- Control de señas y cobros

## Stack
- React + Vite, Tailwind CSS
- React Router, React Big Calendar, date-fns, GSAP
- Firebase Realtime Database

## Arquitectura (alto nivel)
SPA con landing pública y panel. Un hook `useClientes` escucha la base en tiempo real y expone alta, edición y baja.

## Decisiones técnicas
- Tiempo real para que los pedidos aparezcan solos mientras el técnico está en la calle
- En la copia, la contraseña real del panel se reemplazó por una de demo

## Capturas
![serviciospmb-home](../docs/capturas/serviciospmb-home.png)
![serviciospmb-admin](../docs/capturas/serviciospmb-admin.png)

## Cómo verla
- En vivo: https://priscila-demo-serviciospmb.web.app — atajo para entrar directo a un panel: ?rol=admin (o contraseña "demo")
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
