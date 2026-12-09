# PROGRESO · Priscila Portfolio

Bitácora de la corrida automática (9 dic 2026). Se va actualizando mientras se trabaja.

## Decisiones
- **Firebase simulado compartido** (`_shared/mock-firebase/`): implementa las APIs que usan las páginas (`firebase/app`, `auth`, `firestore`, `database`, `storage`, `functions`, `analytics`) sobre memoria + `localStorage`. Cada copia lo usa con un alias de Vite (`_shared/vite-demo.mjs`), así **la UI original queda intacta** y no hay ninguna conexión real.
- **Datos ficticios por demo** en `X-copia/src/demo/config.js`, generados con semilla fija (`_shared/demo-data.js`): un año completo 2026. Nombres inventados (también el staff de StudioByLo).
- **Capa demo común** (`_shared/demo-ui/demo-ui.js`): banner fijo, selector "Entrar como…", botón de restaurar datos, Pimbi (mascota real de PMB) con preguntas guionadas, y un "corta-red" que simula cualquier POST/llamada a servidores externos.
- **Hosting**: proyecto Firebase nuevo `priscila-brandan-portfolio` (el id `priscila-portfolio` estaba tomado). Portada en el sitio principal y **un sitio por demo** (`priscila-demo-<nombre>.web.app`) para no tener que tocar rutas internas de cada app.
- Preview en el navegador: el inicio de servidores fue rechazado en esta corrida (no hay nadie para aprobarlo), así que la verificación se hizo con builds + pruebas en Node del mock y de los datos.

## Estado
| Paso | Estado |
|---|---|
| 1. Investigar proyectos | ✅ |
| 2. Estructura + mock + Pimbi + banner | ✅ |
| 3. StudioByLo-copia | ✅ build OK, datos: 2.500 turnos, 223 usuarias, 77 bloqueos, 34 registros de asistencia |
| 4. LaRed-copia | ✅ build OK, datos: 523 services, 208 equipos, 141 clientes, 75 consultas, stock |
| Portada | en curso |

## Sitios creados (Firebase Hosting, proyecto `priscila-brandan-portfolio`)
- Portada: https://priscila-brandan-portfolio.web.app
- priscila-demo-studiobylo · lared · torija · mundogas · serviciospmb · bluetti · gestorpmb · produccion · english (`.web.app`)
