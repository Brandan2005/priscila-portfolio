/* Más escenas por edad. Cada una dura de 3 a 5 planos. */
import type { Scene } from './scenes'

const MIA = { color: '#b0587f', hair: '#5a3218', style: 'long' as const, kid: true }
const TOM = { color: '#2e8b67', hair: '#2a1a10', kid: true, skin: '#c98f64' }
const SOFI = { color: '#7d5bbe', hair: '#1c1c1c', style: 'curly' as const, skin: '#a86f48' }
const NICO = { color: '#ef7b2e', hair: '#6b3b16', style: 'cap' as const }
const ANA = { color: '#d94e28', hair: '#3a2a20', style: 'long' as const }
const LEO = { color: '#2f79b7', hair: '#1c1c1c' }
const DOC = { color: '#f4f6f6', hair: '#6b6b6b', style: 'bun' as const, skin: '#c98f64' }

export const moreScenes: Scene[] = [
  {
    id: 'rocket', title: 'Viaje a la luna', level: 'A1', ages: ['kid'],
    frames: [
      { place: 'park', cam: 'left', actors: [{ ...MIA, x: 200, from: -60, pose: 'walk' }, { ...TOM, x: 310, from: -160, pose: 'walk' }], props: [{ p: 'rocket', x: 480, y: 170 }], caption: 'Mia and Tom are in the park. Look! There is a rocket.' },
      { place: 'park', actors: [{ ...TOM, x: 240, mood: 'surprised', say: 'Wow! A rocket!' }, { ...MIA, x: 350, pose: 'jump' }], props: [{ p: 'rocket', x: 480, y: 170 }], caption: 'They are very happy. They can go to the moon!', time: 'dusk' },
      { place: 'space', cam: 'right', actors: [{ ...MIA, x: 240, pose: 'wave' }, { ...TOM, x: 350, mood: 'surprised' }], props: [{ p: 'rocket', x: 520, y: 200 }], caption: 'Now they are on the moon. It is dark and there are many stars.' },
      { place: 'space', actors: [{ ...MIA, x: 240, say: 'Hello, Earth!', pose: 'jump' }, { ...TOM, x: 350, pose: 'jump' }], caption: 'They jump and they laugh. It is a great day.', weather: 'stars' },
    ],
    q: [{ q: 'Where do they go?', a: 'To the moon', o: ['To the moon', 'To the beach', 'To school'] }, { q: 'Who is with Mia?', a: 'Tom', o: ['Tom', 'Her dog', 'Her mum'] }],
    help: ['rocket', 'moon', 'stars', 'jump'],
    retell: { basic: 'Mia and Tom are in the park. There is a rocket. They go to the moon. They jump and they are happy.', mid: 'While Mia and Tom were playing in the park, they found a rocket. They flew to the moon and jumped around under the stars.', high: 'What began as an ordinary afternoon in the park turned into an adventure when Mia and Tom stumbled upon a rocket that carried them to the moon.' },
  },
  {
    id: 'treasure', title: 'El tesoro de la playa', level: 'A2', ages: ['kid'],
    frames: [
      { place: 'beach', cam: 'left', actors: [{ ...TOM, x: 220, from: -80, pose: 'walk' }], props: [{ p: 'dog', x: 330 }], caption: 'Last summer, Tom went to the beach with his dog.' },
      { place: 'beach', actors: [{ ...TOM, x: 200, mood: 'surprised', say: 'What is that?' }], props: [{ p: 'dog', x: 300 }, { p: 'treasure', x: 430 }], caption: 'The dog found something in the sand. It was an old box!' },
      { place: 'beach', cam: 'out', time: 'dusk', actors: [{ ...TOM, x: 240, pose: 'jump', say: 'Gold!' }], props: [{ p: 'treasure', x: 360 }, { p: 'dog', x: 90 }], caption: 'Tom opened the box and he saw gold coins.' },
      { place: 'home', time: 'night', actors: [{ ...TOM, x: 220 }, { ...ANA, x: 360, say: 'Well done, Tom!' }], props: [{ p: 'treasure', x: 430 }], caption: 'He took it to the museum, and his mum was very proud.' },
    ],
    q: [{ q: 'Who found the box?', a: 'The dog', o: ['The dog', 'Tom', 'His mum'] }, { q: 'What was in the box?', a: 'Gold coins', o: ['Gold coins', 'Old books', 'A map'] }],
    help: ['sand', 'box', 'gold coins', 'proud'],
    retell: { basic: 'Tom went to the beach. His dog found a box. There were gold coins in it. He took it to a museum.', mid: "While Tom was walking on the beach, his dog found an old box in the sand. When he opened it, he saw gold coins, and he took them to a museum.", high: "A summer walk took an unexpected turn when Tom's dog dug up an old chest, full of gold coins, which Tom proudly handed over to the local museum." },
  },
  {
    id: 'dino', title: 'Noche en el museo', level: 'B1', ages: ['kid', 'teen'],
    frames: [
      { place: 'shop', cam: 'in', actors: [{ ...MIA, x: 160 }, { ...TOM, x: 260, mood: 'surprised' }], props: [{ p: 'dino', x: 360 }], caption: 'On a school trip, Mia and Tom had stayed behind to look at the dinosaurs.' },
      { place: 'shop', time: 'night', actors: [{ ...MIA, x: 160, mood: 'surprised', say: 'The lights went out!' }, { ...TOM, x: 260, mood: 'sad' }], props: [{ p: 'dino', x: 360 }], caption: 'When they turned round, everyone had left and the lights had gone out.' },
      { place: 'shop', time: 'night', cam: 'right', actors: [{ ...TOM, x: 160, mood: 'surprised', say: 'Did it move?' }], props: [{ p: 'dino', x: 330 }], caption: 'Suddenly, they heard a noise behind the biggest dinosaur.' },
      { place: 'shop', actors: [{ ...DOC, x: 450, say: 'There you are!', arm: true }, { ...MIA, x: 160 }, { ...TOM, x: 260 }], props: [{ p: 'dino', x: 300 }], caption: 'It was only the guard, who had been looking for them for an hour.' },
    ],
    q: [{ q: 'Why were they alone?', a: 'They had stayed behind.', o: ['They had stayed behind.', 'They were lost in the forest.', 'The museum was closed for a week.'] }, { q: 'What made the noise?', a: 'The guard', o: ['The guard', 'A dinosaur', 'A cat'] }],
    help: ['stay behind', 'turn round', 'noise', 'guard'],
    retell: { basic: 'Mia and Tom were in a museum. They stayed there and it was dark. They heard a noise. It was the guard.', mid: 'Mia and Tom stayed behind during a school trip. When the lights went out they heard a noise, but it was only the guard, who had been looking for them.', high: 'Having lingered too long among the dinosaurs, Mia and Tom found themselves alone in the dark, only to discover that the terrifying noise was merely the guard who had been searching for them.' },
  },
  {
    id: 'concert', title: 'El primer recital', level: 'A2', ages: ['teen'],
    frames: [
      { place: 'street', time: 'dusk', cam: 'left', actors: [{ ...SOFI, x: 220, from: -80, pose: 'walk' }, { ...NICO, x: 340, from: -180, pose: 'walk' }], caption: 'Sofi and Nico went to their first concert on Saturday.' },
      { place: 'stage', cam: 'in', actors: [{ ...LEO, x: 320, pose: 'wave' }], props: [{ p: 'guitar', x: 390, y: 210 }], caption: 'The band played all their best songs. It was very loud.', weather: 'confetti' },
      { place: 'street', time: 'night', actors: [{ ...SOFI, x: 240, mood: 'surprised', say: 'My phone!' }, { ...NICO, x: 360, mood: 'sad' }], caption: 'After the concert, Sofi couldn\'t find her phone.' },
      { place: 'street', time: 'night', actors: [{ ...SOFI, x: 200, say: 'Thank you!' }, { ...LEO, x: 340, arm: true }], props: [{ p: 'phone', x: 268, y: 150 }], caption: 'Then the guitarist walked out and gave it back to her!' },
    ],
    q: [{ q: 'What did Sofi lose?', a: 'Her phone', o: ['Her phone', 'Her ticket', 'Her bag'] }, { q: 'Who found it?', a: 'The guitarist', o: ['The guitarist', 'Nico', 'A taxi driver'] }],
    help: ['concert', 'band', 'loud', 'give back'],
    retell: { basic: 'Sofi and Nico went to a concert. It was great. Sofi lost her phone. The guitarist gave it back.', mid: "After an amazing concert, Sofi realised she had lost her phone. While she was looking for it, the guitarist came out and gave it back to her.", high: "The night could hardly have ended better: having lost her phone after the concert, Sofi was stunned when none other than the guitarist turned up to return it." },
  },
  {
    id: 'exam', title: 'La prueba sorpresa', level: 'A2', ages: ['teen'],
    frames: [
      { place: 'classroom', actors: [{ ...NICO, x: 200, mood: 'happy' }, { ...SOFI, x: 400 }], props: [{ p: 'book', x: 268, y: 222 }], caption: 'Nico was relaxed. He thought it was a normal Monday.' },
      { place: 'classroom', cam: 'in', actors: [{ ...DOC, x: 320, say: 'Test today!', arm: true }, { ...NICO, x: 150, mood: 'surprised' }], caption: 'Then the teacher came in and said there was a surprise test.' },
      { place: 'classroom', cam: 'right', actors: [{ ...NICO, x: 300, mood: 'sad', say: "I didn't study!" }], props: [{ p: 'book', x: 370, y: 222 }], caption: "He didn't know the answers and he started to panic." },
      { place: 'home', time: 'dusk', actors: [{ ...NICO, x: 300 }], props: [{ p: 'book', x: 380, y: 200 }, { p: 'laptop', x: 200 }], caption: 'That evening, he decided to study a little every day.' },
    ],
    q: [{ q: 'How did Nico feel at first?', a: 'Relaxed', o: ['Relaxed', 'Angry', 'Hungry'] }, { q: 'What did he decide?', a: 'To study every day', o: ['To study every day', 'To change school', 'To talk to his mum'] }],
    help: ['surprise test', 'panic', 'answers', 'decide'],
    retell: { basic: 'Nico was at school. The teacher gave a test. He didn\'t study. Now he studies every day.', mid: "Nico thought it was a normal day, but the teacher gave a surprise test. He hadn't studied, so he panicked, and that evening he decided to change his habits.", high: "Nico's carefree Monday collapsed the moment a surprise test was announced; shaken, he resolved there and then to stop leaving everything until the last minute." },
  },
  {
    id: 'viral', title: 'Se hizo viral', level: 'B2', ages: ['teen'],
    frames: [
      { place: 'park', weather: 'leaves', cam: 'left', actors: [{ ...NICO, x: 240, pose: 'jump' }], props: [{ p: 'skateboard', x: 210 }], caption: 'Nico was attempting a trick that he had been practising for weeks.' },
      { place: 'park', weather: 'leaves', actors: [{ ...NICO, x: 300, mood: 'surprised', say: 'Oops!' }, { ...SOFI, x: 480 }], props: [{ p: 'phone', x: 430, y: 170 }], caption: 'He fell spectacularly, and Sofi happened to be filming the whole thing.' },
      { place: 'home', time: 'night', actors: [{ ...NICO, x: 300, mood: 'surprised', say: 'Two million views?!' }], props: [{ p: 'phone', x: 360, y: 180 }], caption: 'By the next morning, the video had been watched two million times.' },
      { place: 'stage', actors: [{ ...NICO, x: 320, pose: 'wave' }], weather: 'confetti', caption: 'Rather than hide, he turned it into a joke and was invited onto a TV show.' },
    ],
    q: [{ q: 'Why did the video spread?', a: 'His fall was very funny.', o: ['His fall was very funny.', 'He won a competition.', 'It was on TV first.'] }, { q: 'How did he react?', a: 'He laughed about it.', o: ['He laughed about it.', 'He deleted it.', 'He got angry with Sofi.'] }],
    help: ['attempt', 'trick', 'happen to', 'views'],
    retell: { basic: 'Nico fell off his skateboard. Sofi made a video. Many people saw it. He went on TV.', mid: 'Nico fell while he was trying a new trick, and Sofi filmed it. The video went viral, but he laughed about it and even appeared on a TV show.', high: 'What could have been a humiliating fall became an unlikely stroke of luck: the clip Sofi happened to film went viral, and Nico, refusing to be embarrassed, ended up on national television.' },
  },
  {
    id: 'restaurant', title: 'Pedido equivocado', level: 'A2', ages: ['adult'],
    frames: [
      { place: 'cafe', actors: [{ ...ANA, x: 180 }, { ...LEO, x: 450, from: 720, pose: 'walk' }], props: [{ p: 'cup', x: 300 }], caption: 'Ana went to a new restaurant and ordered a chicken salad.' },
      { place: 'cafe', cam: 'in', actors: [{ ...ANA, x: 200, mood: 'surprised', say: 'I ordered a salad!' }, { ...LEO, x: 420, mood: 'sad' }], props: [{ p: 'pizza', x: 280, y: 200 }], caption: 'Twenty minutes later, the waiter brought a pizza.' },
      { place: 'cafe', actors: [{ ...LEO, x: 420, say: "I'm so sorry!" }, { ...ANA, x: 200 }], caption: 'He apologised and took it back to the kitchen.' },
      { place: 'cafe', time: 'dusk', actors: [{ ...ANA, x: 200, pose: 'wave' }, { ...LEO, x: 420, arm: true }], props: [{ p: 'cake', x: 280 }], caption: 'He brought the salad and a free dessert. She left a good tip.' },
    ],
    q: [{ q: 'What did Ana order?', a: 'A salad', o: ['A salad', 'A pizza', 'A dessert'] }, { q: 'What did she get for free?', a: 'A dessert', o: ['A dessert', 'A coffee', 'A salad'] }],
    help: ['order', 'waiter', 'apologise', 'tip'],
    retell: { basic: 'Ana ordered a salad. The waiter brought a pizza. He said sorry and gave her a dessert.', mid: 'Ana ordered a salad, but the waiter brought a pizza by mistake. He apologised, changed it and gave her a free dessert, so she left a good tip.', high: 'A simple mix-up over a salad could have ruined the meal, but the waiter handled it so graciously, throwing in a free dessert, that Ana left a generous tip.' },
  },
  {
    id: 'doctor', title: 'En la guardia', level: 'B1', ages: ['adult'],
    frames: [
      { place: 'home', actors: [{ ...LEO, x: 300, mood: 'sad', say: 'My head hurts.' }], props: [{ p: 'cup', x: 390, y: 214 }], caption: "Leo hadn't been feeling well for days, so he finally called the doctor." },
      { place: 'hospital', cam: 'in', actors: [{ ...DOC, x: 220, say: 'How long have you felt ill?' }, { ...LEO, x: 430, mood: 'sad' }], caption: 'The doctor asked him several questions about his symptoms.' },
      { place: 'hospital', actors: [{ ...DOC, x: 220, arm: true, say: 'You need to rest.' }, { ...LEO, x: 430 }], caption: 'She told him that he was exhausted and needed to work less.' },
      { place: 'park', cam: 'out', actors: [{ ...LEO, x: 320, pose: 'walk' }], props: [{ p: 'dog', x: 420 }], caption: 'A month later, he felt much better and walked every morning.' },
    ],
    q: [{ q: 'What was wrong with Leo?', a: 'He was exhausted.', o: ['He was exhausted.', 'He broke his leg.', 'He had a cold.'] }, { q: 'What did he start doing?', a: 'Walking every morning', o: ['Walking every morning', 'Swimming', 'Working more'] }],
    help: ['symptoms', 'exhausted', 'rest', 'feel better'],
    retell: { basic: 'Leo felt bad. He went to the doctor. She said: rest. Now he walks and feels better.', mid: "Leo had been feeling ill, so he went to the doctor, who told him he was exhausted. He started working less and walking every morning, and he soon felt better.", high: "After weeks of ignoring the warning signs, Leo finally saw a doctor, who put his symptoms down to exhaustion. Within a month, a gentler routine had made all the difference." },
  },
  {
    id: 'abroad', title: 'Primer día afuera', level: 'B2', ages: ['adult', 'teen'],
    frames: [
      { place: 'airport', cam: 'left', actors: [{ ...ANA, x: 240, from: -60, pose: 'walk' }], props: [{ p: 'suitcase', x: 300 }], caption: 'Ana had just landed in Dublin to start a new job.' },
      { place: 'street', weather: 'rain', time: 'dusk', actors: [{ ...ANA, x: 260, mood: 'sad', say: 'Sorry, could you repeat that?' }, { ...LEO, x: 420 }], props: [{ p: 'suitcase', x: 150 }], caption: "She couldn't understand a word of what the locals were saying." },
      { place: 'cafe', actors: [{ ...ANA, x: 200, mood: 'sad' }], props: [{ p: 'cup', x: 300 }, { p: 'laptop', x: 360 }], caption: 'For weeks, she wondered whether she had made a terrible mistake.' },
      { place: 'cafe', time: 'dusk', cam: 'out', actors: [{ ...ANA, x: 220, pose: 'wave' }, { ...SOFI, x: 360 }, { ...LEO, x: 480 }], caption: 'Six months on, she was telling jokes in English with her colleagues.' },
    ],
    q: [{ q: 'What was hard at first?', a: 'Understanding people', o: ['Understanding people', 'Finding a flat', 'Her salary'] }, { q: 'How is she six months later?', a: 'Comfortable', o: ['Comfortable', 'Back home', 'Unemployed'] }],
    help: ['land', 'locals', 'wonder whether', 'six months on'],
    retell: { basic: 'Ana went to Dublin. She didn\'t understand people. She was sad. Now she has friends.', mid: "When Ana moved to Dublin, she could hardly understand the locals and wondered if she had made a mistake. Six months later, she had friends and felt comfortable at work.", high: "Ana's first weeks in Dublin were humbling: the accent defeated her and doubts crept in. Yet, within six months, she was cracking jokes with colleagues, as though it had never been otherwise." },
  },
  {
    id: 'storm', title: 'Apagón en la oficina', level: 'C1', ages: ['adult'],
    frames: [
      { place: 'office', time: 'dusk', cam: 'in', actors: [{ ...ANA, x: 180, say: 'Ten minutes to go.' }, { ...LEO, x: 450 }], props: [{ p: 'laptop', x: 320 }], caption: 'With the deadline looming, the team was putting the final touches to the bid.' },
      { place: 'office', time: 'night', weather: 'rain', actors: [{ ...ANA, x: 180, mood: 'surprised' }, { ...LEO, x: 450, mood: 'surprised', say: 'We lost power!' }], props: [{ p: 'laptop', x: 320 }], caption: 'No sooner had they opened the portal than the power went out.' },
      { place: 'street', time: 'night', weather: 'rain', cam: 'right', actors: [{ ...ANA, x: 260, pose: 'walk' }], props: [{ p: 'phone', x: 320, y: 170 }, { p: 'taxi', x: 400 }], caption: 'Ana ran downstairs, tethered her laptop to her phone and submitted it from a taxi.' },
      { place: 'office', cam: 'out', weather: 'confetti', actors: [{ ...ANA, x: 240, pose: 'jump' }, { ...LEO, x: 400, pose: 'jump' }], caption: 'A month later, they learnt that the contract was theirs.' },
    ],
    q: [{ q: 'What happened as they tried to submit?', a: 'There was a power cut.', o: ['There was a power cut.', 'The portal closed early.', 'The client cancelled.'] }, { q: 'Where did Ana send it from?', a: 'A taxi', o: ['A taxi', 'Her home', 'A café'] }],
    help: ['deadline', 'bid', 'no sooner', 'tether'],
    retell: { basic: 'The team had a deadline. There was no power. Ana sent the work from a taxi. They won.', mid: 'Just before the deadline, the power went out at the office. Ana ran outside and sent the bid from a taxi using her phone, and later they won the contract.', high: 'No sooner had the team opened the portal than the lights died. With minutes left, Ana improvised, submitting the bid from a taxi, a gamble that ultimately secured them the contract.' },
  },
]
