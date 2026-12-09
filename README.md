# Portfolio · Priscila Brandan

Desarrolladora web y mobile. Desde **PMB Desarrollo Web** diseño y programo sistemas completos para pymes: turnos con seña, ventas, service técnico, control de producción y finanzas.

## 👉 [Ver el portfolio en vivo](https://priscila-brandan-portfolio.web.app)

[![Portada del portfolio](docs/capturas/portada.png)](https://priscila-brandan-portfolio.web.app)

> **Importante:** cada carpeta `*-copia` es una **copia de solo vista** de un proyecto real, hecha para mostrar el trabajo a empresas y equipos de RR. HH.
> No tiene datos reales ni se conecta a ningún servidor: la base de datos se reemplazó por una **simulada que vive en el navegador**, con un año de datos **ficticios** (2026). Los proyectos originales son privados y siguen en producción para sus clientes.

En cada demo podés:
- Entrar como **cliente, empleado o administración** con el botón **"Entrar como…"** (sin crear cuenta).
- Preguntarle a **Pimbi** 🍊 (abajo a la izquierda) qué hace la página, cómo se pensó, qué tecnologías usa y qué problemas resolvió.
- Volver al portfolio con **"← Volver al portfolio"**.

## Proyectos

| Proyecto | Rubro | Stack principal | Demo | Código |
|---|---|---|---|---|
| **StudioByLo** — turnos con seña | Estética y belleza | JavaScript, Vite, Firebase (Realtime DB, Auth, Functions), Mercado Pago | [Demo](https://priscila-demo-studiobylo.web.app) · [Original](https://studiobylo.web.app) | [StudioByLo-copia](StudioByLo-copia) |
| **LaRed Generadores** — ventas + service | Energía | React 19, TypeScript, Tailwind, Firestore, Zod | [Demo](https://priscila-demo-lared.web.app) | [LaRed-copia](LaRed-copia) |
| **PMB English** — aprender inglés | Educación | React, TypeScript, Zustand, WebLLM, Tesseract.js, Capacitor | [Demo](https://priscila-demo-english.web.app) | [PaginaIngles-copia](PaginaIngles-copia) |
| **Control de Producción** | Industria (fábrica de cables) | React, TypeScript, Dexie/IndexedDB, Recharts, ExcelJS | [Demo](https://priscila-demo-produccion.web.app) | [CalculadoraPapa-copia](CalculadoraPapa-copia) |
| **Bluetti ARG** — baterías | Energía / distribución | React, TypeScript, Tailwind, Recharts, i18next, Firebase | [Demo](https://priscila-demo-bluetti.web.app) | [Baterias-copia](Baterias-copia) |
| **Mundo Gas** — tienda + service | Comercio de gas | Astro, React, TypeScript, ExcelJS | [Demo](https://priscila-demo-mundogas.web.app) | [mundogas-copia](mundogas-copia) |
| **PMB Servicios** — gasista | Servicios técnicos | React, Tailwind, Firebase, React Big Calendar | [Demo](https://priscila-demo-serviciospmb.web.app) | [ServiciosPMB-copia](ServiciosPMB-copia) |
| **GestorPMB** — finanzas personales | Fintech personal | JavaScript, Vite, Chart.js, GSAP, Firebase | [Demo](https://priscila-demo-gestorpmb.web.app) | [Gestor-pmb-copia](Gestor-pmb-copia) |
| **Torija Propiedades** | Inmobiliaria | React, React Router, GSAP | [Demo](https://priscila-demo-torija.web.app) | [torija-copia](torija-copia) |
| **Automatización con IA** | Ventas B2B | Make, Gemini, Notion, Slack, Gmail | [Ver flujo](https://priscila-brandan-portfolio.web.app/automatizacion) | [portada/automatizacion.html](portada/automatizacion.html) |
| **PMB Desarrollo Web** | Marca propia | React, TypeScript, Framer Motion, GSAP | [Sitio en vivo](https://pmbdesarrolloweb.com.ar) | privado |

**Apps mobile (código privado):** Pimbi, gestor de gastos por voz ([App Store](https://apps.apple.com/us/app/pimbi-gestor-de-gastos/id6840215049) · [Google Play](https://play.google.com/store/apps/details?id=com.pmb.pimbi)), y VotAR, encuesta ciudadana para las elecciones 2027 (React Native + Expo).

## Stack general

- **Frontend:** HTML, CSS, JavaScript, TypeScript, React, Vite, Astro, Tailwind CSS, Framer Motion, GSAP, React Router, React Hook Form, Zod, Chart.js, Recharts, i18next
- **Backend:** Node.js, Express, Firebase (Auth, Cloud Functions, Hosting), PHP, Mercado Pago API, Nodemailer
- **Bases de datos:** Cloud Firestore, Firebase Realtime Database, SQLite, IndexedDB (Dexie)
- **Mobile:** React Native, Expo, Capacitor, Android, iOS, **Java** (3 años de estudio orientado a apps móviles)
- **Herramientas:** Git, GitHub, npm, VS Code, Firebase CLI, EAS, Make, Notion, Jest, Vitest

## Cómo trabajo con IA

Programo con **Claude, Gemini y ChatGPT** como asistentes: para prototipar, refactorizar, escribir tests y documentar. La clave está en **saber pedir** (contexto, restricciones, pasos chicos) y en **revisar lo que produce**: leo cada cambio, lo pruebo y lo comparo con la documentación. También integro IA en los productos: un flujo de Make con Gemini que redacta propuestas comerciales, y en PMB English un modelo que corre **dentro del navegador**, sin servidores ni API keys.

## Cómo están hechas las copias

```
priscila-portfolio/
├── portada/                 # la portada del portfolio (HTML + CSS + JS, sin dependencias)
├── _shared/
│   ├── mock-firebase/       # Firebase simulado: app, auth, firestore, database, storage, functions
│   ├── demo-ui/             # banner "solo vista", selector de rol y Pimbi (guía sin IA)
│   ├── demo-data.js         # generador de datos ficticios con semilla fija
│   └── vite-demo.mjs        # alias de Vite: "firebase/*" → mock-firebase
├── <Proyecto>-copia/        # cada copia, con su src/demo/config.js (datos + preguntas de Pimbi)
├── scripts/                 # build-all.sh y scan-secrets.py (escaneo antes de publicar)
└── firebase.json            # un sitio de Firebase Hosting por demo
```

- La interfaz de cada proyecto **no se reescribió**: se cambió solo la capa de datos con un alias de Vite.
- Antes de publicar se corre `python3 scripts/scan-secrets.py` sobre el código y los builds.
- Para correr una copia: `cd StudioByLo-copia && npm install && npm run dev`.

## Contacto

- LinkedIn: [Priscila Brandan](https://www.linkedin.com/in/priscila-brandan-37a40b281/)
- GitHub: [Brandan2005](https://github.com/Brandan2005)
- Web: [pmbdesarrolloweb.com.ar](https://pmbdesarrolloweb.com.ar)
