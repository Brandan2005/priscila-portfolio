/* Explica en simple por qué una respuesta es la correcta. Las reglas miran la respuesta
   y la consigna; si ninguna aplica, se da una explicación según el tipo de ejercicio. */
import type { Exercise } from '@/content/types'
import { describe as summary } from './exercises'

const RULES: [RegExp, string, RegExp?][] = [
  [/^the (\w+est|most \w+|best|worst)$/, 'Para destacar uno entre varios se usa the + -est o the most: the biggest, the most expensive.'],
  [/^\w+$/, 'Después de do, does o did, y en negativo con don\'t o didn\'t, el verbo va en su forma base.', /\b(did|do|does|didn't|don't|doesn't)\b[^.?]*___/i],
  [/^will have /, 'Will have + participio dice qué va a estar terminado en un momento futuro.'],
  [/^(since)$/, 'Since va con un punto en el tiempo: since 2015. For va con una duración: for ten years.'],
  [/^(for)$/, 'For indica duración: for ten years.'],
  [/^(ago)$/, 'Ago va después de un tiempo y con pasado simple: two years ago.'],
  [/^(at)$/, 'At va con horas y lugares puntuales: at seven, at home.'],
  [/^(on)$/, 'On va con días y fechas: on Monday, on 5th May.'],
  [/^(in)$/, 'In va con meses, años y partes del día: in May, in the morning.'],
  [/^(a|an)$/, 'An se usa antes de sonido vocal y a antes de sonido consonante.'],
  [/^(much)$/, 'Much va con lo que no se cuenta: much water.'],
  [/^(many)$/, 'Many va con lo que se cuenta: many chairs.'],
  [/^(any)$/, 'Any va en negativos y preguntas; some, en afirmativos.'],
  [/^(some)$/, 'Some va en afirmativos y al ofrecer algo.'],
  [/^(who)$/, 'Who se refiere a personas.'],
  [/^(which)$/, 'Which se refiere a cosas o a toda una idea.'],
  [/^(whose)$/, 'Whose indica de quién es algo.'],
  [/^(were)$/, 'En el condicional hipotético se usa were con todas las personas: If I were you.'],
  [/^(is|are|am)$/, 'To be cambia según la persona: I am, he/she/it is, you/we/they are.'],
  [/^(do|does|did)$/, 'Las preguntas del presente y el pasado simple llevan do, does o did antes de la persona.'],
  [/^(can|could|should|must|might|may)$/, 'Los modales van seguidos del verbo sin to y no cambian con he o she.'],
  [/^(have to)$/, 'Have to expresa una obligación.'],
  [/^(going to|'m going to)$/, 'Going to se usa para planes ya decididos.'],
  [/^will /, 'Will + verbo se usa para el futuro, también después de una condición con if + presente.'],
  [/^would /, 'Would + verbo aparece en el condicional hipotético: if + pasado, would + verbo.'],
  [/^had (\w+)$/, 'Had + participio es el pasado perfecto: algo anterior a otro momento del pasado.'],
  [/^(had already|had been)/, 'Had + participio marca lo que pasó antes de otro hecho pasado.'],
  [/^(have|has) (\w+)$/, 'Have o has + participio conecta el pasado con el presente.'],
  [/^(is|are|am) \w+ing$/, 'Be + ing describe lo que pasa en este momento.'],
  [/^(was|were) \w+ing$/, 'Was o were + ing describe una acción en curso en el pasado.'],
  [/^(was|were|is|are) \w+(ed|en|t)$/, 'Es voz pasiva: be + participio, cuando importa la acción y no quién la hace.'],
  [/^to have \w+/, 'To have + participio habla de algo anterior en construcciones como is thought to.'],
  [/\w+er$/, 'Con adjetivos cortos el comparativo se forma con -er; se compara con than.', /\bthan\b/i],
  [/^(put|take|give|look|turn|get) \w+$|^up$|^off$|^out$/, 'Es un phrasal verb: verbo y partícula forman un significado propio, que conviene aprender junto.'],
  [/^(being|\w+ing)$/, 'Después de preposiciones y de verbos como enjoy, suggest o deny va -ing.'],
  [/^to \w+$/, 'Después de verbos como want, decide o hope va to + verbo.'],
  [/^(went|saw|bought|took|came|had|made|got|said|did)$/, 'Es un pasado irregular: se aprende de memoria. Con yesterday o last week va pasado simple.'],
  [/^(\w+ed)$/, 'Es have + objeto + participio: otra persona lo hace por vos.', /\b(having|get|got|had) \w* ?\w* ?___/i],
  [/^(\w+ed)$/, 'En estilo indirecto el verbo retrocede un tiempo: where I live pasa a where I lived.', /\basked\b/i],
  [/^(\w+ed)$/, 'Con yesterday, last o ago va pasado simple; los regulares terminan en -ed.', /yesterday|last|ago/i],
  [/^(works|lives|goes|has|does|plays|watches|studies|likes)$/, 'Con he, she o it el presente simple lleva s.'],
]

const GENERIC = 'Es la opción que forma una frase correcta y natural en inglés.'

/** rule: la regla de la lección, para cuando no hay una explicación más puntual. */
export function explain(e: Exercise, rule?: string): string {
  if ('why' in e && e.why) return e.why
  if (e.t === 'cloze') return 'Leé la oración completa: el significado te dice qué palabra va.'
  if (e.t === 'tf') return 'Volvé al texto y buscá la frase exacta.'
  if (e.t === 'sort') return 'Pensá qué tienen en común las palabras de cada grupo.'
  if (e.t === 'dorder') return 'En una charla, cada línea responde a la anterior.'
  if (e.t === 'cross') return 'Si la sacás, la oración queda correcta: esa palabra sobraba.'
  if (e.t === 'clock') return 'Past es después de la hora; to, antes de la próxima.'
  if (e.t === 'conv') return 'Es la respuesta que tiene sentido con lo que dijo la otra persona y con lo que sigue en la charla.'
  if (e.t === 'audioq') return 'La respuesta está en el audio. Volvé a leerlo abajo y ubicá la frase clave.'
  if (e.t === 'mc') {
    if (e.q.includes('\n\n')) return 'La respuesta está en el texto: buscá la frase que dice lo mismo con otras palabras.'
    const a = e.a.toLowerCase()
    return RULES.find(([re, , q]) => re.test(a) && (!q || q.test(e.q)))?.[1] ?? (rule ? `Regla de esta lección: ${rule}` : GENERIC)
  }
  return rule ? `Regla de esta lección: ${rule}` : 'Compará tu respuesta con la forma correcta.'
}

export interface Review {
  q: string
  a: string
  why: string
  /** Transcripción, cuando fue un audio. */
  lines?: string
}

export function reviewOf(e: Exercise): Review {
  const lines = e.t === 'audioq' ? e.lines.map((l) => `${l.who}: ${l.en}`).join(' ') : undefined
  if (e.t === 'mc') return { q: e.q.split('\n\n').at(-1)!, a: e.a, why: explain(e) }
  if (e.t === 'conv') return { q: e.lines.map((l) => l.en).join(' / '), a: e.a, why: explain(e) }
  if (e.t === 'audioq') return { q: e.q, a: e.a, why: explain(e), lines }
  return { q: summary(e), a: '', why: explain(e) }
}
