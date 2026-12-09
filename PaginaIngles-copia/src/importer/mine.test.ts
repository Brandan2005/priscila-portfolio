import { describe, expect, it } from 'vitest'
import { microSteps } from '@/lib/microPath'
import { bookSentences, mineBook } from './mine'

const lines = ['My sister is a nurse.', 'She works in a hospital.', 'He is a waiter in a restaurant.', 'I have coffee and bread for breakfast.', 'We eat chicken and rice for lunch.', 'They are at the supermarket.', 'Do you like pizza?', 'Does she drink milk?', 'I usually get up at seven.', 'She never eats fish.', 'He went to the cinema yesterday.', 'We played football at the park.', 'There is a bank near my house.', 'There are two chairs in the kitchen.', 'My brother can swim very well.', 'I can cook pasta and soup.', 'You can have tea or juice.', 'The teacher is in the classroom.', 'Her mother is a doctor.', 'Our father works in an office.', 'I go to work by bus.', 'They were at the beach.', 'The cheese is on the table.', 'Tom has an apple and a banana.', 'We have dinner at eight.']
const text = Array.from({ length: 5 }, () => lines.join('\n'))
const units = [{ id: 'u1', n: 1, title: 'Unit 1', lessons: [{ id: '1A', title: 'A', vocab: [], ex: [{ t: 'order', s: 'I am here today.' }] }] }] as never

describe('exprimir el libro', () => {
  const r = mineBook(text, units)
  it('saca consignas, texto editorial y opciones', () => {
    const got = bookSentences(['Student Book and Workbook also available as an e-Book.\nWork with a partner.\nRike and Woo are teachers / students.\nB Where was he?\nShe likes black coffee.'])
    expect(got).toEqual(['Where was he?', 'She likes black coffee.'])
  })
  it('encuentra temas y gramática', () => {
    const t = r.units.map((u) => u.title)
    expect(t).toContain('Comida')
    expect(t).toContain('Profesiones')
    expect(t).toContain('Verbo to be')
    expect(t).toContain('Parcial 1')
    expect(t).toContain('Examen final')
  })
  it('arma ejercicios válidos', () => {
    for (const u of r.units) for (const l of u.lessons) for (const m of microSteps(l)) for (const e of m.items ?? []) {
      if (e.t === 'mc') { expect(e.o, e.q).toContain(e.a); expect(new Set(e.o).size).toBe(e.o.length); expect(e.o.length, e.q).toBeGreaterThan(1) }
      if (e.t === 'gap') expect(e.s).toContain('___')
    }
  })
  it('se adapta al perfil y amplía más allá del libro', () => {
    const p = mineBook(text, units, { group: 'adult', job: 'hospitality', interests: ['Cocina'] })
    expect(p.units[0]!.title).toContain('Tu rubro')
    const food = p.units.find((u) => u.title === 'Comida')!.lessons[0]!
    expect(microSteps(food).some((m) => m.title.startsWith('Palabras para ampliar'))).toBe(true)
    expect(p.units.indexOf(p.units.find((u) => u.title === 'Comida')!)).toBeLessThan(4)
  })
  it('los parciales piden writing de 50, 60 y 100 palabras', () => {
    expect(r.units.find((u) => u.title === 'Examen final')!.lessons[0]!.writing.map((w) => w.max)).toEqual([50, 60, 100])
  })
  it('da siempre los mismos ids, para no perder el avance', () => {
    expect(mineBook(text, units).units.map((u) => u.id)).toEqual(r.units.map((u) => u.id))
  })
  it('las claves de pasos no se repiten', () => {
    for (const u of r.units) for (const l of u.lessons) { const k = microSteps(l).map((m) => m.key); expect(new Set(k).size, l.id).toBe(k.length) }
  })
})
