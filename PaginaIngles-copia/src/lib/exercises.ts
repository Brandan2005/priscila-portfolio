/* Arma sesiones de ejercicios a partir de una lección o de varias unidades. */
import type { Course, Exercise, Lesson, Unit, Word } from '@/content/types'
import { irregulars, regulars } from '@/content/verbs'
import { sample, shuffle } from './text'

const lessonWords = (l: Lesson): Word[] => l.vocab.flatMap((v) => v.words).filter((w) => w.es)

const stripArticle = (w: string) => w.replace(/^(a|an|the)\s+/i, '')

export function wordExercises(ws: Word[], pool: Word[], n: number): Exercise[] {
  const out: Exercise[] = []
  const list = sample(ws, Math.min(n, ws.length))
  list.forEach((w, i) => {
    const others = sample(pool.filter((x) => x.w !== w.w && x.es !== w.es), 3)
    if (others.length < 2) return
    switch (i % 4) {
      case 0:
        out.push({ t: 'mc', q: `¿Cómo se dice «${w.es}»?`, a: w.w, o: shuffle([w.w, ...others.map((o) => o.w)]) })
        break
      case 1:
        out.push({ t: 'mc', q: `¿Qué significa «${w.w}»?`, a: w.es, o: shuffle([w.es, ...others.map((o) => o.es)]) })
        break
      case 2:
        out.push({ t: 'spell', w: stripArticle(w.w), es: w.es })
        break
      default:
        out.push({ t: 'listenpick', say: w.w, o: shuffle([w.w, ...others.slice(0, 2).map((o) => o.w)]) })
    }
  })
  return out
}

const matchFrom = (ws: Word[]): Exercise => ({
  t: 'match',
  pairs: sample(ws, Math.min(5, ws.length)).map((w) => [w.w, w.es] as [string, string]),
})

const WRITTEN: Exercise['t'][] = ['mc', 'gap', 'order', 'tr', 'fix', 'match', 'spell']
const AUDIO: Exercise['t'][] = ['listen', 'listenpick']

export function practiceSession(l: Lesson, n = 12): Exercise[] {
  const ws = lessonWords(l)
  const hand = sample(l.ex.filter((e) => WRITTEN.includes(e.t)), Math.ceil(n * 0.7))
  const gen = ws.length >= 4 ? wordExercises(ws, ws, Math.ceil(n * 0.25)) : []
  const set = shuffle([...hand, ...gen]).slice(0, n - 1)
  if (ws.length >= 5) set.splice(Math.floor(set.length / 2), 0, matchFrom(ws))
  return set
}

export function listenSession(l: Lesson): Exercise[] {
  const ws = lessonWords(l)
  const fromLines = l.dialogues
    .flatMap((d) => d.lines)
    .filter((x) => x.en.length < 60)
    .map((x): Exercise => ({ t: 'listen', s: x.en, es: x.es }))
  const picks = ws.length >= 3
    ? sample(ws, 3).map((w): Exercise => ({ t: 'listenpick', say: w.w, o: shuffle([w.w, ...sample(ws.filter((x) => x !== w), 2).map((x) => x.w)]) }))
    : []
  return shuffle([...l.ex.filter((e) => AUDIO.includes(e.t)), ...sample(fromLines, 3), ...picks]).slice(0, 10)
}

export function speakSession(l: Lesson): Exercise[] {
  const base = l.ex.filter((e) => e.t === 'speak')
  const fromPhrases = sample(l.phrases, 3).map((p): Exercise => ({ t: 'speak', s: p.en, es: p.es }))
  const fromSounds = sample(l.sounds.flatMap((s) => s.words).filter((w) => w.length > 2 && !w.includes('_')), 3).map(
    (w): Exercise => ({ t: 'speak', s: w }),
  )
  return shuffle([...base, ...fromPhrases, ...fromSounds]).slice(0, 8)
}

export const activeUnits = (c: Course, skipped: string[]) => c.units.filter((u) => !skipped.includes(u.id))

/** Un repaso abarca la unidad donde aparece y la anterior. */
export function reviseUnits(c: Course, lessonId: string): Unit[] {
  const i = c.units.findIndex((u) => u.lessons.some((l) => l.id === lessonId))
  return i < 0 ? [] : c.units.slice(Math.max(0, i - 1), i + 1)
}

/** Test escrito: gramática, vocabulario y escritura. Sin audio ni voz. */
export function theoryTest(units: Unit[], n = 25): Exercise[] {
  const lessons = units.flatMap((u) => u.lessons)
  const items = lessons.flatMap((l) => l.ex.filter((e) => ['mc', 'gap', 'fix', 'order', 'tr'].includes(e.t)))
  const ws = lessons.flatMap(lessonWords)
  const perType = (t: Exercise['t'], k: number) => sample(items.filter((e) => e.t === t), k)
  const set = [
    ...perType('mc', Math.ceil(n * 0.32)),
    ...perType('gap', Math.ceil(n * 0.28)),
    ...perType('fix', Math.ceil(n * 0.16)),
    ...perType('order', Math.ceil(n * 0.12)),
    ...perType('tr', Math.ceil(n * 0.12)),
  ]
  return [...shuffle(set).slice(0, n - 2), ...wordExercises(ws, ws, 2)]
}

