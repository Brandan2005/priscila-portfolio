import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file1: Unit = {
  id: 'f1',
  n: 1,
  title: 'File 1',
  theme: 'Presentarte y decir de dónde sos',
  lessons: [
    lesson({
      id: '1A',
      title: 'Nice to meet you',
      sb: [7, 8],
      wb: [5, 6],
      bank: [
        { label: 'Grammar Bank 1A', page: 93 },
        { label: 'Vocabulary Bank: Numbers', page: 117 },
      ],
      goals: ['Presentarte y saludar', 'Usar be con I y you', 'Contar de 0 a 10', 'Decir los días de la semana y despedirte'],
      grammar: [
        {
          id: 'be-i-you',
          title: 'Verb be (singular): I y you',
          summary: 'Be significa «ser» o «estar». En inglés siempre hay que decir el sujeto: no se puede decir solo «Am Helen».',
          rules: [
            'Con I usamos am; con you usamos are.',
            'Al hablar casi siempre contraemos: I am → I\'m, you are → you\'re.',
            'La negación se forma con not: I\'m not, you aren\'t (o you\'re not).',
            'Para preguntar invertimos sujeto y verbo: You are Tom → Are you Tom?',
            'Las respuestas cortas no se contraen en positivo: Yes, I am. (nunca «Yes, I\'m.»).',
            'I siempre va en mayúscula.',
          ],
          tables: [
            {
              head: ['', 'Afirmativo', 'Negativo', 'Pregunta'],
              rows: [
                ['I', "I'm Ana.", "I'm not Ana.", 'Am I in class 2?'],
                ['you', "You're Leo.", "You aren't Leo.", 'Are you Leo?'],
              ],
            },
          ],
          examples: [
            { en: "I'm Sofia.", es: 'Soy Sofía.' },
            { en: "You're in room 5.", es: 'Estás en la sala 5.' },
            { en: 'Are you Daniel?', es: '¿Sos Daniel?' },
            { en: "No, I'm not. I'm Pablo.", es: 'No. Soy Pablo.' },
          ],
          errors: [
            { bad: 'Am Helen.', good: "I'm Helen.", why: 'En inglés el sujeto es obligatorio.' },
            { bad: "Yes, I'm.", good: 'Yes, I am.', why: 'La respuesta corta positiva no se contrae.' },
            { bad: 'You are Tom?', good: 'Are you Tom?', why: 'En la pregunta el verbo va antes del sujeto.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Números 0–10',
          words: words(`zero|cero|ˈzɪərəʊ|In phone numbers we also say "oh".
one|uno|wʌn
two|dos|tuː
three|tres|θriː
four|cuatro|fɔː
five|cinco|faɪv
six|seis|sɪks
seven|siete|ˈsevn
eight|ocho|eɪt
nine|nueve|naɪn
ten|diez|ten`),
        },
        {
          title: 'Días de la semana',
          words: words(`Monday|lunes|ˈmʌndeɪ
Tuesday|martes|ˈtjuːzdeɪ
Wednesday|miércoles|ˈwenzdeɪ
Thursday|jueves|ˈθɜːzdeɪ
Friday|viernes|ˈfraɪdeɪ
Saturday|sábado|ˈsætədeɪ
Sunday|domingo|ˈsʌndeɪ
today|hoy|təˈdeɪ
tomorrow|mañana|təˈmɒrəʊ
the weekend|el fin de semana|ðə ˌwiːkˈend`),
        },
        {
          title: 'Saludos y palabras clave',
          words: words(`hello|hola|həˈləʊ
hi|hola (informal)|haɪ
goodbye|adiós|ˌɡʊdˈbaɪ
bye|chau|baɪ
yes|sí|jes
no|no|nəʊ
thanks|gracias|θæŋks
sorry|perdón|ˈsɒri
please|por favor|pliːz`),
        },
      ],
      sounds: [
        { title: '/h/ como en house', note: 'Es un soplo suave, mucho más débil que la j española.', words: ['hi', 'hello', 'Helen', 'house'] },
        { title: '/aɪ/ como en bike', words: ["I'm", 'nice', 'five', 'nine', 'bike'] },
        { title: '/iː/ como en tree', note: 'Es una i larga.', words: ['meet', 'three', 'tea', 'please', 'tree'] },
      ],
      phrases: phrases(`Nice to meet you.|Encantado/a de conocerte.
What's your name?|¿Cómo te llamás?
Just a minute.|Un minuto.
A cappuccino, please.|Un capuchino, por favor.
A tea, please.|Un té, por favor.
See you on Friday.|Nos vemos el viernes.
See you tomorrow.|Nos vemos mañana.`),
      dialogues: [
        {
          title: 'En la cafetería',
          lines: [
            { who: 'Lucía', en: 'Hello. Are you Marcos?', es: 'Hola. ¿Sos Marcos?' },
            { who: 'Marcos', en: "Yes, I am. And you're Lucía.", es: 'Sí. Y vos sos Lucía.' },
            { who: 'Lucía', en: 'Yes! Nice to meet you.', es: '¡Sí! Encantada de conocerte.' },
            { who: 'Marcos', en: 'Nice to meet you, too. A coffee?', es: 'Igualmente. ¿Un café?' },
            { who: 'Lucía', en: 'A tea, please. See you on Monday?', es: 'Un té, por favor. ¿Nos vemos el lunes?' },
          ],
          questions: [
            { q: 'What does Lucía want?', a: 'A tea', o: ['A tea', 'A coffee', 'A cappuccino'] },
            { q: 'When do they meet again?', a: 'On Monday', o: ['On Friday', 'On Monday', 'Tomorrow'] },
          ],
        },
      ],
      speaking: ["What's your name?", 'Are you a student?', 'What days are your English classes?', 'Say the days from Monday to Sunday.', 'Count from 0 to 10 and from 10 to 0.'],
      ex: [
        mc('___ Lucas.', "I'm", ["I'm", 'Am', "You're not me"], 'Siempre con sujeto: I am → I\'m.'),
        mc('___ you Marina?', 'Are', ['Are', 'Am', 'Is']),
        mc('A: Are you Tom? B: Yes, ___', 'I am.', ['I am.', "I'm.", 'you are.'], 'En respuestas cortas positivas no se contrae.'),
        mc('A: Are you Ana? B: No, ___', "I'm not.", ["I'm not.", "I amn't.", 'not I.']),
        gap('I ___ in class 2.', ['am'], 'verbo be'),
        gap('You ___ in room 8.', ['are'], 'verbo be'),
        gap("You ___ Dom. You're Tom.", ["aren't", 'are not'], 'negativo'),
        gap('___ you Sara?', ['are'], 'pregunta'),
        order("I'm not in class 4", 'No estoy en la clase 4.'),
        order('Are you in my class?', '¿Estás en mi clase?'),
        tr('Soy Julia.', ["I'm Julia", 'I am Julia']),
        tr('Encantado de conocerte.', ['Nice to meet you']),
        tr('Nos vemos mañana.', ['See you tomorrow']),
        tr('No soy Pedro.', ["I'm not Pedro", 'I am not Pedro']),
        fix('Am Diego.', ["I'm Diego.", 'I am Diego.'], 'Falta el sujeto.'),
        fix('You is in room 3.', ["You're in room 3.", 'You are in room 3.'], 'Con you va are.'),
        mc('Which sentence is correct?', "I'm a student.", ["I'm a student.", "i'm a student.", 'Im a student.'], 'I siempre va en mayúscula y la contracción lleva apóstrofo.'),
        gap('Monday, Tuesday, ___, Thursday', ['Wednesday'], 'el día que falta'),
        gap('Friday, ___, Sunday', ['Saturday'], 'el día que falta'),
        mc('Which day has a silent d?', 'Wednesday', ['Wednesday', 'Monday', 'Sunday']),
        pick('nine', ['nine', 'five', 'night']),
        pick('three', ['tree', 'three', 'free']),
        listen('Nice to meet you.', 'Encantado de conocerte.'),
        listen('See you on Friday.', 'Nos vemos el viernes.'),
        speak("Hello, I'm Helen. Nice to meet you."),
        speak('Three teas, please.'),
      ],
    }),
    lesson({
      id: '1B',
      title: 'Music round the world',
      sb: [9, 10],
      wb: [7, 8],
      bank: [
        { label: 'Grammar Bank 1B', page: 93 },
        { label: 'Vocabulary Bank: Countries', page: 118 },
      ],
      goals: ['Decir de dónde son las personas y las cosas', 'Usar be con he, she, it', 'Nombrar países', 'Diferenciar he y she al escuchar'],
      grammar: [
        {
          id: 'be-he-she-it',
          title: 'Verb be (singular): he, she, it',
          summary: 'Con he (hombre), she (mujer) e it (cosa o lugar) usamos is, que se contrae como \'s.',
          rules: [
            "He is → He's, she is → She's, it is → It's.",
            "Negativo: He isn't / She isn't / It isn't (también He's not).",
            'Pregunta: Is he from Italy? La respuesta corta: Yes, he is. / No, he isn\'t.',
            'Con palabras interrogativas: Where + is + sujeto: Where\'s he from?',
            'Para las cosas siempre se usa it, nunca he o she.',
          ],
          tables: [
            {
              head: ['Sujeto', 'Afirmativo', 'Negativo', 'Pregunta', 'Respuesta corta'],
              rows: [
                ['he', "He's from Peru.", "He isn't from Peru.", 'Is he from Peru?', "Yes, he is. / No, he isn't."],
                ['she', "She's from Spain.", "She isn't from Spain.", 'Is she from Spain?', "Yes, she is. / No, she isn't."],
                ['it', "It's from China.", "It isn't from China.", 'Is it from China?', "Yes, it is. / No, it isn't."],
              ],
            },
          ],
          examples: [
            { en: "Where's she from? She's from Japan.", es: '¿De dónde es? Es de Japón.' },
            { en: "Is he from Mexico? No, he isn't.", es: '¿Él es de México? No.' },
            { en: "It's a nice city.", es: 'Es una ciudad linda.' },
          ],
          errors: [
            { bad: 'Is from Brazil.', good: "He's from Brazil.", why: 'Nunca se omite el sujeto: ni siquiera it.' },
            { bad: 'Where he is from?', good: "Where's he from?", why: 'En la pregunta, is va antes del sujeto.' },
            { bad: "Yes, he's.", good: 'Yes, he is.', why: 'La respuesta corta positiva no se contrae.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Países',
          words: words(`Brazil|Brasil|brəˈzɪl
China|China|ˈtʃaɪnə
Egypt|Egipto|ˈiːdʒɪpt
England|Inglaterra|ˈɪŋɡlənd
the UK|el Reino Unido|ðə ˌjuː ˈkeɪ
France|Francia|frɑːns
Germany|Alemania|ˈdʒɜːməni
Italy|Italia|ˈɪtəli
Japan|Japón|dʒəˈpæn
Mexico|México|ˈmeksɪkəʊ
Nigeria|Nigeria|naɪˈdʒɪəriə
Poland|Polonia|ˈpəʊlənd
Russia|Rusia|ˈrʌʃə
Spain|España|speɪn
Switzerland|Suiza|ˈswɪtsələnd
Türkiye|Turquía|ˈtʊəkiːjeɪ
the United States|Estados Unidos|ðə juˌnaɪtɪd ˈsteɪts`),
        },
        {
          title: 'Más palabras',
          words: words(`city|ciudad|ˈsɪti
country|país|ˈkʌntri
music|música|ˈmjuːzɪk
good|bueno/a|ɡʊd
nice|lindo/a, agradable|naɪs
very|muy|ˈveri`),
        },
      ],
      sounds: [
        { title: '/ɪ/ como en fish', note: 'Es una i corta y relajada: no es la i del español.', words: ['it', 'Italy', 'six', 'England', 'fish'] },
        { title: '/əʊ/ como en phone', words: ['no', "don't", 'Poland', 'Mexico', 'know', 'phone'] },
        { title: '/s/ como en snake', words: ['six', 'say', 'seven', 'city', 'nice'] },
        { title: '/ʃ/ como en shower', note: 'Como pedir silencio: shhh.', words: ['she', 'Russia', 'shower'] },
      ],
      phrases: phrases(`Where are you from?|¿De dónde sos?
I'm from Spain.|Soy de España.
Where's Genoa?|¿Dónde queda Génova?
I think it's in Italy.|Creo que está en Italia.
It's a nice city.|Es una ciudad linda.
I don't know.|No sé.
Very good.|Muy bien.
Wow!|¡Guau!`),
      dialogues: [
        {
          title: 'En el festival',
          lines: [
            { who: 'Eva', en: 'Look! Is she from Mexico?', es: '¡Mirá! ¿Ella es de México?' },
            { who: 'Dan', en: "No, she isn't. She's from Spain.", es: 'No. Es de España.' },
            { who: 'Eva', en: "And the band? Where's it from?", es: '¿Y la banda? ¿De dónde es?' },
            { who: 'Dan', en: "It's from Nigeria. It's very good.", es: 'Es de Nigeria. Es muy buena.' },
          ],
          questions: [{ q: 'Where is the band from?', a: 'Nigeria', o: ['Mexico', 'Spain', 'Nigeria'] }],
        },
      ],
      speaking: ['Where are you from?', 'Where is your city?', 'Name five countries.', 'Is your favourite singer from Argentina? Where is he or she from?'],
      ex: [
        mc('Carla is from Spain. ___ from Madrid.', "She's", ["She's", "He's", "It's"]),
        mc('Paris is in France. ___ a nice city.', "It's", ["It's", "She's", "He's"], 'Para cosas y lugares: it.'),
        mc('___ he from Japan?', 'Is', ['Is', 'Are', 'Am']),
        mc('A: Is she from Egypt? B: No, she ___', "isn't.", ["isn't.", "aren't.", "not."]),
        gap("Where's Kyoto? ___ in Japan.", ["It's", 'It is'], 'sujeto + verbo'),
        gap('Mateo ___ from Brazil. He is from Mexico.', ["isn't", 'is not'], 'negativo'),
        gap('___ she from Poland?', ['is'], 'pregunta'),
        gap("Where ___ he from?", ['is'], 'verbo be'),
        order("Where's she from?", '¿De dónde es ella?'),
        order("He isn't from Italy.", 'Él no es de Italia.'),
        order("I think it's in Spain.", 'Creo que está en España.'),
        tr('Él es de Alemania.', ["He's from Germany", 'He is from Germany']),
        tr('¿De dónde sos?', ['Where are you from']),
        tr('No sé.', ["I don't know", 'I do not know']),
        tr('Ella no es de Rusia.', ["She isn't from Russia", 'She is not from Russia', "She's not from Russia"]),
        fix('Is from China.', ["It's from China.", 'It is from China.', "He's from China.", "She's from China."], 'Falta el sujeto.'),
        fix('Where she is from?', ["Where's she from?", 'Where is she from?'], 'Orden de la pregunta.'),
        fix('He are from Italy.', ["He's from Italy.", 'He is from Italy.'], 'Con he se usa is.'),
        mc('Which one is NOT a country?', 'Spanish', ['Spanish', 'Spain', 'Germany']),
        pick("She's from Spain.", ["He's from Spain.", "She's from Spain."]),
        pick('Is he from Egypt?', ['Is he from Egypt?', 'Is she from Egypt?']),
        listen("It's a nice city.", 'Es una ciudad linda.'),
        listen("She's from Russia.", 'Es de Rusia.'),
        speak('Is he from Italy?'),
        speak("I don't know."),
      ],
    }),
    lesson({
      id: 'PE1',
      kind: 'practical',
      title: 'How do you spell it?',
      sb: [11, 12],
      wb: [9, 10],
      bank: [{ label: 'Vocabulary Bank: The classroom', page: 119 }],
      goals: ['Decir el alfabeto y deletrear', 'Usar frases del aula', 'Registrarte en un hotel', 'Reservar una mesa'],
      grammar: [
        {
          id: 'alphabet',
          title: 'El alfabeto y cómo deletrear',
          summary: 'Agrupar las letras por sonido es la forma más fácil de recordarlas. Saber deletrear tu nombre es indispensable en un examen oral.',
          rules: [
            'Grupo /iː/: B C D E G P T V.',
            'Grupo /e/: F L M N S X (y Z en inglés británico: zed).',
            'Grupo /eɪ/: A H J K.',
            'Las más confusas para hispanohablantes: A /eɪ/, E /iː/, I /aɪ/, G /dʒiː/, J /dʒeɪ/, Y /waɪ/, W /ˈdʌbljuː/.',
            'Una letra repetida se dice double: double L, double S.',
            'En Estados Unidos la Z se dice zee /ziː/.',
          ],
          tables: [
            {
              head: ['Sonido', 'Letras'],
              rows: [
                ['/eɪ/ train', 'A H J K'],
                ['/iː/ tree', 'B C D E G P T V'],
                ['/e/ egg', 'F L M N S X Z'],
                ['/aɪ/ bike', 'I Y'],
                ['/əʊ/ phone', 'O'],
                ['/uː/ boot', 'Q U W'],
                ['/ɑː/ car', 'R'],
              ],
            },
            {
              head: ['Saludo', 'Horario'],
              rows: [
                ['Good morning', 'hasta las 12.00'],
                ['Good afternoon', '12.00 a 18.00'],
                ['Good evening', 'desde las 18.00'],
              ],
            },
          ],
          examples: [
            { en: 'How do you spell it? G-A-R-C-I-A.', es: '¿Cómo se escribe? G-A-R-C-I-A.' },
            { en: 'My first name is Ana and my surname is Ruiz.', es: 'Mi nombre es Ana y mi apellido, Ruiz.' },
          ],
          errors: [
            { bad: 'How you spell it?', good: 'How do you spell it?', why: 'La pregunta necesita do.' },
            { bad: 'Good night (al llegar)', good: 'Good evening', why: 'Good night solo se usa para despedirse o ir a dormir.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'En el aula',
          words: words(`a coat|un abrigo|kəʊt
the door|la puerta|dɔː
a window|una ventana|ˈwɪndəʊ
the board|el pizarrón|bɔːd
a chair|una silla|tʃeə
a table|una mesa|ˈteɪbl
a laptop|una notebook|ˈlæptɒp
a dictionary|un diccionario|ˈdɪkʃənri
a bag|un bolso, una bolsa|bæɡ
a piece of paper|una hoja de papel|ˌpiːs əv ˈpeɪpə
a pen|una lapicera|pen`),
        },
        {
          title: 'Nombres y hotel',
          words: words(`first name|nombre de pila|ˈfɜːst neɪm
surname|apellido|ˈsɜːneɪm
reservation|reserva|ˌrezəˈveɪʃn
room|habitación|ruːm
table for two|mesa para dos|ˌteɪbl fə ˈtuː`),
        },
      ],
      sounds: [
        { title: 'Letras con /iː/', words: ['B', 'C', 'D', 'E', 'G', 'P', 'T', 'V'] },
        { title: 'Letras con /e/', words: ['F', 'L', 'M', 'N', 'S', 'X', 'Z'] },
        { title: 'Letras con /eɪ/', words: ['A', 'H', 'J', 'K'] },
        { title: 'Siglas', words: ['VIP', 'FBI', 'ATM', 'EU', 'USB'] },
      ],
      phrases: phrases(`Open your books.|Abran los libros.
Close your books.|Cierren los libros.
Go to page 10.|Vayan a la página 10.
Look at the board, please.|Miren el pizarrón, por favor.
Stand up, please.|Párense, por favor.
Sit down.|Siéntense.
How do you spell it?|¿Cómo se escribe?
Sorry? Can you repeat that, please?|¿Perdón? ¿Podés repetir, por favor?
Excuse me. What's gracias in English?|Disculpe, ¿cómo se dice gracias en inglés?
I don't understand.|No entiendo.
I don't know.|No sé.
Sorry I'm late.|Perdón por llegar tarde.
Good morning. How can I help you?|Buen día. ¿En qué puedo ayudarlo?
I have a reservation.|Tengo una reserva.
A table for tomorrow, please.|Una mesa para mañana, por favor.
That's right.|Exacto.`),
      dialogues: [
        {
          title: 'Check-in en el hotel',
          lines: [
            { who: 'Reception', en: 'Good afternoon. How can I help you?', es: 'Buenas tardes. ¿En qué puedo ayudarla?' },
            { who: 'Paula', en: "I have a reservation. My name's Paula Reyes.", es: 'Tengo una reserva. Me llamo Paula Reyes.' },
            { who: 'Reception', en: 'How do you spell your surname?', es: '¿Cómo se escribe su apellido?' },
            { who: 'Paula', en: 'R-E-Y-E-S.', es: 'R-E-Y-E-S.' },
            { who: 'Reception', en: "Thank you. You're in room 214.", es: 'Gracias. Está en la habitación 214.' },
          ],
          questions: [{ q: "What's her room number?", a: '214', o: ['214', '240', '412'] }],
        },
      ],
      speaking: ['Spell your first name.', 'Spell your surname.', 'Book a table for three people for Friday.', 'Check in to a hotel. Use your real name.'],
      writing: [],
      ex: [
        mc('How do you say the letter E in English?', '/iː/', ['/iː/', '/eɪ/', '/aɪ/'], 'La E inglesa suena como la i larga.'),
        mc('How do you say the letter I in English?', '/aɪ/', ['/aɪ/', '/iː/', '/eɪ/']),
        mc('Which letter has a different vowel sound?', 'F', ['B', 'C', 'F'], 'F va en el grupo de /e/.'),
        mc("It's 7 p.m. You say:", 'Good evening.', ['Good evening.', 'Good night.', 'Good afternoon.']),
        mc('Surname means…', 'apellido', ['apellido', 'sobrenombre', 'nombre']),
        gap('How do you ___ your name?', ['spell'], 'deletrear'),
        gap('Open your ___, please.', ['books'], 'libros'),
        gap('Sit ___, please.', ['down']),
        gap('Stand ___, please.', ['up']),
        gap('Go to ___ 7.', ['page'], 'página'),
        gap('Sorry? Can you ___ that, please?', ['repeat'], 'repetir'),
        order('How do you spell it?', '¿Cómo se escribe?'),
        order('Can you repeat that, please?', '¿Podés repetirlo, por favor?'),
        order('I have a reservation.', 'Tengo una reserva.'),
        tr('No entiendo.', ["I don't understand", 'I do not understand']),
        tr('Perdón por llegar tarde.', ["Sorry I'm late", 'Sorry I am late']),
        tr('Tengo una reserva.', ['I have a reservation']),
        fix('How you spell it?', ['How do you spell it?'], 'Falta do.'),
        { t: 'match', pairs: [['the board', 'el pizarrón'], ['a chair', 'una silla'], ['the door', 'la puerta'], ['a window', 'una ventana'], ['a pen', 'una lapicera']] },
        pick('G', ['G', 'J', 'E']),
        pick('H', ['H', 'A', 'K']),
        pick('Y', ['I', 'Y', 'W']),
        listen('B-O-O-K', 'Deletreo'),
        listen('How can I help you?', '¿En qué puedo ayudarte?'),
        speak('How do you spell it?'),
        speak('A table for tomorrow, please.'),
      ],
    }),
  ],
}
