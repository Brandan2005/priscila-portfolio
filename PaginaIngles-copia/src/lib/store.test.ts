import { beforeAll, describe, expect, it } from 'vitest'

beforeAll(() => {
  const mem = new Map<string, string>()
  ;(globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) } as Storage
})

describe('copia de seguridad', () => {
  it('descarta campos desconocidos, tipos erróneos y la clave', async () => {
    const { sanitizeBackup } = await import('./store')
    const out = sanitizeBackup(JSON.parse('{"xp":"999","streak":3,"evil":1,"importAll":"x","__proto__":{"polluted":true},"settings":{"rate":"rápido","dailyGoal":50}}'))
    expect(out).not.toHaveProperty('evil')
    expect(out).not.toHaveProperty('importAll')
    expect(out).not.toHaveProperty('xp')
    expect(out.streak).toBe(3)
    expect(out.settings?.dailyGoal).toBe(50)
    expect(out.settings?.rate).toBe(0.95)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    expect(() => sanitizeBackup([])).toThrow()
  })
})
