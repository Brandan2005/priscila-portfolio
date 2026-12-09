# IAs y motores abiertos para PMB English

Criterio: que sean gratis, que puedan correr en el dispositivo y que su licencia permita vender.
Cada uno se prueba con material real antes de entrar a la app.

| Necesidad | Candidato | Licencia | Estado |
| --- | --- | --- | --- |
| Corregir textos | Harper (Automattic) | Apache 2.0 | **Integrado.** Se baja al pedir una corrección, unos 20 MB |
| Leer libros | Tesseract.js con más resolución | Apache 2.0 | **Mejorado.** Kidnap: de 91,0% a 94,3% de palabras |
| Leer libros | Doble pasada con contraste | Apache 2.0 | Descartada: 94,8% con casi el doble de tiempo |
| Leer libros | PaddleOCR (`ppu-paddle-ocr`) | MIT | Por probar. `@gutenye/ocr-browser` se descartó: no compila con esta app |
| Entender textos | Modelos en WebLLM (Qwen, Llama) | Revisar por modelo | Integrado como opción. Los chicos fallan al corregir |
| Voz clara | Kokoro (`kokoro-js`) | Apache, con eSpeak NG adentro | Falta autorización y revisar licencia |
| Oír al alumno | Whisper en el navegador | MIT | Por probar. No existe un puntaje de pronunciación listo |
| Traducir frases | Bergamot (Mozilla) | MPL 2.0 | Por probar. No hay paquete npm directo |

La medición de OCR compara contra el reconocimiento de Apple en 8 páginas de Kidnap. Es una referencia, no la verdad exacta.

**Límite real:** en un teléfono los modelos que entran son chicos. Para que una IA entienda un libro entero hace falta un modelo grande, en un servidor propio, con costo y revisión legal.
