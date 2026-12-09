import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file7: Unit = {
  id: 'f7',
  n: 7,
  title: 'File 7',
  theme: 'Tiempo libre, cine y fechas',
  lessons: [
    lesson({
      id: '7A',
      title: 'At the weekend',
      sb: [43, 44],
      wb: [35, 36],
      bank: [
        { label: 'Grammar Bank 7A', page: 105 },
        { label: 'Vocabulary Bank: Common verb phrases 2', page: 127 },
      ],
      goals: ['Hablar del tiempo libre', 'Ordenar preguntas con be y con do', 'Preguntar sobre el fin de semana', 'Contar tu rutina de fin de semana'],
      grammar: [
        {
          id: 'question-order',
          title: 'Orden de palabras en preguntas',
          summary: 'Primero decidí si el verbo es be o cualquier otro. Con be, se invierte. Con los demás verbos, se agrega do o does.',
          rules: [
            'Con be: Verbo + Sujeto: Are you tired? Where are you from?',
            'Con otros verbos, ASI: Auxiliar + Sujeto + Infinitivo: Do you go out?',
            'Con palabra interrogativa, QuASI: Where do you go?',
            'Con he/she/it el auxiliar es does: What does your sister do?',
            'Las preposiciones suelen ir al final: Who does she live with?',
            'Palabras compuestas: What time, What music, How old, How often.',
          ],
          tables: [
            {
              head: ['Pregunta', 'Auxiliar / Verbo', 'Sujeto', 'Resto'],
              rows: [
                ['', 'Are', 'you', 'tired?'],
                ['Where', 'are', 'you', 'from?'],
                ['', 'Do', 'you', 'go out on Fridays?'],
                ['What music', 'do', 'you', 'like?'],
                ['When', 'does', 'Jane', 'go to the gym?'],
              ],
            },
          ],
          examples: [
            { en: 'What do you do at the weekend?', es: '¿Qué hacés el fin de semana?' },
            { en: 'Who does she live with?', es: '¿Con quién vive?' },
            { en: 'Is your brother at home?', es: '¿Tu hermano está en casa?' },
          ],
          errors: [
            { bad: 'Where you go on Saturday?', good: 'Where do you go on Saturday?', why: 'Falta el auxiliar.' },
            { bad: 'Do you are tired?', good: 'Are you tired?', why: 'Be no se usa con do.' },
            { bad: 'With who does she live?', good: 'Who does she live with?', why: 'La preposición va al final.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Free time',
          words: words(`go out|salir (de noche)|ˌɡəʊ ˈaʊt
play computer games|jugar videojuegos|ˌpleɪ kəmˈpjuːtə ɡeɪmz
do sport|hacer deporte|ˌduː ˈspɔːt
do exercise|hacer ejercicio|ˌduː ˈeksəsaɪz
go to the beach|ir a la playa|ˌɡəʊ tə ðə ˈbiːtʃ
stay at home|quedarse en casa|ˌsteɪ ət ˈhəʊm
play tennis|jugar al tenis|ˌpleɪ ˈtenɪs
go for a walk|salir a caminar|ˌɡəʊ fər ə ˈwɔːk
play the piano|tocar el piano|ˌpleɪ ðə piˈænəʊ
swim|nadar|swɪm
meet friends|encontrarse con amigos|ˌmiːt ˈfrendz
relax|relajarse|rɪˈlæks
travel|viajar|ˈtrævl
go to the cinema|ir al cine|ˌɡəʊ tə ðə ˈsɪnəmə`),
        },
        {
          title: 'Más palabras',
          words: words(`per cent|por ciento|pə ˈsent
fun|divertido|fʌn
exciting|emocionante|ɪkˈsaɪtɪŋ
a football fan|un/a hincha de fútbol|ˈfʊtbɔːl fæn
more or less|más o menos|ˌmɔːr ɔː ˈles
except|excepto|ɪkˈsept
definitely|sin duda|ˈdefɪnətli
a hairdresser|un/a peluquero/a|ˈheədresə`),
        },
      ],
      sounds: [
        { title: '/w/', words: ['why', 'what', 'when', 'walk', 'watch', 'always'] },
        { title: '/h/', note: 'Who suena /huː/ aunque empiece con w.', words: ['how', 'home', 'husband', 'holiday', 'who'] },
        { title: '/eə/ como en chair', words: ['hairdresser', 'where', 'there', 'their'] },
        { title: '/aʊ/ como en owl', words: ['now', 'town', 'out', 'mountains'] },
      ],
      phrases: phrases(`do the same thing|hacer lo mismo
It depends.|Depende.
What do you do at the weekend?|¿Qué hacés el fin de semana?
How do you relax?|¿Cómo te relajás?`),
      dialogues: [
        {
          title: 'El fin de semana',
          lines: [
            { who: 'Juli', en: 'What do you do at the weekend?', es: '¿Qué hacés el fin de semana?' },
            { who: 'Ale', en: 'It depends. On Saturday I usually play tennis.', es: 'Depende. El sábado suelo jugar al tenis.' },
            { who: 'Juli', en: 'Do you go out on Saturday night?', es: '¿Salís el sábado a la noche?' },
            { who: 'Ale', en: 'Yes, I do. I meet friends in a bar. And you?', es: 'Sí. Me encuentro con amigos en un bar. ¿Y vos?' },
            { who: 'Juli', en: 'I stay at home and watch TV!', es: '¡Yo me quedo en casa y miro tele!' },
          ],
          questions: [{ q: 'What does Ale do on Saturday night?', a: 'He meets friends.', o: ['He plays tennis.', 'He meets friends.', 'He watches TV.'] }],
        },
      ],
      speaking: ['Do you go out on Friday or Saturday night? Where do you go?', 'Do you go shopping on Saturday?', 'How do you relax at the weekend?', "What's your favourite part of the weekend?", 'What time do you go to bed on Sunday?'],
      ex: [
        mc('___ you tired?', 'Are', ['Are', 'Do', 'Does']),
        mc('___ you go to the gym?', 'Do', ['Do', 'Are', 'Is']),
        mc('Where ___ your parents live?', 'do', ['do', 'are', 'does']),
        mc('What time ___ the film start?', 'does', ['does', 'do', 'is']),
        mc('How old ___ your teacher?', 'is', ['is', 'does', 'do']),
        mc('Who does she live ___?', 'with', ['with', 'to', 'for']),
        gap('___ football your favourite sport?', ['Is']),
        gap('How ___ you relax at weekends?', ['do']),
        gap('What films ___ on TV this weekend?', ['are']),
        gap('___ your son play computer games?', ['Does']),
        gap('I go ___ on Friday night.', ['out'], 'salir'),
        gap("I don't go out. I stay at ___.", ['home']),
        gap('We go for a ___ in the park.', ['walk']),
        gap('I ___ the piano.', ['play']),
        gap('She ___ sport at the gym.', ['does']),
        order('What time does your wife finish work?', '¿A qué hora termina de trabajar tu esposa?'),
        order('Do you do the same thing every weekend?', '¿Hacés lo mismo todos los fines de semana?'),
        order('Are you tired on Sunday evening?', '¿Estás cansado el domingo a la noche?'),
        order('What do you usually do on Saturday?', '¿Qué hacés normalmente los sábados?'),
        tr('¿Qué hacés el fin de semana?', ['What do you do at the weekend']),
        tr('¿Dónde vive tu hermano?', ['Where does your brother live']),
        tr('Depende.', ['It depends']),
        tr('Me quedo en casa.', ['I stay at home']),
        fix('What you do on Sunday?', ['What do you do on Sunday?'], 'Falta do.'),
        fix('Does you like tennis?', ['Do you like tennis?'], 'Con you: do.'),
        fix('Do she play tennis?', ['Does she play tennis?'], 'Con she: does.'),
        fix('Where is your sister live?', ['Where does your sister live?'], 'Con live: does.'),
        pick('where', ['where', 'were', 'wear out']),
        pick('who', ['who', 'how', 'why']),
        listen('How do you relax?', '¿Cómo te relajás?'),
        listen('I go to the mountains near my town.', 'Voy a las montañas cerca de mi pueblo.'),
        speak('What do you do at the weekend?'),
        speak("Who's Henry? He's my husband."),
      ],
    }),
    lesson({
      id: '7B',
      title: 'Lights, camera, action!',
      sb: [45, 46],
      wb: [37, 38],
      bank: [{ label: 'Grammar Bank 7B', page: 105 }],
      goals: ['Dar órdenes con imperativos', 'Usar pronombres objeto', 'Hablar de películas y actores', 'Decir qué te gusta y qué no'],
      grammar: [
        {
          id: 'imperatives',
          title: 'Imperativos',
          summary: 'Usamos el verbo base sin sujeto. Sirve para instrucciones y órdenes, y es igual en singular y plural.',
          rules: [
            'Afirmativo: Come here! Open your books.',
            "Negativo: Don't + verbo: Don't talk. Don't be late.",
            'Please suaviza: Sit down, please.',
          ],
          examples: [
            { en: 'Listen to me!', es: '¡Escuchame!' },
            { en: "Don't worry.", es: 'No te preocupes.' },
            { en: "Don't be late.", es: 'No llegues tarde.' },
          ],
          errors: [
            { bad: 'No talk!', good: "Don't talk!", why: "El negativo es don't." },
            { bad: 'Not be late.', good: "Don't be late.", why: "Con be también va don't." },
          ],
        },
        {
          id: 'object-pronouns',
          title: 'Pronombres objeto: me, him, her…',
          summary: 'Van después del verbo o de una preposición.',
          rules: [
            'I → me, you → you, he → him, she → her, it → it, we → us, they → them.',
            'Después de verbo: I love you. I see him every week.',
            'Después de preposición: Listen to me. Come with us.',
            'Her sirve como posesivo y como objeto.',
            'Them sirve para personas y para cosas.',
          ],
          tables: [
            {
              head: ['Sujeto', 'Objeto', 'Ejemplo'],
              rows: [
                ['I', 'me', 'Listen to me!'],
                ['you', 'you', 'I love you.'],
                ['he', 'him', 'I see him every week.'],
                ['she', 'her', "Don't talk to her."],
                ['it', 'it', 'I want it.'],
                ['we', 'us', "They don't speak to us."],
                ['they', 'them', 'I want to read them.'],
              ],
            },
          ],
          examples: [
            { en: 'Do you like her? Yes, I like her a lot.', es: '¿Te gusta ella? Sí, mucho.' },
            { en: "They're good books. I love them.", es: 'Son buenos libros. Me encantan.' },
          ],
          errors: [
            { bad: 'I love she.', good: 'I love her.', why: 'Después del verbo va el pronombre objeto.' },
            { bad: 'Listen to I.', good: 'Listen to me.', why: 'Después de preposición, objeto.' },
            { bad: 'I like it the film.', good: 'I like the film.', why: 'No se repite el objeto.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Kinds of film',
          words: words(`action films|películas de acción|ˈækʃn fɪlmz
animations|películas animadas|ˌænɪˈmeɪʃnz
comedies|comedias|ˈkɒmədiz
dramas|dramas|ˈdrɑːməz
horror films|películas de terror|ˈhɒrə fɪlmz
science fiction films|películas de ciencia ficción|ˌsaɪəns ˈfɪkʃn fɪlmz
westerns|películas del oeste|ˈwestənz`),
        },
        {
          title: 'Cine',
          words: words(`a film director|un/a director/a de cine|ˈfɪlm dəˌrektə
an actor|un/a actor/actriz|ˈæktə
a scene|una escena|siːn
nothing|nada|ˈnʌθɪŋ
next to|al lado de|ˈnekst tə`),
        },
      ],
      sounds: [
        { title: 'Ritmo de la oración', note: 'Los pronombres objeto casi no se acentúan: la fuerza va en el verbo.', words: ['I love you.', 'Do you like him?', 'I like them.'] },
      ],
      phrases: phrases(`Be quiet.|Silencio.
Don't cry.|No llores.
Don't move.|No te muevas.
Don't say anything.|No digas nada.
I don't remember.|No me acuerdo.
What about?|¿Sobre qué?`),
      dialogues: [
        {
          title: 'En el rodaje',
          lines: [
            { who: 'Director', en: 'Be quiet, please. Lights, camera, action!', es: 'Silencio, por favor. ¡Luces, cámara, acción!' },
            { who: 'Sam', en: 'Listen to me. I love you. Do you love me?', es: 'Escuchame. Te amo. ¿Me amás?' },
            { who: 'Luz', en: "I don't know. I need time. Don't talk to me now.", es: 'No sé. Necesito tiempo. No me hables ahora.' },
            { who: 'Director', en: 'Cut! Great! I like it.', es: '¡Corten! ¡Genial! Me gusta.' },
          ],
          questions: [{ q: 'What does Luz need?', a: 'Time', o: ['Time', 'A film', 'A director'] }],
        },
      ],
      speaking: ['What kinds of film do you like?', 'Do you like horror films? Why?', 'Who is your favourite actor? Do you like him or her a lot?', 'Give three instructions to a person in your class.'],
      ex: [
        mc('___ late for class.', "Don't be", ["Don't be", 'No be', 'Not be']),
        mc('I like Sara, but she doesn\'t like ___.', 'me', ['me', 'I', 'my']),
        mc('My parents are nice. I love ___.', 'them', ['them', 'they', 'their']),
        mc("Lionel Messi? I think ___ fantastic. I really like ___.", "he's / him", ["he's / him", 'him / he', 'his / him']),
        mc('Is this your coat? I love ___!', 'it', ['it', 'him', 'them']),
        mc('Listen to ___, please.', 'us', ['us', 'we', 'our']),
        mc('A film that makes you laugh is…', 'a comedy', ['a comedy', 'a western', 'a drama']),
        mc('A film with monsters that frightens you is…', 'a horror film', ['a horror film', 'an animation', 'a comedy']),
        gap('___ the window, please. It\'s hot.', ['Open'], 'abrir'),
        gap("___ worry!", ["Don't", 'Do not']),
        gap('I see ___ every day. (he)', ['him']),
        gap('Can you help ___? (we)', ['us']),
        gap("She's a great singer. I like ___.", ['her']),
        gap('I have a bike but I never use ___.', ['it']),
        gap('Come with ___! (I)', ['me']),
        order('Please sit down and listen to me.', 'Por favor sentate y escuchame.'),
        order("Don't talk to her.", 'No le hables.'),
        order('I really like them.', 'Me gustan mucho.'),
        tr('No te preocupes.', ["Don't worry"]),
        tr('Escuchame.', ['Listen to me']),
        tr('Lo veo todas las semanas.', ['I see him every week']),
        tr('No me acuerdo.', ["I don't remember"]),
        tr('Prefiero los dramas.', ['I prefer dramas']),
        fix('No go there!', ["Don't go there!"], "Negativo con don't."),
        fix('I love he.', ['I love him.'], 'Objeto: him.'),
        fix('Come with we.', ['Come with us.'], 'Objeto: us.'),
        fix('They speak to I.', ['They speak to me.'], 'Objeto: me.'),
        pick('him', ['him', 'he', 'her']),
        pick('them', ['them', 'then', 'they']),
        listen('Do you like horror films?', '¿Te gustan las películas de terror?'),
        listen("No, I don't like them. I prefer dramas.", 'No, no me gustan. Prefiero los dramas.'),
        speak('Yes, I like him a lot. I think he\'s great.'),
        speak("Don't say anything."),
      ],
    }),
    lesson({
      id: 'PE4',
      kind: 'practical',
      title: "What's the date?",
      sb: [47, 48],
      wb: [39, 40],
      bank: [{ label: 'Vocabulary Bank: Months and ordinal numbers', page: 128 }],
      goals: ['Decir los meses', 'Usar números ordinales', 'Decir la fecha', 'Hablar por teléfono'],
      grammar: [
        {
          id: 'dates',
          title: 'Ordinales y fechas',
          summary: 'En inglés las fechas se dicen con ordinales, y hay una diferencia entre cómo se escriben y cómo se dicen.',
          rules: [
            'Ordinales: 1st first, 2nd second, 3rd third; desde 4th se agrega -th.',
            'Irregulares: fifth, eighth, ninth, twelfth, twentieth, thirtieth.',
            'Se escribe 1st April o 1 April. Se dice the first of April.',
            'En británico: día/mes (23/3); en EE. UU.: mes/día.',
            'Los meses y los días van con mayúscula.',
            'On + fecha: on the 2nd of June. In + mes: in June.',
          ],
          tables: [
            {
              head: ['Se escribe', 'Se dice'],
              rows: [
                ['1st April', 'the first of April'],
                ['2nd June', 'the second of June'],
                ['23rd March', 'the twenty-third of March'],
                ['4th May', 'the fourth of May'],
                ['20th July', 'the twentieth of July'],
              ],
            },
          ],
          examples: [
            { en: 'My birthday is on the 9th of October.', es: 'Mi cumpleaños es el 9 de octubre.' },
            { en: "What's the date today? It's the 5th of November.", es: '¿Qué fecha es hoy? Es 5 de noviembre.' },
          ],
          errors: [
            { bad: 'the five of May', good: 'the fifth of May', why: 'Las fechas van con ordinales.' },
            { bad: 'in the 3rd of May', good: 'on the 3rd of May', why: 'Con fecha exacta: on.' },
            { bad: 'january', good: 'January', why: 'Mayúscula.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Months',
          words: words(`January|enero|ˈdʒænjuəri
February|febrero|ˈfebruəri
March|marzo|mɑːtʃ
April|abril|ˈeɪprəl
May|mayo|meɪ
June|junio|dʒuːn
July|julio|dʒuˈlaɪ
August|agosto|ˈɔːɡəst
September|septiembre|sepˈtembə
October|octubre|ɒkˈtəʊbə
November|noviembre|nəʊˈvembə
December|diciembre|dɪˈsembə`),
        },
        {
          title: 'Ordinal numbers',
          words: words(`first|primero|fɜːst
second|segundo|ˈsekənd
third|tercero|θɜːd
fourth|cuarto|fɔːθ
fifth|quinto|fɪfθ
sixth|sexto|sɪksθ
seventh|séptimo|ˈsevnθ
eighth|octavo|eɪtθ
ninth|noveno|naɪnθ
tenth|décimo|tenθ
eleventh|undécimo|ɪˈlevnθ
twelfth|duodécimo|twelfθ
thirteenth|decimotercero|ˌθɜːˈtiːnθ
twentieth|vigésimo|ˈtwentiəθ
twenty-first|vigésimo primero|ˌtwenti ˈfɜːst
thirtieth|trigésimo|ˈθɜːtiəθ
thirty-first|trigésimo primero|ˌθɜːti ˈfɜːst`),
        },
        {
          title: 'Fechas especiales',
          words: words(`Christmas Day|Navidad|ˌkrɪsməs ˈdeɪ
New Year's Day|Año Nuevo|ˌnjuː jɪəz ˈdeɪ
Halloween|Halloween|ˌhæləʊˈiːn
Valentine's Day|San Valentín|ˈvæləntaɪnz deɪ
Thanksgiving|Acción de Gracias|ˌθæŋksˈɡɪvɪŋ
birthday|cumpleaños|ˈbɜːθdeɪ`),
        },
      ],
      sounds: [
        { title: '/θ/ como en thumb', note: 'Lengua entre los dientes, sin vibración. No es t ni s.', words: ['three', 'Thursday', 'third', 'seventh', 'ninth', 'thumb'] },
      ],
      phrases: phrases(`What's the date today?|¿Qué fecha es hoy?
When's your birthday?|¿Cuándo es tu cumpleaños?
Are you sure?|¿Estás seguro/a?
Isn't it the 1st?|¿No es el 1.º?
It's my dad's birthday.|Es el cumpleaños de mi papá.
This is for you.|Esto es para vos.
Happy Birthday!|¡Feliz cumpleaños!
Is that Jennifer?|¿Hablo con Jennifer?
Yes. Who's that?|Sí. ¿Quién habla?
We need to talk about your trip.|Tenemos que hablar de tu viaje.
Of course!|¡Por supuesto!
Call me on Monday at work.|Llamame el lunes al trabajo.
Talk to you on Tuesday.|Hablamos el martes.`),
      dialogues: [
        {
          title: 'Por teléfono',
          lines: [
            { who: 'Sergio', en: 'Hello. Is that Marina?', es: 'Hola. ¿Hablo con Marina?' },
            { who: 'Marina', en: "Yes. Who's that?", es: 'Sí. ¿Quién habla?' },
            { who: 'Sergio', en: "It's Sergio. When's your exam? Is it the 12th of March?", es: 'Soy Sergio. ¿Cuándo es tu examen? ¿Es el 12 de marzo?' },
            { who: 'Marina', en: "No, it's the 22nd.", es: 'No, es el 22.' },
            { who: 'Sergio', en: 'Are you sure?', es: '¿Estás segura?' },
            { who: 'Marina', en: 'Definitely. Call me on Monday.', es: 'Sin duda. Llamame el lunes.' },
          ],
          questions: [{ q: 'When is the exam?', a: '22nd March', o: ['12th March', '22nd March', '20th March'] }],
        },
      ],
      speaking: ["What's the date today?", "When's your birthday?", 'Say three important dates in Argentina.', 'Say the birthdays of two people in your family.'],
      ex: [
        mc('The second month of the year is…', 'February', ['February', 'March', 'January']),
        mc('The eighth month of the year is…', 'August', ['August', 'July', 'October']),
        mc('3rd is…', 'third', ['third', 'three', 'thirty']),
        mc('12th is…', 'twelfth', ['twelfth', 'twelveth', 'twelve']),
        mc('You say 4/5 (British) as…', 'the fourth of May', ['the fourth of May', 'the fifth of April', 'four five']),
        mc('My birthday is ___ June.', 'in', ['in', 'on', 'at']),
        mc('My birthday is ___ the 3rd of June.', 'on', ['on', 'in', 'at']),
        gap('1st = ___', ['first']),
        gap('2nd = ___', ['second']),
        gap('5th = ___', ['fifth']),
        gap('8th = ___', ['eighth']),
        gap('9th = ___', ['ninth']),
        gap('20th = ___', ['twentieth']),
        gap('January, February, ___', ['March']),
        gap('October, November, ___', ['December']),
        gap("What's the ___ today?", ['date']),
        order('When is your birthday?', '¿Cuándo es tu cumpleaños?'),
        order("It's the twenty-third of March.", 'Es el 23 de marzo.'),
        order('Call me on Monday at work.', 'Llamame el lunes al trabajo.'),
        tr('¿Qué fecha es hoy?', ["What's the date today", 'What is the date today']),
        tr('Mi cumpleaños es el 10 de julio.', ['My birthday is on the 10th of July', 'My birthday is on the tenth of July', "My birthday's on the 10th of July"]),
        tr('¿Estás seguro?', ['Are you sure']),
        tr('Esto es para vos.', ['This is for you']),
        fix('Is the fifth of May.', ["It's the fifth of May.", 'It is the fifth of May.'], 'Falta it.'),
        fix('My birthday is in the 8th of April.', ['My birthday is on the 8th of April.'], 'Fecha exacta: on.'),
        fix('It is the three of June.', ['It is the third of June.', "It's the third of June."], 'Ordinal.'),
        pick('the thirteenth', ['the thirteenth', 'the thirtieth', 'the third']),
        pick('the thirtieth', ['the thirteenth', 'the thirtieth', 'the third']),
        pick('January', ['January', 'June', 'July']),
        listen('Is that Jennifer?', '¿Hablo con Jennifer?'),
        listen('the twenty-second of September', 'el 22 de septiembre'),
        speak('His third birthday is on the fifth.'),
        speak("It's Thursday the thirteenth."),
      ],
    }),
  ],
}
