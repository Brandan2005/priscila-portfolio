import { describe, expect, it } from 'vitest'
import { bookKey, scopeCourse, stepsDone } from './bookKey'
import { mergeSnapshots } from './merge'

const blob = (s: string) => new Blob([s])
const course = { id: 'x', title: 'Curso 1', level: '', cefr: 'A1', source: 'import' as const, units: [{ id: 'u1', n: 1, title: 'U', lessons: [{ id: '1A' }] }] } as never

describe('libros entre dispositivos', () => {
  it('el mismo archivo da la misma huella y otro archivo no', async () => {
    expect(await bookKey(blob('el mismo libro'))).toBe(await bookKey(blob('el mismo libro')))
    expect(await bookKey(blob('el mismo libro'))).not.toBe(await bookKey(blob('otro libro')))
  })
  it('dos libros con lecciones iguales no mezclan su avance', () => {
    const a = scopeCourse(course, 'aaa')
    const b = scopeCourse(course, 'bbb')
    expect(a.units[0]!.lessons[0]!.id).not.toBe(b.units[0]!.lessons[0]!.id)
    expect(a.id).toBe('book-aaa')
  })
  it('cuenta los pasos hechos de ese libro', () => {
    expect(stepsDone('aaa', { 'kaaa-1A': { steps: { learn: 100, g1: 80 } }, 'kbbb-1A': { steps: { learn: 100 } } })).toBe(2)
  })
  it('la lista de libros se une entre dispositivos', () => {
    const out = mergeSnapshots({ myBooks: { a: { title: 'A', file: 'a.pdf', number: 1, kind: 'course', at: 1 } } }, { myBooks: { b: { title: 'B', file: 'b.pdf', number: 2, kind: 'story', at: 2 } } })
    expect(Object.keys(out.myBooks ?? {})).toEqual(['b', 'a'])
  })
})
