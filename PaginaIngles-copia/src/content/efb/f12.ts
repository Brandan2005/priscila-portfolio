import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file12: Unit = {
  id: 'f12',
  n: 12,
  title: 'File 12',
  theme: 'Contar historias en pasado',
  lessons: [
    lesson({
      id: '12A',
      title: 'Strangers on a train',
      sb: [73, 74],
      wb: [61, 62],
      bank: [
        { label: 'Grammar Bank 12A', page: 115 },
        { label: 'Regular and irregular verbs', page: 134 },
      ],
      goals: ['Combinar regulares e irregulares', 'Usar was/were junto al resto del pasado', 'Contar una historia', 'Hacer preguntas en pasado'],
      grammar: [
        {
          id: 'past-all',
          title: 'Past simple: regular e irregular',
          summary: 'Hay dos sistemas. Be funciona solo (was/were, sin did). Todos los demás verbos usan did para negar y preguntar.',
          rules: [
            'Be: Was she tired? She wasn\'t tired.',
            "Otros verbos: Did you like it? I didn't like it.",
            'Regulares: + ed. Irregulares: hay que memorizarlos.',
            'Irregulares del libro: bought, did, got, went, had, left, said, saw, sent, sat, told, wrote.',
            'Negativo e interrogativo: siempre verbo base.',
            'ASI: Did she want to come? QuASI: What time did they get up?',
          ],
          tables: [
            {
              head: ['', 'be', 'regular', 'irregular'],
              rows: [
                ['+', 'I was at home.', 'I played tennis.', 'I went out.'],
                ['−', "I wasn't at home.", "I didn't play.", "I didn't go out."],
                ['?', 'Were you at home?', 'Did you play?', 'Did you go out?'],
                ['Wh-', 'Where were you?', 'Where did you play?', 'Where did you go?'],
              ],
            },
            {
              head: ['Verbo', 'Pasado', 'Significado'],
              rows: [
                ['buy', 'bought', 'comprar'],
                ['leave', 'left', 'irse'],
                ['say', 'said', 'decir'],
                ['see', 'saw', 'ver'],
                ['send', 'sent', 'enviar'],
                ['sit', 'sat', 'sentarse'],
                ['tell', 'told', 'contar, decir'],
                ['write', 'wrote', 'escribir'],
              ],
            },
          ],
          examples: [
            { en: 'Where did he see her? He saw her on the train.', es: '¿Dónde la vio? La vio en el tren.' },
            { en: 'I bought a new jacket.', es: 'Me compré una campera nueva.' },
            { en: 'Was it expensive? No, it wasn\'t.', es: '¿Fue caro? No.' },
          ],
          errors: [
            { bad: 'Did it expensive?', good: 'Was it expensive?', why: 'Con adjetivos se usa be.' },
            { bad: "I wasn't like the film.", good: "I didn't like the film.", why: 'Like no es be.' },
            { bad: 'She said me.', good: 'She told me.', why: 'Tell + persona; say sin persona.' },
            { bad: 'I buyed a car.', good: 'I bought a car.', why: 'Irregular.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Irregular verbs',
          words: words(`buy – bought|comprar|baɪ – bɔːt
leave – left|irse, dejar|liːv – left
say – said|decir|seɪ – sed
see – saw|ver|siː – sɔː
send – sent|enviar|send – sent
sit – sat|sentarse|sɪt – sæt
tell – told|contar, decir|tel – təʊld
write – wrote|escribir|raɪt – rəʊt`),
        },
        {
          title: 'Regular verbs',
          words: words(`arrive|llegar|əˈraɪv
ask|preguntar|ɑːsk
exchange|intercambiar|ɪksˈtʃeɪndʒ
finish|terminar|ˈfɪnɪʃ
look|mirar|lʊk
move|mudarse, moverse|muːv
open|abrir|ˈəʊpən
phone|llamar|fəʊn
start|empezar|stɑːt
stop|parar|stɒp
talk|hablar|tɔːk
wait|esperar|weɪt`),
        },
        {
          title: 'La historia',
          words: words(`a platform|un andén|ˈplætfɔːm
a nice smell|un lindo olor|ˌnaɪs ˈsmel
classical music|música clásica|ˌklæsɪkl ˈmjuːzɪk
a message|un mensaje|ˈmesɪdʒ
tickets for a concert|entradas para un concierto|ˌtɪkɪts fər ə ˈkɒnsət
a concert hall|una sala de conciertos|ˈkɒnsət hɔːl
a seat|un asiento|siːt
full|lleno/a|fʊl
turn on a light|prender una luz|ˌtɜːn ɒn ə ˈlaɪt
together|juntos/as|təˈɡeðə
lock|cerrar con llave|lɒk
a stranger|un/a desconocido/a|ˈstreɪndʒə`),
        },
      ],
      sounds: [
        { title: 'Pasados con /ɔː/', words: ['bought', 'saw', 'talked'] },
        { title: 'Pasados con /e/', note: 'Said suena /sed/, no «seid».', words: ['left', 'said', 'sent', 'read'] },
        { title: 'Pasados con /əʊ/', words: ['told', 'wrote', 'phoned'] },
      ],
      phrases: phrases(`That's interesting.|Qué interesante.
Time to go.|Hora de irse.
Would you like a cup of coffee?|¿Querés un café?
I have time.|Tengo tiempo.`),
      dialogues: [
        {
          title: 'Una charla',
          lines: [
            { who: 'Mel', en: 'Where did you go on Saturday?', es: '¿Adónde fuiste el sábado?' },
            { who: 'Fran', en: 'I went to the cinema. I saw a French film.', es: 'Fui al cine. Vi una película francesa.' },
            { who: 'Mel', en: 'Did you like it?', es: '¿Te gustó?' },
            { who: 'Fran', en: "No, I didn't like it very much. It was very slow.", es: 'No mucho. Era muy lenta.' },
            { who: 'Mel', en: 'What did you do after that?', es: '¿Qué hiciste después?' },
            { who: 'Fran', en: 'I bought a pizza and I went home.', es: 'Compré una pizza y me fui a casa.' },
          ],
          questions: [{ q: 'Why didn\'t Fran like the film?', a: 'It was very slow.', o: ['It was very long.', 'It was very slow.', 'It was French.'] }],
        },
      ],
      speaking: ['Where did you go on your last holiday?', 'What was the last film you saw? Did you like it?', 'Tell a short story about a surprising day.', 'When was the last time you talked to a stranger?'],
      writing: [
        {
          id: 'w-story',
          title: 'Una historia corta',
          kind: 'story',
          prompt: 'Escribí una historia que empiece así: «Last Saturday, I got on a train and I sat next to a stranger…». Contá qué pasó y cómo terminó.',
          min: 60,
          max: 100,
          must: ['Past simple correcto', 'Al menos 3 irregulares', 'Conectores: then, after that, but, because', 'Un final claro'],
          model: "Last Saturday, I got on a train and I sat next to a stranger. He was tall and he had a big suitcase. We talked about music and he told me about his job. When the train stopped, he left very quickly. Then I saw his phone on the seat! I ran to the platform, but he wasn't there. After that, the phone rang. It was my old friend Marcos!",
        },
      ],
      ex: [
        mc('Past of buy:', 'bought', ['bought', 'buyed', 'brought']),
        mc('Past of see:', 'saw', ['saw', 'seen', 'seed']),
        mc('Past of say:', 'said', ['said', 'sayed', 'sad']),
        mc('Past of write:', 'wrote', ['wrote', 'writed', 'written']),
        mc('Past of leave:', 'left', ['left', 'leaved', 'leave']),
        mc('Past of tell:', 'told', ['told', 'telled', 'tell']),
        mc('Past of send:', 'sent', ['sent', 'sended', 'sant']),
        mc('Past of sit:', 'sat', ['sat', 'sitted', 'sit']),
        mc('___ the film good?', 'Was', ['Was', 'Did', 'Were']),
        mc('I ___ the jacket, but I didn\'t buy it.', 'liked', ['liked', 'like', 'was like']),
        mc('She ___ me her address.', 'told', ['told', 'said', 'talked']),
        gap('We ___ a great film. (see)', ['saw']),
        gap('I ___ an email to my boss. (send)', ['sent']),
        gap('He ___ next to me. (sit)', ['sat']),
        gap('She ___ the house at 8. (leave)', ['left']),
        gap('It ___ a very cold day. (be)', ['was']),
        gap('Where ___ you go on holiday?', ['did']),
        gap('___ you at the party?', ['Were']),
        gap("I ___ like the food. (negative)", ["didn't", 'did not']),
        order('Where did you see her?', '¿Dónde la viste?'),
        order('What did you buy?', '¿Qué compraste?'),
        order("I didn't like it very much.", 'No me gustó mucho.'),
        order('The train stopped at the station.', 'El tren paró en la estación.'),
        tr('Vi una película ayer.', ['I saw a film yesterday', 'Yesterday I saw a film']),
        tr('¿Qué dijo?', ['What did she say', 'What did he say']),
        tr('Le escribí una carta.', ['I wrote him a letter', 'I wrote her a letter', 'I wrote a letter to him', 'I wrote a letter to her']),
        tr('¿Fue caro?', ['Was it expensive']),
        fix('Did it good?', ['Was it good?'], 'Con adjetivos: be.'),
        fix("I wasn't see him.", ["I didn't see him."], 'See usa did.'),
        fix('She didn\'t bought it.', ["She didn't buy it."], 'Verbo base.'),
        fix('He said me his name.', ['He told me his name.'], 'Tell + persona.'),
        pick('said', ['said', 'sad', 'sit']),
        pick('bought', ['bought', 'boat', 'brought']),
        listen('When the train stopped, I opened my eyes.', 'Cuando el tren paró, abrí los ojos.'),
        listen('She sat down next to me.', 'Se sentó al lado mío.'),
        speak('What did you buy? I bought a new jacket.'),
        speak('Where did you go? I went shopping.'),
      ],
    }),
    lesson({
      id: '12B',
      title: 'Revise the past',
      sb: [75, 76],
      wb: [63, 64],
      goals: ['Repasar todo el pasado', 'Responder preguntas personales en pasado', 'Distinguir sonidos de -ed y vocales', 'Hablar con fluidez sobre experiencias'],
      grammar: [
        {
          id: 'past-map',
          title: 'Mapa del past simple',
          summary: 'Antes de escribir un verbo en pasado, hacete dos preguntas: ¿es be? y ¿es afirmativo?',
          rules: [
            '¿Es be? Usá was/were, sin did.',
            '¿No es be y es afirmativo? Regular + ed, o forma irregular.',
            '¿No es be y es negativo? didn\'t + verbo base.',
            '¿No es be y es pregunta? Did + sujeto + verbo base.',
            'Expresiones: yesterday, last night, last week, last Saturday, last year, two days ago, in 2020, when I was a child.',
          ],
          examples: [
            { en: 'When I was a child, I lived in Tandil.', es: 'Cuando era chica, vivía en Tandil.' },
            { en: 'I saw him two days ago.', es: 'Lo vi hace dos días.' },
          ],
          errors: [
            { bad: 'I go to Bariloche last year.', good: 'I went to Bariloche last year.', why: 'Last year: pasado.' },
            { bad: 'Before two days I saw him.', good: 'I saw him two days ago.', why: '«Hace» = ago, al final.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Expresiones de pasado',
          words: words(`last week|la semana pasada|ˌlɑːst ˈwiːk
last month|el mes pasado|ˌlɑːst ˈmʌnθ
last year|el año pasado|ˌlɑːst ˈjɪə
last summer|el verano pasado|ˌlɑːst ˈsʌmə
last weekend|el fin de semana pasado|ˌlɑːst ˌwiːkˈend
this morning|esta mañana|ˌðɪs ˈmɔːnɪŋ
two days ago|hace dos días|ˌtuː deɪz əˈɡəʊ
when I was a child|cuando era chico/a|wen aɪ wəz ə ˈtʃaɪld`),
        },
      ],
      sounds: [
        { title: 'Vocal distinta', note: 'Said suena con /e/; painted, rained y waited con /eɪ/.', words: ['said', 'painted', 'rained', 'waited'] },
        { title: 'Bought, saw, talked vs worked', words: ['bought', 'saw', 'talked', 'worked'] },
      ],
      phrases: phrases(`What did you do last Saturday?|¿Qué hiciste el sábado pasado?
I went to the country.|Fui al campo.
What's the last film you saw?|¿Cuál fue la última película que viste?`),
      dialogues: [
        {
          title: 'Vacaciones',
          lines: [
            { who: 'Dani', en: 'What did you do for your last summer holiday?', es: '¿Qué hiciste en tus últimas vacaciones de verano?' },
            { who: 'Vicky', en: 'We went to Bariloche. We stayed in a small hotel.', es: 'Fuimos a Bariloche. Nos quedamos en un hotel chico.' },
            { who: 'Dani', en: 'Was the weather good?', es: '¿Hubo buen clima?' },
            { who: 'Vicky', en: "Yes, it was. It didn't rain, and we walked in the mountains every day.", es: 'Sí. No llovió y caminamos por las montañas todos los días.' },
          ],
          questions: [{ q: 'Where did Vicky stay?', a: 'In a small hotel', o: ['In a big hotel', 'In a small hotel', 'In a house'] }],
        },
      ],
      speaking: [
        'Say five things you did yesterday morning.',
        'What did you do for your last summer holiday?',
        'What did you do last Saturday?',
        'What was the last film you saw? When and where did you see it?',
        'When was the last time you bought a souvenir?',
        'Make two sentences about when you were a child.',
        'How did you come to class today? Were you late?',
      ],
      writing: [
        {
          id: 'w-holiday',
          title: 'Mis últimas vacaciones',
          kind: 'story',
          prompt: 'Contá tus últimas vacaciones: adónde fuiste, con quién, dónde te quedaste, qué hiciste, cómo estuvo el clima y si te gustó.',
          min: 60,
          max: 100,
          must: ['Was/were', 'Regulares e irregulares', "Una negación con didn't", 'Una opinión final'],
          model: "Last summer I went to Córdoba with my family. We stayed in a small house near a river. The weather was great, but it was very hot. Every morning we walked in the mountains and in the afternoon we swam. One day we visited a very old town and I bought a mug for my mother. We didn't want to go home. It was a fantastic holiday!",
        },
      ],
      ex: [
        mc('In which verb is -ed /ɪd/?', 'hated', ['hated', 'liked', 'loved']),
        mc('In which verb is -ed /ɪd/?', 'decided', ['decided', 'opened', 'watched']),
        mc('Which verb has a different vowel sound?', 'said', ['painted', 'rained', 'said', 'waited']),
        mc('Which verb has a different vowel sound?', 'worked', ['bought', 'saw', 'talked', 'worked']),
        mc('Which is irregular?', 'go', ['book', 'go', 'pack', 'stay']),
        mc('Which verb can\'t you use with dinner?', 'drink', ['cook', 'drink', 'have']),
        mc('Which verb can\'t you use with new shoes?', 'travel', ['buy', 'travel', 'want']),
        mc('___ hungry', 'be', ['be', 'do', 'have']),
        mc('___ a good day', 'have', ['have', 'do', 'be']),
        gap('I saw him two days ___.', ['ago'], 'hace'),
        gap('She ___ a message last night. (send)', ['sent']),
        gap('When I ___ a child, I lived in Salta.', ['was']),
        gap('It ___ a lot yesterday. (rain)', ['rained']),
        gap('We ___ a laptop. (buy)', ['bought']),
        gap('He ___ sorry to me. (say)', ['said']),
        gap('I ___ for a bus for an hour. (wait)', ['waited']),
        gap('They ___ a good film. (see)', ['saw']),
        order('What did you do last weekend?', '¿Qué hiciste el fin de semana pasado?'),
        order('We went to the beach last summer.', 'Fuimos a la playa el verano pasado.'),
        order('When was the last time you saw him?', '¿Cuándo fue la última vez que lo viste?'),
        tr('Lo vi hace dos días.', ['I saw him two days ago']),
        tr('Cuando era chica, vivía en Paraná.', ['When I was a child, I lived in Paraná', 'When I was a child I lived in Parana']),
        tr('El año pasado fui a Mendoza.', ['I went to Mendoza last year', 'Last year I went to Mendoza']),
        fix('I go to the gym yesterday.', ['I went to the gym yesterday.'], 'Yesterday: pasado.'),
        fix('Before two days I called her.', ['I called her two days ago.'], 'Ago al final.'),
        fix('Did you went to class?', ['Did you go to class?'], 'Verbo base.'),
        fix('We was at home.', ['We were at home.'], 'Con we: were.'),
        fix('She didn\'t was happy.', ["She wasn't happy."], 'Be no usa did.'),
        pick('He painted it.', ['He paints it.', 'He painted it.']),
        listen('Did you go shopping last week?', '¿Fuiste de compras la semana pasada?'),
        listen('What time did you get up this morning?', '¿A qué hora te levantaste esta mañana?'),
        speak('What did you do last Saturday?'),
        speak('I went to the country.'),
      ],
    }),
    lesson({
      id: 'RC6',
      kind: 'revise',
      title: 'Revise and Check 11 & 12',
      sb: [77, 78],
      bank: [{ label: 'Words and phrases to learn', page: 133 }],
      goals: ['Decir qué hiciste ayer o el fin de semana', 'Pedir y dar indicaciones en una ciudad', 'Hacer preguntas sobre el pasado'],
    }),
  ],
}
