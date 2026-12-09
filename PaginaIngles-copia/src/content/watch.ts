/* Series y películas para practicar, según nivel y edad. La disponibilidad cambia por país. */
import type { AgeGroup } from '@/lib/age'
import type { Cefr } from './levels'

export interface Watch {
  title: string
  kind: 'Serie' | 'Película' | 'Dibujos'
  ages: AgeGroup[]
  from: Cefr
  why: string
}

const W = (title: string, kind: Watch['kind'], from: Cefr, ages: AgeGroup[], why: string): Watch => ({ title, kind, from, ages, why })
const ALL: AgeGroup[] = ['kid', 'teen', 'adult']
const OLDER: AgeGroup[] = ['teen', 'adult']
const ADULT: AgeGroup[] = ['adult']

export const watchList: Watch[] = [
  W('Peppa Pig', 'Dibujos', 'A1', ['kid', 'teen', 'adult'], 'Frases cortas y lentas. Ideal para empezar, a cualquier edad.'),
  W('Bluey', 'Dibujos', 'A1', ALL, 'Charlas de familia con inglés australiano claro.'),
  W('Toy Story', 'Película', 'A1', ALL, 'Diálogos simples y una historia fácil de seguir.'),
  W('Finding Nemo', 'Película', 'A2', ALL, 'Vocabulario cotidiano y emociones claras.'),
  W('Paddington', 'Película', 'A2', ALL, 'Inglés británico educado y bien pronunciado.'),
  W('Friends', 'Serie', 'A2', OLDER, 'Charlas de todos los días. Episodios cortos para repetir.'),
  W('Modern Family', 'Serie', 'B1', OLDER, 'Hablan a cámara: frases claras y humor familiar.'),
  W('Shaun the Sheep', 'Dibujos', 'A1', ALL, 'Casi sin diálogos: ideal para contar en voz alta lo que pasa.'),
  W('Wallace & Gromit', 'Película', 'A2', ALL, 'Inglés británico simple y mucho humor visual.'),
  W('Shrek', 'Película', 'A2', ALL, 'Frases cotidianas y chistes fáciles de repetir.'),
  W('Inside Out', 'Película', 'A2', ALL, 'Vocabulario de emociones, muy útil para hablar de vos.'),
  W('Coco', 'Película', 'A2', ALL, 'Una historia cercana, con inglés claro.'),
  W('The Simpsons', 'Dibujos', 'B1', OLDER, 'Vida familiar y cultura estadounidense.'),
  W('How I Met Your Mother', 'Serie', 'B1', OLDER, 'Amigos y citas, con episodios cortos.'),
  W('Brooklyn Nine-Nine', 'Serie', 'B1', OLDER, 'Comedia ágil con inglés cotidiano de trabajo.'),
  W('The Big Bang Theory', 'Serie', 'B1', OLDER, 'Diálogos claros y risas grabadas que marcan los chistes.'),
  W('Never Have I Ever', 'Serie', 'B1', OLDER, 'Vida de adolescentes y colegio.'),
  W('Heartstopper', 'Serie', 'B1', OLDER, 'Inglés británico joven y fácil de seguir.'),
  W('The Devil Wears Prada', 'Película', 'B1', OLDER, 'Inglés de oficina y moda, muy bien pronunciado.'),
  W('Wonder', 'Película', 'B1', ALL, 'Lenguaje claro sobre la escuela y la amistad.'),
  W('Stranger Things', 'Serie', 'B1', OLDER, 'Adolescentes y misterio, con inglés estadounidense natural.'),
  W('The Good Place', 'Serie', 'B1', OLDER, 'Capítulos cortos y conversaciones muy claras.'),
  W('Harry Potter', 'Película', 'B1', ALL, 'Inglés británico. Si leíste la historia, la seguís mejor.'),
  W('Ted Lasso', 'Serie', 'B2', ADULT, 'Acentos de Reino Unido y Estados Unidos en la misma charla.'),
  W('The Crown', 'Serie', 'B2', ADULT, 'Inglés británico formal y pausado.'),
  W('Black Mirror', 'Serie', 'B2', ADULT, 'Historias independientes con ideas para debatir.'),
  W('The Social Network', 'Película', 'B2', OLDER, 'Diálogos muy rápidos: buen desafío.'),
  W('Suits', 'Serie', 'B2', ADULT, 'Inglés de oficina y negociación.'),
  W('Gilmore Girls', 'Serie', 'B2', OLDER, 'Se habla rapidísimo: gran práctica de oído.'),
  W('Grey\'s Anatomy', 'Serie', 'B2', ADULT, 'Vocabulario de salud y conversaciones intensas.'),
  W('The Bear', 'Serie', 'B2', ADULT, 'Inglés de cocina y trabajo bajo presión.'),
  W('Abbott Elementary', 'Serie', 'B2', ADULT, 'Falso documental en una escuela: charla natural.'),
  W('The Imitation Game', 'Película', 'B2', OLDER, 'Inglés británico formal e histórico.'),
  W('Sherlock', 'Serie', 'C1', OLDER, 'Vocabulario rico y ritmo veloz.'),
  W('The Office (UK)', 'Serie', 'C1', ADULT, 'Humor británico: ironía y silencios.'),
  W('Peaky Blinders', 'Serie', 'C1', ADULT, 'Acento de Birmingham: un gran entrenamiento para el oído.'),
  W('Downton Abbey', 'Serie', 'C1', OLDER, 'Registro formal y diferencias de clase.'),
  W('The Newsroom', 'Serie', 'C1', ADULT, 'Debates rápidos y lenguaje periodístico.'),
  W('House of Cards', 'Serie', 'C1', ADULT, 'Política y persuasión en inglés.'),
  W('Fleabag', 'Serie', 'C2', ADULT, 'Humor británico con ironía y doble sentido.'),
  W('Line of Duty', 'Serie', 'C2', ADULT, 'Interrogatorios largos y lenguaje técnico.'),
  W('Succession', 'Serie', 'C2', ADULT, 'Diálogos cruzados, ironía y lenguaje de negocios.'),
  W('Derry Girls', 'Serie', 'C2', OLDER, 'Acento irlandés cerrado y humor muy rápido.'),
  W('The Wire', 'Serie', 'C2', ADULT, 'Jerga y acentos reales de Baltimore.'),
]

export const watchTips: Record<'basic' | 'mid' | 'high', string> = {
  basic: 'Mirá con subtítulos en inglés, de a 10 minutos. Repetí una escena hasta entenderla.',
  mid: 'Subtítulos en inglés. Anotá 5 frases por capítulo y usalas con Pimbi.',
  high: 'Sin subtítulos. Si te perdés, volvé atrás y activalos solo en esa escena.',
}
