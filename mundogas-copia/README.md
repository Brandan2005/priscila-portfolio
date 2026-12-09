# Mundo Gas

Tienda online (consulta por WhatsApp, pago por transferencia) + service técnico + panel de administración.

## Cómo verlo

```bash
npm install
npm run dev
```

- Tienda: http://localhost:4321
- Panel: http://localhost:4321/admin (contraseña de demo: `mundogas`)

## Qué hay

**Tienda (lado A)**
- Productos de ejemplo en `src/data/extras.json`: 3 termotanques, 2 calefones y 3 calefactores con instalación incluida (códigos EJ-...). Se reemplazan por los reales cuando el local pase modelos y precios.
- 3.372 productos de la lista mayorista, cada uno con su página (`/producto/...`), ilustración, código, marcas compatibles y tipo de gas.
- Catálogo con buscador, filtros por artefacto, tipo de repuesto, marca, gas y promos.
- "Mi consulta": el cliente arma la lista, completa nombre, apellido y teléfono (obligatorios) y se abre WhatsApp con el mensaje ya escrito, sin emojis. La consulta queda guardada en el panel.
- Destacados, descuentos y productos nuevos se manejan desde el panel.
- Cada producto muestra su tamaño (chico, mediano, grande), si se puede enviar o se retira en el local, y si incluye instalación. Si el pedido mezcla cosas que se envían con cosas que se retiran, se le avisa al cliente antes de mandar el WhatsApp y el mensaje lo aclara.

**Service (lado B)**
- Página `/service` con marcas (Orbis, Volcán, Longvie, Domec, Emegé, Eskabe y "otras marcas, consultá"), servicios y formulario que arma el pedido por WhatsApp.

**Panel**
- Resumen: ventas del mes, services, consultas, visitas por día, clics a WhatsApp, productos más vistos, agenda de hoy, horas del equipo y clientes para ofrecer mantenimiento antes del invierno.
- Clientes con ficha única: historial, compras (con promo o no, cantidades), services (con garantía), consultas y notas.
- Consultas: bandeja que se convierte en venta o en service con un clic.
- Ventas, Services (con cronómetro de tiempo de trabajo), Agenda semanal, Equipo (quién trabajó cada día y cuántas horas).
- Productos y precios: precio fijo, descuento en %, botones de Destacar, Nuevo, Visible, Se envía / Solo retiro, Con instalación y tamaño. Margen general, margen por rubro e IVA en Ajustes.
- Nada se borra: todo se archiva y se restaura desde Archivo.
- Descargar en Excel (Ajustes, abajo de todo): todo, solo services, solo ventas, clientes, equipo, productos o visitas, por período. Una hoja por tema, con totales en fórmulas (`src/admin/exportar.ts`, usa ExcelJS).
- Ayuda para quien no sabe usarlo: menú con una frase por sección, signos de pregunta (?) que explican cada cosa, botón "¿Cómo se usa?" con un tutorial guiado en cada pantalla y "Recorrido por el panel".
- Buscador general arriba: encuentra clientes, técnicos y services por teléfono (con o sin espacios), nombre, artefacto o problema.
- **Boti PMB** (`src/admin/boti/`): ayudante integrado que guía, no completa. Responde cómo viene el negocio (visitas, clics a WhatsApp, ventas, agenda, consultas, quién debe), busca personas por nombre o teléfono y abre su ficha (o avisa que no existe), abre el formulario correcto (cliente, service, venta, persona del equipo; si nombraste al cliente ya viene elegido) y lleva al producto señalando el botón a tocar (destacar, descuento, precio, envío). Los productos nuevos los carga PMB. Se le puede dictar por voz con pausas para pensar. Funciona con palabras clave, sin internet ni costo.
- Pagos de services: columna Pago (verde "Pagado" / rojo "Debe $...", se cambia con un toque), pestaña "Deben" en Services, columna Debe en Clientes y aviso en la ficha.

## Precios

La lista trae el costo mayorista **sin IVA**. El precio publicado es `costo × (1 + margen) × (1 + IVA)`, redondeado. Margen por defecto: 60 % (a confirmar con el dueño, se cambia en Ajustes).

Cuando llegue una lista nueva: copiarla como `_fuente/lista.xls` y correr `npm run catalogo` (necesita `pip3 install xlrd`). Los ajustes manuales (promos, destacados, precios fijos) se conservan porque van por código de producto.

## Imágenes

Cada producto usa una ilustración de su tipo de pieza (`public/img/p/*.svg`, generadas con `scripts/generar-ilustraciones.mjs`). Para usar una foto real, guardarla como `public/img/fotos/<CODIGO>.webp` y agregar el código en `imagenDe` (`src/lib/precios.ts`). Las fotos viajan con la página: no hace falta un servidor de imágenes.

## Pendiente de confirmar (buscar "COMPLETAR")

`src/config/negocio.ts`: WhatsApp, teléfono, dirección, horarios, zona de envíos, link de Google Maps. También la foto del frente del local (`public/img/local.svg` es provisoria) y el dominio en `astro.config.mjs` y `public/robots.txt`.

## Cookies y privacidad

La tienda muestra un aviso de cookies (Aceptar todas / Solo las necesarias / Configurar) y tiene la página `/privacidad` pensada para la Ley 25.326. **Conviene que la revise un abogado antes de publicar.** Las estadísticas (personas que entran, productos vistos, clics a WhatsApp) son anónimas y se cuentan solo si la persona las acepta.

Cómo se cuentan:
- **Personas que entraron:** una por visita (aunque recorra varias páginas). Si vuelve otro día o en otra pestaña nueva, cuenta otra vez.
- **Productos vistos:** cada vez que se abre la página de un producto.
- **Clics a WhatsApp:** cada toque en un botón o enlace de WhatsApp, y cada pedido enviado.

## Google

La web ya genera: títulos y descripciones por página, `sitemap-index.xml`, `robots.txt`, datos estructurados (negocio local, productos, servicios, preguntas frecuentes). Al publicar:
1. Dar de alta el dominio en **Google Search Console** y enviar el sitemap.
2. Crear o reclamar el **Perfil de Empresa de Google** (Google Maps) con la misma dirección y teléfono que la web. Es lo que más pesa para búsquedas como "service de calefones cerca".

## Firebase

Ver [FIREBASE.md](FIREBASE.md).
