/* Datos para actividades visuales y de pronunciación. */
export const EMOJI: Record<string, string> = {
  apple: '🍎', banana: '🍌', bread: '🍞', cake: '🍰', cheese: '🧀', chicken: '🍗', chocolate: '🍫', egg: '🥚', fish: '🐟', 'ice cream': '🍦', meat: '🥩', pasta: '🍝', pizza: '🍕', potato: '🥔', rice: '🍚', salad: '🥗', sandwich: '🥪', soup: '🍲', tomato: '🍅', coffee: '☕', tea: '🍵', milk: '🥛', juice: '🧃', water: '💧', wine: '🍷', beer: '🍺',
  doctor: '🧑‍⚕️', nurse: '🧑‍⚕️', teacher: '🧑‍🏫', student: '🧑‍🎓', driver: '🚕', pilot: '🧑‍✈️', farmer: '🧑‍🌾', singer: '🎤', actor: '🎭', engineer: '🧑‍🔧',
  mother: '👩', father: '👨', baby: '👶', dog: '🐕', cat: '🐈', bird: '🐦', horse: '🐎', lion: '🦁', monkey: '🐒', elephant: '🐘', rabbit: '🐇',
  car: '🚗', bus: '🚌', train: '🚆', plane: '✈️', bike: '🚲', taxi: '🚕', boat: '⛵', house: '🏠', flat: '🏢', school: '🏫', hospital: '🏥', bank: '🏦', hotel: '🏨', park: '🌳', beach: '🏖️', church: '⛪',
  phone: '📱', computer: '💻', laptop: '💻', book: '📖', pen: '🖊️', pencil: '✏️', bag: '🎒', key: '🔑', keys: '🔑', umbrella: '☂️', clock: '🕐', watch: '⌚', glasses: '👓', camera: '📷', guitar: '🎸', ball: '⚽', football: '⚽', tennis: '🎾',
  shoes: '👟', hat: '🎩', dress: '👗', shirt: '👕', 'T-shirt': '👕', jacket: '🧥', coat: '🧥', jeans: '👖', socks: '🧦',
  sun: '☀️', rain: '🌧️', snow: '❄️', cloud: '☁️', wind: '💨', sunny: '☀️', summer: '🏖️', winter: '⛄', money: '💰', ticket: '🎫', passport: '🛂', suitcase: '🧳', map: '🗺️', bed: '🛏️', chair: '🪑', door: '🚪', window: '🪟', table: '🍽️', tree: '🌳', flower: '🌸',
}

/** palabra: sílabas separadas con | y número de la sílaba fuerte. */
const RAW = 'computer:com|pu|ter:1;teacher:tea|cher:0;student:stu|dent:0;hotel:ho|tel:1;important:im|por|tant:1;banana:ba|na|na:1;tomato:to|ma|to:1;potato:po|ta|to:1;family:fa|mi|ly:0;holiday:ho|li|day:0;restaurant:res|tau|rant:0;hospital:hos|pi|tal:0;engineer:en|gi|neer:2;photographer:pho|to|gra|pher:1;journalist:jour|na|list:0;musician:mu|si|cian:1;receptionist:re|cep|tion|ist:1;expensive:ex|pen|sive:1;beautiful:beau|ti|ful:0;interesting:in|te|rest|ing:0;comfortable:com|for|ta|ble:0;vegetables:veg|e|ta|bles:0;breakfast:break|fast:0;afternoon:af|ter|noon:2;tomorrow:to|mo|rrow:1;yesterday:yes|ter|day:0;Saturday:Sat|ur|day:0;September:Sep|tem|ber:1;November:No|vem|ber:1;December:De|cem|ber:1;January:Ja|nu|a|ry:0;museum:mu|se|um:1;supermarket:su|per|mar|ket:0;newspaper:news|pa|per:0;umbrella:um|bre|lla:1;together:to|ge|ther:1;remember:re|mem|ber:1;understand:un|der|stand:2;develop:de|ve|lop:1;decision:de|ci|sion:1;experience:ex|pe|ri|ence:1;different:dif|fe|rent:0;difficult:dif|fi|cult:0;language:lan|guage:0;manager:ma|na|ger:0;weekend:week|end:1;guitar:gui|tar:1;cinema:ci|ne|ma:0;internet:in|ter|net:0'

export const STRESS = new Map(RAW.split(';').map((r) => { const [w = '', s = '', n = '0'] = r.split(':'); return [w.toLowerCase(), { syl: s.split('|'), at: Number(n) }] }))

const DAY = '(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day'
const PART = "(?:the morning|the afternoon|the evening|summer|winter|spring|autumn|January|February|March|April|May|June|July|August|September|October|November|December|\\d{4})"

/** Solo casos con una única respuesta posible. */
export const CONFUSED: [RegExp, string[]][] = [
  [/\b(is|are|am)\b(?!')/, ['is', 'are', 'am']],
  [/\b(was|were)\b/, ['was', 'were']],
  [/\b(do|does)\b/i, ['do', 'does']],
  [/\b(has|have)\b/, ['has', 'have']],
  [/\b(this|these)\b(?!')/i, ['this', 'these']],
  [/\b(that|those)\b(?!')/i, ['that', 'those']],
  [/\b(a|an)\b(?!')/, ['a', 'an']],
  [/\b(much|many)\b/, ['much', 'many']],
  [/(?<=(?:n't have|aren't|isn't) )any\b/, ['any', 'some']],
  [/\b(for|since)\b(?= (?:\d|two|three|four|five|six|ten|a (?:week|month|year)|years|months))/, ['for', 'since']],
  [new RegExp(`\\bon(?= ${DAY})`), ['in', 'on', 'at']],
  [new RegExp(`\\bin(?= ${PART})`), ['in', 'on', 'at']],
  [/\bat(?= (?:\d|night|noon|midnight))/, ['in', 'on', 'at']],
]

/** Palabras cortas con un sonido claro, para comparar. */
export const SOUND_SETS: { ipa: string; words: string[] }[] = [
  { ipa: 'ɪ', words: ['six', 'fish', 'big', 'sit', 'live'] }, { ipa: 'iː', words: ['tree', 'meet', 'please', 'key', 'green'] },
  { ipa: 'æ', words: ['cat', 'man', 'black', 'bad', 'hat'] }, { ipa: 'ʌ', words: ['bus', 'son', 'up', 'cup', 'love'] },
  { ipa: 'ɒ', words: ['not', 'clock', 'hot', 'watch', 'stop'] }, { ipa: 'ʊ', words: ['book', 'good', 'put', 'foot'] },
  { ipa: 'uː', words: ['blue', 'two', 'juice', 'too', 'food'] }, { ipa: 'ɜː', words: ['girl', 'nurse', 'work', 'bird', 'first'] },
  { ipa: 'ɔː', words: ['horse', 'short', 'small', 'walk', 'door'] }, { ipa: 'ɑː', words: ['car', 'park', 'far', 'star'] },
  { ipa: 'eɪ', words: ['name', 'day', 'eight', 'great', 'train'] }, { ipa: 'aɪ', words: ['nice', 'my', 'night', 'buy', 'five'] },
  { ipa: 'əʊ', words: ['no', 'phone', 'coat', 'home', 'go'] }, { ipa: 'aʊ', words: ['out', 'house', 'town', 'now'] },
]

export const NUMBER_PAIRS: [string, string][] = [['thirteen', 'thirty'], ['fourteen', 'forty'], ['fifteen', 'fifty'], ['sixteen', 'sixty'], ['seventeen', 'seventy'], ['eighteen', 'eighty'], ['nineteen', 'ninety']]
