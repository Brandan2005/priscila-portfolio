/* Tabla de los sonidos del inglés británico, con palabras clave y un consejo
   pensado para hispanohablantes. */
export interface Phoneme {
  ipa: string
  key: string
  words: string[]
  tip: string
  group: 'short' | 'long' | 'diphthong' | 'voiced' | 'unvoiced'
}

export const phonemes: Phoneme[] = [
  { ipa: 'ɪ', key: 'fish', words: ['it', 'six', 'England', 'gym'], tip: 'Una i corta y floja, entre la i y la e.', group: 'short' },
  { ipa: 'e', key: 'egg', words: ['ten', 'friend', 'bread', 'breakfast'], tip: 'Como la e del español.', group: 'short' },
  { ipa: 'æ', key: 'cat', words: ['man', 'black', 'thanks', 'bad'], tip: 'Boca bien abierta, entre a y e.', group: 'short' },
  { ipa: 'ʌ', key: 'up', words: ['son', 'brother', 'bus', 'young'], tip: 'Una a corta y oscura.', group: 'short' },
  { ipa: 'ɒ', key: 'clock', words: ['not', 'sorry', 'watch', 'what'], tip: 'Una o corta, con los labios redondeados.', group: 'short' },
  { ipa: 'ʊ', key: 'bull', words: ['book', 'good', 'woman', 'sugar'], tip: 'Una u corta y relajada.', group: 'short' },
  { ipa: 'ə', key: 'computer', words: ['sister', 'about', 'actor', 'famous'], tip: 'El sonido más común del inglés. Va siempre en sílabas sin acento.', group: 'short' },
  { ipa: 'iː', key: 'tree', words: ['meet', 'please', 'people', 'key'], tip: 'Una i larga y sonriente.', group: 'long' },
  { ipa: 'ɑː', key: 'car', words: ['park', 'fast', 'father', 'are'], tip: 'Una a larga, desde atrás de la boca.', group: 'long' },
  { ipa: 'ɔː', key: 'horse', words: ['short', 'small', 'water', 'draw'], tip: 'Una o larga y redonda.', group: 'long' },
  { ipa: 'uː', key: 'boot', words: ['too', 'blue', 'two', 'juice'], tip: 'Una u larga.', group: 'long' },
  { ipa: 'ɜː', key: 'bird', words: ['girl', 'nurse', 'work', 'early'], tip: 'No existe en español: labios neutros, lengua en el centro.', group: 'long' },
  { ipa: 'eɪ', key: 'train', words: ['name', 'day', 'eight', 'great'], tip: 'Como «ei» en «rey».', group: 'diphthong' },
  { ipa: 'aɪ', key: 'bike', words: ['nice', 'my', 'night', 'buy'], tip: 'Como «ai» en «aire».', group: 'diphthong' },
  { ipa: 'ɔɪ', key: 'boy', words: ['toilet', 'noise', 'enjoy'], tip: 'Como «oy» en «hoy».', group: 'diphthong' },
  { ipa: 'aʊ', key: 'owl', words: ['out', 'house', 'town', 'now'], tip: 'Como «au» en «aula».', group: 'diphthong' },
  { ipa: 'əʊ', key: 'phone', words: ['no', 'coat', 'hello', 'close'], tip: 'Empieza neutra y termina en u.', group: 'diphthong' },
  { ipa: 'ɪə', key: 'ear', words: ['here', 'beer', 'near', 'really'], tip: 'De i a un sonido neutro.', group: 'diphthong' },
  { ipa: 'eə', key: 'chair', words: ['where', 'there', 'airport', 'wear'], tip: 'De e a un sonido neutro.', group: 'diphthong' },
  { ipa: 'ʊə', key: 'tourist', words: ['euro', 'Europe', 'sure'], tip: 'De u a un sonido neutro.', group: 'diphthong' },
  { ipa: 'b', key: 'bag', words: ['board', 'job', 'hobby'], tip: 'Labios bien cerrados: se oye fuerte.', group: 'voiced' },
  { ipa: 'd', key: 'dog', words: ['did', 'study', 'played'], tip: 'La lengua toca detrás de los dientes, no entre ellos.', group: 'voiced' },
  { ipa: 'ɡ', key: 'girl', words: ['green', 'big', 'eggs'], tip: 'Fuerte, como en «gato».', group: 'voiced' },
  { ipa: 'v', key: 'vase', words: ['very', 'have', 'live'], tip: 'Dientes sobre el labio inferior. No es b.', group: 'voiced' },
  { ipa: 'ð', key: 'mother', words: ['the', 'this', 'father'], tip: 'Lengua entre los dientes, con vibración.', group: 'voiced' },
  { ipa: 'z', key: 'zebra', words: ['zero', 'easy', 'bags'], tip: 'Una s con vibración, como una abeja.', group: 'voiced' },
  { ipa: 'ʒ', key: 'television', words: ['usually', 'revision', 'garage'], tip: 'Como la y rioplatense en «yo».', group: 'voiced' },
  { ipa: 'dʒ', key: 'jazz', words: ['Japan', 'job', 'orange'], tip: 'Como «ch» con vibración.', group: 'voiced' },
  { ipa: 'm', key: 'monkey', words: ['men', 'summer', 'come'], tip: 'Como en español.', group: 'voiced' },
  { ipa: 'n', key: 'nose', words: ['nine', 'dinner', 'know'], tip: 'Como en español.', group: 'voiced' },
  { ipa: 'ŋ', key: 'singer', words: ['thing', 'going', 'think'], tip: 'Como la n de «banco»: no se agrega una g fuerte.', group: 'voiced' },
  { ipa: 'l', key: 'leg', words: ['small', 'listen', 'table'], tip: 'Al final de la palabra es más oscura.', group: 'voiced' },
  { ipa: 'r', key: 'red', words: ['right', 'write', 'terrible'], tip: 'La lengua no toca el paladar. No es la r española.', group: 'voiced' },
  { ipa: 'w', key: 'witch', words: ['we', 'one', 'white'], tip: 'Labios redondos, como en «hueso».', group: 'voiced' },
  { ipa: 'j', key: 'yacht', words: ['yes', 'you', 'student'], tip: 'Como la i de «tiene».', group: 'voiced' },
  { ipa: 'p', key: 'parrot', words: ['paper', 'stop', 'happy'], tip: 'Con un soplito de aire.', group: 'unvoiced' },
  { ipa: 't', key: 'tie', words: ['time', 'liked', 'letter'], tip: 'Con un soplito de aire.', group: 'unvoiced' },
  { ipa: 'k', key: 'key', words: ['look', 'coffee', 'back'], tip: 'Con un soplito de aire.', group: 'unvoiced' },
  { ipa: 'f', key: 'flower', words: ['Friday', 'phone', 'office'], tip: 'Como en español.', group: 'unvoiced' },
  { ipa: 'θ', key: 'thumb', words: ['think', 'three', 'month'], tip: 'Lengua entre los dientes, sin vibración.', group: 'unvoiced' },
  { ipa: 's', key: 'snake', words: ['sit', 'nice', 'city'], tip: 'Nunca digas «estudent»: sin e al principio.', group: 'unvoiced' },
  { ipa: 'ʃ', key: 'shower', words: ['she', 'Spanish', 'sugar'], tip: 'Como pedir silencio: shhh.', group: 'unvoiced' },
  { ipa: 'tʃ', key: 'chess', words: ['children', 'watch', 'lunch'], tip: 'Como la ch española.', group: 'unvoiced' },
  { ipa: 'h', key: 'house', words: ['hello', 'how', 'who'], tip: 'Un soplo suave, más débil que la j.', group: 'unvoiced' },
]

export const groupNames: Record<Phoneme['group'], string> = {
  short: 'Vocales cortas',
  long: 'Vocales largas',
  diphthong: 'Diptongos',
  voiced: 'Consonantes sonoras',
  unvoiced: 'Consonantes sordas',
}
