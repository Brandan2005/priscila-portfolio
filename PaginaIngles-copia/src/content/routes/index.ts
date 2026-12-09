import type { Course } from '../types'
import { a2Units, b1Units } from './a2b1'
import { b2Units, c1Units, c2Units } from './b2c2'

const route = (cefr: string, title: string, units: Course['units']): Course => ({
  id: `route-${cefr}`,
  title,
  level: 'Ruta sin libro',
  cefr,
  source: 'builtin',
  units,
})

export const routes: Course[] = [
  route('A2', 'Ruta A2: elemental', a2Units),
  route('B1', 'Ruta B1: intermedio', b1Units),
  route('B2', 'Ruta B2: intermedio alto', b2Units),
  route('C1', 'Ruta C1: avanzado', c1Units),
  route('C2', 'Ruta C2: maestría', c2Units),
]
