import { useEffect, useState } from 'react'
import { localLookup, lookup } from '@/lib/dictionary'

interface Tip {
  word: string
  es?: string
  x: number
  y: number
}

/** Con el mouse: pasás por una palabra y ves su traducción al instante. */
export function HoverWord() {
  const [tip, setTip] = useState<Tip>()
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const over = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>('.tw, [data-word]')
      clearTimeout(timer)
      if (!el) return setTip(undefined)
      const word = el.dataset.word ?? el.textContent?.trim() ?? ''
      const r = el.getBoundingClientRect()
      const base = { word, x: Math.min(r.left + r.width / 2, innerWidth - 90), y: r.top }
      const es = localLookup(word)?.es
      setTip({ ...base, es })
      if (!es) {
        timer = setTimeout(() => {
          void lookup(word).then((x) => setTip((t) => (t?.word === word ? { ...t, es: x.es } : t)))
        }, 350)
      }
    }
    document.addEventListener('mouseover', over)
    return () => {
      document.removeEventListener('mouseover', over)
      clearTimeout(timer)
    }
  }, [])
  if (!tip) return null
  return (
    <div className="hover-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
      {tip.es ?? 'Buscando…'}
    </div>
  )
}
