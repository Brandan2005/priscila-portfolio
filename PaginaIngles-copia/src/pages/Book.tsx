import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ScanText } from 'lucide-react'
import { Back } from '@/components/ui'
import { PageView } from '@/components/PageView'
import { getBlob, getPage, listBooks, type BookMeta, type PageText } from '@/lib/db'
import { readPage } from '@/importer/ocr'
import { openPdf, type Pdf } from '@/importer/pdf'

export default function BookPage() {
  const { id = '', page = '1' } = useParams()
  const n = Number(page) || 1
  const nav = useNavigate()
  const [doc, setDoc] = useState<Pdf>()
  const [meta, setMeta] = useState<BookMeta>()
  const [loaded, setLoaded] = useState<{ n: number; text?: PageText }>()
  const text = loaded?.n === n ? loaded.text : undefined
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  useEffect(() => {
    let live = true
    void (async () => {
      const books = await listBooks()
      const b = books.find((x) => x.id === id)
      if (!b) return setErr('No encontré ese libro en este dispositivo.')
      setMeta(b)
      const blob = await getBlob(id)
      if (!blob) return setErr('El archivo ya no está guardado. Volvé a subirlo.')
      const d = await openPdf(blob)
      if (live) setDoc(d)
      return undefined
    })()
    return () => {
      live = false
    }
  }, [id])
  useEffect(() => {
    void getPage(id, n).then((t) => setLoaded({ n, text: t }))
  }, [id, n])
  const go = (p: number) => nav(`/libro/${id}/${p}`, { replace: true })
  const scan = async () => {
    if (!doc) return
    setBusy(true)
    try {
      setLoaded({ n, text: await readPage(id, doc, n) })
    } catch {
      setErr('No pude leer esta página.')
    }
    setBusy(false)
  }
  const section = meta?.outline?.filter((o) => o.page <= n).at(-1)
  return (
    <div className="page wide">
      <Back label="Volver" />
      <div className="row between">
        <div>
          <h2>{meta?.title}</h2>
          {section && <span className="small muted">{section.title}</span>}
        </div>
        <div className="row">
          <button className="icon-btn" disabled={n <= 1} onClick={() => go(n - 1)} aria-label="Página anterior"><ChevronLeft size={20} /></button>
          <span className="small">{n} / {meta?.pages ?? '…'}</span>
          <button className="icon-btn" disabled={!!meta && n >= meta.pages} onClick={() => go(n + 1)} aria-label="Página siguiente"><ChevronRight size={20} /></button>
        </div>
      </div>
      {err && <div className="note tomato">{err}</div>}
      {!text && (
        <button className="btn alt sm" style={{ alignSelf: 'flex-start' }} disabled={busy || !doc} onClick={() => void scan()}>
          <ScanText size={16} /> {busy ? 'Leyendo la página…' : 'Activar palabras tocables en esta página'}
        </button>
      )}
      <PageView doc={doc} n={n} text={text} />
    </div>
  )
}
