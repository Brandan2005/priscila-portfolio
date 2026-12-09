import { describe, expect, it } from 'vitest'
import { LEVELS, type Cefr } from '@/content/levels'
import { placementBank } from '@/content/placement'
import { kidBank, moreBank } from '@/content/placementMore'
import { talks } from '@/content/listening'
import { reviewOf } from './explain'
import { batch, BATCH, decide, estimate, maxLeft, type Stage } from './placement'

/** Simula a una persona que aprueba hasta cierto nivel. */
function simulate(real: Cefr): Cefr {
  const stages: Stage[] = []
  for (let i = 0; i < 12; i++) {
    const d = decide(stages)
    if (d.result) return d.result
    const lvl = d.next!
    stages.push({ level: lvl, score: LEVELS.indexOf(lvl) <= LEVELS.indexOf(real) ? 5 : 2, total: 6 })
  }
  throw new Error('no termina')
}

describe('prueba de nivel', () => {
  it('encuentra el nivel real de cualquiera', () => {
    for (const l of LEVELS) expect(simulate(l), l).toBe(l)
  })
  it('el banco alcanza para dos tandas por nivel', () => {
    for (const l of LEVELS) {
      const used = new Set<never>() as Set<never>
      const a = batch(l, used as never)
      expect(a.length, l).toBe(BATCH.quick)
      expect(a.some((e) => e.t === 'audioq'), l).toBe(true)
      expect(a.some((e) => e.t === 'conv'), l).toBe(true)
    }
  })
  it('cada ejercicio tiene una sola respuesta entre las opciones', () => {
    for (const l of LEVELS) for (const e of placementBank[l]) {
      if (e.t === 'mc' || e.t === 'conv' || e.t === 'audioq') {
        expect(e.o, JSON.stringify(e).slice(0, 80)).toContain(e.a)
        expect(new Set(e.o).size).toBe(e.o.length)
      }
    }
  })
  it('hay escucha en todos los niveles', () => {
    for (const l of LEVELS) expect(talks.filter((t) => t.level === l).length, l).toBeGreaterThanOrEqual(2)
    for (const t of talks) for (const q of t.questions ?? []) expect(q.o).toContain(q.a)
  })
  it('la prueba completa tiene tandas de 12 en cada nivel', () => {
    for (const l of LEVELS) expect(batch(l, new Set(), 'full'), l).toHaveLength(BATCH.full)
  })
  it('los chicos ven su propio banco hasta B1', () => {
    for (const l of ['A1', 'A2', 'B1'] as Cefr[]) {
      const set = batch(l, new Set(), 'quick', true)
      expect(set.every((e) => kidBank[l]!.includes(e)), l).toBe(true)
    }
  })
  it('todas las respuestas extra están entre las opciones', () => {
    const all = [...LEVELS.flatMap((l) => moreBank[l]), ...Object.values(kidBank).flat()]
    for (const e of all) if ('o' in e && 'a' in e) {
      expect(e.o).toContain(e.a)
      expect(new Set(e.o).size).toBe(e.o.length)
    }
  })
  it('estima el nivel y cuánto falta', () => {
    const s: Stage[] = [{ level: 'A2', score: 6, total: 6 }]
    expect(estimate(s)).toBe('A2')
    expect(maxLeft(s, 'B1')).toBe(4)
    expect(estimate([{ level: 'A2', score: 0, total: 6 }])).toBe('A1')
    expect(maxLeft([{ level: 'A2', score: 0, total: 6 }], 'A1')).toBe(1)
  })
  it('explica todas las preguntas del banco', () => {
    const all = [...LEVELS.flatMap((l) => [...placementBank[l], ...moreBank[l]]), ...Object.values(kidBank).flat()]
    for (const e of all) {
      const r = reviewOf(e)
      expect(r.why.length).toBeGreaterThan(15)
      expect(r.q).toBeTruthy()
    }
  })
  it('una persona avanzada llega alto aunque una tanda salga floja', () => {
    const st: Stage[] = [{ level: 'A2', score: 6, total: 6 }]
    expect(decide(st).next).toBe('B2')
    st.push({ level: 'B2', score: 3, total: 6 })
    expect(decide(st).next).toBe('B2')
    st.push({ level: 'B2', score: 6, total: 6 })
    expect(decide(st).next).toBe('C1')
  })
  it('alguien perfecto llega a C2 rápido', () => {
    const st: Stage[] = []
    for (let i = 0; i < 6; i++) {
      const d = decide(st)
      if (d.result) { expect(d.result).toBe('C2'); return }
      st.push({ level: d.next!, score: 6, total: 6 })
    }
    throw new Error('no llegó')
  })
  it('si el salto fue demasiado, baja y encuentra el nivel', () => {
    const st: Stage[] = [{ level: 'A2', score: 6, total: 6 }, { level: 'B2', score: 1, total: 6 }]
    expect(decide(st).next).toBe('B1')
  })
})
