/* Todos los tiempos verbales, con sus formas para cualquier verbo. */
import type { Cefr } from './levels'
import { mc, type Exercise } from './types'
import { conjugate } from './verbs'

type C = ReturnType<typeof conjugate>
/** Primera forma, sin la nota de pronunciación: read /red/ queda read. */
const first = (s: string) => s.split(' / ')[0]!.replace(/\s*\/.*$/, '').trim()

export interface Tense {
  id: string
  group: string
  name: string
  es: string
  level: Cefr
  use: string
  signals: string
  yes: (c: C) => string
  no: (c: C) => string
  ask: (c: C) => string
  /** Oración de práctica con hueco. */
  cue: string
}

const T = (id: string, group: string, name: string, es: string, level: Cefr, use: string, signals: string, yes: Tense['yes'], no: Tense['no'], ask: Tense['ask'], cue: string): Tense => ({ id, group, name, es, level, use, signals, yes, no, ask, cue })
const P = first
export const tenses: Tense[] = [
  T('ps', 'Presente', 'Present simple', 'Ella trabaja', 'A1', 'Rutinas, hechos y cosas que siempre son así.', 'always, usually, every day, never', (c) => `She ${c.third}.`, (c) => `She doesn't ${c.base}.`, (c) => `Does she ${c.base}?`, 'She ___ every day.'),
  T('pc', 'Presente', 'Present continuous', 'Ella está trabajando', 'A1', 'Lo que pasa ahora o en estos días.', 'now, at the moment, today', (c) => `She is ${c.ing}.`, (c) => `She isn't ${c.ing}.`, (c) => `Is she ${c.ing}?`, 'Look! She ___ right now.'),
  T('pp', 'Presente', 'Present perfect', 'Ella ha trabajado', 'A2', 'Experiencias y pasado con resultado o conexión con hoy.', 'ever, never, already, yet, just, for, since', (c) => `She has ${P(c.pp)}.`, (c) => `She hasn't ${P(c.pp)}.`, (c) => `Has she ${P(c.pp)}?`, 'She ___ already.'),
  T('ppc', 'Presente', 'Present perfect continuous', 'Ella ha estado trabajando', 'B1', 'Algo que empezó antes y sigue, destacando la duración.', 'for, since, all day, how long', (c) => `She has been ${c.ing}.`, (c) => `She hasn't been ${c.ing}.`, (c) => `Has she been ${c.ing}?`, 'She ___ for three hours and she is tired.'),
  T('pas', 'Pasado', 'Past simple', 'Ella trabajó', 'A1', 'Acciones terminadas en un momento del pasado.', 'yesterday, last week, ago, in 2010', (c) => `She ${P(c.past)}.`, (c) => `She didn't ${c.base}.`, (c) => `Did she ${c.base}?`, 'She ___ yesterday.'),
  T('pac', 'Pasado', 'Past continuous', 'Ella estaba trabajando', 'A2', 'Acción en curso en el pasado, muchas veces interrumpida.', 'while, when, at eight last night', (c) => `She was ${c.ing}.`, (c) => `She wasn't ${c.ing}.`, (c) => `Was she ${c.ing}?`, 'She ___ when the phone rang.'),
  T('pap', 'Pasado', 'Past perfect', 'Ella había trabajado', 'B1', 'Algo anterior a otro momento del pasado.', 'before, after, by the time, already', (c) => `She had ${P(c.pp)}.`, (c) => `She hadn't ${P(c.pp)}.`, (c) => `Had she ${P(c.pp)}?`, 'By the time we arrived, she ___.'),
  T('papc', 'Pasado', 'Past perfect continuous', 'Ella había estado trabajando', 'B2', 'Duración de algo antes de otro momento del pasado.', 'for, since, before, how long', (c) => `She had been ${c.ing}.`, (c) => `She hadn't been ${c.ing}.`, (c) => `Had she been ${c.ing}?`, 'She was tired because she ___ for hours.'),
  T('will', 'Futuro', 'Future with will', 'Ella trabajará', 'A2', 'Decisiones del momento, promesas y predicciones.', 'tomorrow, I think, probably', (c) => `She will ${c.base}.`, (c) => `She won't ${c.base}.`, (c) => `Will she ${c.base}?`, 'I think she ___ tomorrow.'),
  T('goingto', 'Futuro', 'Be going to', 'Ella va a trabajar', 'A2', 'Planes decididos y lo que se ve que va a pasar.', 'next week, tonight, soon', (c) => `She is going to ${c.base}.`, (c) => `She isn't going to ${c.base}.`, (c) => `Is she going to ${c.base}?`, 'She has decided: she ___ next week.'),
  T('fpc', 'Futuro', 'Present continuous para futuro', 'Ella trabaja mañana (arreglado)', 'A2', 'Citas y planes ya acordados, con día y hora.', 'on Friday, at six, this weekend', (c) => `She is ${c.ing} on Friday.`, (c) => `She isn't ${c.ing} on Friday.`, (c) => `Is she ${c.ing} on Friday?`, 'It is in her diary: she ___ on Friday.'),
  T('fps', 'Futuro', 'Present simple para futuro', 'Ella trabaja a las nueve (horario)', 'B1', 'Horarios fijos, como trenes y clases.', 'timetable, at nine, on Monday', (c) => `She ${c.third} at nine tomorrow.`, (c) => `She doesn't ${c.base} at nine tomorrow.`, (c) => `Does she ${c.base} at nine tomorrow?`, 'According to the timetable, she ___ at nine tomorrow.'),
  T('fc', 'Futuro', 'Future continuous', 'Ella estará trabajando', 'B1', 'Acción en curso en un momento del futuro.', 'this time tomorrow, at ten tomorrow', (c) => `She will be ${c.ing}.`, (c) => `She won't be ${c.ing}.`, (c) => `Will she be ${c.ing}?`, 'This time tomorrow she ___.'),
  T('fp', 'Futuro', 'Future perfect', 'Ella habrá trabajado', 'B2', 'Lo que va a estar terminado antes de un momento futuro.', 'by next year, by then, by Friday', (c) => `She will have ${P(c.pp)}.`, (c) => `She won't have ${P(c.pp)}.`, (c) => `Will she have ${P(c.pp)}?`, 'By next year she ___.'),
  T('fpcc', 'Futuro', 'Future perfect continuous', 'Ella habrá estado trabajando', 'C1', 'Duración hasta un momento futuro.', 'for ten years by June', (c) => `She will have been ${c.ing}.`, (c) => `She won't have been ${c.ing}.`, (c) => `Will she have been ${c.ing}?`, 'By June she ___ for ten years.'),
  T('fip', 'Futuro', 'Future in the past', 'Ella iba a trabajar', 'B2', 'Lo que en el pasado todavía era futuro.', 'was going to, would', (c) => `She was going to ${c.base}.`, (c) => `She wasn't going to ${c.base}.`, (c) => `Was she going to ${c.base}?`, 'She said she ___, but she changed her mind.'),
  T('c0', 'Condicionales', 'Zero conditional', 'Si llueve, se moja', 'A2', 'Verdades generales.', 'if + presente, presente', (c) => `If she is free, she ${c.third}.`, (c) => `If she is ill, she doesn't ${c.base}.`, (c) => `Does she ${c.base} if she is free?`, 'If she has time, she always ___.'),
  T('c1', 'Condicionales', 'First conditional', 'Si puede, trabajará', 'A2', 'Algo posible en el futuro.', 'if + presente, will', (c) => `If she can, she will ${c.base}.`, (c) => `If she is ill, she won't ${c.base}.`, (c) => `Will she ${c.base} if she can?`, 'If she can, she ___.'),
  T('c2', 'Condicionales', 'Second conditional', 'Si pudiera, trabajaría', 'B1', 'Algo imaginario en el presente.', 'if + pasado, would', (c) => `If she could, she would ${c.base}.`, (c) => `If she were ill, she wouldn't ${c.base}.`, (c) => `Would she ${c.base} if she could?`, 'If she could, she ___.'),
  T('c3', 'Condicionales', 'Third conditional', 'Si hubiera podido, habría trabajado', 'B2', 'Imaginar un pasado distinto.', 'if + had + participio, would have', (c) => `If she had known, she would have ${P(c.pp)}.`, (c) => `If she had been ill, she wouldn't have ${P(c.pp)}.`, (c) => `Would she have ${P(c.pp)} if she had known?`, 'If she had known, she ___.'),
  T('cm', 'Condicionales', 'Mixed conditional', 'Si hubiera estudiado, hoy trabajaría', 'C1', 'Un pasado distinto con efecto hoy.', 'if + had + participio, would + verbo', (c) => `If she had studied, she would ${c.base} now.`, (c) => `If she had studied, she wouldn't ${c.base} now.`, (c) => `Would she ${c.base} now if she had studied?`, 'If she had studied, she ___ now.'),
  T('pvp', 'Voz pasiva', 'Passive: present', 'Se hace', 'B1', 'Importa la acción, no quién la hace.', 'by, every day', (c) => `It is ${P(c.pp)}.`, (c) => `It isn't ${P(c.pp)}.`, (c) => `Is it ${P(c.pp)}?`, 'It ___ every day.'),
  T('pvs', 'Voz pasiva', 'Passive: past', 'Se hizo', 'B1', 'La acción pasada, sin importar quién.', 'by, in 2010', (c) => `It was ${P(c.pp)}.`, (c) => `It wasn't ${P(c.pp)}.`, (c) => `Was it ${P(c.pp)}?`, 'It ___ in 2010.'),
  T('pvf', 'Voz pasiva', 'Passive: future y perfect', 'Se hará, se ha hecho', 'B2', 'Pasiva con will y have.', 'soon, already', (c) => `It will be ${P(c.pp)}. It has been ${P(c.pp)}.`, (c) => `It won't be ${P(c.pp)}. It hasn't been ${P(c.pp)}.`, (c) => `Will it be ${P(c.pp)}? Has it been ${P(c.pp)}?`, 'It ___ soon.'),
]

