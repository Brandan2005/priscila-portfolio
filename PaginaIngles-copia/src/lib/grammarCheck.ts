/* Corrector abierto Harper (Apache 2.0): corre en el dispositivo, sin enviar nada.
   Se baja recién al pedir una corrección y complementa al corrector propio. */
import { checkWriting, type Issue } from './writingCheck'

interface Linter {
  lint: (t: string) => Promise<{ message: () => string; get_problem_text: () => string }[]>
}

let linter: Promise<Linter> | undefined

const load = () =>
  (linter ??= (async () => {
    const [{ LocalLinter }, { slimBinary }] = await Promise.all([import('harper.js'), import('harper.js/slimBinary')])
    const l = new LocalLinter({ binary: slimBinary })
    await l.setup()
    return l as unknown as Linter
  })())

const ES: [RegExp, (word: string) => string][] = [
  [/must agree in grammatical number/i, () => 'Revisá que el verbo concuerde con el sujeto.'],
  [/base form of the verb/i, () => "Con did o didn't va el verbo en su forma base."],
  [/mean to spell/i, (w) => `Revisá cómo se escribe «${w}».`],
  [/adverb `every day`/i, () => 'Todos los días se escribe separado: every day.'],
  [/short for `it has` or `it is`/i, () => "It's es it is. Its es posesivo."],
  [/repeated|twice in a row/i, (w) => `Repetiste «${w}».`],
  [/capitaliz/i, () => 'Revisá las mayúsculas.'],
]

export const toSpanish = (msg: string, word: string) => ES.find(([re]) => re.test(msg))?.[1](word) ?? msg

/** Errores del corrector abierto que el propio no había marcado. */
export async function deepIssues(raw: string): Promise<Issue[]> {
  const text = raw.slice(0, 6000)
  try {
    const l = await Promise.race([load(), new Promise<never>((_, no) => setTimeout(() => no(new Error('tarde')), 12_000))])
    const lints = await l.lint(text)
    const own = checkWriting(text).map((i) => i.match.toLowerCase())
    return lints
      .map((x) => ({ match: x.get_problem_text(), msg: toSpanish(x.message(), x.get_problem_text()) }))
      // Los nombres propios no son errores de ortografía.
      .filter((i) => !(/^[A-ZÁÉÍÓÚ]/.test(i.match) && /Revisá cómo se escribe/.test(i.msg)))
      .filter((i) => !own.some((o) => o.includes(i.match.toLowerCase()) || i.match.toLowerCase().includes(o)))
  } catch {
    return []
  }
}
