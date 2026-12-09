import { BookNote } from '@/components/BookNote'
import { stepsDone } from '@/lib/bookKey'
import { Link } from 'react-router-dom'
import { BookOpen, FileText, Headphones, Plus, Trash2 } from 'lucide-react'
import { Section } from '@/components/ui'
import { useLibrary } from '@/lib/courses'
import { removeBook, removeCourse, removeStory } from '@/lib/db'
import { useApp } from '@/lib/store'

const KIND = { sb: "Student's Book", wb: 'Workbook', reader: 'Cuento', other: 'Libro' }
const COLOR = { sb: 'var(--tomato)', wb: 'var(--sky)', reader: 'var(--green)', other: 'var(--pine-2)' }

export function LibraryPage() {
  const myBooks = useApp((s) => s.myBooks)
  const progress = useApp((s) => s.progress)
  const { books, stories, courses, links, refresh } = useLibrary()
  const setCourse = useApp((s) => s.setCourse)
  const del = async (id: string, name: string) => {
    if (!window.confirm(`¿Borrar ${name} de este dispositivo?`)) return
    await removeBook(id)
    for (const s of stories.filter((x) => x.bookId === id)) await removeStory(s.id)
    await refresh()
  }
  const sbBook = links.efb?.sb
  const missing = Object.entries(myBooks).filter(([key]) => !books.some((b) => b.id === `b${key}`))
  const efbExtras = courses.find((c) => c.id === 'efb')?.extras ?? []
  return (
    <div className="page">
      <div className="row between">
        <div>
          <h1>Biblioteca</h1>
          <p className="muted">Tus libros quedan guardados solo en este dispositivo.</p>
        </div>
        <Link className="btn" to="/importar"><Plus size={18} /> Subir PDF</Link>
      </div>

      <BookNote />
      {missing.length > 0 && (
        <Section title="Para recuperar en este dispositivo">
          <div className="steps">
            {missing.map(([key, b]) => (
              <Link key={key} to="/importar" className="step">
                <span className="grow"><b>{b.kind === 'story' ? b.file : `${b.title} · ${b.file}`}</b><br /><span className="small muted">{b.kind === 'course' ? `${stepsDone(key, progress)} pasos hechos. ` : ''}Subí el mismo archivo y seguís donde estabas.</span></span>
                <span className="chip sky">Subir</span>
              </Link>
            ))}
          </div>
        </Section>
      )}
      <Section title="Cuentos">
        {stories.length === 0 ? (
          <div className="card empty">Subí un cuento en PDF y aparece acá con audio y palabras tocables.</div>
        ) : (
          <div className="grid2">
            {stories.map((s) => (
              <Link key={s.id} to={`/cuento/${s.id}`} className="card book-tile">
                <span className="book-spine" style={{ background: COLOR.reader }}><Headphones size={20} /></span>
                <span className="grow"><h3>{s.title}</h3><span className="small muted">{s.chapters.length} capítulos · {s.glossary.length} palabras</span></span>
              </Link>
            ))}
          </div>
        )}
      </Section>

      <Section title="Libros">
        {books.filter((b) => b.kind !== 'reader').length === 0 ? (
          <div className="card empty">Todavía no subiste libros. Subí tu PDF y armamos un curso con él.</div>
        ) : (
          <div className="stack">
            {books.filter((b) => b.kind !== 'reader').map((b) => (
              <div key={b.id} className="card row nowrap">
                <Link to={`/libro/${b.id}/1`} className="book-tile grow">
                  <span className="book-spine" style={{ background: COLOR[b.kind] }}>{b.kind === 'wb' ? <FileText size={20} /> : <BookOpen size={20} />}</span>
                  <span className="grow"><h3>{b.title}</h3><span className="small muted">{KIND[b.kind]} · {b.pages} páginas</span></span>
                </Link>
                <button className="icon-btn plain" onClick={() => void del(b.id, b.title)} aria-label={`Borrar ${b.title}`}><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
        )}
      </Section>

      {sbBook && (
        <Section title="Secciones del libro">
          <div className="row">
            {efbExtras.map((e) => <Link key={e.title} className="chip" to={`/libro/${sbBook}/${e.from}`}>{e.title}</Link>)}
          </div>
        </Section>
      )}

      {courses.length > 1 && (
        <Section title="Cursos creados">
          {courses.filter((c) => c.source === 'import').map((c) => (
            <div key={c.id} className="card stack">
              <div className="row between">
                <h3>{c.title}</h3>
                <div className="row">
                  <Link className="btn sm" to="/curso" onClick={() => setCourse(c.id)}>Abrir</Link>
                  <button className="icon-btn plain" aria-label={`Borrar ${c.title}`} onClick={() => { if (window.confirm(`¿Borrar el curso ${c.title}?`)) { setCourse('efb'); void removeCourse(c.id).then(refresh) } }}><Trash2 size={18} /></button>
                </div>
              </div>
              {c.coverage && (
                <p className="small muted">
                  {c.units.length} unidades · {c.coverage.assigned} de {c.coverage.totalPages} páginas asignadas · {c.coverage.method}
                </p>
              )}
              {c.coverage?.notes.map((n) => <p key={n} className="small muted">{n}</p>)}
            </div>
          ))}
        </Section>
      )}
    </div>
  )
}