export function mixedPractice(units: Unit[], n = 15): Exercise[] {
  const lessons = units.flatMap((u) => u.lessons)
  const all = lessons.flatMap((l) => l.ex.filter((e) => e.t !== 'speak'))
  return sample(all, n)
}

/* ── Verbos ─────────────────────────────────────────────────────── */

export function verbDrill(mode: 'book' | 'A2' | 'B1' | 'all', n = 12): Exercise[] {
  const pool = irregulars.filter((v) => {
    if (mode === 'book') return v.book
    if (mode === 'A2') return v.book || v.lvl === 'A1' || v.lvl === 'A2'
    if (mode === 'B1') return v.lvl !== 'B2'
    return true
  })
  const reg = regulars.filter((r) => r.book)
  const first = (s: string) => s.split(' / ')[0]!.replace(' /red/', '')
  const accept = (s: string) => s.split(' / ').map((x) => x.replace(' /red/', ''))
  const out: Exercise[] = []
  for (const v of sample(pool, Math.ceil(n * 0.75))) {
    const r = Math.random()
    if (r < 0.5) out.push({ t: 'gap', s: `${v.base} → ___`, a: accept(v.past), hint: `pasado de «${v.es}»` })
    else if (r < 0.75 && mode !== 'book') out.push({ t: 'gap', s: `${v.base} → ${first(v.past)} → ___`, a: accept(v.pp), hint: 'participio' })
    else out.push({ t: 'tr', es: `${v.es} (pasado)`, a: accept(v.past) })
  }
  for (const v of sample(reg, Math.floor(n * 0.25))) out.push({ t: 'gap', s: `${v.base} → ___`, a: [v.past], hint: `pasado de «${v.es}»` })
  return shuffle(out)
}

export function edDrill(n = 10): Exercise[] {
  return sample(regulars.filter((r) => r.book && !r.base.includes(' ')), n).map((v): Exercise => ({
    t: 'mc',
    q: `¿Cómo suena -ed en «${v.past}»?`,
    a: v.sound,
    o: ['/t/', '/d/', '/ɪd/'],
  }))
}

/* ── Números, hora, fechas, precios, deletreo ───────────────────── */

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

export function numberWord(n: number): string {
  if (n < 20) return ONES[n]!
  if (n === 100) return 'a hundred'
  const t = TENS[Math.floor(n / 10)]!
  return n % 10 ? `${t}-${ONES[n % 10]}` : t
}

const ORD: Record<number, string> = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth', 16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth', 20: 'twentieth', 30: 'thirtieth' }

export function ordinalWord(n: number): string {
  if (ORD[n]) return ORD[n]!
  const u = n % 10
  return `${TENS[Math.floor(n / 10)]}-${ORD[u]}`
}

const suffix = (n: number) => {
  if (n % 100 >= 11 && n % 100 <= 13) return 'th'
  return ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'
}

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function timeWords(h: number, m: number): string {
  const next = (h % 12) + 1
  const hw = ONES[h === 0 ? 12 : h]!
  const nw = ONES[next]!
  if (m === 0) return `${hw} o'clock`
  if (m === 15) return `a quarter past ${hw}`
  if (m === 30) return `half past ${hw}`
  if (m === 45) return `a quarter to ${nw}`
  if (m < 30) return `${numberWord(m)} past ${hw}`
  return `${numberWord(60 - m)} to ${nw}`
}

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))

export type DrillKind = 'numbers' | 'teens' | 'time' | 'dates' | 'prices' | 'spelling' | 'phone'

