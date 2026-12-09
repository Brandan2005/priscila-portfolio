import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ListChecks, Pause, Play } from 'lucide-react'
import { Back, Section, Say } from '@/components/ui'
import { useSheet } from '@/lib/sheet'
import { PageView } from '@/components/PageView'
import { Player } from '@/components/Player'
import type { Exercise } from '@/content/types'
import { getBlob, getPage, listStories, type PageText, type Story } from '@/lib/db'
import { sayAsync, stopSpeech } from '@/lib/speech'
import { useApp } from '@/lib/store'
import { sample } from '@/lib/text'
import { openPdf, type Pdf } from '@/importer/pdf'
import { exercisesFrom, extractSentences } from '@/importer/build'

const narrative = (p?: PageText) => (p?.blocks ?? []).map((b, i) => ({ b, i })).filter(({ b }) => !b.aside && /[a-z]{2,}/.test(b.text) && b.words.length >= 2)

export default function StoryPage() {
  const { id = '' } = useParams()
  const [story, setStory] = useState<Story>()
  const [doc, setDoc] = useState<Pdf>()
  const [ch, setCh] = useState(0)
  const [n, setN] = useState(1)
  const [text, setText] = useState<PageText>()
  const [active, setActive] = useState<number>()
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(0.85)
  const [quiz, setQuiz] = useState<Exercise[]>()
  const [tab, setTab] = useState<'read' | 'words'>('read')
  const [note, setNote] = useState<string>()
  const stop = useRef(false)
  const addCards = useApp((s) => s.addCards)
  const open = useSheet((s) => s.open)

  useEffect(() => {
    void (async () => {
      const s = (await listStories()).find((x) => x.id === id)
      if (!s) return
      setStory(s)
      setN(s.chapters[0]?.from ?? 1)
      const blob = await getBlob(s.bookId)
      if (blob) setDoc(await openPdf(blob))
    })()
    return () => {
      stop.current = true
      stopSpeech()
    }
  }, [id])

  useEffect(() => {
    if (story) void getPage(story.bookId, n).then(setText)
  }, [story, n])

  const chapter = story?.chapters[ch]
  const blocks = useMemo(() => narrative(text), [text])

  const pause = () => {
    stop.current = true
    stopSpeech()
    setPlaying(false)
    setActive(undefined)
  }

  /** Lee desde esta página hasta el final del capítulo. */
  const play = async () => {
    if (!story || !chapter) return
    stop.current = false
    setPlaying(true)
    for (let p = n; p <= chapter.to && !stop.current; p++) {
      if (p !== n) setN(p)
      const page = await getPage(story.bookId, p)
      if (p !== n) setText(page)
      if (page?.clean) {
        for (const line of page.clean.split(/\n+/)) {
          if (stop.current) break
          await sayAsync(line, { rate })
        }
        continue
      }
      for (const { b, i } of narrative(page)) {
        if (stop.current) break
        setActive(i)
        await sayAsync(b.text.replace(/\n/g, ' '), { rate })
      }
    }
    setActive(undefined)
    setPlaying(false)
  }

  const startQuiz = async () => {
    if (!story || !chapter) return
    const texts: string[] = []
    for (let p = chapter.from; p <= chapter.to; p++) {
      const pg = await getPage(story.bookId, p)
      texts.push(pg?.clean ?? narrative(pg).map(({ b }) => b.text.replace(/\n/g, ' ')).join('\n'))
    }
    const sentences = extractSentences(texts.join('\n'), 20)
    const words = story.glossary.filter((g) => g.es).map((g) => ({ w: g.w, es: g.es }))
    const items = sample(exercisesFrom(sentences, words).filter((e) => e.t !== 'speak'), 10)
    if (items.length < 3) setNote('No encontré suficientes oraciones limpias en este capítulo para armar el ejercicio.')
    else setQuiz(items)
  }

  if (!story) return <div className="page empty">Buscando el cuento…</div>
  if (quiz) return <Player items={quiz} lessonId={story.id} onExit={() => setQuiz(undefined)} onDone={() => setQuiz(undefined)} />

  const goChapter = (i: number) => {
    pause()
    setCh(i)
    setN(story.chapters[i]!.from)
  }
  const inChapter = chapter ? `${n - chapter.from + 1} de ${chapter.to - chapter.from + 1}` : ''
  return (
    <div className="page wide">
      <Back to="/biblioteca" label="Biblioteca" />
      <h1>{story.title}</h1>
      <div className="tabs">
        <button className={`tab ${tab === 'read' ? 'on' : ''}`} onClick={() => setTab('read')}>Leer y escuchar</button>
        <button className={`tab ${tab === 'words' ? 'on' : ''}`} onClick={() => setTab('words')}>Palabras ({story.glossary.length})</button>
      </div>
      {tab === 'words' ? (
        <Section title="Glosario del libro" right={<button className="btn alt sm" onClick={() => { const c = addCards(story.glossary.filter((g) => g.es).map((g) => ({ w: g.w, es: g.es })), story.id); setNote(`${c} palabras sumadas a tu repaso.`) }}>Sumar al repaso</button>}>
          {note && <div className="note green">{note}</div>}
          <p className="small muted">Las definiciones en inglés salen del escaneo y pueden tener errores de lectura. Tocá una palabra para ver su traducción.</p>
          <div className="card flat">
            {story.glossary.map((g) => (
              <div key={g.w} className="line" style={{ cursor: 'pointer' }} onClick={() => open(g.w)}>
                <Say text={g.w} sm />
                <div className="grow"><b>{g.w}</b>{g.es && <span className="muted"> · {g.es}</span>}<div className="small muted">{g.def}</div></div>
              </div>
            ))}
          </div>
        </Section>
      ) : (
        <>
          <div className="tabs">
            {story.chapters.map((c, i) => (
              <button key={c.title} className={`chip ${i === ch ? 'sun' : ''}`} onClick={() => goChapter(i)}>{c.title}</button>
            ))}
          </div>
          {note && <div className="note">{note}</div>}
          <p className="small muted">Tocá cualquier palabra de la página para escucharla y ver qué significa.</p>
          <PageView doc={doc} n={n} text={text} active={active} />
          {text?.clean && <div className="card flat" style={{ whiteSpace: 'pre-wrap' }}>{text.clean}</div>}
          <div className="reader-bar">
            <button className="icon-btn" aria-label={playing ? 'Pausar' : 'Reproducir'} onClick={() => (playing ? pause() : void play())}>
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button className="icon-btn" disabled={!chapter || n <= chapter.from} aria-label="Página anterior" onClick={() => { pause(); setN(n - 1) }}><ChevronLeft size={20} /></button>
            <span className="small">Página {inChapter}</span>
            <button className="icon-btn" disabled={!chapter || n >= chapter.to} aria-label="Página siguiente" onClick={() => { pause(); setN(n + 1) }}><ChevronRight size={20} /></button>
            <select aria-label="Velocidad" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
              {[0.6, 0.75, 0.85, 1].map((r) => <option key={r} value={r}>{r}×</option>)}
            </select>
            <span className="grow" />
            <button className="icon-btn" aria-label="Ejercicios del capítulo" title="Ejercicios del capítulo" onClick={() => void startQuiz()}><ListChecks size={20} /></button>
          </div>
          {blocks.length === 0 && text && <p className="small muted">No encontré texto narrativo en esta página.</p>}
        </>
      )}
    </div>
  )
}
