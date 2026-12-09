/* Huella de un libro: dos copias del mismo archivo dan la misma huella en cualquier
   dispositivo. Así el avance se reconecta sin que el libro salga del dispositivo. */
import type { Course } from '@/content/types'

const HEAD = 4 * 1024 * 1024
const TAIL = 1024 * 1024

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')

export async function bookKey(file: Blob): Promise<string> {
  // Alcanza con el principio, el final y el tamaño: leer todo un PDF enorme pesa en el teléfono.
  const parts = await Promise.all([file.slice(0, HEAD).arrayBuffer(), file.slice(Math.max(0, file.size - TAIL)).arrayBuffer()])
  const size = new TextEncoder().encode(String(file.size))
  const all = new Uint8Array(size.length + parts[0].byteLength + parts[1].byteLength)
  all.set(size, 0)
  all.set(new Uint8Array(parts[0]), size.length)
  all.set(new Uint8Array(parts[1]), size.length + parts[0].byteLength)
  return hex(await crypto.subtle.digest('SHA-256', all)).slice(0, 12)
}

export const courseIdOf = (key: string) => `book-${key}`
export const lessonPrefix = (key: string) => `k${key}-`

/** Ids propios del libro: el avance queda atado a él y no se mezcla con el de otro. */
export function scopeCourse(c: Course, key: string): Course {
  const pre = lessonPrefix(key)
  return {
    ...c,
    id: courseIdOf(key),
    units: c.units.map((u) => ({ ...u, lessons: u.lessons.map((l) => ({ ...l, id: `${pre}${l.id}` })) })),
  }
}

/** Pasos hechos en un libro, según el avance de la cuenta. */
export function stepsDone(key: string, progress: Record<string, { steps: Partial<Record<string, number>> }>): number {
  const pre = lessonPrefix(key)
  return Object.entries(progress).reduce((n, [id, p]) => (id.startsWith(pre) ? n + Object.values(p.steps).filter((v) => (v ?? 0) > 0).length : n), 0)
}
