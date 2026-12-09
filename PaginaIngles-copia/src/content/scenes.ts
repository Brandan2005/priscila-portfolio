/* Escenas ilustradas con voz: mirar, escuchar, contar qué pasó. */
import type { Cefr } from './levels'
import type { Band } from './jobs'
import type { AgeGroup } from '@/lib/age'
import { moreScenes } from './scenesMore'

export type Place = 'cafe' | 'street' | 'airport' | 'office' | 'home' | 'park' | 'beach' | 'classroom' | 'kitchen' | 'hospital' | 'shop' | 'stage' | 'forest' | 'space'
export type Prop = 'cup' | 'phone' | 'suitcase' | 'umbrella' | 'bag' | 'laptop' | 'dog' | 'ball' | 'keys' | 'cake' | 'taxi' | 'rocket' | 'treasure' | 'guitar' | 'pizza' | 'book' | 'cart' | 'skateboard' | 'dino'
export type Time = 'day' | 'dusk' | 'night'
export type Weather = 'rain' | 'snow' | 'leaves' | 'confetti' | 'stars'

export interface Actor {
  x: number
  color: string
  hair: string
  mood?: 'happy' | 'sad' | 'surprised'
  say?: string
  arm?: boolean
  /** Entra caminando desde esta posición. */
  from?: number
  pose?: 'stand' | 'walk' | 'wave' | 'jump'
  kid?: boolean
  skin?: string
  style?: 'short' | 'long' | 'bun' | 'curly' | 'cap'
}

export interface Frame {
  place: Place
  actors: Actor[]
  props?: { p: Prop; x: number; y?: number }[]
  caption: string
  time?: Time
  weather?: Weather
  cam?: 'in' | 'out' | 'left' | 'right'
}

export interface Scene {
  id: string
  title: string
  level: Cefr
  /** Para quién es. Sin indicar, para todas las edades. */
  ages?: AgeGroup[]
  frames: Frame[]
  q: { q: string; a: string; o: string[] }[]
  help: string[]
  retell: Record<Band, string>
}

export const ANA = { color: '#d94e28', hair: '#3a2a20', style: 'long' as const }
export const LEO = { color: '#2f79b7', hair: '#1c1c1c' }
export const OLD = { color: '#2e8b67', hair: '#c9c9c9', style: 'bun' as const }

