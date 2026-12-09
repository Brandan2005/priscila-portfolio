/* Búsqueda de palabras: primero glosario local, después servicios públicos sin clave. */
import type { Word } from '@/content/types'
import { glossary } from '@/content/glossary'
import { paths } from '@/content/path'

export interface Entry {
  w: string
  es?: string
  ipa?: string
  audio?: string
  defs: { pos: string; def: string; ex?: string }[]
  source: 'local' | 'online' | 'mixed'
}

const cache = new Map<string, Entry>()
let phrases: Map<string, { en: string; es: string }> | undefined

/** Un ejemplo real de uso: primero el de la palabra, si no, una frase del curso. */
export function exampleOf(raw: string): { en: string; es?: string } | undefined {
  const own = localLookup(raw)?.ex
  if (own) {
    const [en = '', es] = own.split('|')
    return { en, es }
  }
  if (!phrases) {
    phrases = new Map()
    for (const c of paths) for (const u of c.units) for (const l of u.lessons) for (const p of l.phrases) {
      for (const w of p.en.toLowerCase().match(/[a-z']+/g) ?? []) if (!phrases.has(w)) phrases.set(w, p)
    }
  }
  return phrases.get(cleanWord(raw))
}

export const cleanWord = (s: string) =>
  s.toLowerCase().replace(/[^a-z'’-]/g, '').replace(/’/g, "'").replace(/^'+|'+$/g, '')

function lemmas(w: string): string[] {
  const out = [w]
  if (w.endsWith("'s")) out.push(w.slice(0, -2))
  if (w.endsWith('ies')) out.push(`${w.slice(0, -3)}y`)
  if (w.endsWith('es')) out.push(w.slice(0, -2))
  if (w.endsWith('s')) out.push(w.slice(0, -1))
  if (w.endsWith('ied')) out.push(`${w.slice(0, -3)}y`)
  if (w.endsWith('ed')) out.push(w.slice(0, -2), w.slice(0, -1), w.slice(0, -3))
  if (w.endsWith('ing')) out.push(w.slice(0, -3), `${w.slice(0, -3)}e`, w.slice(0, -4))
  return out
}

export function localLookup(raw: string): Word | undefined {
  const w = raw.toLowerCase().trim()
  for (const l of lemmas(w)) {
    const hit = glossary().get(l)
    if (hit) return hit
  }
  return undefined
}

async function translate(w: string): Promise<string | undefined> {
  try {
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(w)}&langpair=en|es`)
    const j = (await r.json()) as { responseData?: { translatedText?: string } }
    const t = j.responseData?.translatedText
    if (t && t.toLowerCase() !== w.toLowerCase()) return t.toLowerCase()
  } catch {
    /* sin conexión */
  }
  return undefined
}

interface ApiEntry {
  phonetic?: string
  phonetics?: { text?: string; audio?: string }[]
  meanings?: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[]
}

export async function lookup(raw: string): Promise<Entry> {
  const w = cleanWord(raw) || raw.toLowerCase().trim()
  const c = cache.get(w)
  if (c) return c
  const local = localLookup(w)
  const entry: Entry = { w: local?.w ?? w, es: local?.es, ipa: local?.ipa, defs: [], source: local ? 'local' : 'online' }
  try {
    const key = (w.includes(' ') ? w : entry.w).replace(/^(a|an|the)\s+/i, '').replace(/\s+\(.*$/, '').replace(/\s+–.*$/, '')
    const r = key.includes(' ') ? undefined : await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`)
    if (r?.ok) {
      const list = (await r.json()) as ApiEntry[]
      const first = list[0]
      const ph = list.flatMap((e) => e.phonetics ?? [])
      const uk = ph.find((p) => p.audio && /-uk/.test(p.audio)) ?? ph.find((p) => p.audio)
      entry.audio = uk?.audio?.startsWith('https://') ? uk.audio : undefined
      entry.ipa = entry.ipa ?? first?.phonetic?.replace(/\//g, '') ?? ph.find((p) => p.text)?.text?.replace(/\//g, '')
      entry.defs = (first?.meanings ?? []).slice(0, 3).map((m) => ({
        pos: m.partOfSpeech,
        def: m.definitions[0]?.definition ?? '',
        ex: m.definitions[0]?.example,
      }))
      if (local) entry.source = 'mixed'
    }
  } catch {
    /* sin conexión: queda el glosario */
  }
  if (!entry.es) entry.es = await translate(w)
  cache.set(w, entry)
  return entry
}

/** «No me sale la palabra»: de español a inglés. */
export async function toEnglish(raw: string): Promise<{ w: string; ipa?: string }[]> {
  const q = raw.toLowerCase().trim()
  if (!q) return []
  const hits = [...glossary().values()].filter((w) => w.es.toLowerCase().split(/[,/]/).some((p) => p.trim().replace(/^(un|una|el|la)\s+/, '') === q))
  if (hits.length) return hits.slice(0, 4).map((w) => ({ w: w.w, ipa: w.ipa }))
  try {
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=es|en`)
    const j = (await r.json()) as { responseData?: { translatedText?: string } }
    const t = j.responseData?.translatedText
    if (t) return [{ w: t.toLowerCase() }]
  } catch {
    /* sin conexión */
  }
  return []
}