export function drill(kind: DrillKind, n = 10): Exercise[] {
  const out: Exercise[] = []
  for (let i = 0; i < n; i++) {
    if (kind === 'numbers') {
      const v = rnd(11, 100)
      out.push(i % 2 ? { t: 'gap', s: `${v} = ___`, a: [numberWord(v), numberWord(v).replace('-', ' ')] } : { t: 'listenpick', say: String(v), o: shuffle([String(v), String(rnd(11, 99)), String(rnd(11, 99))].filter((x, k, a) => a.indexOf(x) === k)) })
    } else if (kind === 'teens') {
      const b = rnd(3, 9)
      const teen = b * 1 + 10
      const ty = b * 10
      const say = Math.random() < 0.5 ? teen : ty
      out.push({ t: 'listenpick', say: numberWord(say), o: [numberWord(teen), numberWord(ty)] })
    } else if (kind === 'time') {
      const h = rnd(1, 12)
      const m = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][rnd(0, 11)]!
      const label = `${h}.${String(m).padStart(2, '0')}`
      const words = timeWords(h, m)
      if (i % 2) out.push({ t: 'mc', q: `${label} is…`, a: words, o: shuffle([words, timeWords(h, (m + 15) % 60), timeWords(h % 12 + 1, m)].filter((x, k, a) => a.indexOf(x) === k)) })
      else out.push({ t: 'gap', s: `${label} = It's ___`, a: [words, words.replace('a quarter', 'quarter')] })
    } else if (kind === 'dates') {
      const d = rnd(1, 31)
      const mo = rnd(0, 11)
      const said = `the ${ordinalWord(d)} of ${MONTHS[mo]}`
      if (i % 2) out.push({ t: 'gap', s: `${d}${suffix(d)} ${MONTHS[mo]} = ___`, a: [said, said.replace(/-/g, ' ')], hint: 'the … of …' })
      else out.push({ t: 'listenpick', say: said, o: shuffle([said, `the ${ordinalWord(rnd(1, 31))} of ${MONTHS[mo]}`, `the ${ordinalWord(d)} of ${MONTHS[(mo + 1) % 12]}`].filter((x, k, a) => a.indexOf(x) === k)) })
    } else if (kind === 'prices') {
      const cur = [['£', 'pounds', 'pound'], ['€', 'euros', 'euro'], ['$', 'dollars', 'dollar']][rnd(0, 2)]!
      const a = rnd(2, 60)
      const b = [20, 25, 50, 75, 99][rnd(0, 4)]!
      const label = `${cur[0]}${a}.${b}`
      const words = `${numberWord(a)} ${cur[1]} ${numberWord(b)}`
      out.push(i % 2 ? { t: 'gap', s: `${label} = ___`, a: [words, words.replace(/-/g, ' ')] } : { t: 'listenpick', say: words, o: shuffle([words, `${numberWord(a + 1)} ${cur[1]} ${numberWord(b)}`, `${numberWord(a)} ${cur[1]} ${numberWord(b === 20 ? 25 : 20)}`]) })
    } else if (kind === 'spelling') {
      const names = ['GARCIA', 'WALKER', 'PEREZ', 'JOHNSON', 'RUIZ', 'HUGHES', 'YATES', 'GIMENEZ', 'VEGA', 'HIGGINS', 'WILKINS', 'QUIROGA', 'JAIME', 'EGUIA', 'GAUNA']
      const w = names[rnd(0, names.length - 1)]!
      out.push({ t: 'listen', s: w.split('').join('-'), es: 'Escribí las letras que escuchás' })
    } else {
      const num = `0${rnd(1, 9)}${rnd(100, 999)} ${rnd(100, 999)} ${rnd(100, 999)}`
      out.push({ t: 'listen', s: num.split('').join(' ').replace(/ {3}/g, ', '), es: 'Escribí los números' })
    }
  }
  return out
}

/** Resumen de un ejercicio con su respuesta, para listas de errores. */
export function describe(e: Exercise): string {
  switch (e.t) {
    case 'mc':
      return `${e.q} → ${e.a}`
    case 'gap':
      return `${e.s.replace('___', `[${e.a[0]}]`)}`
    case 'tr':
      return `${e.es} → ${e.a[0]}`
    case 'fix':
      return `${e.s} → ${e.a[0]}`
    case 'order':
    case 'listen':
    case 'speak':
      return e.s
    case 'spell':
      return `${e.es} → ${e.w}`
    case 'listenpick':
      return e.say
    case 'match':
      return e.pairs.map((p) => p[0]).join(', ')
    case 'conv':
      return `Completar: ${e.a}`
    case 'audioq':
    case 'pic':
    case 'clock':
      return `${e.t === 'audioq' ? e.q : e.t === 'pic' ? e.emoji : 'Reloj'} → ${e.a}`
    case 'cloze':
      return e.answers.join(', ')
    case 'circle':
      return `${e.before}[${e.a}]${e.after}`
    case 'tf':
      return e.items.map((x) => `${x.s}: ${x.ok ? 'verdadero' : 'falso'}`).join(' · ')
    case 'sort':
      return e.cols.map((c) => `${c.title}: ${c.words.join(', ')}`).join(' · ')
    case 'dorder':
      return e.lines.join(' / ')
    case 'table':
      return e.rows.flat().map((c) => (typeof c === 'string' ? c : c.a)).join(', ')
    case 'cross':
      return e.words.filter((_, i) => i !== e.at).join(' ')
    case 'rewrite':
      return `${e.s} → ${e.a[0]}`
    case 'letters':
      return `${e.es} → ${e.w}`
    case 'recall':
      return e.s
    case 'tick':
      return `${e.q} → ${e.a.join(', ')}`
  }
}
