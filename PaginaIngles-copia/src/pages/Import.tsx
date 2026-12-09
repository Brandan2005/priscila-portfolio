import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, FileUp } from 'lucide-react'
import { Back, Bar } from '@/components/ui'
import { BookNote } from '@/components/BookNote'
import { bookKey, courseIdOf, scopeCourse, stepsDone } from '@/lib/bookKey'
import { useLibrary } from '@/lib/courses'
import { getPage, putBlob, saveBook, saveCourse, saveStory, setLink, type BookKind, type BookMeta } from '@/lib/db'
import { useApp } from '@/lib/store'
import { openPdf, outlineOf, type Pdf } from '@/importer/pdf'
import { readAll, readPage } from '@/importer/ocr'
import { buildCourse, extractVocab } from '@/importer/build'
import { glossary as knownWords } from '@/content/glossary'
import { coverage, guessKind, isEnglishFileBeginner, mapWorkbook, parseGlossary, planEven, planFromOutline, planFromText, planStory, type BookPlan } from '@/importer/structure'
import { localLookup } from '@/lib/dictionary'

interface Pending {
  file: File
  id: string
  doc: Pdf
  key: string
  kind: BookKind
  pages: number
  title: string
  outline: { title: string; page: number }[]
  efb: boolean
  generic: boolean
}

const KINDS: [BookKind, string][] = [['sb', "Student's Book"], ['wb', 'Workbook'], ['reader', 'Cuento o lectura'], ['other', 'Otro libro']]

async function inspect(file: File): Promise<Pending> {
  const key = await bookKey(file)
  const id = `b${key}`
  const doc = await openPdf(file)
  const outline = await outlineOf(doc)
  // Solo para reconocer el libro: si el OCR no responde, sigue por el nombre del archivo.
  const first = await Promise.race([
    readPage(id, doc, 1).catch(() => ({ text: '' })),
    new Promise<{ text: string }>((res) => setTimeout(() => res({ text: '' }), 30_000)),
  ])
  const kind = guessKind(file.name, doc.numPages, first.text, outline)
  const clean = file.name.replace(/\.pdf$/i, '').replace(/\s*[-–]\s*SB\s*$/i, " – Student's Book").replace(/\s*[-–]\s*WB\s*$/i, ' – Workbook').trim()
  return { file, id, key, doc, kind, pages: doc.numPages, title: clean, outline, efb: import.meta.env.VITE_PERSONAL === '1' && isEnglishFileBeginner(file.name, first.text, outline), generic: false }
}

async function allTexts(id: string, pages: number) {
  const out: string[] = []
  for (let n = 1; n <= pages; n++) out.push((await getPage(id, n))?.text ?? '')
  return out
}

/** Crea la sección de cuento: capítulos y glosario. */
async function makeStory(p: Pending, onLabel: (s: string) => void) {
  const texts = await allTexts(p.id, p.pages)
  const plan = planStory(p.file.name, texts)
  onLabel('Armando capítulos y glosario…')
  const asideLines: { line: string; page: number }[] = []
  for (let n = 1; n <= p.pages; n++) {
    const page = await getPage(p.id, n)
    // Solo el pie de las páginas de historia: ahí está el glosario.
    if (plan.chapters.some((c) => n >= c.from && n <= c.to)) for (const b of page?.blocks ?? []) if (b.aside && b.y > 0.7) asideLines.push({ line: b.text, page: n })
  }
  const glossaryRows = asideLines.flatMap(({ line, page }) => parseGlossary(line.split('\n')).map((g) => ({ ...g, page })))
  const seen = new Set<string>()
  const notes = glossaryRows
    .filter((g) => !seen.has(g.w) && seen.add(g.w))
    .map((g) => ({ w: g.w, def: g.def, page: g.page, es: localLookup(g.w)?.es ?? '' }))
  // Además de las notas al pie, todas las palabras de la historia que el curso conoce.
  const story: string[] = []
  for (const c of plan.chapters)
    for (let n = c.from; n <= c.to; n++) story.push(((await getPage(p.id, n))?.blocks ?? []).filter((b) => !b.aside).map((b) => b.text).join(' '))
  const rest = extractVocab(story.join(' '), knownWords(), 160)
    .filter((w) => !seen.has(w.w.toLowerCase()))
    .map((w) => ({ w: w.w.replace(/^(a|an|the)\s+/i, ''), es: w.es }))
  const glossary = [...notes, ...rest]
  await saveStory({ id: `s${p.id}`, bookId: p.id, title: plan.title, chapters: plan.chapters, glossary, addedAt: Date.now() })
  return plan
}

