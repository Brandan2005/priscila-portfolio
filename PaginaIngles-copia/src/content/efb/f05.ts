import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file5: Unit = {
  id: 'f5',
  n: 5,
  title: 'File 5',
  theme: 'Comida, hábitos y la hora',
  lessons: [
    lesson({
      id: '5A',
      title: 'My favourite meal',
      sb: [31, 32],
      wb: [25, 26],
      bank: [
        { label: 'Grammar Bank 5A', page: 101 },
        { label: 'Vocabulary Bank: Food and drink', page: 123 },
        { label: 'Writing Bank 3: a comment post', page: 87 },
      ],
      goals: ['Hablar de comida y bebida', 'Usar present simple afirmativo y negativo', 'Decir qué desayunás', 'Conectar ideas con and, but, or'],
      grammar: [
        {
          id: 'ps-pos-neg',
          title: 'Present simple + y −: I, you, we, they',
          summary: 'Sirve para hábitos y para cosas que siempre son ciertas.',
          rules: [
            'Afirmativo: sujeto + verbo. El verbo no cambia con I, you, we, they.',
            "Negativo: sujeto + don't + verbo (don't = do not).",
            'Nunca «we not have»: hace falta don\'t.',
            'Se usa para rutinas: I have coffee for breakfast.',
          ],
          tables: [
            {
              head: ['Sujeto', 'Afirmativo', 'Negativo'],
              rows: [
                ['I', 'I have cereal.', "I don't have eggs."],
                ['You', 'You eat rice.', "You don't eat pasta."],
                ['We', 'We drink tea.', "We don't drink coffee."],
                ['They', 'They like fish.', "They don't like meat."],
              ],
            },
          ],
          examples: [
            { en: 'We have mate for breakfast.', es: 'Tomamos mate en el desayuno.' },
            { en: "I don't eat meat.", es: 'No como carne.' },
            { en: 'In Argentina, people eat a lot of meat.', es: 'En Argentina, la gente come mucha carne.' },
          ],
          errors: [
            { bad: 'I not eat fish.', good: "I don't eat fish.", why: "La negación necesita don't." },
            { bad: "I don't eating fish.", good: "I don't eat fish.", why: "Después de don't va el verbo base." },
            { bad: 'I am have breakfast at 8.', good: 'I have breakfast at 8.', why: 'No se mezcla be con otro verbo.' },
          ],
        },
        {
          id: 'and-but-or',
          title: 'Conectores: and, but, or',
          summary: 'Te permiten escribir oraciones más largas, algo que se evalúa en cualquier writing.',
          rules: [
            'and suma: I have tea and toast.',
            'but contrasta: I eat fish, but I don\'t eat meat.',
            'or da opciones: Do you have tea or coffee?',
          ],
          examples: [
            { en: "I like coffee, but I don't like tea.", es: 'Me gusta el café, pero no el té.' },
            { en: 'Do you want rice or pasta?', es: '¿Querés arroz o pasta?' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Comida',
          words: words(`fish|pescado|fɪʃ
meat|carne|miːt
pasta|pasta|ˈpæstə
rice|arroz|raɪs
eggs|huevos|eɡz
yogurt|yogur|ˈjɒɡət
vegetables|verduras|ˈvedʒtəblz
potatoes|papas|pəˈteɪtəʊz
salad|ensalada|ˈsæləd
fruit|fruta|fruːt
bread|pan|bred
butter|manteca|ˈbʌtə
cheese|queso|tʃiːz
sugar|azúcar|ˈʃʊɡə
a sandwich|un sándwich|ˈsænwɪtʃ
cereal|cereal|ˈsɪəriəl
chocolate|chocolate|ˈtʃɒklət
soup|sopa|suːp
toast|tostada|təʊst
jam|mermelada|dʒæm`),
        },
        {
          title: 'Bebidas',
          words: words(`coffee|café|ˈkɒfi
tea|té|tiː
green tea|té verde|ˌɡriːn ˈtiː
milk|leche|mɪlk
water|agua|ˈwɔːtə
orange juice|jugo de naranja|ˈɒrɪndʒ dʒuːs
wine|vino|waɪn
beer|cerveza|bɪə`),
        },
        {
          title: 'Comidas del día y verbos',
          words: words(`breakfast|desayuno|ˈbrekfəst
lunch|almuerzo|lʌntʃ
dinner|cena|ˈdɪnə
have|tomar, comer|hæv
eat|comer|iːt
drink|beber, tomar|drɪŋk
a meal|una comida|miːl
favourite|favorito/a|ˈfeɪvərɪt
healthy|saludable|ˈhelθi
traditional|tradicional|trəˈdɪʃənl
important|importante|ɪmˈpɔːtnt
different|diferente|ˈdɪfrənt
delicious|delicioso/a|dɪˈlɪʃəs
early|temprano|ˈɜːli
a scientist|un/a científico/a|ˈsaɪəntɪst
a doctor|un/a médico/a|ˈdɒktə
sometimes|a veces|ˈsʌmtaɪmz
usually|generalmente|ˈjuːʒuəli
a lot of|mucho/a, muchos/as|ə ˈlɒt əv`),
        },
      ],
      sounds: [
        { title: '/dʒ/ como en jazz', note: 'La j siempre suena /dʒ/. La g, a veces.', words: ['juice', 'vegetables', 'orange', 'jazz'] },
        { title: '/ɡ/ como en girl', words: ['sugar', 'yogurt', 'eggs', 'girl'] },
        { title: 'Sílaba tónica', words: ['cereal', 'potatoes', 'vegetables', 'chocolate', 'breakfast', 'sandwich', 'yogurt'] },
      ],
      phrases: phrases(`I'm not hungry.|No tengo hambre.
It's delicious.|Está delicioso.
What about you?|¿Y vos?
in a café|en un café
at home|en casa
at work|en el trabajo`),
      dialogues: [
        {
          title: 'El desayuno',
          lines: [
            { who: 'Inés', en: 'Do you have a big breakfast?', es: '¿Desayunás mucho?' },
            { who: 'Beto', en: 'No. I have coffee and toast at home.', es: 'No. Tomo café con tostadas en casa.' },
            { who: 'Inés', en: "I don't drink coffee. I have mate and fruit.", es: 'Yo no tomo café. Tomo mate y como fruta.' },
            { who: 'Beto', en: "That's healthy!", es: '¡Eso es saludable!' },
          ],
          questions: [{ q: 'What does Inés have?', a: 'Mate and fruit', o: ['Coffee and toast', 'Mate and fruit', 'Tea and eggs'] }],
        },
      ],
      speaking: ['What do you have for breakfast?', 'Where do you have lunch?', 'What food do you love? What food do you hate?', 'What do people in Argentina eat for dinner?'],
      writing: [
        {
          id: 'w-breakfast',
          title: 'Comentario: tu desayuno',
          kind: 'post',
          prompt: 'Respondé en un foro: «Is breakfast important for you? What do you have? Where do you have it?». Usá and, but y or.',
          min: 40,
          max: 60,
          must: ['Usá and, but y or', 'Present simple sin be: I have, no «I am have»', 'Decí dónde desayunás', 'Una opinión final'],
          model: 'Breakfast is very important for me! I have fruit, usually a banana or an apple. Then I have toast with butter and a cup of tea. I usually have breakfast at home, but on Sundays I have it in a café near my house. I think my breakfast is very healthy.',
        },
      ],
      ex: [
        mc('We ___ rice for lunch.', 'have', ['have', 'has', 'are have']),
        mc('I ___ meat. I\'m a vegetarian.', "don't eat", ["don't eat", 'not eat', "doesn't eat"]),
        mc('They ___ a lot of coffee.', 'drink', ['drink', 'drinks', 'are drink']),
        mc('I like tea, ___ I don\'t like coffee.', 'but', ['but', 'and', 'or']),
        mc('I have eggs ___ toast.', 'and', ['and', 'but', 'or']),
        mc('Do you want tea ___ coffee?', 'or', ['or', 'but', 'and']),
        mc('Which one is a drink?', 'juice', ['juice', 'butter', 'rice']),
        gap('I ___ fish. (no like)', ["don't like", 'do not like'], 'negativo'),
        gap('We ___ coffee. (no drink)', ["don't drink", 'do not drink'], 'negativo'),
        gap('In the morning I have ___.', ['breakfast'], 'desayuno'),
        gap('At night I have ___.', ['dinner'], 'cena'),
        gap("I'm not ___. I don't want lunch.", ['hungry'], 'con hambre'),
        order("I don't have a big breakfast.", 'No desayuno mucho.'),
        order('We have dinner at home.', 'Cenamos en casa.'),
        order('They eat a lot of fish.', 'Comen mucho pescado.'),
        tr('No como carne.', ["I don't eat meat", 'I do not eat meat']),
        tr('Tomamos té.', ['We drink tea', 'We have tea']),
        tr('Me gusta el pescado.', ['I like fish']),
        tr('No tengo hambre.', ["I'm not hungry", 'I am not hungry']),
        fix('I not like cheese.', ["I don't like cheese."], "Negativo con don't."),
        fix('We are have lunch at 1.', ['We have lunch at 1.'], 'Sobra are.'),
        fix("They don't eats meat.", ["They don't eat meat."], "Después de don't, verbo base."),
        { t: 'match', pairs: [['bread', 'pan'], ['butter', 'manteca'], ['cheese', 'queso'], ['eggs', 'huevos'], ['rice', 'arroz'], ['milk', 'leche']] },
        pick('vegetables', ['vegetables', 'potatoes', 'yogurt']),
        pick('juice', ['juice', 'cheese', 'just']),
        listen('I have fruit and cereal for breakfast.', 'Desayuno fruta y cereal.'),
        listen("We don't drink a lot of coffee.", 'No tomamos mucho café.'),
        speak("I'm Grace. I have eggs, and coffee with sugar."),
        speak('I like orange juice and vegetables.'),
      ],
    }),
    lesson({
      id: '5B',
      title: 'A very long flight',
      sb: [33, 34],
      wb: [27, 28],
      bank: [
        { label: 'Grammar Bank 5B', page: 101 },
        { label: 'Vocabulary Bank: Common verb phrases 1', page: 124 },
      ],
      goals: ['Preguntar en present simple', 'Dar respuestas cortas con do', 'Usar frases verbales comunes', 'Conversar en un viaje'],
      grammar: [
        {
          id: 'ps-questions',
          title: 'Present simple ?: I, you, we, they',
          summary: 'Para preguntar necesitás el auxiliar do. Regla ASI: Auxiliary, Subject, Infinitive.',
          rules: [
            'Do + sujeto + verbo: Do you live here?',
            "Respuesta corta: Yes, I do. / No, I don't.",
            'Con palabra interrogativa: Where do you live? (QuASI)',
            'Nunca «You live here?» ni «Live you here?».',
          ],
          tables: [
            {
              head: ['A', 'S', 'I', 'Respuesta corta'],
              rows: [
                ['Do', 'you', 'live near here?', "Yes, I do. / No, I don't."],
                ['Do', 'they', 'like children?', "Yes, they do. / No, they don't."],
                ['Do', 'we', 'need a ticket?', "Yes, we do. / No, we don't."],
              ],
            },
          ],
          examples: [
            { en: 'Do you speak English at work?', es: '¿Hablás inglés en el trabajo?' },
            { en: "Do they have children? No, they don't.", es: '¿Tienen hijos? No.' },
            { en: 'What time do we arrive?', es: '¿A qué hora llegamos?' },
          ],
          errors: [
            { bad: 'You like pizza?', good: 'Do you like pizza?', why: 'Falta el auxiliar do.' },
            { bad: 'Are you live here?', good: 'Do you live here?', why: 'Con otros verbos no se usa be.' },
            { bad: 'Yes, I like.', good: 'Yes, I do.', why: 'La respuesta corta repite el auxiliar.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Common verb phrases 1',
          words: words(`live in a flat|vivir en un departamento|ˌlɪv ɪn ə ˈflæt
have breakfast|desayunar|ˌhæv ˈbrekfəst
watch TV|mirar tele|ˌwɒtʃ tiː ˈviː
listen to the radio|escuchar la radio|ˌlɪsn tə ðə ˈreɪdiəʊ
read the newspaper|leer el diario|ˌriːd ðə ˈnjuːspeɪpə
eat fast food|comer comida rápida|ˌiːt fɑːst ˈfuːd
drink tea|tomar té|ˌdrɪŋk ˈtiː
speak English|hablar inglés|ˌspiːk ˈɪŋɡlɪʃ
want a coffee|querer un café|ˌwɒnt ə ˈkɒfi
have a dog|tener un perro|ˌhæv ə ˈdɒɡ
like cats|gustarle los gatos|ˌlaɪk ˈkæts
work in a bank|trabajar en un banco|ˌwɜːk ɪn ə ˈbæŋk
study Spanish|estudiar español|ˌstʌdi ˈspænɪʃ
go to English classes|ir a clases de inglés|ˌɡəʊ tʊ ˈɪŋɡlɪʃ ˌklɑːsɪz
need a new car|necesitar un auto nuevo|ˌniːd ə njuː ˈkɑː`),
        },
        {
          title: 'Viaje',
          words: words(`a flight|un vuelo|flaɪt
a gate|una puerta de embarque|ɡeɪt
traffic|tránsito|ˈtræfɪk
a company|una empresa|ˈkʌmpəni
a writer|un/a escritor/a|ˈraɪtə
a taxi driver|un/a taxista|ˈtæksi ˌdraɪvə
a boarding pass|una tarjeta de embarque|ˈbɔːdɪŋ pɑːs
at university|en la universidad|ət ˌjuːnɪˈvɜːsəti
at school|en la escuela|ət ˈskuːl`),
        },
      ],
      sounds: [
        { title: '/w/ como en witch', note: 'Labios redondeados, como en «hueso».', words: ['want', 'work', 'when', 'where', 'witch'] },
        { title: '/v/ como en vase', note: 'Los dientes tocan el labio inferior. No es una b.', words: ['very', 'have', 'live', 'TV', 'vase'] },
        { title: 'Linking', words: ['live_in_a flat', 'watch_a lot_of TV'] },
      ],
      phrases: phrases(`Do you want fish or pasta?|¿Querés pescado o pasta?
How's your pasta?|¿Qué tal tu pasta?
I need to go to the toilet.|Necesito ir al baño.
What time do we arrive?|¿A qué hora llegamos?
Keep the change.|Quédese con el vuelto.
Can I see your passport and boarding pass, please?|¿Me muestra el pasaporte y la tarjeta de embarque?
What a nice surprise!|¡Qué linda sorpresa!`),
      dialogues: [
        {
          title: 'En el avión',
          lines: [
            { who: 'Vale', en: 'Do you live in Madrid?', es: '¿Vivís en Madrid?' },
            { who: 'Ali', en: "No, I don't. I live in Lima. Do you work here?", es: 'No. Vivo en Lima. ¿Vos trabajás acá?' },
            { who: 'Vale', en: 'Yes, I do. I work for a Spanish company.', es: 'Sí. Trabajo para una empresa española.' },
            { who: 'Ali', en: 'Do you have children?', es: '¿Tenés hijos?' },
            { who: 'Vale', en: "Yes, I do. I have two sons.", es: 'Sí. Tengo dos hijos.' },
          ],
          questions: [{ q: 'Where does Ali live?', a: 'In Lima', o: ['In Madrid', 'In Lima', 'In Rosario'] }],
        },
      ],
      speaking: ['Do you live in a house or a flat?', 'Do you have brothers and sisters?', 'Do you watch TV on your phone?', 'Do you speak French?', 'Do you need a new phone?', 'Do you go to the gym at the weekend?'],
      ex: [
        mc('___ you like coffee?', 'Do', ['Do', 'Are', 'Is']),
        mc('A: Do you live here? B: Yes, ___', 'I do.', ['I do.', 'I am.', 'I live.'], 'La respuesta repite do.'),
        mc("A: Do they have a car? B: No, ___", "they don't.", ["they don't.", "they aren't.", 'no have.']),
        mc('Where ___ you work?', 'do', ['do', 'are', 'is']),
        mc('What is the correct order?', 'Do you speak English?', ['Do you speak English?', 'You speak English do?', 'Speak you English?']),
        gap('___ you want a coffee?', ['Do']),
        gap('What ___ do we arrive?', ['time']),
        gap('I ___ to the radio in the car.', ['listen'], 'escucho'),
        gap('I ___ the newspaper every day.', ['read'], 'leo'),
        gap('We ___ TV in the evening.', ['watch'], 'miramos'),
        gap('They ___ in a flat.', ['live'], 'viven'),
        gap('I ___ a new phone.', ['need'], 'necesito'),
        order('Do you have brothers and sisters?', '¿Tenés hermanos y hermanas?'),
        order('What time do we arrive?', '¿A qué hora llegamos?'),
        order('Where do you live?', '¿Dónde vivís?'),
        order('Do you want fish or pasta?', '¿Querés pescado o pasta?'),
        tr('¿Tenés hijos?', ['Do you have children']),
        tr('¿Hablás inglés?', ['Do you speak English']),
        tr('No, no vivo acá.', ["No, I don't live here", 'No, I do not live here']),
        tr('¡Qué linda sorpresa!', ['What a nice surprise']),
        fix('You like tea?', ['Do you like tea?'], 'Falta do.'),
        fix('Are you work here?', ['Do you work here?'], 'Con work se usa do.'),
        fix('Where you live?', ['Where do you live?'], 'Falta do.'),
        fix('Do you likes pizza?', ['Do you like pizza?'], 'Verbo base después de do.'),
        pick('very', ['very', 'berry', 'wary']),
        pick('have', ['have', 'half', 'has']),
        listen('Do you live in a flat?', '¿Vivís en un departamento?'),
        listen('Do you watch a lot of TV?', '¿Mirás mucha tele?'),
        speak('Do you have a big family?'),
        speak('What a nice surprise!'),
      ],
    }),
    lesson({
      id: 'PE3',
      kind: 'practical',
      title: 'What time is it?',
      sb: [35, 36],
      wb: [29, 30],
      goals: ['Decir la hora', 'Decir cómo te sentís', 'Disculparte por llegar tarde', 'Reconocer letras mudas'],
      grammar: [
        {
          id: 'time',
          title: 'La hora',
          summary: 'Hasta y media se usa past; después de y media se usa to, y la hora siguiente.',
          rules: [
            "En punto: It's three o'clock.",
            "3.05 = It's five past three. 3.10 = ten past three.",
            "3.15 = (a) quarter past three. 3.20 = twenty past three.",
            '3.30 = half past three.',
            '3.40 = twenty to four. 3.45 = (a) quarter to four. 3.55 = five to four.',
            'También con números: 7.15 = seven fifteen.',
            'At + hora: at eight o\'clock.',
          ],
          tables: [
            {
              head: ['Hora', 'Se dice'],
              rows: [
                ['8.00', "eight o'clock"],
                ['8.10', 'ten past eight'],
                ['8.15', '(a) quarter past eight'],
                ['8.30', 'half past eight'],
                ['8.40', 'twenty to nine'],
                ['8.45', '(a) quarter to nine'],
                ['8.55', 'five to nine'],
              ],
            },
          ],
          examples: [
            { en: "What time is it? It's ten to six.", es: '¿Qué hora es? Son las seis menos diez.' },
            { en: 'The meeting is at half past two.', es: 'La reunión es a las dos y media.' },
          ],
          errors: [
            { bad: 'Is three o\'clock.', good: "It's three o'clock.", why: 'Siempre con it.' },
            { bad: 'It is three and a half.', good: "It's half past three.", why: 'No se traduce literal del español.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Cómo te sentís',
          words: words(`tired|cansado/a|ˈtaɪəd
cold|con frío|kəʊld
hungry|con hambre|ˈhʌŋɡri
hot|con calor|hɒt
thirsty|con sed|ˈθɜːsti
degrees|grados|dɪˈɡriːz`),
        },
        {
          title: 'Tiempo y salidas',
          words: words(`minute|minuto|ˈmɪnɪt
hour|hora|aʊə
half|media|hɑːf
quarter|cuarto|ˈkwɔːtə
past|pasadas|pɑːst
meeting|reunión|ˈmiːtɪŋ
a bar|un bar|bɑː
a café|un café|ˈkæfeɪ
a theatre|un teatro|ˈθɪətə
a cinema|un cine|ˈsɪnəmə
a restaurant|un restaurante|ˈrestrɒnt
a show|un espectáculo|ʃəʊ`),
        },
      ],
      sounds: [
        { title: '/ɒ/ como en clock', words: ['clock', 'what', 'Oxford', 'sorry', 'coffee'] },
        { title: 'Letras mudas', note: 'La letra tachada no se pronuncia: eight, half, hour, know, listen, tired, two, Wednesday, what, write.', words: ['eight', 'half', 'hour', 'know', 'listen', 'two', 'Wednesday', 'write'] },
      ],
      phrases: phrases(`What time is it?|¿Qué hora es?
I need to go.|Me tengo que ir.
You need to hurry.|Tenés que apurarte.
You're an hour late.|Llegás una hora tarde.
I'm really sorry.|Lo siento mucho.
Don't worry.|No te preocupes.
What a great show!|¡Qué gran espectáculo!
It's late and I'm tired.|Es tarde y estoy cansado/a.
Come on.|Dale.
OK. Let's go.|Bueno. Vamos.
Time for lunch.|Hora de almorzar.
Time for bed.|Hora de ir a dormir.`),
      dialogues: [
        {
          title: 'Llegando tarde',
          lines: [
            { who: 'Mara', en: "Excuse me. What time is it?", es: 'Disculpe, ¿qué hora es?' },
            { who: 'Man', en: "It's a quarter to nine.", es: 'Son las nueve menos cuarto.' },
            { who: 'Mara', en: "Oh no! My class is at half past eight. I'm late!", es: '¡Ay, no! Mi clase es a las ocho y media. ¡Llego tarde!' },
            { who: 'Man', en: "Don't worry. Come on, I can show you.", es: 'No te preocupes. Dale, te muestro.' },
          ],
          questions: [{ q: 'What time is her class?', a: '8.30', o: ['8.30', '8.45', '9.30'] }],
        },
      ],
      speaking: ['What time is it now?', 'What time is your English class?', 'How do you feel at the moment?', 'You arrive late. Say sorry and explain.'],
      ex: [
        mc('3.15 is…', 'a quarter past three', ['a quarter past three', 'a quarter to three', 'three and quarter']),
        mc('3.30 is…', 'half past three', ['half past three', 'half to four', 'three and a half']),
        mc('3.45 is…', 'a quarter to four', ['a quarter to four', 'a quarter past three', 'three less quarter']),
        mc('7.50 is…', 'ten to eight', ['ten to eight', 'ten past seven', 'ten to seven']),
        mc('1.05 is…', 'five past one', ['five past one', 'five to one', 'one five past']),
        mc('You want a glass of water. You are…', 'thirsty', ['thirsty', 'hungry', 'tired']),
        mc("It's 35°. You are…", 'hot', ['hot', 'cold', 'thirty']),
        mc('Which word has a silent letter?', 'know', ['know', 'nine', 'new']),
        gap("It's six ___. (6.00)", ["o'clock"]),
        gap("It's twenty ___ four. (3.40)", ['to']),
        gap("It's ten ___ two. (2.10)", ['past']),
        gap('60 minutes = one ___', ['hour']),
        gap('You need to ___!', ['hurry'], 'apurarte'),
        gap("Don't ___.", ['worry'], 'preocuparte'),
        order('What time is your train?', '¿A qué hora es tu tren?'),
        order("It's a quarter to eight.", 'Son las ocho menos cuarto.'),
        order("I'm really sorry I'm late.", 'Lo siento mucho, llego tarde.'),
        tr('¿Qué hora es?', ['What time is it']),
        tr('Son las dos y media.', ["It's half past two", 'It is half past two']),
        tr('Tengo hambre.', ["I'm hungry", 'I am hungry']),
        tr('No te preocupes.', ["Don't worry", 'Do not worry']),
        fix("Is five o'clock.", ["It's five o'clock.", "It is five o'clock."], 'Falta it.'),
        fix('I have hungry.', ["I'm hungry.", 'I am hungry.'], 'Tener hambre = be hungry.'),
        fix('I have cold.', ["I'm cold.", 'I am cold.'], 'Tener frío = be cold.'),
        pick('half past two', ['half past two', 'a quarter past two', 'half past ten']),
        pick("It's ten to five.", ["It's ten to five.", "It's ten past five."]),
        listen('What time is it?', '¿Qué hora es?'),
        listen('The meeting is on Wednesday.', 'La reunión es el miércoles.'),
        speak("It's half past two."),
        speak("Oh no! I'm tired."),
      ],
    }),
  ],
}
