import { describe, expect, it } from 'vitest'
import { exercisesFrom, extractSentences, extractVocab, findHeadings } from './build'
import type { Word } from '@/content/types'

describe('constructor', () => {
  it('encuentra temas', () => {
    const h = findHeadings('2 GRAMMAR present simple\n3 VOCABULARY food and drink\n1 LISTENING & SPEAKING\nblah')
    expect(h).toEqual(expect.arrayContaining([{ kind: 'GRAMMAR', topic: 'present simple' }, { kind: 'VOCABULARY', topic: 'food and drink' }]))
  })
  it('elige oraciones y descarta consignas y ruido', () => {
    const s = extractSentences("Listen and repeat the words.\nShe works in a big hospital.\n1 2 3 4\nWhere do you live?\nMatch the photos.\nHe | is _ here 4.")
    expect(s).toEqual(['She works in a big hospital.', 'Where do you live?'])
  })
  it('extrae solo palabras con significado conocido', () => {
    const known = new Map<string, Word>([['hospital', { w: 'a hospital', es: 'un hospital' }]])
    expect(extractVocab('hospital hospital xyzzy the', known).map((w) => w.es)).toEqual(['un hospital'])
  })
  it('genera ejercicios válidos', () => {
    const ex = exercisesFrom(['She is from Italy.'], [])
    expect(ex.map((e) => e.t)).toEqual(['order', 'listen', 'speak', 'gap'])
  })
})

describe('vocabulario desconocido', () => {
  it('conserva palabras nuevas sin traducción', () => {
    const known = new Map<string, Word>([['hospital', { w: 'a hospital', es: 'un hospital' }]])
    const out = extractVocab('hospital glacier glacier xq xq', known, 30, true)
    expect(out).toEqual([{ w: 'a hospital', es: 'un hospital' }, { w: 'glacier', es: '' }])
  })
})
