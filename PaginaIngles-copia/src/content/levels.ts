export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
/** Guía internacional de horas con clases y tareas, desde cero. Varía según cada persona. */
export const guideHours: Partial<Record<Cefr, string>> = { A2: '180 a 200', B1: '350 a 400', B2: '500 a 600', C1: '700 a 800', C2: '1000 a 1200' }

export const LEVELS: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export const levelInfo: Record<Cefr, { name: string; can: string; exam: string }> = {
  A1: { name: 'Principiante', can: 'Presentarte, dar datos personales y entender frases muy simples.', exam: 'Base para examen A2' },
  A2: { name: 'Elemental', can: 'Hablar de tu rutina, hacer compras y contar cosas del pasado.', exam: 'examen A2' },
  B1: { name: 'Intermedio', can: 'Arreglártelas en viajes, contar experiencias y dar opiniones simples.', exam: 'examen B1' },
  B2: { name: 'Intermedio alto', can: 'Discutir temas con soltura y trabajar en inglés con cierta comodidad.', exam: 'examen B2' },
  C1: { name: 'Avanzado', can: 'Expresarte con flexibilidad en contextos sociales, académicos y laborales.', exam: 'examen C1' },
  C2: { name: 'Maestría', can: 'Entender prácticamente todo y matizar con mucha precisión.', exam: 'examen C2' },
}
