/* Pasos adicionales de un nivel: verbos, significado de palabras, escucha, escritura y
   repaso del nivel anterior, repartidos entre las unidades hasta llegar a la meta. */
import { writingPrompt, type Difficulty } from '@/lib/writingGen'
import { microSteps } from '@/lib/microPath'
import type { AgeGroup } from '@/lib/age'
import { LEVELS, type Cefr } from '../levels'
import { talks } from '../listening'
import type { BonusStep, Exercise, Unit, Word } from '../types'
import { mc } from '../types'
import { irregulars, regulars, pastOf } from '../verbs'

const SIZE = 6
const chunks = <T,>(a: T[], n = SIZE) => Array.from({ length: Math.floor(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))
/** Mezcla fija: siempre da el mismo orden, para que el progreso no se mueva. */
const spread = <T,>(a: T[], step = 7) => a.map((_, i) => a[(i * step) % a.length]!).filter((x, i, all) => all.indexOf(x) === i)
const uniq = (o: string[]) => [...new Set(o)]
const clean = (s: string) => s.split(' / ')[0]!.replace(/\s*\/.*$/, '').trim()

function verbSteps(level: Cefr): BonusStep[] {
  const i = LEVELS.indexOf(level)
  const mine = irregulars.filter((v) => LEVELS.indexOf(v.lvl) <= i)
  const past = chunks(mine).map((part, n): BonusStep => ({
    key: `b-past${n}`, title: 'Pasados irregulares', hint: 'Elegí la forma correcta', kind: 'grammar',
    items: part.map((v) => { const a = clean(v.past); return mc(`Pasado de «${v.base}» (${v.es})`, a, uniq([a, v.base, `${v.base}ed`, clean(v.pp)])) }),
  }))
  const part2 = i < 2 ? [] : chunks(mine).map((part, n): BonusStep => ({
    key: `b-pp${n}`, title: 'Participios', hint: 'Para perfectos y pasiva', kind: 'grammar',
    items: part.map((v) => { const a = clean(v.pp); return mc(`Participio de «${v.base}»`, a, uniq([a, v.base, clean(v.past), `${v.base}ed`])) }),
  }))
  const reg = chunks(regulars).map((part, n): BonusStep => ({
    key: `b-reg${n}`, title: 'Verbos regulares', hint: 'Pasado y significado', kind: 'grammar',
    items: part.map((v) => { const a = pastOf(v.base); return mc(`Pasado de «${v.base}»`, a, uniq([a, v.base, `${v.base}s`, `${v.base}ing`])) }),
  }))
  return [...spread(past), ...spread(part2), ...spread(reg)]
}

function wordSteps(words: Word[]): BonusStep[] {
  const list = words.filter((w, i) => w.es && words.findIndex((x) => x.w === w.w || x.es === w.es) === i)
  const wrong = (i: number, f: (w: Word) => string) => [1, 3, 5].map((k) => f(list[(i + k * 11) % list.length]!))
  const items = (dir: boolean) => list.map((w, i) => (dir ? mc(`¿Qué significa «${w.w}»?`, w.es, uniq([w.es, ...wrong(i, (x) => x.es)])) : mc(`¿Cómo se dice «${w.es}»?`, w.w, uniq([w.w, ...wrong(i, (x) => x.w)])))).filter((e) => e.t === 'mc' && e.o.length > 2)
  return [
    ...chunks(items(true)).map((p, n): BonusStep => ({ key: `b-mean${n}`, title: '¿Qué significa?', hint: 'Del inglés al español', kind: 'words', items: p })),
    ...chunks(items(false)).map((p, n): BonusStep => ({ key: `b-say${n}`, title: '¿Cómo se dice?', hint: 'Del español al inglés', kind: 'words', items: p })),
  ]
}

function talkSteps(level: Cefr): BonusStep[] {
  const items = talks.filter((t) => t.level === level).flatMap((t) => (t.questions ?? []).map((q): Exercise => ({ t: 'audioq', lines: t.lines, q: q.q, a: q.a, o: q.o })))
  return chunks(items, 3).map((p, n) => ({ key: `b-talk${n}`, title: 'Conversaciones', hint: 'Escuchá y respondé', kind: 'ear', items: p }))
}

function reviewSteps(units: Unit[], tag: string, label: string): BonusStep[] {
  const lessons = units.flatMap((u) => u.lessons)
  const ex = spread(lessons.flatMap((l) => l.ex.filter((e) => e.t === 'mc' || e.t === 'gap' || e.t === 'fix' || e.t === 'tr')))
  return chunks(ex).map((p, n) => ({ key: `b-${tag}${n}`, title: label, hint: 'Mezcla de unidades', kind: 'grammar', items: p }))
}

function phraseSteps(units: Unit[]): BonusStep[] {
  const ph = spread(units.flatMap((u) => u.lessons.flatMap((l) => l.phrases)).filter((p) => p.en.split(/\s+/).length <= 12))
  return [
    ...chunks(ph).map((p, n): BonusStep => ({ key: `b-dict${n}`, title: 'Dictado del nivel', hint: 'Entrená el oído', kind: 'ear', items: p.map((x) => ({ t: 'listen', s: x.en, es: x.es })) })),
    ...chunks(ph).map((p, n): BonusStep => ({ key: `b-oral${n}`, title: 'Repetí en voz alta', hint: 'Fluidez', kind: 'mouth', items: p.map((x) => ({ t: 'speak', s: x.en, es: x.es })) })),
    ...chunks(ph).map((p, n): BonusStep => ({ key: `b-tr${n}`, title: 'Traducí sin mirar', hint: 'Del español al inglés', kind: 'build', items: p.map((x) => ({ t: 'tr', es: x.es, a: [x.en.replace(/[.!?]$/, '')] })) })),
  ]
}

const DIFF: Difficulty[] = ['facil', 'media', 'dificil']

/** Reparte pasos entre las unidades hasta llegar a la meta del nivel. */
export function withBonus(units: Unit[], level: Cefr, group: AgeGroup, target: number, lower: Unit[]): Unit[] {
  const have = units.flatMap((u) => u.lessons).flatMap(microSteps).length
  const per = Math.ceil(Math.max(0, target - have) / units.length)
  if (!per) return units
  const words = units.flatMap((u) => u.lessons.flatMap((l) => [...l.vocab.flatMap((v) => v.words), ...(l.extra?.words ?? [])]))
  const sources = [verbSteps(level), wordSteps(words), talkSteps(level), reviewSteps(units, 'mix', 'Mezcla del nivel'), phraseSteps(units), reviewSteps(lower, 'low', 'Repaso del nivel anterior')].map((s) => [...s])
  let writings = 0
  let turn = 0
  const next = (): BonusStep => {
    for (let k = 0; k < sources.length; k++) {
      const s = sources[turn++ % sources.length]!
      const step = s.shift()
      if (step) return step
    }
    const n = writings++
    return { key: `b-w${n}`, title: 'Escribí', hint: 'Consigna extra', kind: 'pen', task: writingPrompt(level, group, DIFF[n % 3]!, n) }
  }
  return units.map((u, i) => ({
    ...u,
    lessons: u.lessons.map((l, j) => {
      if (j > 0) return l
      const steps = Array.from({ length: per }, next)
      // Una consigna extra de escritura por unidad, en dificultad creciente.
      steps.push({ key: `b-wu${i}`, title: 'Escribí más', hint: 'Consigna extra', kind: 'pen', task: writingPrompt(level, group, DIFF[i % 3]!, i + 100) })
      return { ...l, bonus: steps }
    }),
  }))
}
