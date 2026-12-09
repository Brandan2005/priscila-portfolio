/* Almacenamiento grande en IndexedDB: PDFs, texto por página, cursos importados
   y cuentos. Nada de esto sale del dispositivo. */
import { createStore, del, get, keys, set } from 'idb-keyval'
import type { Course } from '@/content/types'

const blobs = createStore('pap-blobs', 'files')
const pages = createStore('pap-pages', 'pages')
const data = createStore('pap-data', 'data')

export type BookKind = 'sb' | 'wb' | 'reader' | 'other'

export interface BookMeta {
  id: string
  name: string
  kind: BookKind
  pages: number
  size: number
  addedAt: number
  title: string
  courseId?: string
  ocrDone: number
  outline?: { title: string; page: number }[]
}

export interface OcrWord {
  t: string
  x: number
  y: number
  w: number
  h: number
}

export interface OcrBlock {
  text: string
  x: number
  y: number
  w: number
  h: number
  words: OcrWord[]
  /** bloque que no es parte de la narración (glosario, encabezado…) */
  aside?: boolean
}

export interface PageText {
  text: string
  blocks: OcrBlock[]
  source: 'layer' | 'ocr' | 'ai'
  /** transcripción limpia, si se corrigió a mano o con IA */
  clean?: string
}

export interface StoryChapter {
  title: string
  from: number
  to: number
}

export interface Story {
  id: string
  bookId: string
  title: string
  chapters: StoryChapter[]
  glossary: { w: string; es: string; def?: string; page?: number }[]
  addedAt: number
}

export const putBlob = (id: string, file: Blob) => set(id, file, blobs)
export const getBlob = (id: string) => get<Blob>(id, blobs)
export const delBlob = (id: string) => del(id, blobs)

const pk = (bookId: string, n: number) => `${bookId}:${n}`
export const putPage = (bookId: string, n: number, p: PageText) => set(pk(bookId, n), p, pages)
export const getPage = (bookId: string, n: number) => get<PageText>(pk(bookId, n), pages)
export async function delPages(bookId: string) {
  const all = await keys<string>(pages)
  await Promise.all(all.filter((k) => k.startsWith(`${bookId}:`)).map((k) => del(k, pages)))
}

async function listOf<T>(key: string): Promise<T[]> {
  return (await get<T[]>(key, data)) ?? []
}

export const listBooks = () => listOf<BookMeta>('books')
export async function saveBook(b: BookMeta) {
  const all = await listBooks()
  const i = all.findIndex((x) => x.id === b.id)
  if (i >= 0) all[i] = b
  else all.push(b)
  await set('books', all, data)
}
export async function removeBook(id: string) {
  await set('books', (await listBooks()).filter((b) => b.id !== id), data)
  await delBlob(id)
  await delPages(id)
}

export const listCourses = () => listOf<Course>('courses')
export async function saveCourse(c: Course) {
  const all = await listCourses()
  const i = all.findIndex((x) => x.id === c.id)
  if (i >= 0) all[i] = c
  else all.push(c)
  await set('courses', all, data)
}
export async function removeCourse(id: string) {
  await set('courses', (await listCourses()).filter((c) => c.id !== id), data)
}

export const listStories = () => listOf<Story>('stories')
export async function saveStory(s: Story) {
  const all = await listStories()
  const i = all.findIndex((x) => x.id === s.id)
  if (i >= 0) all[i] = s
  else all.push(s)
  await set('stories', all, data)
}
export async function removeStory(id: string) {
  await set('stories', (await listStories()).filter((s) => s.id !== id), data)
}

/** Vínculo: curso incluido ↔ PDFs que subió la persona */
export const getLinks = async () => (await get<Record<string, { sb?: string; wb?: string }>>('links', data)) ?? {}
export async function setLink(courseId: string, kind: 'sb' | 'wb', bookId: string) {
  const l = await getLinks()
  l[courseId] = { ...l[courseId], [kind]: bookId }
  await set('links', l, data)
}
