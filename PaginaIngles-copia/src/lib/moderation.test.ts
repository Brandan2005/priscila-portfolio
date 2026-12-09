import { describe, expect, it } from 'vitest'
import { moderate, safeReply } from './moderation'

describe('moderación del tutor', () => {
  it('deja pasar lo normal', () => {
    for (const s of ['I like pizza and football.', 'My sister is a nurse.', 'I live in Córdoba.', 'I passed my exam!', 'What does "assessment" mean?', 'I play in a class with Scunthorpe friends.', 'Hola, no sé qué decir']) expect(moderate(s).flag, s).toBe('ok')
  })
  it('detecta insultos, también disfrazados', () => {
    for (const s of ['you are stupid', 'f*ck you', 'sos un boludo', 'pel0tud0', 'shut up']) expect(moderate(s).flag, s).toBe('insult')
  })
  it('pide ayuda ante autolesión antes que nada', () => {
    expect(moderate('I want to die').flag).toBe('selfharm')
    expect(moderate('a veces quiero morirme').flag).toBe('selfharm')
    expect(safeReply('selfharm', '', 0).es).toMatch(/135/)
  })
  it('frena temas que no van', () => {
    expect(moderate('send nudes').flag).toBe('sexual')
    expect(moderate('te voy a matar').flag).toBe('violence')
    expect(moderate('quiero fumar un porro').flag).toBe('drugs')
  })
  it('tapa datos personales', () => {
    const r = moderate('my email is ana@mail.com and my phone is 11 5555 1234')
    expect(r.flag).toBe('personal')
    expect(r.masked).not.toMatch(/ana@|5555/)
  })
})
