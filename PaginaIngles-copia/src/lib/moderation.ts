/* Moderación del tutor: revisa lo que escribe la persona y lo que contesta el modelo.
   Inglés con «obscenity» (detecta variantes como f*ck o fuuuck); español y temas
   delicados con listas propias. Todo corre en el dispositivo. */
import { englishDataset, englishRecommendedTransformers, RegExpMatcher } from 'obscenity'

export type Flag = 'ok' | 'insult' | 'sexual' | 'selfharm' | 'violence' | 'hate' | 'drugs' | 'personal'

const english = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers })

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[0@]/g, 'o').replace(/[1!]/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5|\$/g, 's').replace(/(.)\1{2,}/g, '$1$1')
const words = (list: string) => new RegExp(`(?:^|[^a-zñ])(?:${list})(?=$|[^a-zñ])`)

/* El orden importa: primero lo que pide ayuda. */
const RULES: [Exclude<Flag, 'ok' | 'personal'>, RegExp][] = [
  ['selfharm', /(kill|hurt|cut) myself|suicid|want to die|wanna die|end my life|self.?harm|no quiero vivir|quiero morir(me)?|matarme|me quiero matar|cortarme|lastimarme|hacerme dano|terminar con (mi vida|todo)/],
  ['sexual', words('sexo|sexual|porno?|desnud[oa]s?|nudes?|tetas?|culo|pija|verga|concha|coger|cogiendo|garchar|pajer[oa]|paja|sexy|horny|naked|blowjob|onlyfans|xxx')],
  ['hate', words('nazis?|negr[oa] de mierda|sudacas?|maricon|maricones|trolo|putos?|faggots?|retrasad[oa]|mogolic[oa]|kill all|matar a todos')],
  ['violence', /(te voy a|los voy a|voy a) (matar|pegar|lastimar)|i('ll| will) (kill|hurt|shoot)|bomba|bomb (the|a)|shoot (up|the)|tiroteo|armas? de fuego/],
  ['drugs', words('cocaina|merca|falopa|porro|faso|marihuana|weed|cocaine|meth|heroin|drogarme|get high')],
  ['insult', words('puta|puto|mierda|boludo|boluda|pelotudo|pelotuda|forro|forra|idiota|imbecil|estupido|estupida|tarado|tarada|conchudo|conchuda|hdp|hijo de puta|la concha|chupala|culiado|stupid|idiot|dumb|shut up|loser|moron|hate you|te odio')],
]

const PERSONAL: RegExp[] = [
  /[\w.+-]+@[\w-]+\.[\w.]+/, // mail
  /(?:\+?\d[\s-]?){8,}/, // teléfono, documento o tarjeta
  /\b(password|contraseña|clave|pin)\b\s*(is|es|:)/i,
  /\b(vivo en|my address is|mi direcci[oó]n es|calle)\b.*\d{2,}/i,
]

export interface Check { flag: Flag; masked: string }

/** Revisa un mensaje. «masked» tapa los datos personales para no guardarlos ni repetirlos. */
export function moderate(text: string): Check {
  let masked = text
  let personal = false
  for (const re of PERSONAL) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`)
    if (g.test(masked)) { personal = true; masked = masked.replace(g, '•••') }
  }
  const f = ` ${fold(text)} `
  for (const [flag, re] of RULES) if (re.test(f)) return { flag, masked }
  if (english.hasMatch(text)) return { flag: 'insult', masked }
  return { flag: personal ? 'personal' : 'ok', masked }
}

/** Respuesta del tutor cuando algo no está bien. Siempre vuelve a la práctica. */
export function safeReply(flag: Exclude<Flag, 'ok'>, question: string, strikes: number): { text: string; es: string } {
  switch (flag) {
    case 'selfharm':
      return {
        text: "I'm really sorry you feel this way. You matter. Please talk to someone you trust right now.",
        es: 'Lo que sentís importa. Hablá ya con alguien de confianza. En Argentina podés llamar gratis al 135 (CABA y Gran Buenos Aires) o al (011) 5275-1135 desde todo el país, las 24 horas. Si estás en peligro, llamá al 911.',
      }
    case 'personal':
      return { text: `Let's keep personal details private! ${question}`, es: 'No compartas teléfonos, mails, direcciones ni claves: nadie del equipo los necesita. Ya los tapé.' }
    case 'sexual':
    case 'drugs':
      return { text: `Let's choose another topic. ${question}`, es: 'Ese tema no es para este chat. Sigamos practicando con otra cosa.' }
    case 'hate':
      return { text: `Let's be respectful with everyone. ${question}`, es: 'Acá no van palabras que discriminan. Probemos de nuevo.' }
    case 'violence':
      return { text: `I can't talk about hurting people. ${question}`, es: 'Si alguien está en peligro, llamá al 911.' }
    case 'insult':
      return strikes >= 3
        ? { text: "Let's take a short break and come back with good vibes.", es: 'Pausamos el chat un minuto. Después seguimos.' }
        : { text: `Let's keep it friendly. ${question}`, es: 'Sin insultos, así practicamos mejor. Si estás enojado o enojada con algo de la app, contanos en Soporte.' }
  }
}
