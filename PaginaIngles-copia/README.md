# PMB English

*Practice Makes Better.*

App para aprender inglés con tus libros o con una ruta según tu nivel, tu trabajo y tus
objetivos. Pide una cuenta: el progreso se guarda en Firebase y funciona también sin
conexión. Los PDFs quedan siempre en el dispositivo.

- [Instalar en iPhone y Android](../docs/INSTALAR-EN-EL-CELULAR.md)
- [Seguridad](../docs/SEGURIDAD.md)
- [Plan comercial y roadmap](../docs/PLAN-COMERCIAL.md)
- [Arquitectura, datos y carga](../docs/ARQUITECTURA.md)
- [IAs y motores abiertos](../docs/IAS-ABIERTAS.md)

## Cómo correrla

```bash
cd pagina-ingles
npm install
npm run dev        # http://localhost:3000
VITE_EMULATOR=1 npm run dev   # con firebase emulators:start, para probar sin tocar datos reales
npm test           # tests de contenido, corrección e importador
npm run build      # genera dist/
```

Para publicar en Firebase Hosting, desde la carpeta raíz del repo:

```bash
npm run deploy
```

## En el celular

Un solo código sirve para web, iPhone y Android. La web es una PWA instalable, y las apps
nativas se generan con Capacitor (carpetas `ios/` y `android/`):

```bash
npm run ios        # genera y abre en Xcode
npm run android    # genera y abre en Android Studio
python3 scripts/icons.py   # regenera ícono y pantallas de carga
```

## Cómo está conectado

```
src/
├─ content/            Contenido escrito para esta app (no es texto de los libros)
│  ├─ types.ts         Esquema único de lecciones y ejercicios
│  ├─ efb/f01…f12.ts   English File Beginner, File por File
│  ├─ verbs.ts         Tabla de verbos + conjugador
│  ├─ sounds.ts        Los 44 sonidos con consejos
│  ├─ path/            Camino propio A1 a C2: gramática común y temas por edad
│  ├─ routes/          Primeras 4 unidades de A2 a C2
│  ├─ placement.ts     Banco de la prueba de nivel
│  ├─ listening.ts     Conversaciones por nivel
│  ├─ jobs.ts          Inglés por rubro y entrevistas por nivel
│  ├─ scenes.ts        Escenas ilustradas
│  ├─ exams.ts         Formatos Cambridge, consignas de writing y oral
│  └─ glossary.ts      Índice de todas las palabras del curso
├─ lib/
│  ├─ store.ts         Progreso, puntos, repaso, errores, ajustes (copia local)
│  ├─ account.ts       Cuenta y sincronización con Firestore
│  ├─ merge.ts         Une el progreso del dispositivo y el de la cuenta
│  ├─ age.ts           Edad y plan: chicos, adolescentes, adultos
│  ├─ tutorBot.ts      Tutor propio: charla y corrige sin descargas
│  ├─ db.ts            PDFs, texto por página, cursos y cuentos (IndexedDB)
│  ├─ courses.ts       Curso activo, biblioteca y avance por lección
│  ├─ exercises.ts     Arma sesiones, tests y entrenamientos
│  ├─ text.ts          Corrección de respuestas
│  ├─ speech.ts        Voz y reconocimiento (Web Speech API)
│  ├─ srs.ts           Repetición espaciada
│  ├─ writingCheck.ts  Detector local de errores típicos
│  ├─ dictionary.ts    Glosario + dictionaryapi.dev + MyMemory
│  ├─ placement.ts     Lógica adaptativa de la prueba de nivel
│  ├─ localai.ts       IA local con WebLLM (sin claves)
│  └─ ai.ts            Descarga y estado de la IA opcional
├─ importer/           De PDF a curso
│  ├─ pdf.ts           Abre, dibuja y lee la capa de texto
│  ├─ ocr.ts           OCR local con Tesseract
│  ├─ layout.ts        Agrupa líneas en bloques y descarta ruido
│  ├─ structure.ts     Detecta tipo de libro, unidades y capítulos
│  └─ build.ts         Arma las lecciones, con o sin IA
├─ components/         Reproductor de ejercicios, editor de writing, visor de página
└─ pages/              Una pantalla por archivo
```

### Qué pasa al subir un PDF

1. `Import.tsx` abre el archivo y adivina si es Student's Book, Workbook o cuento.
2. Si es **English File Beginner**, lo vincula con el curso incluido: cada lección abre
   sus páginas exactas.
3. Si es un **cuento**, lee todas las páginas, detecta capítulos y crea la sección en
   Biblioteca, con audio y palabras tocables sobre la página real.
4. Si es un **libro nuevo**, lee todas las páginas, detecta unidades, te muestra la
   cobertura, pregunta qué unidades no vas a ver y arma el curso.

Para actualizar el curso incluido, editá `src/content/efb/`. `npm test` avisa si falta una
lección, una página del libro o si un ejercicio está mal formado.

## Inteligencia artificial

| Motor | Para qué | Costo |
| --- | --- | --- |
| Tutor propio | Conversa y corrige desde el primer segundo, sin descargar nada | Gratis |
| IA local (WebLLM) | Mejora el tutor. En la compu se descarga sola; en el teléfono se ofrece con un botón | Gratis, de 400 MB a 1 GB, necesita WebGPU |

## Derechos de autor

Este repo no incluye texto de los libros. Los PDFs quedan en el dispositivo donde los
subas y no se comparten. No subas los PDFs al repositorio.
