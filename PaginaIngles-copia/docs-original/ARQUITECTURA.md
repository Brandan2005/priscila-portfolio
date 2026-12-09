# Arquitectura, datos y carga

## Dónde se guarda cada cosa

| Dato | Dónde | Por qué |
| --- | --- | --- |
| Cuenta (email, contraseña cifrada) | Firebase Authentication | No manejamos contraseñas nosotros |
| Perfil, progreso, palabras, errores, writings | Firestore, en `users/{uid}/data/*` | Para verlo en cualquier dispositivo |
| Copia de trabajo de lo anterior | El dispositivo | La app sigue andando sin internet |
| PDFs y texto de los libros | Solo el dispositivo (IndexedDB) | Copyright, privacidad y costo |
| Modelo de IA descargable | Solo el dispositivo | Es opcional |

El dispositivo guarda al instante y sincroniza por detrás cada pocos segundos, solo lo que cambió.
Si dos dispositivos estudian a la vez, se une todo sin perder avances (`src/lib/merge.ts`).

## Lenguajes y rendimiento

- **TypeScript y React** para toda la interfaz. Un solo código sirve para web, iPhone y Android.
- **Capacitor** la empaqueta como app. Una app 100 % nativa (Swift, Kotlin) mejora algo la fluidez, pero obliga a mantener dos o tres versiones. Hoy no se justifica.
- **WebAssembly** (compilado de C++) ya se usa en lo pesado: leer páginas con OCR y correr la IA.
- **Las animaciones son CSS y SVG:** las acelera el teléfono, pesan pocos KB y no gastan datos.
- **Carga diferida:** el lector de PDF y la IA solo se bajan al usarlos.

Si algún día hiciera falta más fluidez, lo primero es medir en un teléfono barato real.

## Qué pasa si entra mucha gente

| Parte | Cómo aguanta | Qué vigilar |
| --- | --- | --- |
| Web | Firebase Hosting la sirve desde una red global con caché | Casi nada |
| Cursos, escenas, OCR, tutor | Corren en cada dispositivo: más gente no agrega carga al servidor | Nada |
| Cuentas y progreso | Firestore escala solo. Las escrituras se agrupan cada varios segundos | El costo: Firestore cobra por lectura y escritura |

Antes de un lanzamiento grande: activar el plan Blaze con alerta de presupuesto, App Check y límites.
No existe un sistema que nunca se caiga; este diseño hace que, si Firebase falla, la app siga funcionando y sincronice al volver.
