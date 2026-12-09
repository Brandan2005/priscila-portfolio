import { describe, expect, it } from 'vitest'
import { coverage, guessKind, isEnglishFileBeginner, parseGlossary, planEven, planFromOutline, planFromText, planStory } from './structure'

const outline = [
  ['Cover - ', 2], ['Contents - ', 3], ['1A - Nice to meet you', 7], ['1B - Music round the world', 9],
  ['Practical English - Episode 1: How do you spell it?', 11], ['2A - Are you on holiday?', 13], ['2B - What number is the bus?', 15],
  ['Revise and Check - 1&2', 17], ['12A - Strangers on a train', 73], ['Communication - ', 79], ['Grammar Bank - ', 93], ['Imprint - ', 137],
].map(([title, page]) => ({ title: title as string, page: page as number }))

describe('estructura', () => {
  it('reconoce el tipo de libro', () => {
    expect(guessKind('English File Beginner - SB.pdf', 138, '', [])).toBe('sb')
    expect(guessKind('English File Beginner - WB.pdf', 65, '', [])).toBe('wb')
    expect(guessKind('Kidnap.pdf', 29, 'OXFORD DOMINOES Kidnap! STARTER LEVEL 250 HEADWORDS', [])).toBe('reader')
    expect(guessKind('cosa.pdf', 200, '', [{ title: '3A - Algo' }])).toBe('sb')
  })
  it('reconoce English File Beginner', () => {
    expect(isEnglishFileBeginner('x.pdf', '', outline)).toBe(true)
    expect(isEnglishFileBeginner('x.pdf', 'Otro libro', [])).toBe(false)
    expect(isEnglishFileBeginner('x.pdf', 'English File Beginner Workbook', [])).toBe(true)
    expect(isEnglishFileBeginner('x', '', [{ title: 'Nice to meet you' }, { title: 'Strangers on a train' }])).toBe(true)
  })
  it('arma unidades desde marcadores', () => {
    const p = planFromOutline('Libro', outline, 138)!
    expect(p.units.map((u) => u.n)).toEqual([1, 2, 12])
    expect(p.units[0]!.lessons.map((l) => l.id)).toEqual(['1A', '1B', 'PE1'])
    expect(p.units[1]!.lessons.map((l) => l.id)).toEqual(['2A', '2B', 'RC1'])
    expect(p.units[0]!.lessons[0]).toMatchObject({ from: 7, to: 8, title: 'Nice to meet you' })
    expect(p.extras.map((e) => e.title)).toContain('Grammar Bank')
  })
  it('sabe de libros sin marcadores', () => {
    const t = Array.from({ length: 20 }, (_, i) => (i % 5 === 0 ? `Unit ${i / 5 + 1} Family\nhello` : 'texto común'))
    const p = planFromText('Otro', t)!
    expect(p.units.length).toBe(4)
    expect(p.units[1]!.lessons[0]).toMatchObject({ from: 6, to: 10 })
    expect(coverage(p, 20).unassigned).toEqual([])
    expect(planFromText('Nada', ['a', 'b'])).toBeUndefined()
  })
  it('la división pareja cubre todo', () => {
    const p = planEven('X', 97, 10)
    expect(coverage(p, 97).unassigned).toEqual([])
  })
  it('cuenta la tapa como cubierta', () => {
    const p = planFromOutline('Libro', outline, 138)!
    expect(coverage(p, 138).unassigned).toEqual([])
  })
  it('detecta cuento y capítulos', () => {
    const t = ['cover', 'copyright ISBN ' + 'x'.repeat(200), 'story opening without a title '.repeat(8), 'story', 'READING CHECK WORD WORK', 'story without readable title', 'more', 'READING CHECK', 'Project A', 'GRAMMAR CHECK']
    const s = planStory('Kidnap.pdf', t)
    expect(s.title).toBe('Kidnap')
    expect(s.chapters).toEqual([{ title: 'Chapter 1', from: 3, to: 4 }, { title: 'Chapter 2', from: 6, to: 7 }])
    expect(s.skip).toContain(5)
    expect(planStory('x.pdf', ['a', 'CHAPTER 1 hi', 'b', 'CHAPTER 2 yo']).chapters.length).toBe(2)
    expect(planStory('x.pdf', ['a', 'b']).chapters).toEqual([{ title: 'Historia completa', from: 1, to: 2 }])
  })
  it('lee glosarios al pie', () => {
    const g = parseGlossary(['snow something soft, cold', 'and white', 'map a picture that shows', 'where things are'])
    expect(g).toEqual([{ w: 'snow', def: 'something soft, cold and white' }, { w: 'map', def: 'a picture that shows where things are' }])
  })
})