const base: Scene[] = [
  {
    id: 'lost-phone', title: 'El celular perdido', level: 'A1',
    frames: [
      { place: 'cafe', actors: [{ ...ANA, x: 200, mood: 'happy' }], props: [{ p: 'cup', x: 320 }, { p: 'phone', x: 360 }], caption: 'Ana is in a café. She has a coffee and her phone is on the table.' },
      { place: 'street', actors: [{ ...ANA, x: 420, mood: 'surprised', say: 'Oh no! My phone!' }], caption: 'She leaves the café. Oh no! Where is her phone?' },
      { place: 'cafe', actors: [{ ...LEO, x: 200, mood: 'happy', say: 'Is this your phone?', arm: true }, { ...ANA, x: 420, mood: 'happy' }], props: [{ p: 'phone', x: 300, y: 190 }], caption: 'She goes back. The waiter has her phone. She is very happy.' },
    ],
    q: [{ q: 'Where is the phone at first?', a: 'On the table', o: ['On the table', 'In her bag', 'In the street'] }, { q: 'Who has the phone at the end?', a: 'The waiter', o: ['The waiter', 'A dog', 'Her mother'] }],
    help: ['table', 'waiter', 'leave', 'go back'],
    retell: { basic: 'Ana is in a café. She leaves her phone on the table. She goes back and the waiter gives her the phone. She is happy.', mid: 'Ana was having a coffee when she left her phone on the table. When she realised, she went back to the café and, luckily, the waiter had kept it for her.', high: 'Having left her phone behind in a café, Ana rushed back in a panic, only to find that the waiter had kept it safe for her.' },
  },
  {
    id: 'rainy-day', title: 'Un día de lluvia', level: 'A2',
    frames: [
      { place: 'park', actors: [{ ...LEO, x: 160, mood: 'happy' }], props: [{ p: 'dog', x: 280 }, { p: 'ball', x: 400, y: 280 }], caption: 'Leo was walking his dog in the park. It was a sunny morning.' },
      { place: 'park', actors: [{ ...LEO, x: 160, mood: 'sad', say: 'Oh, no!' }], props: [{ p: 'dog', x: 460 }], caption: 'Suddenly, it started to rain and the dog ran away.', weather: 'rain', time: 'dusk' },
      { place: 'street', actors: [{ ...OLD, x: 220, mood: 'happy', arm: true }, { ...LEO, x: 430, mood: 'happy', say: 'Thank you so much!' }], props: [{ p: 'dog', x: 330 }, { p: 'umbrella', x: 170, y: 90 }], caption: 'An old woman found the dog and gave it back to Leo.', weather: 'rain' },
    ],
    q: [{ q: 'What happened when it started to rain?', a: 'The dog ran away.', o: ['The dog ran away.', 'Leo went home.', 'The dog ate the ball.'] }, { q: 'Who found the dog?', a: 'An old woman', o: ['An old woman', 'A police officer', 'Leo'] }],
    help: ['run away', 'suddenly', 'find', 'give back'],
    retell: { basic: 'Leo was in the park with his dog. It rained and the dog ran away. An old woman found it and gave it to Leo.', mid: 'While Leo was walking his dog, it suddenly started to rain and the frightened dog ran away. Fortunately, an old woman found it and brought it back.', high: 'Leo was out walking his dog when a sudden downpour sent the animal bolting across the park. Thankfully, a kind elderly woman caught up with it and returned it to him.' },
  },
  {
    id: 'airport', title: 'La valija equivocada', level: 'B1',
    frames: [
      { place: 'airport', actors: [{ ...ANA, x: 180, mood: 'happy' }, { ...LEO, x: 430, mood: 'happy' }], props: [{ p: 'suitcase', x: 260 }, { p: 'suitcase', x: 350 }], caption: 'Ana and a stranger had just landed. They had identical black suitcases.' },
      { place: 'home', actors: [{ ...ANA, x: 300, mood: 'surprised', say: 'These aren\'t my clothes!' }], props: [{ p: 'suitcase', x: 400 }], caption: 'When she got home and opened her case, she found men\'s shirts inside.' },
      { place: 'cafe', actors: [{ ...ANA, x: 200, mood: 'happy' }, { ...LEO, x: 430, mood: 'happy', say: 'I think we should swap!' }], props: [{ p: 'suitcase', x: 300 }, { p: 'suitcase', x: 350 }], caption: 'She found a phone number inside, called him, and they met to swap suitcases.' },
    ],
    q: [{ q: 'What was the problem?', a: 'They took each other\'s suitcases.', o: ["They took each other's suitcases.", 'Her suitcase was stolen.', 'She lost her passport.'] }, { q: 'How did she solve it?', a: 'She phoned the man.', o: ['She phoned the man.', 'She went to the police.', 'She bought new clothes.'] }],
    help: ['identical', 'swap', 'by mistake', 'land'],
    retell: { basic: 'Ana had a black suitcase. A man had the same suitcase. She took his case. She called him and they changed the cases.', mid: 'After landing, Ana picked up the wrong suitcase by mistake because it looked exactly like hers. When she opened it at home, she found a number inside, called the owner and they met to swap.', high: "Ana inadvertently walked off with a stranger's suitcase, which was identical to her own. It wasn't until she got home that she realised, but a number tucked inside enabled them to arrange a swap." },
  },
  {
    id: 'interview', title: 'La entrevista', level: 'B1',
    frames: [
      { place: 'home', actors: [{ ...LEO, x: 300, mood: 'surprised', say: "I'm late!" }], props: [{ p: 'keys', x: 420, y: 210 }], caption: 'Leo had an important interview, but he had overslept.' },
      { place: 'street', actors: [{ ...LEO, x: 200, mood: 'sad' }], props: [{ p: 'taxi', x: 400 }], caption: 'He jumped into a taxi, but there was a lot of traffic.', weather: 'rain' },
      { place: 'office', actors: [{ ...OLD, x: 220, mood: 'happy', say: 'Everyone is late today.' }, { ...LEO, x: 430, mood: 'happy' }], props: [{ p: 'laptop', x: 320 }], caption: 'He arrived twenty minutes late, but the manager was late too, and he got the job.' },
    ],
    q: [{ q: 'Why was Leo late?', a: 'He overslept and got stuck in traffic.', o: ['He overslept and got stuck in traffic.', 'He forgot the address.', 'His car broke down.'] }, { q: 'What happened in the end?', a: 'He got the job.', o: ['He got the job.', 'He went home.', 'He missed the interview.'] }],
    help: ['oversleep', 'traffic', 'manager', 'get the job'],
    retell: { basic: 'Leo got up late. He took a taxi. There was a lot of traffic. He was late but he got the job.', mid: 'Leo overslept on the day of his interview, and then his taxi got stuck in traffic. He arrived twenty minutes late but, luckily, the manager was late too, and in the end he got the job.', high: "Despite oversleeping and getting caught in heavy traffic, Leo managed to turn a disastrous morning around: the manager had been held up as well, and the interview went so smoothly that he was offered the position." },
  },
  {
    id: 'surprise', title: 'La sorpresa', level: 'B2',
    frames: [
      { place: 'office', actors: [{ ...ANA, x: 300, mood: 'sad' }], props: [{ p: 'laptop', x: 400 }], caption: "Ana assumed that everyone had forgotten her birthday." },
      { place: 'home', actors: [{ ...LEO, x: 200, mood: 'happy', arm: true }, { ...OLD, x: 420, mood: 'happy' }], props: [{ p: 'cake', x: 310 }], caption: 'Meanwhile, her family had been secretly preparing a party.' },
      { place: 'home', actors: [{ ...ANA, x: 300, mood: 'surprised', say: "You shouldn't have!" }, { ...LEO, x: 150, mood: 'happy' }, { ...OLD, x: 450, mood: 'happy' }], props: [{ p: 'cake', x: 380 }], caption: 'When she opened the door, she could hardly believe her eyes.' },
    ],
    q: [{ q: 'What had Ana assumed?', a: 'Nobody remembered her birthday.', o: ['Nobody remembered her birthday.', 'There would be a party.', 'Her boss was angry.'] }],
    help: ['assume', 'meanwhile', 'secretly', 'hardly'],
    retell: { basic: 'It was Ana’s birthday. She was sad. Her family made a party. She was very surprised.', mid: "Ana thought that everybody had forgotten her birthday, so she felt sad at work. Meanwhile, her family had been preparing a surprise party and, when she arrived, she couldn't believe her eyes.", high: "Convinced that her birthday had slipped everyone's mind, Ana trudged home from work, unaware that her family had spent the afternoon secretly organising a party. Scarcely had she opened the door when they all jumped out." },
  },
  {
    id: 'meeting', title: 'La reunión', level: 'C1',
    frames: [
      { place: 'office', actors: [{ ...OLD, x: 170, mood: 'sad', say: 'We need to cut costs.' }, { ...ANA, x: 430, mood: 'surprised' }], props: [{ p: 'laptop', x: 300 }], caption: 'The director announced that, owing to falling sales, the budget would be slashed.' },
      { place: 'office', actors: [{ ...ANA, x: 300, mood: 'happy', say: 'What if we went remote?', arm: true }], props: [{ p: 'laptop', x: 420 }], caption: 'Rather than accept redundancies, Ana floated an alternative: giving up the office.' },
      { place: 'home', actors: [{ ...ANA, x: 300, mood: 'happy' }], props: [{ p: 'laptop', x: 400 }, { p: 'cup', x: 180 }], caption: 'A year on, costs had plummeted, and nobody had lost their job.' },
    ],
    q: [{ q: 'What did Ana propose?', a: 'Working remotely to save money', o: ['Working remotely to save money', 'Firing part of the team', 'Moving abroad'] }],
    help: ['slash the budget', 'redundancies', 'float an idea', 'plummet'],
    retell: { basic: 'The company had no money. Ana said: we can work at home. People kept their jobs.', mid: 'Because sales were falling, the director wanted to cut the budget. Ana suggested working from home instead of losing staff, and a year later the costs were much lower.', high: 'Faced with a drastic budget cut, Ana floated the idea of abandoning the office altogether. The gamble paid off: within a year, costs had plummeted and redundancies had been averted.' },
  },
]

export const scenes: Scene[] = [...base, ...moreScenes]
