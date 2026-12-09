/* Guía de exámenes. Formatos tomados de las páginas oficiales de Cambridge English
   consultadas en noviembre de 2026. */
import type { WritingTask } from './types'

export interface ExamPaper {
  name: string
  time: string
  weight: string
  parts: string[]
}

export interface ExamGuide {
  id: string
  title: string
  cefr: string
  papers: ExamPaper[]
  note?: string
}

export const examGuides: ExamGuide[] = [
  {
    id: 'a2',
    title: 'Examen internacional A2',
    cefr: 'A2',
    note: 'Confirmá el formato vigente con tu centro de examen, porque puede cambiar.',
    papers: [
      {
        name: 'Reading & Writing',
        time: '1 hora',
        weight: '50%',
        parts: [
          'Partes 1 a 5: lectura (32 preguntas en total con las de writing).',
          'Parte 6: mail o nota de 25 palabras o más.',
          'Parte 7: historia de 35 palabras o más a partir de tres imágenes.',
        ],
      },
      { name: 'Listening', time: '30 minutos', weight: '25%', parts: ['5 partes, 25 preguntas.', 'Cada audio se escucha dos veces.'] },
      {
        name: 'Speaking',
        time: '8 a 10 minutos por pareja',
        weight: '25%',
        parts: [
          'Con otro candidato y dos examinadores: uno habla, el otro escucha y ambos ponen nota.',
          'Parte 1: entrevista con datos personales (3 a 4 minutos).',
          'Parte 2: conversación sobre gustos, con razones (5 a 6 minutos).',
        ],
      },
    ],
  },
  {
    id: 'b1',
    title: 'Examen internacional B1',
    cefr: 'B1',
    papers: [
      { name: 'Reading', time: '45 minutos', weight: '25%', parts: ['6 partes, 32 preguntas.'] },
      {
        name: 'Writing',
        time: '45 minutos',
        weight: '25%',
        parts: ['Parte 1: responder un mail, alrededor de 100 palabras.', 'Parte 2: artículo o historia a elección, alrededor de 100 palabras.'],
      },
      { name: 'Listening', time: '30 minutos', weight: '25%', parts: ['4 partes, 25 preguntas.', 'Cada audio se escucha dos veces.'] },
      {
        name: 'Speaking',
        time: '10 a 12 minutos por pareja',
        weight: '25%',
        parts: [
          'Parte 1: entrevista (2 minutos).',
          'Parte 2: describir una foto (1 minuto cada uno).',
          'Parte 3: discutir y llegar a un acuerdo (4 minutos).',
          'Parte 4: conversación general (3 minutos).',
        ],
      },
    ],
  },
]

export const argentinaNotes: string[] = [
  'Los exámenes internacionales se rinden en centros autorizados y en institutos preparadores. Fechas, precios y modalidad cambian por centro: confirmalos con el tuyo.',
  'Según el centro, algunos exámenes se ofrecen en papel o en computadora.',
  'El oral se suele tomar en parejas y puede ser otro día que el escrito: mirá tu confirmación de inscripción.',
  'En un parcial de instituto lo habitual es lo que describís: oral, teoría escrita y un writing con límite de palabras. La sección Parcial replica ese formato y podés ajustar el límite.',
]

/** Criterios oficiales de escritura de Cambridge, explicados en simple. */
export const writingCriteria = [
  { name: 'Content', es: '¿Respondiste todo lo que pide la consigna?' },
  { name: 'Communicative Achievement', es: '¿El formato y el tono son los correctos (mail, historia…)?' },
  { name: 'Organisation', es: '¿Está ordenado y usás conectores?' },
  { name: 'Language', es: '¿Usás bien la gramática y variás el vocabulario?' },
]

export const examTips: { title: string; body: string }[] = [
  { title: 'Respondé todos los puntos', body: 'Si la consigna tiene tres preguntas, tachalas a medida que las contestás. Olvidar una es lo que más puntos resta.' },
  { title: 'Contá las palabras', body: 'Escribir bastante menos que el mínimo baja la nota. Pasarte un poco no suele ser grave, pero más texto significa más errores posibles.' },
  { title: 'Reservá tiempo para revisar', body: 'Buscá errores típicos: s de tercera persona, pasado después de did, artículos y mayúsculas.' },
  { title: 'En el oral, no contestes con una palabra', body: 'Respondé y agregá algo: «Yes, I do. I usually go on Saturdays because…».' },
  { title: 'Hablale a tu compañero', body: 'En la parte de conversación también se evalúa cómo interactuás: preguntale «What about you?».' },
  { title: 'Si no entendés, pedí que repitan', body: '«Sorry, can you repeat that, please?» no resta puntos.' },
]

