import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file3: Unit = {
  id: 'f3',
  n: 3,
  title: 'File 3',
  theme: 'Cosas, compras y comida rápida',
  lessons: [
    lesson({
      id: '3A',
      title: "Where's my phone?",
      sb: [19, 20],
      wb: [15, 16],
      bank: [
        { label: 'Grammar Bank 3A', page: 97 },
        { label: 'Vocabulary Bank: Small things', page: 120 },
      ],
      goals: ['Nombrar objetos cotidianos', 'Usar a / an', 'Formar plurales', 'Decir qué tenés en tu bolso'],
      grammar: [
        {
          id: 'a-an-plurals',
          title: 'Sustantivos singulares y plurales, a / an, the',
          summary: 'En singular, un sustantivo contable necesita a o an. En plural, no lleva artículo.',
          rules: [
            'A antes de sonido consonante: a bag, a key. An antes de sonido vocal: an umbrella, an ID card.',
            'Regla general del plural: +s (bags, keys, holidays).',
            'Después de ch, sh, s, ss, x: +es (watches, classes, boxes). Se pronuncia /ɪz/.',
            'Consonante + y → -ies: country → countries, city → cities.',
            'Irregulares: man → men, woman → women, child → children, person → people.',
            'The se usa para singular y plural: the door, the windows.',
            'Preguntas: What is it? (no «What\'s it?») / What are they?',
          ],
          tables: [
            {
              head: ['Singular', 'Plural', 'Regla'],
              rows: [
                ['a bag', 'bags', '+ s'],
                ['a holiday', 'holidays', 'vocal + y: + s'],
                ['a class', 'classes /ɪz/', 'ch, sh, s, ss, x: + es'],
                ['a country', 'countries', 'consonante + y: -ies'],
              ],
            },
          ],
          examples: [
            { en: "What is it? It's an umbrella.", es: '¿Qué es? Es un paraguas.' },
            { en: "What are they? They're keys.", es: '¿Qué son? Son llaves.' },
            { en: 'Open the door.', es: 'Abrí la puerta.' },
          ],
          errors: [
            { bad: "It's umbrella.", good: "It's an umbrella.", why: 'En singular el artículo es obligatorio.' },
            { bad: "They're a keys.", good: "They're keys.", why: 'En plural no se usa a/an.' },
            { bad: 'an university', good: 'a university', why: 'Importa el sonido: university empieza con /j/.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Cosas chicas',
          words: words(`a phone|un celular|fəʊn
a watch|un reloj|wɒtʃ
a tablet|una tablet|ˈtæblət
a bag|un bolso|bæɡ
a wallet|una billetera|ˈwɒlɪt
a purse|un monedero|pɜːs
a pencil|un lápiz|ˈpensl
a notebook|un cuaderno|ˈnəʊtbʊk
glasses|anteojos|ˈɡlɑːsɪz
sunglasses|anteojos de sol|ˈsʌnɡlɑːsɪz
a photo|una foto|ˈfəʊtəʊ
an ID card|un documento de identidad|ˌaɪ ˈdiː kɑːd
a passport|un pasaporte|ˈpɑːspɔːt
a camera|una cámara|ˈkæmərə
a bank card|una tarjeta bancaria|ˈbæŋk kɑːd
a charger|un cargador|ˈtʃɑːdʒə
a key|una llave|kiː
an umbrella|un paraguas|ʌmˈbrelə
a book|un libro|bʊk`),
        },
      ],
      sounds: [
        { title: '/z/ como en zebra', words: ['zero', 'Brazil', 'is', "he's", 'zebra'] },
        { title: 'Plurales con /z/', words: ['bags', 'phones', 'keys', 'pens'] },
        { title: 'Plurales con /s/', words: ['books', 'coats', 'passports', 'tablets'] },
        { title: 'Plurales con /ɪz/', note: 'Agregan una sílaba.', words: ['watches', 'glasses', 'pieces', 'purses'] },
        { title: 'ph suena /f/', words: ['phone', 'photo'] },
      ],
      phrases: phrases(`Oh no!|¡Ay, no!
Where's my phone?|¿Dónde está mi celular?
Where are my glasses?|¿Dónde están mis anteojos?
What is it?|¿Qué es?
What are they?|¿Qué son?
It's an ID card.|Es un documento.
They're keys.|Son llaves.
What's in your bag?|¿Qué tenés en el bolso?
I have two bank cards.|Tengo dos tarjetas.`),
      dialogues: [
        {
          title: '¿Dónde están?',
          lines: [
            { who: 'Sol', en: "Oh no! Where's my phone?", es: '¡Ay, no! ¿Dónde está mi celular?' },
            { who: 'Gus', en: "It's in your bag.", es: 'Está en tu bolso.' },
            { who: 'Sol', en: 'And where are my keys?', es: '¿Y dónde están mis llaves?' },
            { who: 'Gus', en: "They're on the table, with your wallet.", es: 'Están en la mesa, con tu billetera.' },
          ],
          questions: [{ q: 'Where are the keys?', a: 'On the table', o: ['In the bag', 'On the table', 'In the wallet'] }],
        },
      ],
      speaking: ["What's in your bag?", 'Name six small things in English.', 'What do you often look for at home?'],
      ex: [
        mc("It's ___ umbrella.", 'an', ['an', 'a', '—']),
        mc("It's ___ key.", 'a', ['a', 'an', '—']),
        mc("They're ___ books.", '—', ['—', 'a', 'an'], 'En plural no se usa a/an.'),
        mc("It's ___ ID card.", 'an', ['an', 'a', '—'], 'ID suena /aɪ/: sonido vocal.'),
        mc('The plural of watch is…', 'watches', ['watches', 'watchs', 'watchies']),
        mc('The plural of city is…', 'cities', ['cities', 'citys', 'cityes']),
        mc('The plural of key is…', 'keys', ['keys', 'keies', 'keyes'], 'Vocal + y: solo + s.'),
        mc('What ___ they?', 'are', ['are', 'is', 'am']),
        gap('country → ___', ['countries'], 'plural'),
        gap('class → ___', ['classes'], 'plural'),
        gap('address → ___', ['addresses'], 'plural'),
        gap('holiday → ___', ['holidays'], 'plural'),
        gap('dictionary → ___', ['dictionaries'], 'plural'),
        gap("___ is it? It's a wallet.", ['What']),
        order("It's an old camera.", 'Es una cámara vieja.'),
        order('What are they?', '¿Qué son?'),
        order('Where are my glasses?', '¿Dónde están mis anteojos?'),
        tr('¿Qué es?', ['What is it']),
        tr('Son llaves.', ["They're keys", 'They are keys']),
        tr('¿Qué tenés en el bolso?', ["What's in your bag", 'What is in your bag']),
        fix("It's pen.", ["It's a pen.", 'It is a pen.'], 'Falta el artículo.'),
        fix("They're an umbrellas.", ["They're umbrellas.", 'They are umbrellas.'], 'En plural no va an.'),
        mc('Which question is correct?', 'What is it?', ['What is it?', "What's it?", 'What it is?'], 'No se contrae cuando el pronombre queda al final.'),
        pick('watches', ['watch', 'watches']),
        pick('glasses', ['glass', 'glasses']),
        pick('keys', ['keys', 'kiss']),
        listen("They're on the table.", 'Están en la mesa.'),
        listen('I have two bank cards.', 'Tengo dos tarjetas.'),
        speak("Where's my phone?"),
        speak('In my bag, I have a book, keys, and a pen.'),
      ],
    }),
    lesson({
      id: '3B',
      title: 'Souvenirs',
      sb: [21, 22],
      wb: [17, 18],
      bank: [{ label: 'Grammar Bank 3B', page: 97 }],
      goals: ['Usar this, that, these, those', 'Preguntar precios', 'Comprar en un puesto', 'Nombrar souvenirs'],
      grammar: [
        {
          id: 'demonstratives',
          title: 'this / that / these / those',
          summary: 'Dependen de dos cosas: cerca o lejos, y singular o plural.',
          rules: [
            'This (este/a) y these (estos/as) para lo que está cerca: here.',
            'That (ese/a) y those (esos/as) para lo que está lejos: there, over there.',
            'Pueden ir solos (This is my book) o con sustantivo (This book is nice).',
            'También se usan para personas: This is my brother.',
            'Los plurales toman are: These are my keys.',
          ],
          tables: [
            {
              head: ['', 'Cerca (here)', 'Lejos (there)'],
              rows: [
                ['Singular', 'this', 'that'],
                ['Plural', 'these', 'those'],
              ],
            },
          ],
          examples: [
            { en: 'How much is this mug?', es: '¿Cuánto cuesta esta taza?' },
            { en: 'What are those?', es: '¿Qué son esos?' },
            { en: 'This is my friend, Ana.', es: 'Ella es mi amiga, Ana.' },
          ],
          errors: [
            { bad: 'This are my keys.', good: 'These are my keys.', why: 'Plural: these.' },
            { bad: 'That are nice shoes.', good: 'Those are nice shoes.', why: 'Plural lejano: those.' },
            { bad: 'She is my friend Ana. (al presentar)', good: 'This is my friend Ana.', why: 'Para presentar a alguien se usa this.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Souvenirs',
          words: words(`a cap|una gorra|kæp
a football scarf|una bufanda de fútbol|ˈfʊtbɔːl skɑːf
a football shirt|una camiseta de fútbol|ˈfʊtbɔːl ʃɜːt
a key ring|un llavero|ˈkiː rɪŋ
a mug|una taza|mʌɡ
a plate|un plato|pleɪt
a teddy|un osito de peluche|ˈtedi
a T-shirt|una remera|ˈtiː ʃɜːt
a souvenir|un recuerdo|ˌsuːvəˈnɪə`),
        },
        {
          title: 'Lugares y palabras',
          words: words(`here|acá|hɪə
there|allá|ðeə
a pub|un bar inglés|pʌb
a supermarket|un supermercado|ˈsuːpəmɑːkɪt`),
        },
      ],
      sounds: [
        { title: '/ð/ como en mother', note: 'Lengua entre los dientes, con vibración. Practicalo despacio: no es una d.', words: ['this', 'that', 'these', 'those', 'the', 'they', 'mother'] },
        { title: 'this / these', note: 'This tiene /ɪ/ corta; these, /iː/ larga.', words: ['this', 'these'] },
      ],
      phrases: phrases(`How much is this mug?|¿Cuánto cuesta esta taza?
How much are these key rings?|¿Cuánto cuestan estos llaveros?
They're twenty pounds.|Cuestan veinte libras.
A T-shirt, please.|Una remera, por favor.
Is this your phone?|¿Este es tu celular?
Thank you very much.|Muchas gracias.
You're welcome.|De nada.`),
      dialogues: [
        {
          title: 'En el puesto',
          lines: [
            { who: 'Customer', en: 'Excuse me. What are those?', es: 'Disculpe. ¿Qué son esos?' },
            { who: 'Seller', en: "They're key rings.", es: 'Son llaveros.' },
            { who: 'Customer', en: 'How much are they?', es: '¿Cuánto cuestan?' },
            { who: 'Seller', en: "They're five pounds.", es: 'Cinco libras.' },
            { who: 'Customer', en: 'And how much is this mug?', es: '¿Y cuánto cuesta esta taza?' },
            { who: 'Seller', en: "It's eight pounds.", es: 'Ocho libras.' },
            { who: 'Customer', en: 'Two key rings, please.', es: 'Dos llaveros, por favor.' },
          ],
          questions: [{ q: 'What does the customer buy?', a: 'Two key rings', o: ['A mug', 'Two key rings', 'A T-shirt'] }],
        },
      ],
      speaking: ['What are typical souvenirs from Argentina?', 'Point at things near you and far from you and say what they are.', 'Buy a T-shirt: ask the price and pay.'],
      ex: [
        mc('___ is my brother, Fede.', 'This', ['This', 'These', 'Those']),
        mc('Look at ___ birds over there!', 'those', ['those', 'this', 'that']),
        mc('___ keys here are mine.', 'These', ['These', 'This', 'That']),
        mc('What is ___ over there?', 'that', ['that', 'this', 'those']),
        mc('How much ___ these plates?', 'are', ['are', 'is', 'am']),
        mc('How much ___ this cap?', 'is', ['is', 'are', 'am']),
        gap('___ are my children. (near)', ['These'], 'cerca, plural'),
        gap('___ is my car over there.', ['That'], 'lejos, singular'),
        gap('Are ___ your shoes over there?', ['those'], 'lejos, plural'),
        gap('How ___ is it?', ['much']),
        gap("You're ___.", ['welcome'], 'de nada'),
        order('How much are these key rings?', '¿Cuánto cuestan estos llaveros?'),
        order('Is that your bag?', '¿Ese es tu bolso?'),
        order('Those are nice mugs.', 'Esas son lindas tazas.'),
        tr('¿Cuánto cuesta esta remera?', ['How much is this T-shirt']),
        tr('¿Qué son esos?', ['What are those']),
        tr('De nada.', ["You're welcome", 'You are welcome']),
        fix('This are my pens.', ['These are my pens.'], 'Plural: these.'),
        fix('How much is these mugs?', ['How much are these mugs?'], 'Plural: are.'),
        fix('That shoes are nice.', ['Those shoes are nice.'], 'Plural: those.'),
        { t: 'match', pairs: [['a key ring', 'un llavero'], ['a mug', 'una taza'], ['a cap', 'una gorra'], ['a plate', 'un plato'], ['a teddy', 'un osito']] },
        pick('these', ['this', 'these']),
        pick('this', ['this', 'these']),
        pick('those', ['those', 'these']),
        listen('How much is that scarf?', '¿Cuánto cuesta esa bufanda?'),
        listen('Two T-shirts, please.', 'Dos remeras, por favor.'),
        speak('This is my mother.'),
        speak('How much are those?'),
      ],
    }),
    lesson({
      id: 'PE2',
      kind: 'practical',
      title: 'An orange juice, please',
      sb: [23, 24],
      wb: [19, 20],
      goals: ['Entender precios', 'Pedir comida y bebida', 'Pagar en un bar o café'],
      grammar: [
        {
          id: 'prices',
          title: 'Cómo se dicen los precios',
          summary: 'Se dice primero la parte entera con la moneda, y después los centavos.',
          rules: [
            '£12.75 = twelve pounds seventy-five.',
            '€3.20 = three euros twenty.',
            '$50.19 = fifty dollars nineteen.',
            'Menos de una unidad: 60p = sixty pence (o sixty p); $0.80 = eighty cents.',
            '£1.50 = one pound fifty (singular con 1).',
            'La c suena /s/ antes de e, i (cent, city) y /k/ en los demás casos (coffee, camera).',
          ],
          examples: [
            { en: 'How much is a coffee? £2.40.', es: '¿Cuánto cuesta un café? 2,40 libras.' },
            { en: 'Can I have a cheese sandwich, please?', es: '¿Me das un sándwich de queso, por favor?' },
          ],
          errors: [
            { bad: 'I want a coffee.', good: 'Can I have a coffee, please?', why: 'Es más amable y es lo que se espera en un examen oral.' },
            { bad: 'ten euro', good: 'ten euros', why: 'En inglés se agrega la s del plural.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Monedas',
          words: words(`pound|libra|paʊnd
pence|peniques|pens
euro|euro|ˈjʊərəʊ
cent|centavo|sent
dollar|dólar|ˈdɒlə
price|precio|praɪs
change|vuelto|tʃeɪndʒ`),
        },
        {
          title: 'En el bar',
          words: words(`a burger|una hamburguesa|ˈbɜːɡə
a pie|un pastel, una tarta|paɪ
steak|bife|steɪk
chicken|pollo|ˈtʃɪkɪn
a sandwich|un sándwich|ˈsænwɪtʃ
cheese|queso|tʃiːz
tuna|atún|ˈtjuːnə
a salad|una ensalada|ˈsæləd
mineral water|agua mineral|ˈmɪnərəl ˌwɔːtə
orange juice|jugo de naranja|ˈɒrɪndʒ dʒuːs
ice|hielo|aɪs
lemon|limón|ˈlemən
a menu|un menú|ˈmenjuː`),
        },
      ],
      sounds: [
        { title: '/ʊə/ como en tourist', words: ['tourist', 'euro', 'Europe', 'European'] },
        { title: 'c = /s/', words: ['cent', 'city', 'pence', 'price'] },
        { title: 'c = /k/', words: ['coffee', 'key', 'camera', 'bank card'] },
      ],
      phrases: phrases(`Who's next?|¿Quién sigue?
Can I have a cheese sandwich, please?|¿Me das un sándwich de queso, por favor?
Anything else?|¿Algo más?
And a Coke, please.|Y una Coca, por favor.
Ice and lemon?|¿Hielo y limón?
No, thanks.|No, gracias.
There you go.|Acá tiene.
How much is it?|¿Cuánto es?
Here you are.|Tome.
Here's your change.|Acá tiene el vuelto.
I'm fine, too.|Yo también estoy bien.
Wait for me.|Esperame.
Sure!|¡Claro!
Great idea.|Muy buena idea.`),
      dialogues: [
        {
          title: 'Pedir el almuerzo',
          lines: [
            { who: 'Waiter', en: "Who's next?", es: '¿Quién sigue?' },
            { who: 'Abril', en: 'Can I have a tuna sandwich, please?', es: '¿Me das un sándwich de atún, por favor?' },
            { who: 'Waiter', en: 'Anything else?', es: '¿Algo más?' },
            { who: 'Abril', en: 'And an orange juice, please.', es: 'Y un jugo de naranja, por favor.' },
            { who: 'Waiter', en: 'Ice?', es: '¿Hielo?' },
            { who: 'Abril', en: 'No, thanks. How much is it?', es: 'No, gracias. ¿Cuánto es?' },
            { who: 'Waiter', en: "It's seven pounds twenty.", es: 'Siete libras con veinte.' },
            { who: 'Abril', en: 'Here you are.', es: 'Tome.' },
          ],
          questions: [{ q: 'How much is it?', a: '£7.20', o: ['£7.20', '£2.70', '£20.70'] }],
        },
      ],
      speaking: ['Order a chicken salad and a drink.', 'Ask the price of three things on a menu.', 'You are the waiter. Say three useful phrases.'],
      ex: [
        mc('£5.35 is…', 'five pounds thirty-five', ['five pounds thirty-five', 'five pound thirty-five', 'thirty-five five pounds']),
        mc('€0.25 is…', 'twenty-five cents', ['twenty-five cents', 'twenty-five euros', 'twenty-five pence']),
        mc('60p is…', 'sixty pence', ['sixty pence', 'sixty pounds', 'sixty pences']),
        mc('A polite way to order:', 'Can I have a tea, please?', ['Can I have a tea, please?', 'Give me tea.', 'I want tea now.']),
        mc('The waiter says "Anything else?" You don\'t want more. You say:', 'No, thanks.', ['No, thanks.', "You're welcome.", 'Here you are.']),
        gap('Here\'s your ___.', ['change'], 'vuelto'),
        gap('Can I ___ a Coke, please?', ['have']),
        gap('How ___ is it?', ['much']),
        gap('___ you are. (al entregar algo)', ['Here']),
        gap('$13.25 = thirteen ___ twenty-five', ['dollars']),
        gap('Ice and ___?', ['lemon'], 'limón'),
        order('Can I have a cheese sandwich, please?', '¿Me das un sándwich de queso, por favor?'),
        order('How much is it?', '¿Cuánto es?'),
        order("Here's your change.", 'Acá tiene el vuelto.'),
        tr('¿Algo más?', ['Anything else']),
        tr('No, gracias.', ['No, thanks', 'No thanks', 'No, thank you']),
        tr('¿Me das un agua mineral, por favor?', ['Can I have a mineral water, please', 'Can I have a mineral water please']),
        fix('It are ten pounds.', ["It's ten pounds.", 'It is ten pounds.']),
        fix('Can I has a coffee?', ['Can I have a coffee?'], 'Después de can va el verbo base.'),
        pick('£12.75', ['£12.75', '£20.75', '£12.57']),
        pick('€15.99', ['€15.99', '€50.99', '€15.19']),
        pick('$50.19', ['$50.19', '$15.19', '$50.90']),
        listen('Ice and lemon?', '¿Hielo y limón?'),
        listen('Can I have an orange juice, please?', '¿Me das un jugo de naranja?'),
        speak('Can I have a chicken salad, please?'),
        speak('How much is it?'),
      ],
    }),
  ],
}
