import { useEffect, useRef, useState } from 'react'
import { useSheet } from '@/lib/sheet'
import type { PageText } from '@/lib/db'
import { renderPage, type Pdf } from '@/importer/pdf'

/** Página real del PDF con palabras y bloques tocables encima. */
export function PageView({ doc, n, text, active }: { doc?: Pdf; n: number; text?: PageText; active?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const open = useSheet((s) => s.open)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!doc || !ref.current) return
    let live = true
    setReady(false)
    const width = Math.min(1800, (box.current?.clientWidth ?? 900) * (window.devicePixelRatio || 1) * 1.2)
    renderPage(doc, n, width, ref.current).then(() => live && setReady(true)).catch(() => {})
    return () => {
      live = false
    }
  }, [doc, n])
  return (
    <div className="pdf-stage" ref={box}>
      <canvas ref={ref} aria-label={`Página ${n}`} />
      {ready && text?.blocks.map((b, i) => (
        <div key={i}>
          <div className={`ocr-block ${active === i ? 'now' : ''}`} style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }} />
          {b.words.map((w, k) => (
            <span
              key={k}
              className="ocr-word"
              style={{ left: `${w.x * 100}%`, top: `${w.y * 100}%`, width: `${w.w * 100}%`, height: `${w.h * 100}%` }}
              onClick={() => open(w.t.replace(/[^A-Za-z'’-]/g, ''))}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