/** Consignas tipo examen, generales. */
export const examWriting: WritingTask[] = [
  {
    id: 'x-note',
    title: 'Mail corto a una amiga (examen A2, Parte 6)',
    kind: 'exam',
    prompt: 'You want to go to the cinema with your English friend Sam on Saturday. Write an email to Sam. Say: which film you want to see, what time you want to meet, and where you want to meet. Write 25 words or more.',
    min: 25,
    max: 45,
    must: ['Decí qué película', 'Decí a qué hora', 'Decí dónde', 'Saludo y cierre'],
    model: "Hi Sam,\nWould you like to go to the cinema on Saturday? I want to see the new comedy. Let's meet at 6.30 outside the cinema.\nSee you soon,\nAna",
  },
  {
    id: 'x-story',
    title: 'Historia con imágenes (examen A2, Parte 7)',
    kind: 'exam',
    prompt: 'Imaginá tres imágenes: 1) a girl leaves her bag on a bus; 2) she goes to the bus station and talks to a man; 3) the man gives her the bag and she is happy. Write the story. Write 35 words or more.',
    min: 35,
    max: 60,
    must: ['Las tres imágenes', 'Verbos en pasado', 'Conectores: then, after that'],
    model: 'Last Monday, Clara got on a bus and she left her bag on the seat. Then she went to the bus station and talked to a man. He looked for the bag and gave it to her. She was very happy.',
  },
  {
    id: 'x-50',
    title: 'Writing de parcial: 50 palabras',
    kind: 'exam',
    prompt: 'Your friend wants to know about your new English class. Write about your teacher, your classmates and what you do in class.',
    min: 45,
    max: 55,
    must: ['Profesor/a', 'Compañeros', 'Qué hacen en clase'],
    model: "My new English class is on Mondays and Thursdays. My teacher's name is Gabriela and she's very nice. There are ten students in my class and they are friendly. We usually listen to conversations and do grammar exercises. Sometimes we watch videos. I really like it because I can practise speaking.",
  },
  {
    id: 'x-60',
    title: 'Writing de parcial: 60 palabras',
    kind: 'exam',
    prompt: 'Write about your last weekend. Say where you went, who you were with, what you did and if you liked it.',
    min: 55,
    max: 65,
    must: ['Adónde fuiste', 'Con quién', 'Qué hiciste', 'Tu opinión'],
    model: "Last weekend I went to Tigre with my sister. We got up early on Saturday and we went by train. We walked by the river and we had lunch in a small restaurant. In the afternoon we took a boat and I bought some souvenirs. We went home at seven. It was a really nice day!",
  },
  {
    id: 'x-100',
    title: 'Writing de parcial: 100 palabras',
    kind: 'exam',
    prompt: 'You are on holiday. Write an email to a friend. Say where you are, where you are staying, what you are doing now, what you did yesterday and when you are going home.',
    min: 90,
    max: 110,
    must: ['Present continuous para lo de ahora', 'Past simple para ayer', 'There is / are para el hotel', 'Saludo y cierre'],
    model: "Hi Mica,\nHow are you? I'm on holiday in Ushuaia with my family. We're staying in a small hotel near the port. There's a great view of the mountains from our room, but there isn't a restaurant, so we usually eat in the town. Right now I'm sitting in a café and I'm drinking a hot chocolate because it's very cold. Yesterday we went on a boat trip and we saw a lot of birds. Then we walked in the National Park. I loved it! We're going home on Sunday.\nSee you soon,\nLuz",
  },
  {
    id: 'x-b1-email',
    title: 'Mail de 100 palabras (examen B1, Parte 1)',
    kind: 'exam',
    prompt: 'Your English-speaking friend Alex is coming to visit you in Argentina next month. Alex asks: «What should I bring? What can we do? What food do you recommend?». Answer the email in about 100 words.',
    min: 90,
    max: 110,
    must: ['Respondé las tres preguntas', 'Tono informal', 'Saludo y cierre', 'Conectores variados'],
    model: "Hi Alex,\nI'm so happy that you're coming! Next month it's cold here, so you need to bring a warm coat and comfortable shoes. We can do a lot of things. We can walk around the city centre, visit some museums and go to a football match if you like. On Sunday there's a great market near my house, and we can buy some souvenirs. You need to try empanadas and asado because they're delicious, and I can make you a typical dessert too. Tell me what time your flight arrives.\nBest wishes,\nJuli",
  },
]

export const oralTopics: { title: string; questions: string[] }[] = [
  { title: 'Sobre vos', questions: ["What's your name?", 'How do you spell your surname?', 'Where are you from?', 'How old are you?', 'What do you do?', 'Who do you live with?'] },
  { title: 'Tu día', questions: ['What time do you usually get up?', 'What do you have for breakfast?', 'How do you go to work or school?', 'What do you do in the evening?', 'What do you do at the weekend?'] },
  { title: 'Gustos', questions: ['What do you like doing in your free time?', 'What kind of films do you like? Why?', 'What food do you hate?', 'Do you prefer the city or the country? Why?', 'What clothes do you like wearing?'] },
  { title: 'Pasado', questions: ['What did you do yesterday?', 'Where did you go last weekend?', 'Tell me about your last holiday.', 'What was the last film you saw?', 'Where were you last Saturday night?'] },
  { title: 'Ahora', questions: ['What are you wearing today?', 'What are you doing these days?', 'Describe your classroom.', 'Is there a good restaurant near your house?', 'What can a tourist do in your town?'] },
]