export const tenseGroups = [...new Set(tenses.map((t) => t.group))]

const ORDER: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const VERBS = ['work', 'study', 'cook', 'travel', 'train', 'paint', 'clean', 'practise', 'write', 'read', 'sing', 'drive', 'swim', 'run']
const answer = (t: Tense, c: C) => {
  const body = t.yes(c).replace(/[.?]$/, '').replace(/^If \w+ \w+( \w+)?, /, '').replace(/^(She|It) /i, '').replace(/^she /, '').replace(/ on Friday$| at nine tomorrow$| now$/, '').split('. ')[0]!
  return body
}

/** Ronda infinita: elegí el tiempo correcto según la pista. */
export function tenseDrill(level: Cefr, n = 10, seed = Date.now()): Exercise[] {
  const top = ORDER.indexOf(level)
  const pool = tenses.filter((t) => ORDER.indexOf(t.level) <= top && t.group !== 'Voz pasiva')
  return Array.from({ length: n }, (_, i) => {
    const t = pool[(seed + i * 5) % pool.length]!
    const c = conjugate(VERBS[(seed + i * 3) % VERBS.length]!)
    const a = answer(t, c)
    const others = pool.filter((x) => x !== t).map((x) => answer(x, c)).filter((x) => x !== a)
    const o = [...new Set([a, others[(seed + i) % others.length]!, others[(seed + i + 3) % others.length]!, others[(seed + i + 7) % others.length]!])]
    return mc(`${t.cue} (${c.base})`, a, o, `${t.name}: ${t.use}`)
  })
}
