import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file8: Unit = {
  id: 'f8',
  n: 8,
  title: 'File 8',
  theme: 'Permisos, habilidades y gustos',
  lessons: [
    lesson({
      id: '8A',
      title: 'Can I park here?',
      sb: [49, 50],
      wb: [41, 42],
      bank: [{ label: 'Grammar Bank 8A', page: 107 }],
      goals: ['Usar can y can\'t para permiso, posibilidad y habilidad', 'Entender carteles', 'Pedir algo por teléfono', 'Dar información a turistas'],
      grammar: [
        {
          id: 'can',
          title: "can / can't",
          summary: 'Es igual para todas las personas, no lleva to ni usa do.',
          rules: [
            'Afirmativo: sujeto + can + verbo base: She can help us.',
            "Negativo: can't (cannot): You can't park here.",
            'Pregunta: Can + sujeto + verbo: Can I sit here?',
            "Respuesta corta: Yes, you can. / No, you can't.",
            'Usos: permiso (Can I park here?), posibilidad (We can have lunch outside) y habilidad (I can swim).',
            'You también puede ser impersonal: You can\'t park on a yellow line.',
          ],
          tables: [
            {
              head: ['+', '−', '?', 'Respuesta'],
              rows: [
                ['I can swim.', "I can't swim.", 'Can I park here?', "Yes, you can. / No, you can't."],
                ['He can help.', "He can't help.", 'Can he help us?', "Yes, he can. / No, he can't."],
                ['They can come.', "They can't come.", 'Can they come?', "Yes, they can. / No, they can't."],
              ],
            },
          ],
          examples: [
            { en: 'Can you help me?', es: '¿Me podés ayudar?' },
            { en: "You can't use your phone here.", es: 'Acá no se puede usar el celular.' },
            { en: 'I can play the guitar.', es: 'Sé tocar la guitarra.' },
          ],
          errors: [
            { bad: 'I can to swim.', good: 'I can swim.', why: 'Can no lleva to.' },
            { bad: 'She cans help.', good: 'She can help.', why: 'Can no lleva s.' },
            { bad: 'Do I can sit here?', good: 'Can I sit here?', why: 'Can forma la pregunta solo.' },
            { bad: 'Can you to come?', good: 'Can you come?', why: 'Verbo base.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'More verb phrases',
          words: words(`change money|cambiar dinero|ˌtʃeɪndʒ ˈmʌni
drive fast|manejar rápido|ˌdraɪv ˈfɑːst
have a coffee|tomar un café|ˌhæv ə ˈkɒfi
park here|estacionar acá|ˌpɑːk ˈhɪə
pay cash|pagar en efectivo|ˌpeɪ ˈkæʃ
pay by card|pagar con tarjeta|ˌpeɪ baɪ ˈkɑːd
play football|jugar al fútbol|ˌpleɪ ˈfʊtbɔːl
swim here|nadar acá|ˌswɪm ˈhɪə
take photos|sacar fotos|ˌteɪk ˈfəʊtəʊz
use your phone|usar el celular|ˌjuːz jɔː ˈfəʊn
use the internet|usar internet|ˌjuːz ði ˈɪntənet`),
        },
        {
          title: 'Manejar',
          words: words(`a driving licence|una licencia de conducir|ˈdraɪvɪŋ ˌlaɪsns
a theory test|un examen teórico|ˈθɪəri test
a practical test|un examen práctico|ˈpræktɪkl test
a driving instructor|un/a instructor/a de manejo|ˈdraɪvɪŋ ɪnˌstrʌktə
take a test|rendir un examen|ˌteɪk ə ˈtest
pass|aprobar|pɑːs
fail|desaprobar|feɪl
learn to drive|aprender a manejar|ˌlɜːn tə ˈdraɪv
start the car|arrancar el auto|ˌstɑːt ðə ˈkɑː
nervous|nervioso/a|ˈnɜːvəs`),
        },
      ],
      sounds: [
        { title: 'can débil /ə/', note: 'En la oración, can casi no se oye: /kən/.', words: ['Where can I park?', 'You can park here.'] },
        { title: 'can fuerte /æ/', note: 'Al final de la respuesta: Yes, you can.', words: ['Yes, you can.', 'Can I park here?'] },
        { title: "can't /ɑː/", note: "En británico la a de can't es larga y siempre se acentúa.", words: ["No, you can't.", "You can't park here."] },
      ],
      phrases: phrases(`Total disaster!|¡Un desastre total!
I'm free on Monday.|Estoy libre el lunes.
Yes, of course.|Sí, por supuesto.
Can I book some driving lessons?|¿Puedo reservar unas clases de manejo?
Can you come at 10?|¿Podés venir a las 10?`),
      dialogues: [
        {
          title: 'Reservar una clase',
          lines: [
            { who: 'Teacher', en: 'Hello, can I help you?', es: 'Hola, ¿en qué te ayudo?' },
            { who: 'Bruno', en: 'Yes, can I book a lesson, please?', es: 'Sí, ¿puedo reservar una clase?' },
            { who: 'Teacher', en: "Of course. I'm free on Friday. Can you come at nine?", es: 'Por supuesto. Estoy libre el viernes. ¿Podés venir a las nueve?' },
            { who: 'Bruno', en: "No, sorry, I can't. Can you meet at eleven?", es: 'No, perdón. ¿Puede ser a las once?' },
            { who: 'Teacher', en: 'Yes, I can.', es: 'Sí.' },
          ],
          questions: [{ q: 'What time is the lesson?', a: '11.00', o: ['9.00', '11.00', '10.00'] }],
        },
      ],
      speaking: ['What can a tourist do in your town?', 'At what age can you get a driving licence in Argentina?', 'Can you swim? Can you drive?', 'Ask permission to use somebody\'s phone.'],
      writing: [
        {
          id: 'w-tourists',
          title: 'Consejos para turistas',
          kind: 'paragraph',
          prompt: 'Escribí información útil para turistas: qué pueden y qué no pueden hacer en tu ciudad.',
          min: 40,
          max: 60,
          must: ["Al menos tres can y un can't", 'Verbo base después de can', 'Nombrá lugares concretos'],
          model: "You can buy fantastic empanadas in the market. You can walk by the river and you can take a boat in summer. You can't swim in the river because the water is dirty. You can see good films at the old cinema in the centre.",
        },
      ],
      ex: [
        mc('___ I sit here?', 'Can', ['Can', 'Do', 'Am']),
        mc('She ___ help us tomorrow.', 'can', ['can', 'cans', 'can to']),
        mc("You ___ take photos here. It's not allowed.", "can't", ["can't", 'can', "don't can"]),
        mc('A: Can you swim? B: Yes, ___', 'I can.', ['I can.', 'I do.', 'I swim.']),
        mc('A: Can Lisa come? B: No, ___', "she can't.", ["she can't.", "she doesn't.", "she isn't."]),
        mc('When you do not pass a test, you…', 'fail', ['fail', 'take', 'pay']),
        gap('You ___ park here. There is a sign with a red line.', ["can't", 'cannot']),
        gap('Can I pay ___ card?', ['by']),
        gap('You can ___ photos here.', ['take']),
        gap('Can I ___ the internet?', ['use']),
        gap('I want to ___ to drive.', ['learn']),
        gap('I ___ the test! I got 95%.', ['passed'], 'aprobé'),
        order('Can you come at ten?', '¿Podés venir a las diez?'),
        order("You can't use your phone here.", 'No se puede usar el celular acá.'),
        order('Where can I change money?', '¿Dónde puedo cambiar dinero?'),
        order('Can I pay by card?', '¿Puedo pagar con tarjeta?'),
        tr('¿Me podés ayudar?', ['Can you help me']),
        tr('No podemos ir.', ["We can't go", 'We cannot go']),
        tr('¿Puedo estacionar acá?', ['Can I park here']),
        tr('Sí, por supuesto.', ['Yes, of course']),
        fix('I can to speak English.', ['I can speak English.'], 'Sin to.'),
        fix('He cans drive.', ['He can drive.'], 'Sin s.'),
        fix('Do you can help me?', ['Can you help me?'], 'Sin do.'),
        fix("She can't swims.", ["She can't swim."], 'Verbo base.'),
        pick('We can park here.', ['We can park here.', "We can't park here."]),
        pick("I can't help you.", ['I can help you.', "I can't help you."]),
        pick("Max can't go with me.", ['Max can go with me.', "Max can't go with me."]),
        listen('Where can I park?', '¿Dónde puedo estacionar?'),
        listen('You can sit here.', 'Podés sentarte acá.'),
        speak('Can I park here?'),
        speak("No, you can't. You can't park here."),
      ],
    }),
    lesson({
      id: '8B',
      title: 'I ♥ shopping',
      sb: [51, 52],
      wb: [43, 44],
      bank: [
        { label: 'Grammar Bank 8B', page: 107 },
        { label: 'Vocabulary Bank: Activities', page: 129 },
      ],
      goals: ['Decir qué te gusta hacer', 'Usar like, love, hate + -ing', 'Escribir -ing bien', 'Escribir un post corto'],
      grammar: [
        {
          id: 'like-ing',
          title: 'like / love / hate + verbo + -ing',
          summary: 'Después de estos verbos, la acción va en -ing.',
          rules: [
            'De más a menos: love > like > don\'t like > hate.',
            'I love cooking. I hate getting up early.',
            'También en pregunta: Do you like running?',
            'Con he/she: She likes reading.',
          ],
          tables: [
            {
              head: ['Infinitivo', '-ing', 'Regla'],
              rows: [
                ['read, fly', 'reading, flying', '+ ing'],
                ['cycle, drive', 'cycling, driving', 'sin e final + ing'],
                ['swim, get, shop', 'swimming, getting, shopping', 'una vocal + una consonante: se duplica'],
              ],
            },
          ],
          examples: [
            { en: 'What do you like doing at the weekend?', es: '¿Qué te gusta hacer el fin de semana?' },
            { en: "I don't like studying at night.", es: 'No me gusta estudiar de noche.' },
            { en: 'She hates flying.', es: 'Odia volar.' },
          ],
          errors: [
            { bad: 'I like read.', good: 'I like reading.', why: 'Después de like, -ing.' },
            { bad: 'I like swiming.', good: 'I like swimming.', why: 'Se duplica la m.' },
            { bad: 'I hate driveing.', good: 'I hate driving.', why: 'Se pierde la e.' },
            { bad: 'She like cooking.', good: 'She likes cooking.', why: 'Tercera persona.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Activities',
          words: words(`buying clothes|comprar ropa|ˌbaɪɪŋ ˈkləʊðz
camping|acampar|ˈkæmpɪŋ
cooking|cocinar|ˈkʊkɪŋ
cycling|andar en bici|ˈsaɪklɪŋ
doing yoga|hacer yoga|ˌduːɪŋ ˈjəʊɡə
eating out|comer afuera|ˌiːtɪŋ ˈaʊt
flying|volar|ˈflaɪɪŋ
going for a walk|salir a caminar|ˌɡəʊɪŋ fər ə ˈwɔːk
going to the cinema|ir al cine|ˌɡəʊɪŋ tə ðə ˈsɪnəmə
painting|pintar|ˈpeɪntɪŋ
reading|leer|ˈriːdɪŋ
running|correr|ˈrʌnɪŋ
shopping|comprar|ˈʃɒpɪŋ
sleeping|dormir|ˈsliːpɪŋ
swimming|nadar|ˈswɪmɪŋ
travelling|viajar|ˈtrævəlɪŋ
watching TV series|mirar series|ˌwɒtʃɪŋ tiː viː ˈsɪəriːz`),
        },
        {
          title: 'Más palabras',
          words: words(`horrible|horrible|ˈhɒrəbl
peaceful|tranquilo/a|ˈpiːsfl
frightened|asustado/a|ˈfraɪtnd
alone|solo/a|əˈləʊn
at parties|en fiestas|ət ˈpɑːtiz
concentrate|concentrarse|ˈkɒnsntreɪt
very loudly|muy fuerte|ˌveri ˈlaʊdli`),
        },
      ],
      sounds: [
        { title: '/ʊ/ como en bull', words: ['book', 'cook', 'look', 'good'] },
        { title: '/uː/ como en boot', words: ['too', 'food', 'soon', 'school'] },
        { title: '/ŋ/ como en singer', note: 'La g final casi no suena.', words: ['doing', 'going', 'swimming', 'thing'] },
      ],
      phrases: phrases(`What about you?|¿Y vos?
Me too!|¡Yo también!
Are you single?|¿Estás soltero/a?`),
      dialogues: [
        {
          title: 'Gustos',
          lines: [
            { who: 'Nati', en: 'I love cooking. What about you?', es: 'Me encanta cocinar. ¿Y a vos?' },
            { who: 'Tobi', en: "I don't like cooking. I like eating out!", es: 'No me gusta cocinar. ¡Me gusta comer afuera!' },
            { who: 'Nati', en: 'Do you like running?', es: '¿Te gusta correr?' },
            { who: 'Tobi', en: 'No, I hate running. I love swimming.', es: 'No, odio correr. Me encanta nadar.' },
          ],
          questions: [{ q: 'What does Tobi hate?', a: 'Running', o: ['Cooking', 'Running', 'Swimming'] }],
        },
      ],
      speaking: ['What do you love doing?', 'What do you hate doing?', 'What do you like doing alone? And with friends?', 'Do you like camping? Why?'],
      writing: [
        {
          id: 'w-alone',
          title: 'Solo o con amigos',
          kind: 'post',
          prompt: 'Escribí un post respondiendo: What do you like doing alone? What do you like doing with friends? Explicá por qué.',
          min: 40,
          max: 60,
          must: ['Verbos con -ing después de like/love/hate', 'Usá because', 'Usá I prefer'],
          model: "I like reading alone because it's very peaceful. I don't like going to the cinema alone. I prefer watching films with friends because we can talk about them. I love eating out with my friends, but I hate shopping with other people.",
        },
      ],
      ex: [
        mc('I love ___.', 'cooking', ['cooking', 'cook', 'to cooks']),
        mc('She ___ reading.', 'likes', ['likes', 'like', 'liking']),
        mc("Which is the most negative?", 'hate', ['hate', "don't like", 'like']),
        mc('Which spelling is correct?', 'running', ['running', 'runing', 'runeing']),
        mc('Which spelling is correct?', 'driving', ['driving', 'driveing', 'drivving']),
        mc('Which spelling is correct?', 'studying', ['studying', 'studing', 'studiing']),
        mc('Which spelling is correct?', 'getting', ['getting', 'geting', 'gettin']),
        gap('swim → ___', ['swimming']),
        gap('shop → ___', ['shopping']),
        gap('cycle → ___', ['cycling']),
        gap('read → ___', ['reading']),
        gap('sit → ___', ['sitting']),
        gap('write → ___', ['writing']),
        gap('travel → ___', ['travelling']),
        gap('I hate ___ up early. (get)', ['getting']),
        gap('Do you like ___ TV series? (watch)', ['watching']),
        order('What do you like doing at the weekend?', '¿Qué te gusta hacer el fin de semana?'),
        order("I don't like going to bed late.", 'No me gusta acostarme tarde.'),
        order('My mother loves reading detective novels.', 'A mi mamá le encanta leer novelas policiales.'),
        tr('Me encanta nadar.', ['I love swimming']),
        tr('Odio levantarme temprano.', ['I hate getting up early']),
        tr('¿Te gusta viajar?', ['Do you like travelling']),
        tr('No me gusta cocinar.', ["I don't like cooking", 'I do not like cooking']),
        fix('I like swim.', ['I like swimming.'], 'Después de like: -ing.'),
        fix('I love shoping.', ['I love shopping.'], 'Se duplica la p.'),
        fix('He hate flying.', ['He hates flying.'], 'Tercera persona.'),
        fix('Do you like cycleing?', ['Do you like cycling?'], 'Se pierde la e.'),
        pick('food', ['food', 'foot', 'good']),
        pick('good', ['good', 'food', 'goose']),
        listen('I love cooking. What about you?', 'Me encanta cocinar. ¿Y vos?'),
        listen('Do you like reading books?', '¿Te gusta leer libros?'),
        speak('I like cooking, too.'),
        speak('Yes, I do. I love cycling!'),
      ],
    }),
    lesson({
      id: 'RC4',
      kind: 'revise',
      title: 'Revise and Check 7 & 8',
      sb: [53, 54],
      bank: [{ label: 'Words and phrases to learn', page: 133 }],
      goals: [
        'Hablar de tu tiempo libre',
        'Dar instrucciones y órdenes',
        'Hablar de películas y actores que te gustan',
        'Decir la fecha',
        'Decir qué se puede y qué no se puede hacer en tu ciudad',
        'Hablar de actividades que te gustan, te encantan u odiás',
      ],
    }),
  ],
}
