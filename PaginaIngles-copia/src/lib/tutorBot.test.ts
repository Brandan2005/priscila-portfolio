import { describe, expect, it } from 'vitest'
import { topics } from '@/content/tutorTalk'
import { botReply, firstLine, startBot } from './tutorBot'

describe('tutor propio', () => {
  it('siempre abre con una pregunta, para cualquier edad y nivel', () => {
    for (const g of ['kid', 'teen', 'adult'] as const) for (const l of ['A1', 'B1', 'C2'] as const) {
      expect(firstLine(startBot(g, l), 'Lola')).toMatch(/\?$/)
    }
  })
  it('corrige y sigue la charla', () => {
    const r = botReply(startBot('adult', 'A1'), 'She have two cats')
    expect(r.issues.length).toBeGreaterThan(0)
    expect(r.text).toMatch(/\?$/)
    expect(r.state.i).toBe(1)
  })
  it('anima a escribir en inglés', () => {
    const r = botReply(startBot('teen', 'A2'), 'no sé qué decir')
    expect(r.es).toBeTruthy()
    expect(r.state.i).toBe(0)
  })
  it('pide más cuando la respuesta es muy corta en niveles medios', () => {
    expect(botReply(startBot('adult', 'B1'), 'Yes').text).toMatch(/more/)
  })
  it('cambia de tema sin trabarse', () => {
    let s = startBot('kid', 'A1')
    for (let i = 0; i < 40; i++) {
      const r = botReply(s, 'I like it very much')
      expect(r.text.length).toBeGreaterThan(5)
      s = r.state
    }
    expect(s.seen.length).toBeGreaterThan(0)
  })
  it('hay temas para cada combinación', () => {
    for (const g of Object.values(topics)) for (const b of Object.values(g)) expect(b.length).toBeGreaterThan(1)
  })
})
