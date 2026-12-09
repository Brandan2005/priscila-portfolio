import { describe, expect, it } from 'vitest'
import { conjugate, edSound, ingOf, irregularMap, irregulars, pastOf, regulars, thirdOf } from './verbs'

describe('verbos', () => {
  it('reglas de pasado', () => {
    const c: Record<string, string> = {
      work: 'worked', live: 'lived', study: 'studied', stop: 'stopped', travel: 'travelled',
      play: 'played', cry: 'cried', plan: 'planned', open: 'opened', visit: 'visited', carry: 'carried',
      rain: 'rained', listen: 'listened', answer: 'answered', relax: 'relaxed', prefer: 'preferred', fix: 'fixed',
    }
    for (const [k, v] of Object.entries(c)) expect(pastOf(k)).toBe(v)
  })
  it('reglas de -ing', () => {
    const c: Record<string, string> = { read: 'reading', cycle: 'cycling', swim: 'swimming', shop: 'shopping', run: 'running', get: 'getting', lie: 'lying', study: 'studying', drive: 'driving', travel: 'travelling', see: 'seeing', begin: 'beginning', sit: 'sitting' }
    for (const [k, v] of Object.entries(c)) expect(ingOf(k), k).toBe(v)
  })
  it('tercera persona', () => {
    const c: Record<string, string> = { work: 'works', watch: 'watches', study: 'studies', have: 'has', go: 'goes', do: 'does', finish: 'finishes', play: 'plays', teach: 'teaches' }
    for (const [k, v] of Object.entries(c)) expect(thirdOf(k)).toBe(v)
  })
  it('sonido de -ed del libro', () => {
    const c: Record<string, string> = {
      arrive: '/d/', play: '/d/', book: '/t/', look: '/t/', pack: '/t/', rent: '/ɪd/', invite: '/ɪd/', want: '/ɪd/', need: '/ɪd/', decide: '/ɪd/', hate: '/ɪd/',
      watch: '/t/', finish: '/t/', stop: '/t/', wash: '/t/', relax: '/t/', miss: '/t/', talk: '/t/', walk: '/t/', work: '/t/', help: '/t/', like: '/t/', cook: '/t/', ask: '/t/', pass: '/t/', park: '/t/',
      love: '/d/', live: '/d/', listen: '/d/', open: '/d/', close: '/d/', use: '/d/', change: '/d/', study: '/d/', carry: '/d/', clean: '/d/', phone: '/d/', answer: '/d/', move: '/d/', turn: '/d/', travel: '/d/', stay: '/d/', rain: '/d/', learn: '/d/', snow: '/d/', cry: '/d/', offer: '/d/',
      paint: '/ɪd/', start: '/ɪd/', wait: '/ɪd/',
    }
    for (const [k, v] of Object.entries(c)) expect(edSound(k), k).toBe(v)
  })
  it('están todos los verbos del libro', () => {
    for (const v of ['be', 'buy', 'do', 'get', 'go', 'have', 'leave', 'say', 'see', 'send', 'sit', 'tell', 'write']) {
      expect(irregularMap.get(v)?.book, v).toBe(true)
    }
    const book = 'answer arrive ask book carry change clean close cook cry decide finish hate help invite learn like listen live look love miss move need offer open pack paint park pass phone play rain relax rent snow start stay stop study talk travel turn use wait walk want wash watch work'.split(' ')
    for (const b of book) expect(regulars.find((r) => r.base === b), b).toBeTruthy()
  })
  it('sin duplicados', () => {
    expect(new Set(irregulars.map((v) => v.base)).size).toBe(irregulars.length)
    expect(new Set(regulars.map((v) => v.base)).size).toBe(regulars.length)
  })
  it('conjuga irregulares', () => {
    expect(conjugate('to go').past).toBe('went')
    expect(conjugate('Paint').past).toBe('painted')
    expect(conjugate('xylophone').known).toBe(false)
  })
})
