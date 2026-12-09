import { describe, expect, it } from 'vitest'
import { efb } from '@/content/efb'
import { paths } from '@/content/path'
import { courseStages, microSteps, nextStep } from './microPath'

const steps = (c: { units: { lessons: Parameters<typeof microSteps>[0][] }[] }) => c.units.flatMap((u) => u.lessons).flatMap(microSteps)

describe('camino por pasos', () => {
  it('cada nivel tiene más de 100 pasos', () => {
    for (const c of [...paths, efb]) { expect(steps(c).length, c.id).toBeGreaterThanOrEqual(100) }
  })
  it('las claves no se repiten dentro de una lección', () => {
    for (const c of [...paths, efb]) for (const u of c.units) for (const l of u.lessons) {
      const k = microSteps(l).map((m) => m.key)
      expect(new Set(k).size, l.id).toBe(k.length)
    }
  })
  it('cada tanda tiene ejercicios válidos', () => {
    for (const c of [...paths, efb]) for (const s of steps(c)) {
      if (!s.items) continue
      if (!s.key.startsWith('a-')) expect(s.items.length).toBeGreaterThanOrEqual(2)
      for (const e of s.items) if (e.t === 'mc') { expect(e.o, e.q).toContain(e.a); expect(new Set(e.o).size, e.q).toBe(e.o.length) }
      for (const e of s.items) {
        if (e.t === 'conv') { expect(e.o).toContain(e.a); expect(new Set(e.o).size).toBe(3); expect(e.lines.some((x) => x.en === '___')).toBe(true) }
        if (e.t === 'listenpick') { expect(e.o).toContain(e.say); expect(new Set(e.o).size).toBe(e.o.length) }
        if (e.t === 'match') expect(new Set(e.pairs.map((p) => p[1])).size, JSON.stringify(e.pairs)).toBe(e.pairs.length)
      }
    }
  })
  it('A1 suma más de 300 pasos y se parte en etapas', () => {
    const a1 = paths.find((c) => c.id === 'path-A1-adult')!
    expect(steps(a1).length).toBeGreaterThanOrEqual(300)
    const st = courseStages(a1.units)
    expect(st.length).toBeGreaterThan(1)
    expect(st.flat()).toHaveLength(a1.units.length)
  })
  it('de A2 a C2 hay 500 pasos o más para adolescentes y adultos', () => {
    for (const c of paths.filter((x) => !x.id.endsWith('kid') && !x.id.includes('A1'))) expect(steps(c).length, c.id).toBeGreaterThanOrEqual(500)
  })
  it('sigue por el primer paso pendiente', () => {
    const l = paths[0]!.units[0]!.lessons[0]!
    const first = microSteps(l)[0]!
    expect(nextStep([l], {})?.step.key).toBe(first.key)
    expect(nextStep([l], { [l.id]: { steps: { [first.key]: 100 } } })?.step.key).toBe(microSteps(l)[1]!.key)
  })
})
