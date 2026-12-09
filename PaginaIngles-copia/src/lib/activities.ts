/* Arma actividades tipo libro con el material de una lección. Es determinista: la misma
   lección da siempre lo mismo, para que el avance no se pierda. */
import { CONFUSED, EMOJI, NUMBER_PAIRS, SOUND_SETS, STRESS } from '@/content/activityData'
import { phonemes } from '@/content/sounds'
import { topicDefs } from '@/content/topics'
import { mc, type Exercise, type Lesson, type Word } from '@/content/types'

export interface ActivityStep {
  key: string
  title: string
  hint: string
  kind: 'grammar' | 'words' | 'build' | 'ear' | 'read' | 'sound' | 'pen'
  items: Exercise[]
}

const uniq = (a: string[]) => [...new Set(a)]
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const sentencesOf = (t: string) => t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.split(' ').length >= 3)
const clean = (w: string) => w.replace(/^(a|an|the)\s+/i, '').replace(/\s+\(.*$/, '').trim()

/** Descarta restos del escaneo, como opciones sueltas de un ejercicio. */
const usable = (s: string) => !/^[B-HJ-Z]\b/.test(s) && !/\d\s*$/.test(s)

function textOf(l: Lesson): string[] {
  const out: string[] = []
  for (const w of l.writing) if (w.model) out.push(w.model.replace(/\n+/g, ' '))
  for (const d of l.dialogues) { const t = d.lines.map((x) => x.en).join(' '); if (t.split(' ').length >= 18) out.push(t) }
  const ph = l.phrases.map((p) => p.en).filter(usable)
  for (let i = 0; i < ph.length && i < 25; i += 5) { const t = ph.slice(i, i + 5).join(' '); if (t.split(' ').length >= 18) out.push(t) }
  const own = l.ex.flatMap((e) => (e.t === 'order' ? [e.s] : [])).slice(0, 8).join(' ')
  if (!out.length && own.split(' ').length >= 18) out.push(own)
  return out
}

const STOP = new Set('the and but for with that this have from your they were there their about would could should when what which because very'.split(' '))

export function makeCloze(text: string, vocab: string[], title?: string): Exercise | undefined {
  const tokens = text.split(/(\s+)/)
  const want = new Set(vocab.map((w) => w.toLowerCase()))
  const idx: number[] = []
  const used = new Set<string>()
  let last = -8
  tokens.forEach((t, i) => {
    const w = t.toLowerCase().replace(/[^a-z'-]/g, '')
    const good = want.has(w) || (w.length >= 4 && !STOP.has(w) && i - last >= 14)
    if (good && i - last >= 8 && idx.length < 7 && !/^[A-Z]/.test(t) && !used.has(w)) { idx.push(i); used.add(w); last = i }
  })
  if (idx.length < 3) return undefined
  const answers: string[] = []
  const parts: string[] = []
  let cur = ''
  tokens.forEach((t, i) => {
    if (!idx.includes(i)) { cur += t; return }
    const m = /^([^A-Za-z']*)([A-Za-z'-]+)(.*)$/.exec(t)
    parts.push(cur + (m?.[1] ?? ''))
    answers.push(m?.[2] ?? t)
    cur = m?.[3] ?? ''
  })
  parts.push(cur)
  if (new Set(answers.map((a) => a.toLowerCase())).size !== answers.length) return undefined
  return { t: 'cloze', parts, answers, bank: answers, title }
}

function makeTf(text: string, sets: Word[][]): Exercise | undefined {
  const ss = sentencesOf(text).filter((s) => s.split(' ').length <= 16 && !s.endsWith('?') && !/[@\d]/.test(s))
  if (ss.length < 3) return undefined
  const swap = (s: string) => {
    for (const set of sets) {
      const pool = set.map((w) => clean(w.w)).filter((w) => /^[a-z]+$/i.test(w))
      for (const w of pool) {
        // Solo sustantivos después de un determinante: la oración sigue bien armada.
        const re = new RegExp(`\\b(the|my|your|his|her|our|their|some) ${w}\\b`, 'i')
        const other = pool.find((x) => x !== w && !new RegExp(`\\b${x}\\b`, 'i').test(text))
        if (re.test(s) && other) return s.replace(re, `$1 ${other}`)
      }
    }
    return undefined
  }
  const items = ss.slice(0, 6).map((s, i) => {
    if (i % 2 === 0) return { s, ok: true }
    const f = swap(s)
    return f ? { s: f, ok: false } : undefined
  }).filter((x): x is { s: string; ok: boolean } => !!x).slice(0, 4)
  return items.length >= 2 && items.some((x) => !x.ok) ? { t: 'tf', text, items } : undefined
}

function makeCircle(s: string): Exercise | undefined {
  const from = hash(s) % CONFUSED.length
  for (let i = 0; i < CONFUSED.length; i++) {
    const [re, o] = CONFUSED[(from + i) % CONFUSED.length]!
    const m = re.exec(s)
    if (!m) continue
    const word = m[0]
    const low = word.toLowerCase()
    const cap = word[0] !== low[0]
    const opts = uniq([low, ...o]).slice(0, 3).map((x) => (cap ? x[0]!.toUpperCase() + x.slice(1) : x))
    return { t: 'circle', before: s.slice(0, m.index), after: s.slice(m.index + word.length), o: opts, a: word }
  }
  return undefined
}

const VERBS = 'like|live|work|want|go|play|eat|drink|study|speak|need|love'

/** Mete una palabra que sobra, de esas que se cuelan en español. */
export function withExtra(s: string): Exercise | undefined {
  const put = (i: number, w: string): Exercise => { const p = s.split(' '); p.splice(i, 0, w); return { t: 'cross', words: p, at: i } }
  const words = s.split(' ')
  const modal = words.findIndex((w) => /^(can|can't|should|must)$/i.test(w))
  if (modal >= 0 && modal < words.length - 1 && !s.endsWith('?')) return put(modal + 1, 'to')
  if (new RegExp(`^(I|You|We|They) (${VERBS})\\b`).test(s)) return put(1, s.startsWith('I ') ? 'am' : 'are')
  if (/^(He|She) \w+s\b/.test(s) && !/^(He|She) (is|was|has|does)\b/.test(s)) return put(1, 'is')
  const past = words.findIndex((w) => /^(went|saw|bought|ate|had|took)$/.test(w))
  if (past === 1) return put(1, 'did')
  return undefined
}

const THIRD: Record<string, string> = { has: 'have', goes: 'go', does: 'do', studies: 'study', watches: 'watch' }

/** Negativo y pregunta de oraciones simples. Si no es seguro, no la usa. */
const PERFECT = /^(?:have|has) (?:got|been|gone|done|seen|had|made|taken|eaten|written|\w+ed)\b/
const unsafe = (s: string) => /[,;:?]/.test(s) || PERFECT.test(s.split(' ').slice(1).join(' ')) || PERFECT.test(s.split(' ').slice(2).join(' '))

export function toNegative(s: string): string[] | undefined {
  if (unsafe(s)) return undefined
  const b = s.replace(/[.!]$/, '')
  let m = /^(I|You|We|They|He|She|It|My \w+|The \w+) (am|is|are|was|were|can) (.+)$/.exec(b)
  if (m) {
    const [, who, v, rest] = m
    const short: Record<string, string> = { is: "isn't", are: "aren't", was: "wasn't", were: "weren't", can: "can't" }
    return v === 'am' ? [`I'm not ${rest}.`, `I am not ${rest}.`] : [`${who} ${short[v!]} ${rest}.`, `${who} ${v === 'can' ? 'cannot' : `${v} not`} ${rest}.`]
  }
  m = /^(I|You|We|They) (like|have|live|work|want|go|play|eat|drink|study|speak|need|love) (.+)$/.exec(b)
  if (m) return [`${m[1]} don't ${m[2]} ${m[3]}.`, `${m[1]} do not ${m[2]} ${m[3]}.`]
  m = /^(He|She|My \w+) (likes|has|lives|works|wants|goes|plays|eats|drinks|studies|speaks|needs|loves) (.+)$/.exec(b)
  if (m) { const base = THIRD[m[2]!] ?? m[2]!.replace(/s$/, ''); return [`${m[1]} doesn't ${base} ${m[3]}.`, `${m[1]} does not ${base} ${m[3]}.`] }
  return undefined
}

export function toQuestion(s: string): string[] | undefined {
  if (unsafe(s)) return undefined
  const b = s.replace(/[.!]$/, '')
  const low = (w: string) => (/^(I|My)\b/.test(w) && w === 'I' ? w : w[0]!.toLowerCase() + w.slice(1))
  let m = /^(You|We|They|He|She|It|My \w+|The \w+) (is|are|was|were|can) (.+)$/.exec(b)
  if (m) return [`${m[2]![0]!.toUpperCase()}${m[2]!.slice(1)} ${low(m[1]!)} ${m[3]}?`]
  m = /^(You|We|They) (like|have|live|work|want|go|play|eat|drink|study|speak|need|love) (.+)$/.exec(b)
  if (m) return [`Do ${low(m[1]!)} ${m[2]} ${m[3]}?`]
  m = /^(He|She) (likes|has|lives|works|wants|goes|plays|eats|drinks|studies|speaks|needs|loves) (.+)$/.exec(b)
  if (m) return [`Does ${low(m[1]!)} ${THIRD[m[2]!] ?? m[2]!.replace(/s$/, '')} ${m[3]}?`]
  return undefined
}

const hide = (w: string) => [...w].map((c, i) => (i === 0 || i % 2 === 0 || !/[a-z]/i.test(c) ? c : '_')).join(' ')
const CLOCKS: [number, number, string][] = [[7, 0, "seven o'clock"], [9, 30, 'half past nine'], [3, 15, 'quarter past three'], [5, 45, 'quarter to six'], [12, 0, "twelve o'clock"], [8, 10, 'ten past eight'], [2, 40, 'twenty to three'], [11, 25, 'twenty-five past eleven']]
const chunk = <T,>(a: T[], n = 5) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n)).filter((c) => c.length >= 2)

const halves = (s: string): [string, string] => { const p = s.split(' '); const m = Math.ceil(p.length / 2); return [p.slice(0, m).join(' '), p.slice(m).join(' ')] }
/** Sin mitades repetidas: cada una tiene que tener una sola pareja posible. */
const uniqStart = (a: string[]) => { const seen = new Set<string>(); return a.filter((s) => { const [x, y] = halves(s).map((h) => h.toLowerCase()); if (seen.has(x!) || seen.has(y!)) return false; seen.add(x!); seen.add(y!); return true }) }
const cache = new WeakMap<Lesson, ActivityStep[]>()

export function activitySteps(l: Lesson): ActivityStep[] {
  let v = cache.get(l)
  if (!v) { v = buildSteps(l); cache.set(l, v) }
  return v
}

/** Todas las actividades tipo libro que permite el material de una lección. */
function buildSteps(l: Lesson): ActivityStep[] {
  const out: ActivityStep[] = []
  const add = (key: string, title: string, hint: string, kind: ActivityStep['kind'], items: (Exercise | undefined)[]) => {
    const ok = items.filter((x): x is Exercise => !!x)
    chunk(ok).forEach((part, i) => out.push({ key: `a-${key}${i}`, title: i ? `${title} ${i + 1}` : title, hint, kind, items: part }))
  }
  const words = l.vocab.flatMap((v) => v.words).filter((w) => w.es)
  const names = words.map((w) => clean(w.w))
  const texts = textOf(l)
  const sentences = uniq([...l.phrases.map((p) => p.en), ...l.ex.flatMap((e) => (e.t === 'order' ? [e.s] : [])), ...l.dialogues.flatMap((d) => d.lines.map((x) => x.en)), ...texts.flatMap(sentencesOf)]).filter((s) => usable(s) && s.split(' ').length >= 3 && s.split(' ').length <= 14)
  const h = hash(l.id)

  const cloze = texts.map((t) => makeCloze(t, names, l.title)).filter(Boolean)
  if (cloze.length) out.push({ key: 'a-cloze', title: 'Completá el texto', hint: 'Texto con banco de palabras', kind: 'read', items: cloze as Exercise[] })
  const tf = texts.map((t) => makeTf(t, l.vocab.map((v) => v.words))).filter(Boolean)
  if (tf.length) out.push({ key: 'a-tf', title: 'Verdadero o falso', hint: 'Leé y marcá', kind: 'read', items: tf as Exercise[] })
  add('circle', 'Rodeá la correcta', 'Elegí dentro de la oración', 'grammar', sentences.slice(0, 15).map(makeCircle))
  add('neg', 'Pasalo a negativo', 'Transformá la oración', 'build', sentences.map((s): Exercise | undefined => { const a = toNegative(s); return a && { t: 'rewrite', task: 'Escribila en negativo', s, a } }))
  add('ask', 'Pasalo a pregunta', 'Transformá la oración', 'build', sentences.map((s): Exercise | undefined => { const a = toQuestion(s); return a && { t: 'rewrite', task: 'Escribila como pregunta', s, a } }))
  for (const [i, d] of l.dialogues.entries()) if (d.lines.length >= 3 && new Set(d.lines.map((x) => x.en)).size === d.lines.length) {
    const heard = (h + i) % 2 === 1
    out.push({ key: `a-dlg${i}`, title: heard ? 'Escuchá y ordená' : 'Ordená la charla', hint: heard ? 'Con audio' : 'Numerá las líneas', kind: heard ? 'ear' : 'build', items: [{ t: 'dorder', lines: d.lines.map((x) => x.en), say: heard }] })
  }
  const fillable = (c: string) => c.trim() && c.split(' ').length <= 3 && !/[/()…]/.test(c)
  const tables = l.grammar.flatMap((g) => g.tables ?? []).filter((t) => t.rows.length >= 2 && t.head.length >= 2).flatMap((t): Exercise[] => {
    const rows = t.rows.map((r, i) => r.map((c, k) => (k === 1 + (i % Math.max(1, t.head.length - 1)) && fillable(c) ? { a: c } : c)))
    return rows.flat().some((c) => typeof c !== 'string') ? [{ t: 'table', head: t.head, rows }] : []
  })
  if (tables.length) out.push({ key: 'a-table', title: 'Completá la tabla', hint: 'Como en el libro', kind: 'grammar', items: tables.slice(0, 2) })
  // Clasificar: entre grupos de la lección o contra un tema que no tenga nada en común.
  const groups = l.vocab.filter((v) => v.words.length >= 3)
  const lower = new Set(names.map((n) => n.toLowerCase()))
  const other = [...topicDefs.slice(h % topicDefs.length), ...topicDefs].find((t) => !t.words.split(';').some((x) => lower.has(x.split('|')[0]!.toLowerCase())))
  const otherWords = other ? other.words.split(';').map((x) => x.split('|')[0]!).slice(h % 5, (h % 5) + 4) : []
  const firstWords = uniq((groups[0]?.words ?? []).map((w) => clean(w.w))).filter((w) => w.split(' ').length <= 2).slice(0, 4)
  const secondWords = uniq((groups[1]?.words ?? []).map((w) => clean(w.w))).filter((w) => w.split(' ').length <= 2 && !firstWords.includes(w)).slice(0, 4)
  if (groups[1] && firstWords.length >= 3 && secondWords.length >= 3 && groups[0]!.title !== groups[1].title) {
    out.push({ key: 'a-sort', title: 'Clasificá las palabras', hint: 'En dos columnas', kind: 'words', items: [{ t: 'sort', cols: [{ title: groups[0]!.title, words: firstWords }, { title: groups[1].title, words: secondWords }] }] })
  } else if (firstWords.length >= 3 && otherWords.length >= 3 && other) {
    out.push({ key: 'a-sort', title: 'Clasificá las palabras', hint: 'En dos columnas', kind: 'words', items: [{ t: 'sort', cols: [{ title: groups[0]!.title, words: firstWords }, { title: other.title, words: otherWords }] }] })
  }
  add('pic', 'Mirá y elegí', 'Palabra e imagen', 'words', names.filter((w) => EMOJI[w] ?? EMOJI[w.toLowerCase()]).map((w, i, all): Exercise | undefined => { const o = uniq([w, all[(i + 1) % all.length]!, all[(i + 2) % all.length]!, ...names.slice(0, 3)]).slice(0, 3); return o.length === 3 ? { t: 'pic', emoji: (EMOJI[w] ?? EMOJI[w.toLowerCase()])!, a: w, o } : undefined }))
  add('let', 'Completá las letras', 'Ortografía', 'words', words.filter((w) => /^[a-zA-Z]{4,12}$/.test(clean(w.w))).slice(0, 10).map((w): Exercise => ({ t: 'letters', w: clean(w.w), es: w.es, shown: hide(clean(w.w)) })))
  add('mem', 'Tapá y escribí', 'De memoria', 'pen', l.phrases.filter((p) => p.en.split(' ').length <= 8).slice(0, 5).map((p): Exercise => ({ t: 'recall', s: p.en, es: p.es })))
  if (texts[0] && names.length >= 6) {
    const inside = uniq(names).filter((w) => new RegExp(`\\b${w}\\b`, 'i').test(texts[0]!)).slice(0, 3)
    const outside = uniq(names).filter((w) => !new RegExp(`\\b${w}\\b`, 'i').test(texts[0]!)).slice(0, 3)
    if (inside.length >= 2 && outside.length >= 2) out.push({ key: 'a-tick', title: '¿Qué palabras aparecen?', hint: 'Marcá todas', kind: 'read', items: [{ t: 'tick', q: '¿Cuáles están en el texto?', text: texts[0], o: [...inside, ...outside], a: inside }] })
  }
  add('half', 'Uní las mitades', 'Formá oraciones', 'build', chunk(uniqStart(sentences.filter((s) => s.split(' ').length >= 5)), 4).filter((c) => c.length >= 3).slice(0, 3).map((c): Exercise => ({ t: 'match', pairs: c.map(halves) })))
  add('odd', '¿Cuál no va?', 'Encontrá la palabra distinta', 'words', firstWords.length >= 3 && other ? otherWords.slice(0, 3).map((w, i) => mc('¿Cuál no pertenece al grupo?', w, [...[...firstWords.slice(i), ...firstWords.slice(0, i)].slice(0, 3), w], `${w} es de otro tema: ${other.title.toLowerCase()}.`)) : [])
  add('x', 'Tachá la que sobra', 'Una palabra está de más', 'grammar', sentences.map(withExtra))
  // Escuchar: texto con huecos y charla desordenada.
  const talk = l.dialogues.find((d) => d.lines.map((x) => x.en).join(' ').split(' ').length >= 18)
  if (talk) {
    const said = talk.lines.map((x) => x.en).join(' ')
    const c = makeCloze(said, names)
    if (c?.t === 'cloze') out.push({ key: 'a-hear', title: 'Escuchá y completá', hint: 'Con audio', kind: 'ear', items: [{ ...c, say: said }] })
  }
  // Sonidos: el mismo y el distinto.
  const set = SOUND_SETS[h % SOUND_SETS.length]!
  const rival = SOUND_SETS[(h + 3) % SOUND_SETS.length]!
  const tip = phonemes.find((p) => p.ipa === set.ipa)?.tip
  add('snd', '¿Suena igual?', 'Compará los sonidos', 'sound', [
    mc(`¿Cuál tiene el mismo sonido que «${set.words[0]}»?`, set.words[1]!, [set.words[1]!, rival.words[0]!, rival.words[1]!], tip),
    mc('¿Cuál suena distinto a las otras?', rival.words[2]!, [set.words[1]!, set.words[2]!, set.words[3]!, rival.words[2]!], tip),
    mc(`¿Cuál tiene el mismo sonido que «${rival.words[0]}»?`, rival.words[3]!, [rival.words[3]!, set.words[0]!, set.words[2]!], phonemes.find((p) => p.ipa === rival.ipa)?.tip),
  ])
  if (/\b(numbers?|how much|how old|prices?|costs?|pounds?|dollars?|twenty|thirteen)\b/i.test(`${l.title} ${l.phrases.map((p) => p.en).join(' ')}`)) {
    add('num', 'Escuchá el número', 'Trece o treinta', 'ear', NUMBER_PAIRS.slice(0, 5).map(([a, b], i): Exercise => ({ t: 'listenpick', say: (h + i) % 2 ? a : b, o: [a, b] })))
  }
  const known = [...STRESS.keys()]
  const stressed = uniq([...names.map((w) => w.toLowerCase()).filter((w) => STRESS.has(w)), ...[0, 7, 14, 21].map((i) => known[(h + i) % known.length]!)]).slice(0, 5)
  add('str', 'Dónde va el acento', 'Sílaba fuerte', 'sound', stressed.map((w): Exercise => { const d = STRESS.get(w)!; const o = d.syl.map((_, i) => d.syl.map((x, k) => (k === i ? x.toUpperCase() : x)).join('')); return mc(`¿Dónde va el acento en «${w}»?`, o[d.at]!, o, `La sílaba fuerte es ${d.syl[d.at]}.`) }))
  if (/o'clock|what time|half past|quarter (?:past|to)/i.test(`${texts.join(' ')} ${l.phrases.map((p) => p.en).join(' ')}`)) {
    out.push({ key: 'a-clock', title: 'Mirá el reloj', hint: 'La hora en inglés', kind: 'ear', items: CLOCKS.slice(0, 5).map(([hh, m, a], i): Exercise => ({ t: 'clock', h: hh, m, a, o: uniq([a, CLOCKS[(i + 2) % 8]![2], CLOCKS[(i + 5) % 8]![2]]) })) })
  }
  return out
}
