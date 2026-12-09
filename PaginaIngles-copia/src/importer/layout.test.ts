import { describe, expect, it } from 'vitest'
import { clusterLines, isRealLine, markAsides, type OcrLine } from './layout'

const line = (text: string, x: number, y: number, h = 0.02, conf = 90): OcrLine => ({
  conf,
  words: text.split(' ').map((t, i) => ({ t, x: x + i * 0.05, y, w: 0.045, h })),
})

describe('zonas de lectura', () => {
  it('descarta ruido de ilustraciones', () => {
    expect(isRealLine(line('Tom goes to the shop.', 0, 0))).toBe(true)
    expect(isRealLine(line('Ei A A J 4', 0, 0))).toBe(false)
    expect(isRealLine(line('Tom goes', 0, 0, 0.02, 30))).toBe(false)
    expect(isRealLine(line('| 1 &4 |', 0, 0))).toBe(false)
  })
  it('une líneas de una columna y separa columnas', () => {
    const blocks = clusterLines([line('Tom lives in America', 0.1, 0.1), line('near the town of Harper', 0.1, 0.125), line('Rita is waiting here', 0.6, 0.1), line('in the car park', 0.6, 0.125), line('Far away from the rest', 0.1, 0.5)])
    expect(blocks.length).toBe(3)
    expect(blocks[0]!.text).toContain('\n')
  })
  it('marca actividades y glosario', () => {
    const blocks = clusterLines([line('READING CHECK Choose the words', 0.1, 0.1), line('Tom sees a woman at home', 0.6, 0.1), line('snow something soft', 0.6, 0.9, 0.012)])
    const out = markAsides(blocks, 1.46)
    expect(out.find((b) => b.text.startsWith('READING'))?.aside).toBe(true)
    expect(out.find((b) => b.text.startsWith('Tom'))?.aside).toBeUndefined()
    expect(out.find((b) => b.text.startsWith('snow'))?.aside).toBe(true)
  })
})
