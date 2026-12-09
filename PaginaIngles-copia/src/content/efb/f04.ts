import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file4: Unit = {
  id: 'f4',
  n: 4,
  title: 'File 4',
  theme: 'La familia y cómo describir cosas',
  lessons: [
    lesson({
      id: '4A',
      title: 'This is my family',
      sb: [25, 26],
      wb: [21, 22],
      bank: [
        { label: 'Grammar Bank 4A', page: 99 },
        { label: 'Vocabulary Bank: People and family', page: 121 },
        { label: 'Writing Bank 2: a post about a photo', page: 87 },
      ],
      goals: ['Hablar de tu familia', 'Usar my, your, his, her, its, our, their', "Usar el posesivo 's", 'Escribir un post sobre una foto'],
      grammar: [
        {
          id: 'possessive-adj',
          title: 'Adjetivos posesivos',
          summary: 'Van antes del sustantivo y no cambian en plural.',
          rules: [
            'I → my, you → your, he → his, she → her, it → its, we → our, they → their.',
            'His = de él; her = de ella. Depende del dueño, no de la cosa.',
            'Nunca tienen plural: our books, no «ours books».',
            "Its (de eso) no lleva apóstrofo. It's = it is.",
          ],
          tables: [
            {
              head: ['Pronombre', 'Posesivo', 'Ejemplo'],
              rows: [
                ['I', 'my', 'My name is Ana.'],
                ['you', 'your', 'Your name is Ben.'],
                ['he', 'his', 'His name is Marco.'],
                ['she', 'her', 'Her name is Clara.'],
                ['it', 'its', 'Its name is Toby.'],
                ['we', 'our', 'Our names are Luis and Selma.'],
                ['they', 'their', 'Their names are Pedro and Eva.'],
              ],
            },
          ],
          examples: [
            { en: 'Her brother is a doctor.', es: 'El hermano de ella es médico.' },
            { en: 'Their house is big.', es: 'La casa de ellos es grande.' },
          ],
          errors: [
            { bad: 'Maria and his brother.', good: 'Maria and her brother.', why: 'El dueño es Maria (ella): her.' },
            { bad: 'yours names', good: 'your names', why: 'Los posesivos no llevan s.' },
            { bad: "It's name is Luna.", good: 'Its name is Luna.', why: 'Sin apóstrofo: es posesivo.' },
          ],
        },
        {
          id: 'possessive-s',
          title: "Posesivo 's",
          summary: "En inglés no se dice «el auto de Jack»: se dice Jack's car.",
          rules: [
            "Dueño + 's + cosa: Jack's car, my sister's name.",
            "Sustantivo plural terminado en s: solo apóstrofo: my parents' house.",
            "'s puede significar is o posesivo: She's Emma (is) / Emma's mother (posesivo).",
            "Nombres que terminan en s: Carlos's, y se pronuncia /ɪz/.",
          ],
          examples: [
            { en: "This is Paula's bag.", es: 'Este es el bolso de Paula.' },
            { en: "My brother's wife is French.", es: 'La mujer de mi hermano es francesa.' },
            { en: "That's my parents' car.", es: 'Ese es el auto de mis padres.' },
          ],
          errors: [
            { bad: 'the car of Jack', good: "Jack's car", why: 'Con personas se usa \'s.' },
            { bad: 'my fathers name', good: "my father's name", why: 'Falta el apóstrofo.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Personas',
          words: words(`a boy|un chico|bɔɪ
a girl|una chica|ɡɜːl
a man|un hombre|mæn
a woman|una mujer|ˈwʊmən
men|hombres|men
women|mujeres|ˈwɪmɪn
a child|un/a niño/a|tʃaɪld
children|niños, hijos|ˈtʃɪldrən
a person|una persona|ˈpɜːsn
people|personas, gente|ˈpiːpl
friends|amigos|frendz`),
        },
        {
          title: 'Familia',
          words: words(`husband|marido|ˈhʌzbənd
wife|esposa|waɪf
mother|madre|ˈmʌðə
father|padre|ˈfɑːðə
parents|padres|ˈpeərənts
son|hijo|sʌn
daughter|hija|ˈdɔːtə
brother|hermano|ˈbrʌðə
sister|hermana|ˈsɪstə
grandfather|abuelo|ˈɡrænfɑːðə
grandmother|abuela|ˈɡrænmʌðə
grandparents|abuelos|ˈɡrænpeərənts
boyfriend|novio|ˈbɔɪfrend
girlfriend|novia|ˈɡɜːlfrend
partner|pareja|ˈpɑːtnə
Mum|mamá|mʌm
Dad|papá|dæd
a babysitter|un/a niñero/a|ˈbeɪbisɪtə`),
        },
      ],
      sounds: [
        { title: '/ʌ/ como en up', words: ['husband', 'Sunday', 'son', 'mother', 'brother'] },
        { title: '/æ/ como en cat', words: ['man', 'family', 'bag', 'thanks', 'that'] },
        { title: '/ə/ como en computer', note: 'Es el sonido más común del inglés y aparece en sílabas sin acento.', words: ['mother', 'sister', 'daughter', 'computer', 'children', 'woman'] },
      ],
      phrases: phrases(`Come in.|Pasá.
Be good.|Pórtense bien.
Let's order pizza.|Pidamos pizza.
in my phone|en mi celular
on the table|sobre la mesa
What a lovely card!|¡Qué linda tarjeta!
Can I see?|¿Puedo ver?`),
      dialogues: [
        {
          title: 'La foto de familia',
          lines: [
            { who: 'Mica', en: "Who's that?", es: '¿Quién es?' },
            { who: 'Javi', en: "That's my sister. Her name's Lola.", es: 'Es mi hermana. Se llama Lola.' },
            { who: 'Mica', en: 'And who are those children?', es: '¿Y quiénes son esos chicos?' },
            { who: 'Javi', en: "They're Lola's children. Their names are Ian and Mora.", es: 'Son los hijos de Lola. Se llaman Ian y Mora.' },
            { who: 'Mica', en: 'Is that man her husband?', es: '¿Ese hombre es su marido?' },
            { who: 'Javi', en: "No, he's my brother. His name's Nacho.", es: 'No, es mi hermano. Se llama Nacho.' },
          ],
          questions: [
            { q: 'Who is Mora?', a: "Lola's daughter", o: ["Javi's sister", "Lola's daughter", "Javi's wife"] },
            { q: "Who is Nacho?", a: "Javi's brother", o: ["Lola's husband", "Javi's brother", "Javi's father"] },
          ],
        },
      ],
      speaking: ["Who's in your family?", "What's your mother's name?", 'Do you have brothers or sisters? How old are they?', 'Describe a photo of your family.'],
      writing: [
        {
          id: 'w-family',
          title: 'Un post sobre una foto de tu familia',
          kind: 'post',
          prompt: 'Imaginá que publicás una foto de tu familia. Decí quién sos, de dónde sos, quién aparece, cómo se llaman y una pregunta final para tus seguidores.',
          min: 40,
          max: 60,
          must: ['Punto final en cada oración', 'Comas para separar nombres', "Apóstrofo en I'm y en el posesivo 's", 'Un signo de pregunta al final'],
          model: "My name is Nadia and I'm from Mendoza in Argentina. This is a photo of my family. I have a brother, Santi, and a sister, Paula. My father's name is Hugo and my mother's name is Inés. We have a cat. Its name is Pelusa. Do you like my photo?",
        },
      ],
      ex: [
        mc("I'm Julia. ___ name is Julia.", 'My', ['My', 'Me', 'I']),
        mc('Tom is with ___ wife.', 'his', ['his', 'her', 'their'], 'El dueño es Tom: his.'),
        mc('Ana is with ___ husband.', 'her', ['her', 'his', 'she']),
        mc('We love ___ house.', 'our', ['our', 'we', 'us']),
        mc('They are with ___ children.', 'their', ['their', 'there', 'they']),
        mc('The cat is black. ___ eyes are green.', 'Its', ['Its', "It's", 'His']),
        mc("Mother + father = …", 'parents', ['parents', 'relatives', 'fathers']),
        mc("Choose the correct sentence:", "This is Sara's car.", ["This is Sara's car.", 'This is the car of Sara.', 'This is Saras car.']),
        gap("___ name is Ian. (he)", ['His']),
        gap("___ name is Rosa. (she)", ['Her']),
        gap('Are these ___ keys? (you)', ['your']),
        gap("Lucía is Pablo's sister. Pablo is Lucía's ___.", ['brother']),
        gap("Mark is Ana's husband. Ana is Mark's ___.", ['wife']),
        gap("Jim is Sue's son. Sue is Jim's ___.", ['mother']),
        gap('a child → two ___', ['children'], 'plural irregular'),
        gap('a person → five ___', ['people'], 'plural irregular'),
        gap('a woman → two ___', ['women'], 'plural irregular'),
        order("My sister's name is Julia.", 'Mi hermana se llama Julia.'),
        order('Their children are at school.', 'Sus hijos están en la escuela.'),
        order("Is that your brother's car?", '¿Ese es el auto de tu hermano?'),
        tr('Este es mi marido.', ['This is my husband']),
        tr('El nombre de ella es Ana.', ["Her name's Ana", 'Her name is Ana']),
        tr('La hija de Marta es médica.', ["Marta's daughter is a doctor"]),
        tr('Pidamos pizza.', ["Let's order pizza"]),
        fix('Laura and his son are here.', ['Laura and her son are here.'], 'Laura es ella: her.'),
        fix('This is the car of my father.', ["This is my father's car."], "Con personas: 's."),
        fix('Whats your sisters name?', ["What's your sister's name?"], 'Faltan los apóstrofos.'),
        fix('They are ours children.', ['They are our children.', "They're our children."], 'Sin s.'),
        pick('daughter', ['daughter', 'doctor', 'dollar']),
        pick('son', ['son', 'sun', 'sunny']),
        listen("Who's Selma? She's my boyfriend's sister.", '¿Quién es Selma? Es la hermana de mi novio.'),
        listen('I have a big family.', 'Tengo una familia grande.'),
        speak('Is Justin your husband?'),
        speak("No, he's my brother."),
      ],
    }),
    lesson({
      id: '4B',
      title: 'The right car for me',
      sb: [27, 28],
      wb: [23, 24],
      bank: [
        { label: 'Grammar Bank 4B', page: 99 },
        { label: 'Vocabulary Bank: Adjectives', page: 122 },
      ],
      goals: ['Describir con colores y adjetivos', 'Poner el adjetivo en el lugar correcto', 'Usar very', 'Decir opiniones y preferencias'],
      grammar: [
        {
          id: 'adjectives',
          title: 'Adjetivos',
          summary: 'En inglés el adjetivo va antes del sustantivo y nunca cambia: ni plural ni femenino.',
          rules: [
            'Después de be: The car is fast.',
            'Antes del sustantivo: It\'s a fast car. (al revés que en español).',
            'Sin plural: old houses, no «olds houses».',
            'Sin género: He\'s tall. She\'s tall, too.',
            'Very va antes del adjetivo: very expensive.',
            'A + adjetivo con vocal: an old car; a + consonante: a new car.',
          ],
          tables: [
            {
              head: ['Español', 'Inglés'],
              rows: [
                ['un auto rápido', 'a fast car'],
                ['casas viejas', 'old houses'],
                ['una película muy larga', 'a very long film'],
              ],
            },
          ],
          examples: [
            { en: "It's a very expensive car.", es: 'Es un auto muy caro.' },
            { en: 'My glasses are new.', es: 'Mis anteojos son nuevos.' },
            { en: 'They are good photos.', es: 'Son buenas fotos.' },
          ],
          errors: [
            { bad: "It's a car beautiful.", good: "It's a beautiful car.", why: 'El adjetivo va antes del sustantivo.' },
            { bad: "They're goods cars.", good: "They're good cars.", why: 'Los adjetivos no llevan s.' },
            { bad: 'An Audi expensive is.', good: 'An Audi is expensive.', why: 'Después de be.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Colores',
          words: words(`black|negro|blæk
blue|azul|bluː
brown|marrón|braʊn
green|verde|ɡriːn
grey|gris|ɡreɪ
orange|naranja|ˈɒrɪndʒ
pink|rosa|pɪŋk
red|rojo|red
white|blanco|waɪt
yellow|amarillo|ˈjeləʊ`),
        },
        {
          title: 'Adjetivos comunes',
          words: words(`big|grande|bɪɡ
small|chico|smɔːl
old|viejo|əʊld
new|nuevo|njuː
fast|rápido|fɑːst
slow|lento|sləʊ
beautiful|hermoso|ˈbjuːtɪfl
ugly|feo|ˈʌɡli
cheap|barato|tʃiːp
expensive|caro|ɪkˈspensɪv
long|largo|lɒŋ
short|corto, bajo|ʃɔːt
clean|limpio|kliːn
dirty|sucio|ˈdɜːti
easy|fácil|ˈiːzi
difficult|difícil|ˈdɪfɪkəlt
good|bueno|ɡʊd
great|genial|ɡreɪt
fantastic|fantástico|fænˈtæstɪk
bad|malo|bæd
awful|horrible|ˈɔːfl
terrible|terrible|ˈterəbl`),
        },
        {
          title: 'Autos y más',
          words: words(`a sports car|un auto deportivo|ˈspɔːts kɑː
an electric car|un auto eléctrico|ɪˈlektrɪk kɑː
easy to park|fácil de estacionar|ˌiːzi tə ˈpɑːk
perfect|perfecto|ˈpɜːfɪkt
sir|señor|sɜː
madam|señora|ˈmædəm
a museum|un museo|mjuˈziːəm
a village|un pueblo|ˈvɪlɪdʒ
a motorbike|una moto|ˈməʊtəbaɪk
famous|famoso|ˈfeɪməs`),
        },
      ],
      sounds: [
        { title: '/ɑː/ como en car', words: ['fast', 'father', 'park', 'garden', 'are', 'car'] },
        { title: '/ɔː/ como en horse', words: ['short', 'sport', 'small', 'awful', 'horse'] },
        { title: 'Linking', note: 'Si una palabra termina en consonante y la siguiente empieza con vocal, se unen.', words: ['a big_umbrella', 'a short_email', 'brown_eggs', 'an_old man', 'an_orange coat', 'an_expensive watch'] },
      ],
      phrases: phrases(`in my opinion|en mi opinión
Is the car for you?|¿El auto es para vos?
I prefer that red car.|Prefiero ese auto rojo.
I love it!|¡Me encanta!
Come with me.|Vení conmigo.
Me too.|Yo también.`),
      dialogues: [
        {
          title: 'En la concesionaria',
          lines: [
            { who: 'Seller', en: 'What about this white car? It\'s small and easy to park.', es: '¿Qué tal este auto blanco? Es chico y fácil de estacionar.' },
            { who: 'Rocío', en: "It's nice, but it's very slow.", es: 'Es lindo, pero muy lento.' },
            { who: 'Seller', en: 'And this green car? It\'s electric.', es: '¿Y este verde? Es eléctrico.' },
            { who: 'Rocío', en: "I prefer that red car. It's beautiful!", es: 'Prefiero ese rojo. ¡Es hermoso!' },
            { who: 'Seller', en: "That's a sports car. It's very expensive.", es: 'Es deportivo. Es muy caro.' },
          ],
          questions: [{ q: 'Which car does Rocío prefer?', a: 'The red one', o: ['The white one', 'The green one', 'The red one'] }],
        },
      ],
      speaking: ['Describe your car or your family\'s car.', 'Do you prefer big or small cities? Why?', 'Do you prefer old or new houses?', 'What colour is your bag?'],
      ex: [
        mc('Choose the correct sentence:', "It's a fast car.", ["It's a fast car.", "It's a car fast.", "It's fast a car."]),
        mc('Choose the correct sentence:', 'They are old houses.', ['They are old houses.', 'They are olds houses.', 'They are houses olds.']),
        mc('The opposite of cheap is…', 'expensive', ['expensive', 'easy', 'ugly']),
        mc('The opposite of dirty is…', 'clean', ['clean', 'long', 'new']),
        mc('The opposite of difficult is…', 'easy', ['easy', 'slow', 'fast']),
        mc('The opposite of short is…', 'long', ['long', 'big', 'old']),
        mc('A very bad film is…', 'awful', ['awful', 'great', 'cheap']),
        gap("It's ___ old car.", ['an'], 'a / an'),
        gap('new ≠ ___', ['old']),
        gap('big ≠ ___', ['small']),
        gap('fast ≠ ___', ['slow']),
        gap('beautiful ≠ ___', ['ugly']),
        gap("It's a ___ good film.", ['very'], 'muy'),
        order("It's a very expensive watch.", 'Es un reloj muy caro.'),
        order('They are good photos.', 'Son buenas fotos.'),
        order('My car is small and green.', 'Mi auto es chico y verde.'),
        order("That's a beautiful red car.", 'Ese es un hermoso auto rojo.'),
        tr('Es una casa grande.', ["It's a big house", 'It is a big house']),
        tr('Son libros viejos.', ["They're old books", 'They are old books']),
        tr('En mi opinión, es muy caro.', ["In my opinion, it's very expensive", 'In my opinion it is very expensive']),
        tr('Yo también.', ['Me too']),
        fix('She has a bag blue.', ['She has a blue bag.'], 'Adjetivo antes del sustantivo.'),
        fix('They are expensives cars.', ['They are expensive cars.', "They're expensive cars."], 'Sin plural en el adjetivo.'),
        fix('It is a old phone.', ['It is an old phone.', "It's an old phone."], 'An antes de vocal.'),
        pick('short', ['short', 'shirt', 'sport']),
        pick('car', ['car', 'core', 'cat']),
        pick('an old man', ['an old man', 'a cold man']),
        listen('a big umbrella', 'un paraguas grande'),
        listen('an expensive watch', 'un reloj caro'),
        speak("It's small and it's green."),
        speak('I prefer big cities.'),
      ],
    }),
    lesson({
      id: 'RC2',
      kind: 'revise',
      title: 'Revise and Check 3 & 4',
      sb: [29, 30],
      bank: [{ label: 'Words and phrases to learn', page: 132 }],
      goals: [
        'Decir qué tenés en tu bolso',
        'Hablar de cosas con this, that, these y those',
        'Decir quién es tu familia',
        'Presentar a alguien',
        'Describir autos',
        'Pedir cosas en un café o negocio',
        'Preguntar precios',
      ],
    }),
  ],
}
