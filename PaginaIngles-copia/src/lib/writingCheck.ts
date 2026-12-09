/* Revisión local de errores típicos de hispanohablantes. No reemplaza a un
   profesor: señala patrones claros para que los revises. */
import { irregulars } from '@/content/verbs'
import { countWords } from './text'

export interface Issue {
  match: string
  msg: string
}

const PAST_IRR = new Set(irregulars.flatMap((v) => v.past.split(' / ').map((x) => x.trim())).filter((p) => !['read', 'put', 'cut', 'hit', 'let', 'set', 'cost', 'shut', 'hurt', 'quit'].includes(p)))
const BASE_IRR = new Map(irregulars.map((v) => [v.base, v.past.split(' / ')[0]!]))

const RULES: { re: RegExp; msg: string | ((m: RegExpExecArray) => string) }[] = [
  { re: /(^|[.!?]\s+|\s)i(\s|'m|'d)/g, msg: 'I siempre va en mayúscula.' },
  { re: /\b(?:I|he|she|we|they)\s+have\s+\d+\s*(?:years)?\b/gi, msg: 'La edad va con be: I am 25.' },
  { re: /\b(?:he|she|it)\s+(?:don't|do not)\b/gi, msg: "Con he/she/it se usa doesn't." },
  { re: /\b(?:I|you|we|they)\s+(?:doesn't|does not)\b/gi, msg: "Con I/you/we/they se usa don't." },
  { re: /\b(?:he|she|it)\s+(?:have|go|do|like|work|live|want|need|love|play|study|watch|speak|eat|drink)\b(?!\s*\?)/gi, msg: 'Revisá la s de tercera persona (he works, she has).' },
  { re: /\bpeople\s+is\b/gi, msg: 'People es plural: people are.' },
  { re: /\bthe\s+people\s+(?:likes|has|wants|goes|works)\b/gi, msg: 'People es plural: el verbo no lleva s.' },
  { re: /\bI\s+(?:is|are|were)\b/g, msg: 'Con I: am (presente) o was (pasado).' },
  { re: /\b(?:you|we|they)\s+(?:is|am|was)\b/gi, msg: 'Con you/we/they: are (presente) o were (pasado).' },
  { re: /\b(?:he|she|it)\s+(?:are|am|were)\b/gi, msg: 'Con he/she/it: is (presente) o was (pasado).' },
  { re: /\ba\s+[aeiou]\w+/gi, msg: 'Antes de sonido vocal se usa an (salvo words como university).' },
  { re: /\ban\s+[bcdfgjklmnpqrstvwxyz]\w+/gi, msg: 'Antes de sonido consonante se usa a (salvo hour).' },
  { re: /\bgo\s+to\s+home\b/gi, msg: 'Se dice go home, sin to.' },
  { re: /\bin\s+home\b/gi, msg: 'Se dice at home.' },
  { re: /\bon\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\b/g, msg: 'Con el mes solo: in June. Con fecha: on the 3rd of June.' },
  { re: /\bin\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?\b/g, msg: 'Con días: on Monday.' },
  { re: /\bthe\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?\b/g, msg: 'Los días no llevan the: on Monday.' },
  { re: /\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|spanish|argentina|argentinian)\b/g, msg: 'Días, meses, idiomas y nacionalidades van con mayúscula.' },
  { re: /\bvery\s+much\s+(?:good|nice|big|small|bad)\b/gi, msg: 'Very va solo antes del adjetivo.' },
  { re: /\b(?:is|are|am)\s+(?:live|work|study|have|go|like)\b/gi, msg: 'No mezcles be con otro verbo: I work, no I am work.' },
  { re: /\bcan\s+to\s+\w+/gi, msg: 'Después de can no va to.' },
  { re: /\bwould\s+like\s+(?:go|come|see|have|eat|do)\b/gi, msg: 'Would like to + verbo.' },
  { re: /\b(?:like|love|hate|enjoy)\s+(?:read|swim|run|cook|play|travel|watch|study|walk|dance)\b(?!\s*(?:a|the)\s)/gi, msg: 'Después de like/love/hate: verbo con -ing.' },
  { re: /\b(?:more|very)\s+better\b/gi, msg: 'Better ya es comparativo.' },
  { re: /\bthere\s+is\s+(?:two|three|four|five|six|seven|eight|nine|ten|many|\d+)\b/gi, msg: 'Con plural: there are.' },
  { re: /\bpeoples\b/gi, msg: 'People ya es plural.' },
  { re: /\bchilds\b/gi, msg: 'El plural de child es children.' },
  { re: /\bmans\b/gi, msg: 'El plural de man es men.' },
  { re: /\bwomans\b/gi, msg: 'El plural de woman es women.' },
  { re: /\b(?:yesterday|last\s+(?:night|week|year|month|summer|weekend|saturday|sunday|monday|friday))\b[^.!?]*\b(?:I|we|they)\s+(?:go|have|get|see|buy|do|make|eat|come)\b/gi, msg: 'Con yesterday / last… el verbo va en pasado.' },
  { re: /\b(?:I|we|they|he|she)\s+(?:go|have|see|buy|eat|come|get)\b[^.!?]*\b(?:yesterday|last\s+(?:night|week|year|month|summer|weekend))\b/gi, msg: 'Con yesterday / last… el verbo va en pasado.' },
]

export function checkWriting(input: string): Issue[] {
  const text = input.slice(0, 6000)
  const out: Issue[] = []
  const seen = new Set<string>()
  const add = (match: string, msg: string) => {
    const k = `${msg}|${match.trim().toLowerCase()}`
    if (seen.has(k)) return
    seen.add(k)
    out.push({ match: match.trim(), msg })
  }
  for (const { re, msg } of RULES) {
    re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(text))) {
      if (/university|uniform|european|one\b|hour/i.test(m[0])) continue
      add(m[0], typeof msg === 'string' ? msg : msg(m))
      if (!re.global) break
    }
  }
  // didn't / did + pasado
  for (const m of text.matchAll(/\b(didn't|did not|did\s+\w+)\s+(\w+)/gi)) {
    const w = (m[2] ?? '').toLowerCase()
    if (PAST_IRR.has(w) || /ed$/.test(w)) add(m[0], "Con did o didn't va el verbo base: didn't go.")
  }
  // doesn't + verbo con s
  for (const m of text.matchAll(/\b(doesn't|does not|does\s+(?:he|she|it))\s+(\w+s)\b/gi)) {
    const w = (m[2] ?? '').toLowerCase()
    if (!['miss', 'pass', 'guess', 'dress', 'cross', 'kiss', 'focus'].includes(w)) add(m[0], 'Después de does el verbo va sin s.')
  }
  // pasados regulares inventados
  for (const m of text.matchAll(/\b([a-z]+)ed\b/gi)) {
    const base = (m[1] ?? '').toLowerCase()
    const irr = BASE_IRR.get(base) ?? BASE_IRR.get(`${base}e`)
    if (irr && !PAST_IRR.has(m[0].toLowerCase()) && !['bed', 'need', 'feed'].includes(m[0].toLowerCase())) add(m[0], `Es irregular: el pasado es ${irr}.`)
  }
  // oración sin mayúscula inicial
  for (const m of text.matchAll(/(?:^|[.!?]\s+)([a-z]\w*)/g)) add(m[1] ?? '', 'La oración empieza con mayúscula.')
  if (text.trim() && !/[.!?…]\s*$/.test(text.trim()) && !/[\n,]\s*[A-Z][\p{L}.]*(\s+[A-Z][\p{L}]*)?\s*$/u.test(text)) add(text.trim().split(/\s+/).at(-1) ?? '', 'Falta el punto final.')
  return out
}

export function repeatedWords(text: string): string[] {
  const stop = new Set('i you he she it we they a an the and but or to of in on at is are was were am my your his her our their do does did not with for very so because have has had this that'.split(' '))
  const counts = new Map<string, number>()
  for (const w of text.toLowerCase().match(/[a-z']+/g) ?? []) if (!stop.has(w)) counts.set(w, (counts.get(w) ?? 0) + 1)
  const total = countWords(text)
  const limit = total > 60 ? 4 : 3
  return [...counts].filter(([, n]) => n >= limit).map(([w]) => w)
}

export const connectorsUsed = (text: string) =>
  ['and', 'but', 'or', 'because', 'so', 'then', 'after that', 'first', 'finally', 'also', 'however'].filter((c) => new RegExp(`\\b${c}\\b`, 'i').test(text))
