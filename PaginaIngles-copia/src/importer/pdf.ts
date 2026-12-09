import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { OcrBlock, PageText } from '@/lib/db'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export type Pdf = pdfjs.PDFDocumentProxy

const MAX_PDF = 300 * 1024 * 1024

export async function openPdf(blob: Blob): Promise<Pdf> {
  if (blob.size > MAX_PDF) throw new Error('El PDF supera los 300 MB.')
  // Los PDF son archivos no confiables: sin formularios XFA dinámicos.
  return pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), enableXfa: false }).promise
}

export async function outlineOf(doc: Pdf): Promise<{ title: string; page: number }[]> {
  const items = await doc.getOutline()
  if (!items) return []
  const out: { title: string; page: number }[] = []
  const walk = async (list: NonNullable<typeof items>) => {
    for (const it of list) {
      try {
        const dest = typeof it.dest === 'string' ? await doc.getDestination(it.dest) : it.dest
        const ref = dest?.[0]
        if (ref && typeof ref === 'object') out.push({ title: it.title.trim(), page: (await doc.getPageIndex(ref)) + 1 })
      } catch {
        /* entrada rota */
      }
      if (it.items?.length) await walk(it.items)
    }
  }
  await walk(items)
  return out.sort((a, b) => a.page - b.page)
}

/** Dibuja una página. width = ancho deseado en píxeles. */
export async function renderPage(doc: Pdf, n: number, width: number, canvas = document.createElement('canvas'), background = false): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(n)
  const base = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: width / base.width })
  canvas.width = Math.floor(viewport.width)
  canvas.height = Math.floor(viewport.height)
  // 'print' no depende de requestAnimationFrame: sigue funcionando con la pestaña en segundo plano.
  await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport, intent: background ? 'print' : 'display' }).promise
  return canvas
}

/** Lee la capa de texto si existe. Devuelve undefined si la página es un escaneo. */
export async function textLayer(doc: Pdf, n: number): Promise<PageText | undefined> {
  const page = await doc.getPage(n)
  const vp = page.getViewport({ scale: 1 })
  const content = await page.getTextContent()
  const items = content.items.filter((i): i is Extract<typeof i, { str: string }> => 'str' in i && !!i.str.trim())
  const text = items.map((i) => i.str).join(' ')
  if (text.replace(/\s/g, '').length < 60) return undefined
  const lines = new Map<number, OcrBlock>()
  for (const i of items) {
    const x = i.transform[4] / vp.width
    const y = 1 - i.transform[5] / vp.height
    const key = Math.round(y * 120)
    const h = (i.height || 12) / vp.height
    const w = i.width / vp.width
    const b = lines.get(key) ?? { text: '', x, y: y - h, w: 0, h, words: [] }
    b.text = `${b.text} ${i.str}`.trim()
    b.w = Math.max(b.w, x + w - b.x)
    let cx = x
    const unit = w / Math.max(i.str.length, 1)
    for (const t of i.str.split(/(\s+)/)) {
      if (t.trim()) b.words.push({ t, x: cx, y: y - h, w: unit * t.length, h })
      cx += unit * t.length
    }
    lines.set(key, b)
  }
  return { text, blocks: orderBlocks([...lines.values()], vp.width / vp.height), source: 'layer' }
}

/** Orden de lectura: páginas dobles por mitades, y de arriba hacia abajo. */
export function orderBlocks(blocks: OcrBlock[], aspect: number): OcrBlock[] {
  const spread = aspect > 1.15
  const side = (b: OcrBlock) => (spread && b.x + b.w / 2 > 0.5 ? 1 : 0)
  return [...blocks].sort((a, b) => side(a) - side(b) || Math.round(a.y * 30) - Math.round(b.y * 30) || a.x - b.x)
}
