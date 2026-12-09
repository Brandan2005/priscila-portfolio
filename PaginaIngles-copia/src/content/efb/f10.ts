import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file10: Unit = {
  id: 'f10',
  n: 10,
  title: 'File 10',
  theme: 'Hoteles, lugares y el pasado de be',
  lessons: [
    lesson({
      id: '10A',
      title: 'A room with a view',
      sb: [61, 62],
      wb: [51, 52],
      bank: [
        { label: 'Grammar Bank 10A', page: 111 },
        { label: 'Vocabulary Bank: Hotels', page: 131 },
      ],
      goals: ['Usar there is y there are', 'Usar some y any', 'Hablar de un hotel', 'Decir dónde están las cosas con in, on, under'],
      grammar: [
        {
          id: 'there-is',
          title: "there's a… / there are some…",
          summary: 'Es el «hay» del español, pero en inglés cambia según singular o plural.',
          rules: [
            "Singular: There's a TV. (There's = There is)",
            'Plural: There are two beds. There are some pictures.',
            "Negativo: There isn't a bath. There aren't any towels.",
            'Pregunta: Is there a pool? Are there any shops?',
            "Respuesta corta: Yes, there is. / No, there isn't. Yes, there are. / No, there aren't.",
            'Some con plural en afirmativo; any en negativo y en preguntas.',
          ],
          tables: [
            {
              head: ['', 'Singular', 'Plural'],
              rows: [
                ['+', "There's a shower.", 'There are some pictures.'],
                ['−', "There isn't a phone.", "There aren't any towels."],
                ['?', 'Is there a TV?', 'Are there any books?'],
                ['Corta', "Yes, there is. / No, there isn't.", "Yes, there are. / No, there aren't."],
              ],
            },
          ],
          examples: [
            { en: "There's a great view of the lake.", es: 'Hay una gran vista del lago.' },
            { en: 'Are there any shops near here?', es: '¿Hay negocios cerca de acá?' },
            { en: "There aren't any lifts.", es: 'No hay ascensores.' },
          ],
          errors: [
            { bad: 'Have a TV in the room.', good: "There's a TV in the room.", why: '«Hay» no se traduce con have.' },
            { bad: 'There is two beds.', good: 'There are two beds.', why: 'Plural: there are.' },
            { bad: "There aren't some towels.", good: "There aren't any towels.", why: 'Negativo: any.' },
            { bad: "Yes, there's.", good: 'Yes, there is.', why: 'Sin contracción al final.' },
          ],
        },
        {
          id: 'in-on-under',
          title: 'in, on, under',
          summary: 'Tres preposiciones básicas de lugar.',
          rules: ['in = dentro de: in the cupboard.', 'on = sobre: on the table.', 'under = debajo de: under the bed.'],
          examples: [
            { en: "The remote control is on the table.", es: 'El control remoto está sobre la mesa.' },
            { en: 'The bags are under the bed.', es: 'Los bolsos están debajo de la cama.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'In a hotel room',
          words: words(`a cupboard|un armario|ˈkʌbəd
a shower|una ducha|ˈʃaʊə
the bathroom|el baño|ˈbɑːθruːm
a light|una luz|laɪt
a towel|una toalla|ˈtaʊəl
a bath|una bañera|bɑːθ
a lamp|una lámpara|læmp
a table|una mesa|ˈteɪbl
the floor|el piso|flɔː
a bed|una cama|bed
a pillow|una almohada|ˈpɪləʊ
a remote control|un control remoto|rɪˌməʊt kənˈtrəʊl`),
        },
        {
          title: 'In a hotel',
          words: words(`a swimming pool|una pileta|ˈswɪmɪŋ puːl
a spa|un spa|spɑː
toilets|baños|ˈtɔɪləts
a restaurant|un restaurante|ˈrestrɒnt
a bar|un bar|bɑː
a lift|un ascensor|lɪft
a gym|un gimnasio|dʒɪm
a gift shop|una tienda de regalos|ˈɡɪft ʃɒp
Reception|recepción|rɪˈsepʃn
a garden|un jardín|ˈɡɑːdn
a car park|un estacionamiento|ˈkɑː pɑːk
the ground floor|la planta baja|ˈɡraʊnd flɔː`),
        },
        {
          title: 'Turismo',
          words: words(`a tourist destination|un destino turístico|ˈtʊərɪst ˌdestɪneɪʃn
the coast|la costa|kəʊst
an island|una isla|ˈaɪlənd
a lake|un lago|leɪk
a castle|un castillo|ˈkɑːsl
a visitor|un/a visitante|ˈvɪzɪtə
a day trip|una excursión de un día|ˈdeɪ trɪp
a boat trip|un paseo en barco|ˈbəʊt trɪp
a monster|un monstruo|ˈmɒnstə
a great view|una gran vista|ˌɡreɪt ˈvjuː
on the second floor|en el segundo piso|ɒn ðə ˌsekənd ˈflɔː
a room for tonight|una habitación para esta noche|ə ˌruːm fə təˈnaɪt`),
        },
      ],
      sounds: [
        { title: '/ɪə/ como en ear', words: ['near', 'here', 'beer', 'dear', 'idea', 'really', "we're", 'year'] },
        { title: '/eə/ como en chair', note: 'La misma ortografía puede sonar distinto: here /hɪə/, there /ðeə/.', words: ['wear', 'there', 'airport', 'repair', 'their', 'where'] },
      ],
      phrases: phrases(`Do you have a room for tonight?|¿Tiene una habitación para esta noche?
Let's see.|A ver.
Can we see it?|¿Podemos verla?
Enjoy your stay.|Que disfruten su estadía.
Is there wi-fi?|¿Hay wifi?
Breakfast is at 8.00.|El desayuno es a las 8.
over there|por allá`),
      dialogues: [
        {
          title: 'Llegando al hotel',
          lines: [
            { who: 'Guest', en: 'Hello. Do you have a room for tonight?', es: 'Hola. ¿Tiene una habitación para esta noche?' },
            { who: 'Reception', en: "Let's see. Yes, there's a room on the third floor.", es: 'A ver. Sí, hay una en el tercer piso.' },
            { who: 'Guest', en: 'Is there a lift?', es: '¿Hay ascensor?' },
            { who: 'Reception', en: 'Yes, there is. It\'s over there.', es: 'Sí. Está por allá.' },
            { who: 'Guest', en: 'Are there any restaurants near here?', es: '¿Hay restaurantes cerca?' },
            { who: 'Reception', en: "No, there aren't, but there's a bar in the hotel.", es: 'No, pero hay un bar en el hotel.' },
          ],
          questions: [{ q: 'Where is the room?', a: 'On the third floor', o: ['On the second floor', 'On the third floor', 'On the ground floor'] }],
        },
      ],
      speaking: ['What is there in your classroom?', 'What is there in your bedroom?', 'Are there any good restaurants near your house?', 'Describe a hotel you know.', "Where's your phone now?"],
      writing: [
        {
          id: 'w-hotel',
          title: 'Reseña de un hotel',
          kind: 'paragraph',
          prompt: 'Escribí una reseña corta de un hotel: qué hay en la habitación, qué hay en el hotel y qué no hay. Terminá con tu opinión.',
          min: 40,
          max: 60,
          must: ["There's / There are", "There isn't / There aren't any", 'Una opinión final'],
          model: "The Sol Hotel is near the beach. There's a big bed in my room and there are some nice pictures. There's a bathroom with a shower, but there isn't a bath. There's a swimming pool, but there aren't any shops near the hotel. I think it's a very good hotel.",
        },
      ],
      ex: [
        mc('___ a TV in the room.', "There's", ["There's", 'There are', 'Have']),
        mc('___ two beds.', 'There are', ['There are', "There's", 'It has']),
        mc("There aren't ___ towels.", 'any', ['any', 'some', 'a']),
        mc('There are ___ pictures on the wall.', 'some', ['some', 'any', 'a']),
        mc('___ a swimming pool?', 'Is there', ['Is there', 'Are there', 'There is']),
        mc('___ any shops?', 'Are there', ['Are there', 'Is there', 'Have']),
        mc("A: Is there wi-fi? B: Yes, ___", 'there is.', ['there is.', "there's.", 'it is.']),
        mc('The cat is ___ the bed. (debajo)', 'under', ['under', 'on', 'in']),
        gap('The keys are ___ my bag. (dentro)', ['in']),
        gap('The book is ___ the table. (sobre)', ['on']),
        gap("There ___ a restaurant, but you can eat in the bar. (no hay)", ["isn't", 'is not']),
        gap("There ___ any lifts. (no hay)", ["aren't", 'are not']),
        gap('You sleep on a ___.', ['bed']),
        gap('You use a ___ to go up to the 5th floor.', ['lift']),
        gap('You leave your car in the car ___.', ['park']),
        gap('You check in at ___.', ['Reception']),
        order('Is there a restaurant near here?', '¿Hay un restaurante cerca?'),
        order("There aren't any windows in my room.", 'No hay ventanas en mi habitación.'),
        order('There are some pubs in the village.', 'Hay algunos bares en el pueblo.'),
        order('Are there any towels in the bathroom?', '¿Hay toallas en el baño?'),
        tr('Hay un gimnasio en el hotel.', ["There's a gym in the hotel", 'There is a gym in the hotel']),
        tr('¿Hay wifi?', ['Is there wi-fi', 'Is there wifi']),
        tr('No hay toallas.', ["There aren't any towels", 'There are not any towels']),
        tr('Hay dos camas.', ['There are two beds']),
        fix('Have a bar in the hotel.', ["There's a bar in the hotel.", 'There is a bar in the hotel.'], '«Hay» = there is.'),
        fix('There is three chairs.', ['There are three chairs.'], 'Plural.'),
        fix("There isn't some shops.", ["There aren't any shops."], 'Plural y any.'),
        fix('Are there a lift?', ['Is there a lift?'], 'Singular.'),
        pick('here', ['here', 'there', 'hair']),
        pick('there', ['here', 'there', 'three']),
        pick('near', ['near', 'wear', 'nearly']),
        listen("There's a chair over there.", 'Hay una silla por allá.'),
        listen("Where's the airport?", '¿Dónde está el aeropuerto?'),
        speak("Here's your beer, dear."),
        speak("That's a really good idea."),
      ],
    }),
    lesson({
      id: '10B',
      title: 'Where was he?',
      sb: [63, 64],
      wb: [53, 54],
      bank: [{ label: 'Grammar Bank 10B', page: 111 }],
      goals: ['Usar was y were', 'Hablar de dónde estabas', 'Usar in, on, at para lugares', 'Usar expresiones de tiempo pasado'],
      grammar: [
        {
          id: 'past-be',
          title: 'Past simple: be',
          summary: 'Am e is pasan a was. Are pasa a were.',
          rules: [
            'I / he / she / it → was.',
            'you / we / they → were.',
            "Negativo: wasn't, weren't.",
            'Pregunta: se invierte: Were you at home? Was she tired?',
            "Respuesta corta: Yes, I was. / No, I wasn't.",
            'There was (singular) / there were (plural).',
            'Expresiones: yesterday, last night, last week, last month, last year, this morning.',
          ],
          tables: [
            {
              head: ['', '+', '−', '?'],
              rows: [
                ['I / he / she / it', 'He was tired.', "He wasn't tired.", 'Was he tired?'],
                ['you / we / they', 'They were here.', "They weren't here.", 'Were they here?'],
              ],
            },
          ],
          examples: [
            { en: 'Where were you last night? I was at home.', es: '¿Dónde estuviste anoche? Estuve en casa.' },
            { en: "It wasn't hot last week.", es: 'La semana pasada no hizo calor.' },
            { en: 'There was a party at school.', es: 'Hubo una fiesta en la escuela.' },
          ],
          errors: [
            { bad: 'I were at home.', good: 'I was at home.', why: 'Con I: was.' },
            { bad: 'You was late.', good: 'You were late.', why: 'Con you: were.' },
            { bad: 'Did you be at home?', good: 'Were you at home?', why: 'Be no usa did.' },
            { bad: 'Yesterday was hot.', good: 'It was hot yesterday.', why: 'Para el clima se usa it.' },
          ],
        },
        {
          id: 'in-on-at',
          title: 'in, on, at (lugares)',
          summary: 'Hay que memorizar con qué sustantivos va cada una.',
          rules: [
            'at: home, work, school, university, the beach, a restaurant, a pub, a museum, a hotel, a shopping centre.',
            'in: bed, London, the kitchen, the car, the park, the street.',
            'on: a bus, a train, a plane.',
            'En un edificio puede ser at o in según la idea: at a restaurant / in a restaurant.',
          ],
          tables: [
            {
              head: ['at', 'in', 'on'],
              rows: [
                ['home', 'bed', 'a bus'],
                ['work', 'London', 'a train'],
                ['school', 'the kitchen', 'a plane'],
                ['the beach', 'the car', ''],
                ['university', 'the park', ''],
                ['a restaurant', 'the street', ''],
              ],
            },
          ],
          examples: [
            { en: 'I was at work.', es: 'Estaba en el trabajo.' },
            { en: 'She was on a plane.', es: 'Estaba en un avión.' },
          ],
          errors: [
            { bad: 'I was in home.', good: 'I was at home.', why: 'At home.' },
            { bad: 'in a train', good: 'on a train', why: 'Transporte público: on.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Una investigación',
          words: words(`a robbery|un robo|ˈrɒbəri
a bank|un banco|bæŋk
a suspect|un/a sospechoso/a|ˈsʌspekt
a detective|un/a detective|dɪˈtektɪv
yesterday|ayer|ˈjestədeɪ
yesterday afternoon|ayer a la tarde|ˌjestədeɪ ˌɑːftəˈnuːn
last night|anoche|ˌlɑːst ˈnaɪt
last Friday night|el viernes pasado a la noche|ˌlɑːst ˌfraɪdeɪ ˈnaɪt
secret|secreto|ˈsiːkrət
strong|fuerte|strɒŋ
the 15th century|el siglo XV|ðə ˌfɪfˈtiːnθ ˈsentʃəri
store rooms|depósitos|ˈstɔː ruːmz
a building|un edificio|ˈbɪldɪŋ
a luxury hotel|un hotel de lujo|ə ˌlʌkʃəri həʊˈtel
a shopping centre|un shopping|ˈʃɒpɪŋ ˌsentə
alone|solo/a|əˈləʊn`),
        },
      ],
      sounds: [
        { title: 'was y were', note: 'En afirmativas suenan débiles: /wəz/, /wə/. En negativas y respuestas cortas, fuertes: /wɒz/, /wɜː/.', words: ['I was at home.', 'Yes, I was.', 'Were you in bed?', 'Yes, we were.'] },
      ],
      phrases: phrases(`Where were you last night?|¿Dónde estuviste anoche?
I was at home.|Estuve en casa.
Oh yes, I remember now.|Ah, sí, ya me acuerdo.
You can ask him.|Podés preguntarle a él.`),
      dialogues: [
        {
          title: 'La detective',
          lines: [
            { who: 'Detective', en: 'Where were you at nine o\'clock last night?', es: '¿Dónde estaba anoche a las nueve?' },
            { who: 'Iván', en: 'I was at home.', es: 'En casa.' },
            { who: 'Detective', en: "You weren't at home. Your wife says you were out.", es: 'No estaba en casa. Su esposa dice que había salido.' },
            { who: 'Iván', en: 'Oh yes, I remember now. I was in a pub.', es: 'Ah, sí, ya me acuerdo. Estaba en un bar.' },
            { who: 'Detective', en: 'Were you alone?', es: '¿Estaba solo?' },
            { who: 'Iván', en: "No, I wasn't. I was with a friend.", es: 'No. Estaba con un amigo.' },
          ],
          questions: [{ q: 'Where was Iván really?', a: 'In a pub', o: ['At home', 'In a pub', 'At work'] }],
        },
      ],
      speaking: ['Where were you yesterday at ten in the morning?', 'Where were you last night at eleven?', 'Where were you last Saturday?', 'Were you tired this morning?', 'Who was your first English teacher?'],
      ex: [
        mc('I ___ at home last night.', 'was', ['was', 'were', 'am']),
        mc('They ___ in London last week.', 'were', ['were', 'was', 'are']),
        mc('She ___ at work yesterday. She was ill.', "wasn't", ["wasn't", "weren't", "didn't"]),
        mc('___ you at school yesterday?', 'Were', ['Were', 'Was', 'Did']),
        mc('A: Was he tired? B: Yes, ___', 'he was.', ['he was.', 'he were.', 'he did.']),
        mc('We were ___ a plane.', 'on', ['on', 'in', 'at']),
        mc('She was ___ bed.', 'in', ['in', 'on', 'at']),
        mc('I was ___ work.', 'at', ['at', 'in', 'on']),
        gap('He ___ at the bank at 5. (past of be)', ['was']),
        gap('We ___ tired. (negative)', ["weren't", 'were not']),
        gap('Where ___ you last night?', ['were']),
        gap('It ___ very hot last summer.', ['was']),
        gap('There ___ a party last night.', ['was']),
        gap('There ___ twenty people in the room.', ['were']),
        gap('The children are ___ school.', ['at']),
        gap('My keys are ___ the car.', ['in']),
        order('Where were you at ten o\'clock?', '¿Dónde estabas a las diez?'),
        order("I wasn't at home last night.", 'Anoche no estaba en casa.'),
        order('Were you in bed at midnight?', '¿Estabas en la cama a medianoche?'),
        tr('Ayer estuve en casa.', ['I was at home yesterday', 'Yesterday I was at home']),
        tr('¿Dónde estuviste anoche?', ['Where were you last night']),
        tr('No estaban en la escuela.', ["They weren't at school", 'They were not at school']),
        tr('Hubo un robo.', ['There was a robbery']),
        fix('I were tired.', ['I was tired.'], 'Con I: was.'),
        fix('We was in Mexico.', ['We were in Mexico.'], 'Con we: were.'),
        fix('Did you at home?', ['Were you at home?'], 'Be no usa did.'),
        fix('I was in home.', ['I was at home.'], 'At home.'),
        fix('She was in a train.', ['She was on a train.'], 'On a train.'),
        pick('Were you in bed?', ['Were you in bed?', 'Are you in bed?']),
        pick('I was at home.', ['I was at home.', "I'm at home."]),
        listen('Where were you yesterday?', '¿Dónde estuviste ayer?'),
        listen('We were there for an hour.', 'Estuvimos ahí una hora.'),
        speak('Where were you at seven o\'clock yesterday morning?'),
        speak("No, we weren't. We were at the beach."),
      ],
    }),
    lesson({
      id: 'RC5',
      kind: 'revise',
      title: 'Revise and Check 9 & 10',
      sb: [65, 66],
      bank: [{ label: 'Words and phrases to learn', page: 133 }],
      goals: [
        'Decir qué estás haciendo ahora',
        'Decir qué tenés puesto',
        'Decir qué te gustaría hacer',
        'Identificar cosas en una habitación de hotel',
        'Preguntar por los servicios de un hotel',
        'Decir dónde estuviste ayer o anoche',
      ],
    }),
  ],
}
