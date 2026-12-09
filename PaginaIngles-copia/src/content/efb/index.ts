import type { Course } from '../types'
import { file1 } from './f01'
import { file2 } from './f02'
import { file3 } from './f03'
import { file4 } from './f04'
import { file5 } from './f05'
import { file6 } from './f06'
import { file7 } from './f07'
import { file8 } from './f08'
import { file9 } from './f09'
import { file10 } from './f10'
import { file11 } from './f11'
import { file12 } from './f12'

export const efb: Course = {
  id: 'efb',
  title: 'English File Beginner',
  level: 'Beginner',
  cefr: 'A1',
  source: 'builtin',
  units: [file1, file2, file3, file4, file5, file6, file7, file8, file9, file10, file11, file12],
}

/** Secciones del libro que no son lecciones: quedan accesibles en el visor. */
export const efbExtras: { title: string; from: number; to: number }[] = [
  { title: 'Communication', from: 79, to: 86 },
  { title: 'Writing Bank', from: 87, to: 88 },
  { title: 'Listening', from: 89, to: 92 },
  { title: 'Grammar Bank', from: 93, to: 116 },
  { title: 'Vocabulary Bank', from: 117, to: 131 },
  { title: 'Words and phrases to learn', from: 132, to: 133 },
  { title: 'Regular and irregular verbs', from: 134, to: 134 },
  { title: 'Sound Bank', from: 135, to: 136 },
]

efb.extras = efbExtras
