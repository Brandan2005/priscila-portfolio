/* La edad define el plan: los temas, el tono y qué secciones se muestran. */
export type AgeGroup = 'kid' | 'teen' | 'adult'

export const GROUPS: { id: AgeGroup; label: string; hint: string }[] = [
  { id: 'kid', label: 'Chicos', hint: 'Hasta 12 años' },
  { id: 'teen', label: 'Adolescentes', hint: 'De 13 a 17 años' },
  { id: 'adult', label: 'Adultos', hint: 'Desde 18 años' },
]

/** Edad cumplida a partir de AAAA-MM (si el mes es el actual, ya cuenta). */
export function ageOf(birth: string, now = new Date()): number {
  const [y = 0, m = 1] = birth.split('-').map(Number)
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m) age--
  return age
}

export function groupOf(birth: string, now = new Date()): AgeGroup {
  const a = ageOf(birth, now)
  return a <= 12 ? 'kid' : a <= 17 ? 'teen' : 'adult'
}

/** Menores de 13: la cuenta la tiene que crear una persona adulta. */
export const needsAdult = (birth: string, now = new Date()) => ageOf(birth, now) < 13

export const validBirth = (birth: string, now = new Date()) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(birth)) return false
  const a = ageOf(birth, now)
  return a >= 3 && a <= 110
}

export const INTERESTS: Record<AgeGroup, string[]> = {
  kid: ['Animales', 'Dibujos', 'Fútbol', 'Videojuegos', 'Música', 'Dinosaurios', 'Espacio', 'Magia'],
  teen: ['Series', 'Videojuegos', 'Música', 'Deportes', 'Redes', 'Anime', 'Moda', 'Tecnología'],
  adult: ['Viajes', 'Trabajo', 'Series', 'Cocina', 'Deportes', 'Tecnología', 'Familia', 'Lectura'],
}
