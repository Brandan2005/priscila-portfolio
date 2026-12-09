# PROGRESO · Priscila Portfolio

Bitácora de la corrida automática del 9 de diciembre de 2026.

## Decisiones
- **Firebase simulado compartido** (`_shared/mock-firebase/`): implementa las APIs que usan las páginas (`firebase/app`, `auth`, `firestore`, `firestore/lite`, `database`, `storage`, `functions`, `analytics`) sobre memoria + `localStorage`. Cada copia lo usa con un alias de Vite (`_shared/vite-demo.mjs`), así **la interfaz original queda intacta** y no hay ninguna conexión real.
- **Datos ficticios por demo** en `X-copia/src/demo/config.js`, generados con semilla fija (`_shared/demo-data.js`): todo 2026. Nombres inventados, incluido el staff de StudioByLo.
- **Capa demo común** (`_shared/demo-ui/demo-ui.js`): banner fijo, "Entrar como…", "Restaurar datos de ejemplo", Pimbi (la mascota real de PMB) con preguntas guionadas sin IA, corte de cualquier escritura hacia servidores externos, y atajo `?rol=admin` para entrar directo a un panel.
- **Hosting:** proyecto Firebase nuevo `priscila-brandan-portfolio` (el id `priscila-portfolio` ya existía). Portada en el sitio principal y **un sitio por demo** (`priscila-demo-<nombre>.web.app`) para no tener que tocar las rutas internas de cada app.
- **MiPagina** (tu web) no se copió: es pública y está en vivo, así que en la portada figura con "Ver sitio en vivo".
- **TP-FinalIA** se muestra como página propia de la portada (`/automatizacion`): un recorrido animado del flujo, sin publicar el blueprint (tiene IDs de conexión y un mail).
- **Apps mobile** (Pimbi, VotAR) solo aparecen en la tarjeta de promoción, sin código. `pimbi-antigravity` no se tocó.
- **Mundo Gas** ya traía datos de ejemplo propios: los amplié a un año completo y 120 clientes.
- **Control de Producción** corre en modo local (IndexedDB) con el generador de ejemplo del propio proyecto.
- En la vista previa local no se pudo levantar un servidor (nadie para aprobarlo), así que se verificó con builds + pruebas en Node del mock y, **después de publicar, en el navegador sobre los sitios en vivo** (todas las demos cargan sin errores de consola).

## Estado
| Paso | Estado |
|---|---|
| 1. Investigar proyectos | ✅ |
| 2. Estructura + mock + Pimbi + banner + portada | ✅ |
| 3. StudioByLo-copia | ✅ 2.500 turnos, 223 usuarias, 77 bloqueos, 34 registros de asistencia |
| 4. LaRed-copia | ✅ 520+ services, 208 equipos, 141 clientes, 75 consultas, stock; agenda del técnico siempre con visitas |
| 5. Resto de las web | ✅ PMB English, Control de Producción, Bluetti ARG, Mundo Gas, PMB Servicios, GestorPMB, Torija |
| 6. READMEs | ✅ raíz + uno por copia, con capturas en `docs/capturas/` |
| 7. CV y perfil | ✅ en `_privado/` (no se sube) |
| 8. Build + escaneo de secretos | ✅ limpio (código, builds e historial de git) |
| 9. Publicación | ✅ Firebase Hosting + GitHub |

## Escaneo de secretos
- `python3 scripts/scan-secrets.py` usa el patrón pedido sobre código y `dist/`. Solo quedan **falsos positivos verificados de librerías** (el parser de certificados de ExcelJS y datos base64 del motor OCR Tesseract), listados con su motivo dentro del script.
- Se borró de la copia de Baterías una página web guardada (`public/ac70P`, no usada) que traía claves de Google de terceros, y se limpió también del historial de git.
- Verificación extra: se buscaron las claves, appIds y URLs reales de los originales en todo el portfolio y en todo el historial: **0 coincidencias**.
- En las copias se reemplazó toda configuración real (Firebase, servidores de pago y de subida de fotos, servicios externos y accesos de los paneles) por valores de demo.

## Problemas / pendientes
- Los datos de StudioByLo están fijos en 2026: si alguien entra en 2027, los turnos "futuros" van a figurar como pasados. LaRed, GestorPMB, PMB English y Mundo Gas calculan "hoy" al abrir.
- Las imágenes de producto de Bluetti pesan 25-33 MB cada una (vienen así del original); el repo pesa ~140 MB. Conviene comprimirlas algún día.
- No se pudo probar a mano cada botón de cada panel; se recorrieron los paneles principales en vivo.

---

## Resumen para Priscila

**Links**
- Portfolio en vivo: **https://priscila-brandan-portfolio.web.app**
- Repo público: **https://github.com/Brandan2005/priscila-portfolio**
- Demos: [StudioByLo](https://priscila-demo-studiobylo.web.app) · [LaRed](https://priscila-demo-lared.web.app) · [PMB English](https://priscila-demo-english.web.app) · [Control de Producción](https://priscila-demo-produccion.web.app) · [Bluetti ARG](https://priscila-demo-bluetti.web.app) · [Mundo Gas](https://priscila-demo-mundogas.web.app) · [PMB Servicios](https://priscila-demo-serviciospmb.web.app) · [GestorPMB](https://priscila-demo-gestorpmb.web.app) · [Torija](https://priscila-demo-torija.web.app) · [Automatización IA](https://priscila-brandan-portfolio.web.app/automatizacion)

**Qué quedó listo**
- Portada con hero, links (LinkedIn, GitHub, web, código), carrusel de tecnologías por grupos (incluye Java), sección de IA, 4 destacadas (StudioByLo, LaRed, PMB English, Control de Producción), grilla con el resto, tarjeta de apps mobile, modo claro/oscuro y versión celular.
- 9 demos navegables con banner, "Entrar como…" y Pimbi con 15-20 preguntas cada una (algunas te llevan al panel).
- README del repo y de cada copia, con capturas.
- Propuestas en `priscila-portfolio/_privado/`: `PERFIL-GITHUB.md` (bio, README de perfil, repos para fijar) y `CV-PROPUESTA.md` (una página, formato ATS).

**Qué tenés que revisar vos**
1. **`_privado/NOTAS-SEGURIDAD.md`**: encontré algunas cosas en los proyectos originales que conviene arreglar (una es de prioridad alta). No toqué los originales.
2. Recorrer las demos y confirmar que estás cómoda con los nombres reales de clientes que aparecen (StudioByLo, LaRed, Bluetti, Mundo Gas, Torija).
3. Completar en el CV lo marcado con `[COMPLETAR]` (teléfono, años, institución, nivel de inglés): no inventé esos datos.
4. Si te gusta, copiar a mano la bio y el README de perfil de GitHub (no cambié nada de tu cuenta) y fijar el repo `priscila-portfolio`.
5. Si cambiás algo: `bash scripts/build-all.sh && python3 scripts/scan-secrets.py && firebase deploy --only hosting`.
