/* OCR local con Tesseract: corre en el navegador, sin enviar páginas a ningún servidor.
   La primera vez descarga el modelo de inglés (unos 10 MB) y después queda en caché. */
import { createWorker, PSM, type Worker } from 'tesseract.js'
import { getPage, putPage, type PageText } from '@/lib/db'
import { clusterLines, isRealLine, markAsides, type OcrLine } from './layout'
import { orderBlocks, renderPage, textLayer, type Pdf } from './pdf'

let worker: Promise<Worker> | undefined

// PSM 11 (texto disperso): encuentra los globos y recuadros en páginas con ilustraciones.
const getWorker = () =>
  (worker ??= createWorker('eng', 1, {
    workerPath: '/tesseract/worker.min.js',
    corePath: '/tesseract',
    langPath: '/tesseract',
    gzip: false,
    workerBlobURL: false,
    errorHandler: (e: unknown) => {
      console.error('OCR', e)
      worker = undefined
    },
  }).then(async (w) => {
    await w.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT, user_defined_dpi: '300' })
    return w
  }))

export async function stopOcr() {
  const w = await worker
  worker = undefined
  await w?.terminate()
}

interface TWord { text: string; confidence: number; bbox: { x0: number; y0: number; x1: number; y1: number } }
interface TLine { words: TWord[] }
interface TPara { lines: TLine[] }
interface TBlock { paragraphs: TPara[] }

async function readLines(canvas: HTMLCanvasElement): Promise<OcrLine[]> {
  const w = await getWorker()
  const { data } = await w.recognize(canvas, {}, { blocks: true, text: true })
  const W = canvas.width
  const H = canvas.height
  const lines: OcrLine[] = []
  for (const tb of (data.blocks ?? []) as unknown as TBlock[]) {
    for (const para of tb.paragraphs) {
      for (const line of para.lines) {
        const ws = line.words.filter((x) => x.text.trim())
        if (!ws.length) continue
        lines.push({
          conf: ws.reduce((s, x) => s + x.confidence, 0) / ws.length,
          words: ws.map((x) => ({
            t: x.text,
            x: x.bbox.x0 / W,
            y: x.bbox.y0 / H,
            w: (x.bbox.x1 - x.bbox.x0) / W,
            h: (x.bbox.y1 - x.bbox.y0) / H,
          })),
        })
      }
    }
  }
  return lines
}

export async function ocrCanvas(canvas: HTMLCanvasElement): Promise<PageText> {
  const lines = (await readLines(canvas)).filter(isRealLine)
  const aspect = canvas.width / canvas.height
  const blocks = orderBlocks(markAsides(clusterLines(lines), aspect), aspect)
  return { text: blocks.map((b) => b.text).join('\n'), blocks, source: 'ocr' }
}

/** Devuelve el texto de una página: guardado, capa de texto, o OCR. */
export async function readPage(bookId: string, doc: Pdf, n: number): Promise<PageText> {
  const saved = await getPage(bookId, n)
  if (saved) return saved
  let p = await textLayer(doc, n)
  if (!p) {
    const page = await doc.getPage(n)
    const base = page.getViewport({ scale: 1 })
    // Más resolución lee mejor títulos decorativos y texto chico. Medido en un cuento: de 91% a 95%.
    // En libros largos se usa un poco menos, para no tardar demasiado en el teléfono.
    const width = doc.numPages <= 60 ? 2800 : 2400
    const canvas = await renderPage(doc, n, Math.max(width, base.width * 1.8), undefined, true)
    p = await Promise.race([
      ocrCanvas(canvas),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error(`La lectura de la página ${n} no respondió. Volvé a intentarlo.`)), 200_000)),
    ])
  }
  await putPage(bookId, n, p)
  return p
}

export async function readAll(
  bookId: string,
  doc: Pdf,
  onProgress: (done: number, total: number) => void,
  shouldStop: () => boolean = () => false,
): Promise<number> {
  const total = doc.numPages
  let done = 0
  for (let n = 1; n <= total; n++) {
    if (shouldStop()) break
    await readPage(bookId, doc, n)
    done = n
    onProgress(n, total)
  }
  return done
}