export default function ImportPage() {
  const nav = useNavigate()
  const refresh = useLibrary((s) => s.refresh)
  const skippedSet = useApp((s) => s.setSkipped)
  const setCourse = useApp((s) => s.setCourse)
  const [list, setList] = useState<Pending[]>([])
  const [stage, setStage] = useState<'pick' | 'work' | 'plan' | 'done'>('pick')
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState<string>()
  const [prog, setProg] = useState({ done: 0, total: 1, label: '' })
  const [err, setErr] = useState<string>()
  const [plan, setPlan] = useState<BookPlan>()
  const [skip, setSkip] = useState<number[]>([])
  const [level, setLevel] = useState('Elementary')
  const [cefr, setCefr] = useState('A2')
  const [log, setLog] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)
  const known = useApp((s) => s.myBooks)
  const stop = useRef(false)

  const add = useCallback(async (files: FileList | File[]) => {
    setErr(undefined)
    setBusy('Leyendo el PDF…')
    try {
      for (const f of Array.from(files)) {
        if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) throw new Error(`${f.name} no es un PDF.`)
        const p = await inspect(f)
        setList((l) => [...l, p])
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'No pude abrir el archivo.')
    }
    setBusy(undefined)
  }, [])

  useEffect(() => {
    const w = window as unknown as { __importFiles?: (f: File[]) => Promise<void> }
    if (import.meta.env.DEV) w.__importFiles = add
  }, [add])

  const edit = (i: number, patch: Partial<Pending>) => setList((l) => l.map((p, k) => (k === i ? { ...p, ...patch } : p)))

  const run = async () => {
    setStage('work')
    setErr(undefined)
    stop.current = false
    // Evita que el celular apague la pantalla durante un libro largo.
    void navigator.wakeLock?.request('screen').catch(() => {})
    const notes: string[] = []
    try {
      const needsPlan: Pending[] = []
      for (const p of list) {
        const meta: BookMeta = { id: p.id, name: p.file.name, kind: p.kind, pages: p.pages, size: p.file.size, addedAt: Date.now(), title: p.title, ocrDone: 0, outline: p.outline }
        setProg({ done: 0, total: 1, label: `Guardando ${p.title}…` })
        await putBlob(p.id, p.file)
        await saveBook(meta)
        if (p.kind === 'reader') {
          await readAll(p.id, p.doc, (done, total) => setProg({ done, total, label: `Leyendo ${p.title}: página ${done} de ${total}` }), () => stop.current)
          const s = await makeStory(p, (label) => setProg((x) => ({ ...x, label })))
          useApp.getState().addMyBook(p.key, { title: s.title, file: p.file.name, number: 0, kind: 'story', at: Date.now() })
          notes.push(`${s.title}: ${s.chapters.length} capítulos en Biblioteca › Cuentos.`)
        } else if (p.efb && !p.generic) {
          if (p.kind === 'sb' || p.kind === 'wb') {
            await setLink('efb', p.kind, p.id)
            useApp.getState().setProfile({ books: true })
          }
          notes.push(`${p.title}: lo reconocí y lo vinculé con el curso, lección por lección.`)
        } else {
          needsPlan.push(p)
        }
      }
      if (needsPlan.length) {
        const main = needsPlan.find((p) => p.kind === 'sb' || p.kind === 'other') ?? needsPlan[0]!
        for (const p of needsPlan) {
          await readAll(p.id, p.doc, (done, total) => setProg({ done, total, label: `Leyendo ${p.title}: página ${done} de ${total}` }), () => stop.current)
        }
        const texts = await allTexts(main.id, main.pages)
        setPlan(planFromOutline(main.title, main.outline, main.pages) ?? planFromText(main.title, texts) ?? planEven(main.title, main.pages))
        setLog(notes)
        setStage('plan')
      } else {
        setLog(notes)
        await refresh()
        setStage('done')
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Algo falló al procesar el libro.')
      setStage('pick')
    }
  }

  const build = async () => {
    if (!plan) return
    setStage('work')
    try {
      const main = list.find((p) => (p.kind === 'sb' || p.kind === 'other') && (!p.efb || p.generic)) ?? list[0]!
      const wb = list.find((p) => p.kind === 'wb' && (!p.efb || p.generic))
      const texts = await allTexts(main.id, main.pages)
      const wbTexts = wb ? await allTexts(wb.id, wb.pages) : undefined
      const id = courseIdOf(main.key)
      const { myBooks, progress, addMyBook } = useApp.getState()
      const number = myBooks[main.key]?.number ?? Math.max(0, ...Object.values(myBooks).map((b) => b.number)) + 1
      const back = stepsDone(main.key, progress)
      const built = await buildCourse({
        id,
        plan,
        texts,
        wbTexts,
        wbMap: wbTexts ? mapWorkbook(plan, wbTexts) : undefined,
        level,
        cefr,
        books: { sb: main.id, wb: wb?.id },
        profile: useApp.getState().profile,
        onProgress: (done, total, label) => setProg({ done, total, label: `Armando ${label}` }),
      })
      // Cada libro subido es un curso numerado, con su archivo como referencia.
      const course = { ...scopeCourse(built, main.key), title: `Curso ${number}`, level: main.title }
      addMyBook(main.key, { title: course.title, file: main.file.name, number, kind: 'course', at: Date.now() })
      await saveCourse(course)
      await setLink(id, 'sb', main.id)
      if (wb) await setLink(id, 'wb', wb.id)
      skippedSet(id, skip.map((n) => `u${n}`))
      setCourse(id)
      await refresh()
      const c = course.coverage!
      setLog((l) => [...l, ...(back ? [`Recuperaste tu avance: ${back} pasos hechos en este libro.`] : []), `${course.title}: ${course.units.length} unidades, ${c.assigned} de ${c.totalPages} páginas asignadas.`, ...c.notes])
      setStage('done')
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'No pude armar el curso.')
      setStage('plan')
    }
  }

  const cov = plan ? coverage(plan, list.find((p) => p.title === plan.title)?.pages ?? 0) : undefined

  return (
    <div className="page">
      <Back to="/biblioteca" label="Biblioteca" />
      <h1>Subir libros</h1>
      <BookNote />
      {err && <div className="note tomato">{err}</div>}

      {stage === 'pick' && (
        <>
          <div
            className={`drop ${over ? 'over' : ''}`}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setOver(true) }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); void add(e.dataTransfer.files) }}
          >
            <FileUp size={32} />
            <p><b>Elegí tus PDFs</b> o arrastralos acá</p>
            <p className="small muted">Student's Book, Workbook y cuentos. La app lo lee entero y arma temas, actividades, resúmenes y parciales.</p>
            <input ref={input} type="file" accept="application/pdf" multiple hidden onChange={(e) => { if (e.target.files) void add(e.target.files); e.target.value = '' }} />
          </div>
          {busy && <p className="muted">{busy}</p>}
          {list.map((p, i) => (
            <div key={p.id} className="card stack">
              <div className="row between">
                <h3>{p.title}</h3>
                <span className="small muted">{p.pages} páginas</span>
              </div>
              {known[p.key] && <div className="note green small"><Check size={14} /> Reconocí este libro: es tu {known[p.key]!.kind === 'story' ? 'cuento' : known[p.key]!.title}. Tu avance se conecta solo.</div>}
              <label className="field">¿Qué es?
                <select className="select" value={p.kind} onChange={(e) => edit(i, { kind: e.target.value as BookKind })}>
                  {KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
              {p.efb && p.kind !== 'reader' && (
                <>
                  <div className="note green small"><Check size={14} /> Reconocí este libro: conecto cada lección con sus páginas.</div>
                  <label className="check-row small"><input type="checkbox" checked={p.generic} onChange={(e) => edit(i, { generic: e.target.checked })} /> Procesarlo igual como libro nuevo</label>
                </>
              )}
              {p.kind === 'reader' && <p className="small muted">Crea una sección de cuento con capítulos, audio y palabras tocables.</p>}
            </div>
          ))}
          {list.length > 0 && <button className="btn" disabled={!!busy} onClick={() => void run()}>Procesar {list.length === 1 ? 'libro' : `${list.length} libros`}</button>}
          <div className="note sky small">
            Los escaneos se leen con OCR dentro de tu navegador, sin mandar las páginas a ningún servidor. Un libro de 130 páginas puede tardar varios minutos: dejá esta pestaña abierta.
          </div>
        </>
      )}

      {stage === 'work' && (
        <div className="card stack">
          <h2>Procesando</h2>
          <Bar value={(prog.done / Math.max(prog.total, 1)) * 100} />
          <p className="muted">{prog.label}</p>
          <button className="btn alt sm" style={{ alignSelf: 'flex-start' }} onClick={() => { stop.current = true }}>Pausar lectura</button>
        </div>
      )}

      {stage === 'plan' && plan && (
        <>
          <div className="card stack">
            <h2>Revisá el plan</h2>
            <p className="small muted">Detecté {plan.units.length} unidades ({plan.method}).</p>
            <label className="field">Nombre del curso<input className="input" value={plan.title} onChange={(e) => setPlan({ ...plan, title: e.target.value })} /></label>
            <div className="grid2">
              <label className="field">Nivel<input className="input" value={level} onChange={(e) => setLevel(e.target.value)} /></label>
              <label className="field">Nivel MCER
                <select className="select" value={cefr} onChange={(e) => setCefr(e.target.value)}>
                  {['A1', 'A2', 'B1', 'B2', 'C1'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
            </div>
            {cov && (
              <div className={`note ${cov.unassigned.length ? '' : 'green'} small`}>
                Cobertura: {cov.assigned} de {cov.totalPages} páginas asignadas.
                {cov.unassigned.length > 0 && ` Sin asignar: ${cov.unassigned.slice(0, 20).join(', ')}${cov.unassigned.length > 20 ? '…' : ''}.`}
              </div>
            )}
          </div>
          <div className="card stack">
            <h2>¿Hay alguna unidad que no vayas a ver?</h2>
            <p className="small muted">Destildala y queda fuera del plan, los repasos y los parciales. Después podés cambiarlo.</p>
            {plan.units.map((u) => (
              <label key={u.n} className="check-row">
                <input type="checkbox" checked={!skip.includes(u.n)} onChange={(e) => setSkip(e.target.checked ? skip.filter((x) => x !== u.n) : [...skip, u.n])} />
                <span className="grow"><b>{u.title}</b> <span className="small muted">{u.lessons.map((l) => l.id).join(', ')} · páginas {u.lessons[0]?.from}–{u.lessons.at(-1)?.to}</span></span>
              </label>
            ))}
          </div>
          <div className="card stack">
            <button className="btn" onClick={() => void build()}>Crear curso</button>
          </div>
        </>
      )}

      {stage === 'done' && (
        <div className="card stack">
          <h2>¡Listo!</h2>
          <ul>{log.map((l) => <li key={l}>{l}</li>)}</ul>
          <div className="row">
            <button className="btn" onClick={() => nav('/curso')}>Ir al curso</button>
            <Link className="btn alt" to="/biblioteca">Ver biblioteca</Link>
          </div>
        </div>
      )}
    </div>
  )
}

