import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file2: Unit = {
  id: 'f2',
  n: 2,
  title: 'File 2',
  theme: 'Nacionalidades, preguntas y datos personales',
  lessons: [
    lesson({
      id: '2A',
      title: 'Are you on holiday?',
      sb: [13, 14],
      wb: [11, 12],
      bank: [
        { label: 'Grammar Bank 2A', page: 95 },
        { label: 'Vocabulary Bank: Nationalities', page: 118 },
      ],
      goals: ['Hablar de nacionalidades', 'Usar be con we, you, they', 'Dar respuestas cortas', 'Conversar con gente nueva'],
      grammar: [
        {
          id: 'be-plural',
          title: 'Verb be (plural): we, you, they',
          summary: 'En plural siempre se usa are. You sirve tanto para «vos» como para «ustedes».',
          rules: [
            "We are → We're, You are → You're, They are → They're.",
            "Negativo: We aren't, You aren't, They aren't (o We're not…).",
            'Pregunta: Are they Mexican? Respuesta corta: Yes, they are. / No, they aren\'t.',
            'They sirve para personas y para cosas.',
            'Las nacionalidades siempre van con mayúscula: Chinese, no chinese.',
          ],
          tables: [
            {
              head: ['', 'Afirmativo', 'Negativo', 'Pregunta', 'Respuesta corta'],
              rows: [
                ['we', "We're Swiss.", "We aren't Swiss.", 'Are we late?', "Yes, you are. / No, you aren't."],
                ['you', "You're Polish.", "You aren't Polish.", 'Are you English?', "Yes, we are. / No, we aren't."],
                ['they', "They're Italian.", "They aren't Italian.", 'Are they free?', "Yes, they are. / No, they aren't."],
              ],
            },
          ],
          examples: [
            { en: "We're from Rosario.", es: 'Somos de Rosario.' },
            { en: 'Are you on holiday?', es: '¿Están de vacaciones?' },
            { en: "They aren't French. They're Swiss.", es: 'No son franceses. Son suizos.' },
          ],
          errors: [
            { bad: 'We are argentine.', good: "We're Argentinian.", why: 'Mayúscula y forma correcta de la nacionalidad.' },
            { bad: "Yes, they're.", good: 'Yes, they are.', why: 'En respuestas cortas positivas no se contrae.' },
            { bad: 'They are from Italy?', good: 'Are they from Italy?', why: 'Invertí sujeto y verbo.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Nacionalidades',
          words: words(`Brazilian|brasileño/a|brəˈzɪliən
Chinese|chino/a|ˌtʃaɪˈniːz
Egyptian|egipcio/a|iˈdʒɪpʃn
English|inglés/a|ˈɪŋɡlɪʃ
British|británico/a|ˈbrɪtɪʃ
French|francés/a|frentʃ
German|alemán/a|ˈdʒɜːmən
Italian|italiano/a|ɪˈtæliən
Japanese|japonés/a|ˌdʒæpəˈniːz
Mexican|mexicano/a|ˈmeksɪkən
Nigerian|nigeriano/a|naɪˈdʒɪəriən
Polish|polaco/a|ˈpəʊlɪʃ
Russian|ruso/a|ˈrʌʃn
Spanish|español/a|ˈspænɪʃ
Swiss|suizo/a|swɪs
Turkish|turco/a|ˈtɜːkɪʃ
American|estadounidense|əˈmerɪkən
Argentinian|argentino/a|ˌɑːdʒənˈtɪniən`),
        },
        {
          title: 'Frases útiles',
          words: words(`tourist|turista|ˈtʊərɪst
on holiday|de vacaciones|ɒn ˈhɒlədeɪ
on business|por trabajo|ɒn ˈbɪznəs
free|libre, gratis|friː
over there|por allá|ˌəʊvə ˈðeə
perhaps|quizás|pəˈhæps
beautiful|hermoso/a|ˈbjuːtɪfl
late|tarde|leɪt`),
        },
      ],
      sounds: [
        { title: '/dʒ/ como en jazz', words: ['Japanese', 'German', 'Nigerian', 'jazz'] },
        { title: '/tʃ/ como en chess', words: ['Chinese', 'French', 'chess'] },
        { title: '/ʃ/ como en shower', words: ['Spanish', 'Polish', 'Egyptian', 'shower'] },
        { title: 'Sílaba tónica que cambia', note: 'China → Chinese. Japan → Japanese. Italy → Italian. Egypt → Egyptian.', words: ['China', 'Chinese', 'Japan', 'Japanese', 'Italy', 'Italian'] },
      ],
      phrases: phrases(`Excuse me. Are they free?|Disculpá, ¿están libres?
Are you on holiday?|¿Estás de vacaciones?
We're on business.|Estamos por trabajo.
What's that?|¿Qué es eso?
Have a nice day!|¡Que tengas un buen día!
It's a beautiful city.|Es una ciudad hermosa.
Nice to meet you, too.|Igualmente, encantado/a.`),
      dialogues: [
        {
          title: 'En el bar',
          lines: [
            { who: 'Ema', en: 'Excuse me. Are these chairs free?', es: 'Disculpá, ¿están libres estas sillas?' },
            { who: 'Nick', en: 'Yes, they are. Please sit down.', es: 'Sí, por favor, sentate.' },
            { who: 'Ema', en: "Thanks. I'm Ema and this is Tomás. We're from Argentina.", es: 'Gracias. Soy Ema y él es Tomás. Somos de Argentina.' },
            { who: 'Nick', en: 'Are you on holiday?', es: '¿Están de vacaciones?' },
            { who: 'Ema', en: "No, we aren't. We're on business.", es: 'No. Estamos por trabajo.' },
          ],
          questions: [{ q: 'Why are Ema and Tomás there?', a: 'They are on business.', o: ['They are on holiday.', 'They are on business.', 'They are students.'] }],
        },
      ],
      speaking: ['What nationality are you?', 'Is Messi Argentinian?', 'Is sushi Chinese?', 'Are Volkswagen cars German?', 'Are you and your family from Buenos Aires?'],
      ex: [
        mc('Ana and I are from Brazil. ___ Brazilian.', "We're", ["We're", "They're", "You're"]),
        mc('Tom and Ella are from London. ___ English.', "They're", ["They're", "We're", "She's"]),
        mc('He is from Warsaw. He is ___.', 'Polish', ['Polish', 'Poland', 'Polan']),
        mc('She is from Tokyo. She is ___.', 'Japanese', ['Japanese', 'Japan', 'Japanish']),
        mc('A: Are they free? B: Yes, they ___', 'are.', ['are.', "'re.", 'is.'], 'Sin contracción en respuestas cortas.'),
        gap('Spain → ___', ['Spanish'], 'nacionalidad'),
        gap('Germany → ___', ['German'], 'nacionalidad'),
        gap('China → ___', ['Chinese'], 'nacionalidad'),
        gap('Türkiye → ___', ['Turkish'], 'nacionalidad'),
        gap('Switzerland → ___', ['Swiss'], 'nacionalidad'),
        gap('France → ___', ['French'], 'nacionalidad'),
        gap('We ___ from Italy. We are from Spain.', ["aren't", 'are not'], 'negativo'),
        gap('___ you on holiday?', ['are']),
        order("We aren't on holiday.", 'No estamos de vacaciones.'),
        order('Are they your dogs?', '¿Son tus perros?'),
        order("They're from Canada.", 'Son de Canadá.'),
        tr('Somos argentinos.', ["We're Argentinian", 'We are Argentinian']),
        tr('¿Están de vacaciones?', ['Are you on holiday']),
        tr('Ellos no son italianos.', ["They aren't Italian", 'They are not Italian', "They're not Italian"]),
        tr('¡Que tengas un buen día!', ['Have a nice day']),
        fix('They is English.', ["They're English.", 'They are English.'], 'Con they se usa are.'),
        mc('Which sentence is correct?', 'We are Spanish.', ['We are Spanish.', 'We are spanish.', 'We are Spain.'], 'Las nacionalidades llevan mayúscula.'),
        fix('Are you italy?', ['Are you Italian?'], 'Italy es el país; Italian, la nacionalidad.'),
        pick("We're on business.", ["We're on business.", "We're on holiday."]),
        pick('Chinese', ['Chinese', 'Japanese', 'Spanish']),
        listen('Are they free?', '¿Están libres?'),
        listen("He isn't from Nigeria, he's German.", 'No es de Nigeria, es alemán.'),
        speak('Are you on holiday?'),
        speak("It isn't French, it's Chinese."),
      ],
    }),
    lesson({
      id: '2B',
      title: 'What number is the bus?',
      sb: [15, 16],
      wb: [13, 14],
      bank: [
        { label: 'Grammar Bank 2B', page: 95 },
        { label: 'Vocabulary Bank: Numbers 11–100', page: 117 },
        { label: 'Writing Bank 1: a form', page: 87 },
      ],
      goals: ['Hacer preguntas con Who, What, Where, When, How', 'Dar teléfono, edad, mail y dirección', 'Contar de 11 a 100', 'Completar un formulario'],
      grammar: [
        {
          id: 'wh-be',
          title: 'Wh- and How questions con be',
          summary: 'El orden es siempre: palabra interrogativa + verbo be + sujeto.',
          rules: [
            'Who = quién, What = qué/cuál, Where = dónde, When = cuándo, How = cómo, How old = qué edad.',
            "Se puede contraer is: What's, Where's, Who's, How's.",
            'No se contrae si el pronombre es la última palabra: Where is he? (no «Where\'s he?»).',
            'La edad se dice con be: How old are you? I\'m 26. Nunca con have.',
          ],
          tables: [
            {
              head: ['Palabra', 'Verbo', 'Sujeto', 'Respuesta'],
              rows: [
                ['Who', "'s", 'Tom?', "He's a friend."],
                ['What', "'s", 'your email?', 'ana7@mail.com'],
                ['Where', 'are', 'you from?', "I'm from Salta."],
                ['When', "'s", 'the concert?', "It's on Tuesday."],
                ['How', 'are', 'you?', "I'm fine, thanks."],
                ['How old', 'is', 'she?', "She's ten."],
              ],
            },
          ],
          examples: [
            { en: 'How old are you? I\'m 30.', es: '¿Cuántos años tenés? Tengo 30.' },
            { en: "What's your phone number?", es: '¿Cuál es tu número de teléfono?' },
            { en: "Who's she? She's my teacher.", es: '¿Quién es ella? Es mi profesora.' },
          ],
          errors: [
            { bad: 'I have 26 years.', good: "I'm 26.", why: 'La edad en inglés se dice con be.' },
            { bad: 'How old you are?', good: 'How old are you?', why: 'El verbo va antes del sujeto.' },
            { bad: "Where's he?", good: 'Where is he?', why: 'No se contrae cuando el pronombre queda al final.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Números 11–100',
          words: words(`eleven|once|ɪˈlevn
twelve|doce|twelv
thirteen|trece|ˌθɜːˈtiːn
fourteen|catorce|ˌfɔːˈtiːn
fifteen|quince|ˌfɪfˈtiːn
sixteen|dieciséis|ˌsɪksˈtiːn
seventeen|diecisiete|ˌsevnˈtiːn
eighteen|dieciocho|ˌeɪˈtiːn
nineteen|diecinueve|ˌnaɪnˈtiːn
twenty|veinte|ˈtwenti
twenty-one|veintiuno|ˌtwenti ˈwʌn
thirty|treinta|ˈθɜːti
forty|cuarenta|ˈfɔːti
fifty|cincuenta|ˈfɪfti
sixty|sesenta|ˈsɪksti
seventy|setenta|ˈsevnti
eighty|ochenta|ˈeɪti
ninety|noventa|ˈnaɪnti
a hundred|cien|ə ˈhʌndrəd`),
        },
        {
          title: 'Datos personales',
          words: words(`address|dirección|əˈdres
email|mail|ˈiːmeɪl
phone number|número de teléfono|ˈfəʊn ˌnʌmbə
age|edad|eɪdʒ
postcode|código postal|ˈpəʊstkəʊd
married|casado/a|ˈmærid
single|soltero/a|ˈsɪŋɡl
a friend|un/a amigo/a|frend
a class|una clase|klɑːs
a bus stop|una parada de colectivo|ˈbʌs stɒp
good-looking|lindo/a, atractivo/a|ˌɡʊd ˈlʊkɪŋ
a school|una escuela|skuːl
a student|un/a estudiante|ˈstjuːdnt
a teacher|un/a profesor/a|ˈtiːtʃə
a house|una casa|haʊs
a kitchen|una cocina|ˈkɪtʃɪn
a bedroom|un dormitorio|ˈbedruːm
a garden|un jardín|ˈɡɑːdn
big|grande|bɪɡ
small|chico/a|smɔːl
in the south of|en el sur de|ɪn ðə ˈsaʊθ əv`),
        },
      ],
      sounds: [
        { title: '-teen o -ty', note: 'Trece lleva la fuerza al final (thirTEEN); treinta, al principio (THIRty). Es uno de los errores de escucha más comunes.', words: ['thirteen', 'thirty', 'fourteen', 'forty', 'fifteen', 'fifty', 'sixteen', 'sixty', 'seventeen', 'seventy', 'eighteen', 'eighty', 'nineteen', 'ninety'] },
        { title: 'Mails y teléfonos', note: '@ = at, . = dot. El 0 en teléfonos se dice oh. Dos iguales: double 7.', words: ['ana at mail dot com', 'oh seven seven one'] },
      ],
      phrases: phrases(`How are you?|¿Cómo estás?
I'm fine, thanks. And you?|Bien, gracias. ¿Y vos?
This is Alex.|Él es Alex.
Who's he?|¿Quién es él?
How old is he?|¿Cuántos años tiene?
He's very good-looking.|Es muy lindo.
What class are you in?|¿En qué clase estás?
What's your phone number?|¿Cuál es tu número de teléfono?
That's my bus.|Ese es mi colectivo.
This is my bus stop.|Esta es mi parada.
See you later.|Nos vemos después.`),
      dialogues: [
        {
          title: 'En la secretaría',
          lines: [
            { who: 'Secretary', en: "What's your surname?", es: '¿Cuál es tu apellido?' },
            { who: 'Vera', en: "It's Paz. P-A-Z.", es: 'Paz. P-A-Z.' },
            { who: 'Secretary', en: 'How old are you?', es: '¿Cuántos años tenés?' },
            { who: 'Vera', en: "I'm thirty-four.", es: 'Tengo 34.' },
            { who: 'Secretary', en: "What's your phone number?", es: '¿Cuál es tu teléfono?' },
            { who: 'Vera', en: "It's 011 4958 2706.", es: 'Es 011 4958 2706.' },
          ],
          questions: [{ q: 'How old is Vera?', a: '34', o: ['34', '43', '30'] }],
        },
      ],
      speaking: ['How old are you?', "What's your phone number? Say it digit by digit.", "What's your email?", 'What class are you in?', 'Where is your school?'],
      writing: [
        {
          id: 'w-form',
          title: 'Completar un formulario',
          kind: 'form',
          prompt: 'Escribí tus datos para inscribirte en un curso: first name, surname, age, address, postcode, email, phone number. Después agregá dos oraciones sobre vos.',
          min: 20,
          max: 50,
          must: ['Mayúscula en nombres, calles y ciudades', 'Edad con be, no con have', 'Email dicho con at y dot si lo escribís en palabras'],
          model: "First name: Laura\nSurname: Ponce\nAge: 27\nAddress: 245 Mitre Street, Córdoba\nPostcode: 5000\nEmail: laura.ponce@mail.com\nPhone number: 351 555 0143\nI'm a student and I'm from Córdoba. I'm in class 4.",
        },
      ],
      ex: [
        mc('___ old are you?', 'How', ['How', 'What', 'Who']),
        mc('___ is she? She\'s my sister.', 'Who', ['Who', 'What', 'Where']),
        mc("___'s your email?", 'What', ['What', 'Who', 'How']),
        mc('___ are you from?', 'Where', ['Where', 'When', 'How old']),
        mc("___'s the concert? On Tuesday.", 'When', ['When', 'Where', 'Who']),
        mc('A: How old are you? B: ___', "I'm 19.", ["I'm 19.", 'I have 19.', 'I have 19 years.'], 'La edad se dice con be.'),
        gap('How ___ you? Fine, thanks.', ['are']),
        gap('How old ___ your brother?', ['is']),
        gap('13 = ___', ['thirteen']),
        gap('30 = ___', ['thirty']),
        gap('19 = ___', ['nineteen']),
        gap('42 = ___', ['forty-two', 'forty two'], 'atención a forty: no lleva u'),
        gap('90 = ___', ['ninety']),
        gap('12 = ___', ['twelve']),
        order('How old is your teacher?', '¿Cuántos años tiene tu profesor?'),
        order('Where is your school?', '¿Dónde queda tu escuela?'),
        order("What's your phone number?", '¿Cuál es tu número de teléfono?'),
        tr('Tengo 26 años.', ["I'm 26", 'I am 26', "I'm twenty-six", 'I am twenty-six', "I'm 26 years old", 'I am 26 years old']),
        tr('¿Cuál es tu dirección?', ["What's your address", 'What is your address']),
        tr('¿Quién es él?', ["Who's he", 'Who is he']),
        tr('Nos vemos después.', ['See you later']),
        fix('I have 30 years.', ["I'm 30.", 'I am 30.', "I'm 30 years old."], 'La edad va con be.'),
        fix('Where you are from?', ['Where are you from?'], 'Verbo antes del sujeto.'),
        fix('What is you name?', ["What's your name?", 'What is your name?'], 'You = vos; your = tu.'),
        pick('thirteen', ['thirteen', 'thirty']),
        pick('fifty', ['fifteen', 'fifty']),
        pick('eighteen', ['eighteen', 'eighty']),
        pick('ninety', ['nineteen', 'ninety']),
        listen('How old is he?', '¿Cuántos años tiene?'),
        listen('This is my bus stop.', 'Esta es mi parada.'),
        speak("What's your phone number?"),
        speak("I'm fine, thanks. And you?"),
      ],
    }),
    lesson({
      id: 'RC1',
      kind: 'revise',
      title: 'Revise and Check 1 & 2',
      sb: [17, 18],
      bank: [{ label: 'Words and phrases to learn', page: 132 }],
      goals: [
        'Decir tu nombre y de dónde sos',
        'Preguntar de dónde son otras personas',
        'Deletrear tu nombre',
        'Contar de 0 a 100',
        'Pedir y dar datos personales',
        'Decir tu teléfono',
        'Usar el lenguaje del aula',
        'Registrarte en un hotel',
        'Reservar una mesa',
      ],
    }),
  ],
}
