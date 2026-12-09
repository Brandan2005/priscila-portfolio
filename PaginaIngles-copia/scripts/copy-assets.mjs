// Copia el motor de OCR a public/ para no depender de CDNs: más privado, más seguro y funciona sin conexión.
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'

const out = 'public/tesseract'
mkdirSync(out, { recursive: true })
cpSync('node_modules/tesseract.js/dist/worker.min.js', `${out}/worker.min.js`)
for (const f of readdirSync('node_modules/tesseract.js-core')) {
  if (/lstm\.wasm\.js$/.test(f)) cpSync(`node_modules/tesseract.js-core/${f}`, `${out}/${f}`)
}
// Sin comprimir: el empaquetador de Android le quita la extensión .gz a los archivos.
writeFileSync(`${out}/eng.traineddata`, gunzipSync(readFileSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz')))
