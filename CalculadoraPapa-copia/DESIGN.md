# Design System: Control de Producción — Fábrica de Cables
**Project ID:** calculadora-produccion

## 1. Visual Theme & Atmosphere
Un **tablero de planta refinado**: la sobriedad de un instrumento de medición industrial con la calidez
del cobre que corre por cada cable. Fondo color papel de taller, tinta casi negra, y un único acento
cobre que marca lo importante. Densidad media-alta: es una herramienta de trabajo diario, no una landing.
Los números mandan — se leen grandes, con cifras tabulares, y cambian con movimiento suave cuando se
carga un dato. La metáfora visual es la **bobina**: el cumplimiento se dibuja como un cable que se enrolla.

## 2. Color Palette & Roles
**Base**
- **Papel de taller** (#F7F4EE) — fondo general, cálido para pantallas que están prendidas todo el día.
- **Superficie clara** (#FFFDF9) — paneles y formularios.
- **Tinta de imprenta** (#1C1A17) — texto principal, barra lateral.
- **Grafito suave** (#6B645A) — texto secundario, etiquetas.
- **Línea de plano** (#E5DFD4) — bordes de 1px y divisores.

**Acento**
- **Cobre trefilado** (#B5582A) — acción principal, foco, bobina de progreso.
- **Cobre oxidado** (#8E3F18) — hover/pressed del acento.
- **Cobre lavado** (#F4E3D7) — fondos de selección.

**Semáforo de cumplimiento** (siempre con texto/ícono además del color)
- **Verde máquina** (#2F7D4F) — cumplió (≥ umbral verde, 100 % por defecto).
- **Ámbar de alerta** (#B07D0F) — cerca (≥ umbral amarillo, 90 %).
- **Rojo de parada** (#B83A2E) — no cumplió / minutos perdidos.

**Modo oscuro**: fondo #15130F, superficie #1E1B17, texto #F1ECE3, línea #34302A, cobre #E07A43.

## 3. Typography Rules
- **Archivo Variable** (display): grotesca de origen industrial; se usa en títulos y en cifras grandes
  con ancho expandido (`font-stretch: 112%`) y peso 700–800. Letter-spacing levemente negativo.
- **Instrument Sans Variable** (texto): humanista y legible en tamaños chicos; etiquetas en 12–13px
  mayúsculas con tracking amplio (0.08em) para el estilo "placa de máquina".
- Todas las cifras usan `font-variant-numeric: tabular-nums` para que no "bailen" al animarse.
- Fuentes autoalojadas (@fontsource) → cargan offline en la PC de planta.

## 4. Component Stylings
* **Botones:** esquinas suavemente redondeadas (10px). Primario cobre lleno; secundario con borde de línea;
  fantasma para acciones terciarias. Al presionar escalan a 0.97.
* **Paneles:** superficie clara, borde de 1px línea de plano, radio 16px, sin sombras pesadas — como mucho
  una sombra difusa casi imperceptible. Nunca paneles dentro de paneles.
* **Inputs:** fondo papel, borde 1px, radio 10px, foco con anillo cobre de 3px translúcido. Los números van
  alineados a la derecha. Las horas usan input nativo de tiempo.
* **Bobina (gauge):** anillo de 270° con trazo grueso cobre/semáforo, el porcentaje en Archivo expandido.
* **Línea de turno:** barra horizontal que muestra entrada → salida con tramos de producción, descansos
  (rayado neutro) y paradas (rojo). Es el gráfico que explica dónde se fue cada minuto.

## 5. Layout Principles
- Escritorio: barra lateral angosta en tinta (navegación) + área de trabajo. En "Cargar" el formulario
  va a la izquierda y el resultado en vivo queda fijo a la derecha.
- Móvil: navegación inferior, resultado arriba del formulario en versión compacta.
- Ritmo de espaciado 4/8/12/16/24/40 — agrupaciones apretadas dentro de un bloque, separaciones generosas entre bloques.
- Movimiento: entradas escalonadas de 40ms, easing ease-out-expo, nada de rebotes. Se respeta `prefers-reduced-motion`.
