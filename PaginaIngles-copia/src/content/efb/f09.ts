import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file9: Unit = {
  id: 'f9',
  n: 9,
  title: 'File 9',
  theme: 'Lo que está pasando ahora, ropa e invitaciones',
  lessons: [
    lesson({
      id: '9A',
      title: 'What are they really doing?',
      sb: [55, 56],
      wb: [45, 46],
      bank: [
        { label: 'Grammar Bank 9A', page: 109 },
        { label: 'Vocabulary Bank: Common verb phrases 2 (Travelling)', page: 127 },
      ],
      goals: ['Decir qué está pasando ahora', 'Usar present continuous', 'Hablar de viajes', 'Entender mensajes cortos'],
      grammar: [
        {
          id: 'pres-cont',
          title: 'Present continuous',
          summary: 'Se usa para lo que está pasando ahora: be + verbo + -ing.',
          rules: [
            "Afirmativo: I'm working. She's cooking. They're sleeping.",
            "Negativo: I'm not working. He isn't playing. We aren't eating.",
            "Pregunta: Are you working? Yes, I am. / No, I'm not.",
            'Con palabra interrogativa: What are you doing? Where is she going?',
            'Sin be la oración no existe: nunca «I working».',
            'El -ing sigue las reglas de 8B.',
          ],
          tables: [
            {
              head: ['', 'Afirmativo', 'Negativo', 'Pregunta'],
              rows: [
                ['I', "I'm working.", "I'm not working.", 'Am I working?'],
                ['you / we / they', "They're listening.", "They aren't listening.", 'Are they listening?'],
                ['he / she / it', "It's raining.", "It isn't raining.", 'Is it raining?'],
              ],
            },
          ],
          examples: [
            { en: "I can't talk now. I'm driving.", es: 'No puedo hablar ahora. Estoy manejando.' },
            { en: 'What are you doing?', es: '¿Qué estás haciendo?' },
            { en: "It's raining.", es: 'Está lloviendo.' },
          ],
          errors: [
            { bad: 'I working now.', good: "I'm working now.", why: 'Falta be.' },
            { bad: 'She is cook.', good: 'She is cooking.', why: 'Falta -ing.' },
            { bad: 'What you are doing?', good: 'What are you doing?', why: 'Be va antes del sujeto.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Travelling',
          words: words(`book tickets|reservar pasajes|ˌbʊk ˈtɪkɪts
pack a suitcase|hacer la valija|ˌpæk ə ˈsuːtkeɪs
leave the house|salir de casa|ˌliːv ðə ˈhaʊs
carry a suitcase|llevar una valija|ˌkæri ə ˈsuːtkeɪs
wear sunglasses|usar anteojos de sol|ˌweə ˈsʌnɡlɑːsɪz
get a taxi|tomar un taxi|ˌɡet ə ˈtæksi
rent a car|alquilar un auto|ˌrent ə ˈkɑː
wait for a flight|esperar un vuelo|ˌweɪt fər ə ˈflaɪt
arrive at a hotel|llegar a un hotel|əˌraɪv ət ə həʊˈtel
stay in a hotel|alojarse en un hotel|ˌsteɪ ɪn ə həʊˈtel
phone home|llamar a casa|ˌfəʊn ˈhəʊm
buy presents|comprar regalos|ˌbaɪ ˈpreznts`),
        },
        {
          title: 'Más palabras',
          words: words(`a living room|un living|ˈlɪvɪŋ ruːm
noise|ruido|nɔɪz
hear|oír|hɪə
darling|querido/a|ˈdɑːlɪŋ
outside|afuera|ˌaʊtˈsaɪd
towards|hacia|təˈwɔːdz
the box office|la boletería|ˈbɒks ˌɒfɪs
a jacket|una campera|ˈdʒækɪt
traffic|tránsito|ˈtræfɪk
half an hour|media hora|ˌhɑːf ən ˈaʊə`),
        },
      ],
      sounds: [{ title: 'Ritmo', note: 'Se acentúan las palabras con información; are y the casi desaparecen.', words: ['What are you doing?', "I'm making dinner.", "They're watching TV."] }],
      phrases: phrases(`Are you sure?|¿Estás seguro/a?
Have a good day.|Que tengas un buen día.
See you in 20 minutes.|Nos vemos en 20 minutos.
What are you doing?|¿Qué estás haciendo?
I'm playing a video game.|Estoy jugando un videojuego.`),
      dialogues: [
        {
          title: 'Una llamada',
          lines: [
            { who: 'Ceci', en: "Hi! Where are you? I'm waiting at the cinema.", es: '¡Hola! ¿Dónde estás? Te estoy esperando en el cine.' },
            { who: 'Lean', en: "Sorry, I'm on the bus. There's a lot of traffic.", es: 'Perdón, estoy en el colectivo. Hay mucho tránsito.' },
            { who: 'Ceci', en: 'What are you doing? Are you still at work?', es: '¿Qué estás haciendo? ¿Seguís en el trabajo?' },
            { who: 'Lean', en: "No, I'm arriving now. I can see you! You're wearing a red jacket.", es: 'No, ya llego. ¡Te veo! Tenés una campera roja.' },
          ],
          questions: [{ q: 'Why is Lean late?', a: 'There is a lot of traffic.', o: ['He is working.', 'There is a lot of traffic.', 'He is sleeping.'] }],
        },
      ],
      speaking: ['What are you doing now?', 'What is your best friend doing at the moment, do you think?', 'What are the people around you doing?', 'Describe a photo: say what the people are doing.'],
      ex: [
        mc('I ___ dinner now.', 'am making', ['am making', 'making', 'make am']),
        mc('They ___ TV.', 'are watching', ['are watching', 'is watching', 'watching']),
        mc('It ___. Take an umbrella.', 'is raining', ['is raining', 'rains', 'raining']),
        mc('What ___ you doing?', 'are', ['are', 'do', 'is']),
        mc('A: Is she working? B: No, she ___', "isn't.", ["isn't.", "doesn't.", "aren't."]),
        gap('He ___ playing football. (no)', ["isn't", 'is not']),
        gap('I ___ working today. (no)', ["'m not", 'am not']),
        gap('Where ___ you going?', ['are']),
        gap('She is ___ a book. (read)', ['reading']),
        gap('We are ___ in a hotel. (stay)', ['staying']),
        gap('He is ___ in the sea. (swim)', ['swimming']),
        gap('I am ___ a shower. (have)', ['having']),
        gap('You need to ___ a suitcase before a trip.', ['pack']),
        gap('We ___ a car at the airport.', ['rent'], 'alquilamos'),
        order('What are you doing?', '¿Qué estás haciendo?'),
        order("I'm waiting for my friend.", 'Estoy esperando a mi amigo.'),
        order('Are the children doing their homework?', '¿Los chicos están haciendo la tarea?'),
        order("She isn't listening to the teacher.", 'No está escuchando a la profesora.'),
        tr('Estoy manejando.', ["I'm driving", 'I am driving']),
        tr('¿Qué está haciendo ella?', ["What's she doing", 'What is she doing']),
        tr('Está lloviendo.', ["It's raining", 'It is raining']),
        tr('No están mirando tele.', ["They aren't watching TV", 'They are not watching TV', "They're not watching TV"]),
        fix('She working now.', ["She's working now.", 'She is working now.'], 'Falta be.'),
        fix('They are play tennis.', ['They are playing tennis.', "They're playing tennis."], 'Falta -ing.'),
        fix('What you are doing?', ['What are you doing?'], 'Orden.'),
        fix('I am siting in the park.', ['I am sitting in the park.', "I'm sitting in the park."], 'Doble t.'),
        pick("She's helping me.", ["She's helping me.", 'She helps me.']),
        listen('What are you doing?', '¿Qué estás haciendo?'),
        listen("They're watching TV.", 'Están mirando tele.'),
        speak("I'm making dinner."),
        speak('What are the children doing?'),
      ],
    }),
    lesson({
      id: '9B',
      title: 'Watching and waiting',
      sb: [57, 58],
      wb: [47, 48],
      bank: [
        { label: 'Grammar Bank 9B', page: 109 },
        { label: 'Vocabulary Bank: Clothes', page: 130 },
      ],
      goals: ['Elegir entre present simple y continuous', 'Nombrar ropa', 'Decir qué tenés puesto', 'Hablar de trabajos y rutinas'],
      grammar: [
        {
          id: 'simple-vs-cont',
          title: 'Present simple o present continuous',
          summary: 'Simple = habitual. Continuous = ahora mismo. Mirá las palabras que acompañan a la oración.',
          rules: [
            'Simple: every day, usually, always, sometimes, never, on Mondays.',
            'Continuous: now, at the moment, today, this week.',
            'I usually wear jeans, but today I\'m wearing a suit.',
            'Verbos como like, love, want, need, know y understand casi nunca van en continuous.',
          ],
          tables: [
            {
              head: ['Present simple', 'Present continuous'],
              rows: [
                ['I work in an office.', "Today I'm working at home."],
                ['She usually wears a skirt.', "She's wearing jeans now."],
                ['Do you drive to work?', 'Are you driving now?'],
              ],
            },
          ],
          examples: [
            { en: "He usually goes by bus, but today he's walking.", es: 'Suele ir en colectivo, pero hoy va caminando.' },
            { en: 'What do you do? What are you doing?', es: '¿A qué te dedicás? ¿Qué estás haciendo?' },
          ],
          errors: [
            { bad: 'I am usually working at 9.', good: 'I usually work at 9.', why: 'Hábito: simple.' },
            { bad: 'Look! It rains.', good: "Look! It's raining.", why: 'Ahora: continuous.' },
            { bad: "I'm wanting a coffee.", good: 'I want a coffee.', why: 'Want no va en continuous.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Clothes',
          words: words(`a sweater|un pulóver|ˈswetə
a T-shirt|una remera|ˈtiː ʃɜːt
a shirt|una camisa|ʃɜːt
trousers|pantalones|ˈtraʊzəz
jeans|jeans|dʒiːnz
shorts|shorts|ʃɔːts
a suit|un traje|suːt
a dress|un vestido|dres
a skirt|una pollera|skɜːt
a coat|un abrigo|kəʊt
a jacket|una campera|ˈdʒækɪt
socks|medias|sɒks
trainers|zapatillas|ˈtreɪnəz
shoes|zapatos|ʃuːz
a hat|un sombrero|hæt
a cap|una gorra|kæp`),
        },
        {
          title: 'Trabajo',
          words: words(`a private investigator|un/a detective privado/a|ˌpraɪvət ɪnˈvestɪɡeɪtə
a case|un caso|keɪs
a colleague|un/a colega|ˈkɒliːɡ
a client|un/a cliente/a|ˈklaɪənt
work experience|pasantía|ˌwɜːk ɪkˈspɪəriəns
sit at a desk|sentarse en un escritorio|ˌsɪt ət ə ˈdesk
answer phone calls|atender llamadas|ˌɑːnsə ˈfəʊn kɔːlz
investigate a problem|investigar un problema|ɪnˌvestɪɡeɪt ə ˈprɒbləm
follow|seguir|ˈfɒləʊ
stay awake|mantenerse despierto|ˌsteɪ əˈweɪk
solve a case|resolver un caso|ˌsɒlv ə ˈkeɪs
missing|desaparecido/a|ˈmɪsɪŋ
boring|aburrido/a|ˈbɔːrɪŋ
satisfying|satisfactorio/a|ˈsætɪsfaɪɪŋ`),
        },
      ],
      sounds: [
        { title: '/ɜː/ como en bird', words: ['shirt', 'skirt', 'T-shirt', 'person', 'early', 'work'] },
        { title: 'Otras vocales de la ropa', words: ['coat', 'dress', 'hat', 'jacket', 'jeans', 'shoes', 'suit', 'sweater', 'trousers'] },
      ],
      phrases: phrases(`What are you wearing?|¿Qué tenés puesto?
I'm wearing a black jacket.|Tengo puesta una campera negra.
What's he wearing?|¿Qué tiene puesto él?`),
      dialogues: [
        {
          title: 'Un día distinto',
          lines: [
            { who: 'Paz', en: 'Why are you wearing a suit today?', es: '¿Por qué tenés traje hoy?' },
            { who: 'Eze', en: "I usually wear jeans, but I'm meeting a client.", es: 'Normalmente uso jeans, pero hoy veo a un cliente.' },
            { who: 'Paz', en: 'Do you often meet clients?', es: '¿Ves clientes seguido?' },
            { who: 'Eze', en: 'No, I usually work at my desk.', es: 'No, suelo trabajar en mi escritorio.' },
          ],
          questions: [{ q: 'Why is Eze wearing a suit?', a: 'He is meeting a client.', o: ['He always wears a suit.', 'He is meeting a client.', 'He is at a party.'] }],
        },
      ],
      speaking: ['What are you wearing today?', 'What colours do you like wearing?', 'What clothes do you usually wear in the summer?', 'What do you usually do at work? What are you doing today?'],
      ex: [
        mc('I usually ___ jeans.', 'wear', ['wear', 'am wearing', 'wearing']),
        mc("Today I ___ a suit.", "'m wearing", ["'m wearing", 'wear', 'wears']),
        mc('She ___ to work every day.', 'walks', ['walks', 'is walking', 'walking']),
        mc('Look! It ___.', "'s raining", ["'s raining", 'rains', 'rain']),
        mc('Hi! Can you talk, or ___?', 'are you driving', ['are you driving', 'do you drive', 'you drive']),
        mc('What time ___ you usually get up?', 'do', ['do', 'are', 'is']),
        mc('It rains a lot here in winter. This means:', 'in general', ['in general', 'right now', 'yesterday']),
        mc('You wear these on your feet:', 'trainers', ['trainers', 'trousers', 'shirts']),
        gap('At the moment she ___ dinner. (make)', ["'s making", 'is making']),
        gap('They ___ TV every night. (watch)', ['watch']),
        gap('He ___ in Thailand this month. (travel)', ["'s travelling", 'is travelling']),
        gap("I ___ coffee. I don't like it. (never drink)", ['never drink']),
        gap('It\'s cold. I\'m wearing a ___.', ['coat', 'sweater', 'jacket'], 'abrigo'),
        gap('Women sometimes wear a ___ or a dress.', ['skirt'], 'pollera'),
        order("I usually work in an office, but today I'm working at home.", 'Normalmente trabajo en una oficina, pero hoy trabajo en casa.'),
        order('What are you wearing today?', '¿Qué tenés puesto hoy?'),
        order('Do you usually walk to work?', '¿Solés ir caminando al trabajo?'),
        tr('Hoy estoy trabajando en casa.', ["Today I'm working at home", "I'm working at home today", 'Today I am working at home']),
        tr('Trabajo en un banco.', ['I work in a bank']),
        tr('Tiene puesto un vestido rojo.', ["She's wearing a red dress", 'She is wearing a red dress']),
        tr('¿Dónde vivís?', ['Where do you live']),
        fix('I am going to the gym every day.', ['I go to the gym every day.'], 'Hábito: simple.'),
        fix("Look! She wears a beautiful dress.", ["Look! She's wearing a beautiful dress."], 'Ahora: continuous.'),
        fix("I'm liking this film.", ['I like this film.'], 'Like no va en continuous.'),
        fix('He wear a suit today.', ["He's wearing a suit today.", 'He is wearing a suit today.'], 'Today: continuous.'),
        { t: 'match', pairs: [['a skirt', 'una pollera'], ['trainers', 'zapatillas'], ['a sweater', 'un pulóver'], ['socks', 'medias'], ['a shirt', 'una camisa'], ['trousers', 'pantalones']] },
        pick('shirt', ['shirt', 'short', 'sheet']),
        pick('work', ['work', 'walk', 'word']),
        listen("I'm wearing a red sweater.", 'Tengo puesto un pulóver rojo.'),
        listen('I usually wear a shirt and trousers.', 'Suelo usar camisa y pantalón.'),
        speak("I'm wearing clean jeans."),
        speak('an old coat and brown trousers'),
      ],
    }),
    lesson({
      id: 'PE5',
      kind: 'practical',
      title: 'Would you like to come?',
      sb: [59, 60],
      wb: [49, 50],
      bank: [{ label: 'Writing Bank 4: an email', page: 88 }],
      goals: ['Invitar y ofrecer', 'Aceptar y rechazar con amabilidad', 'Proponer planes con Let\'s', 'Escribir un mail de invitación'],
      grammar: [
        {
          id: 'would-like',
          title: "Would you like…? / I'd like…",
          summary: 'Es la forma amable de ofrecer, invitar y pedir.',
          rules: [
            'Would you like + sustantivo: Would you like a burger? → Yes, please. / No, thanks.',
            "Would you like to + verbo: Would you like to come? → Yes, I'd love to. / Sorry, I can't.",
            "I'd like (= I would like) + sustantivo: I'd like a coffee, please.",
            'Do you like dancing? = en general. Would you like to dance? = una invitación ahora.',
            "Let's + verbo propone un plan: Let's meet at 6.",
            'How about + sustantivo: How about a coffee?',
          ],
          tables: [
            {
              head: ['Función', 'Frase', 'Respuesta'],
              rows: [
                ['Ofrecer', 'Would you like a coffee?', 'Yes, please. / No, thanks.'],
                ['Invitar', 'Would you like to come to a party?', "Yes, I'd love to. / Sorry, I can't."],
                ['Pedir', "I'd like a sandwich, please.", 'Anything else?'],
                ['Proponer', "Let's meet at 6.30.", 'Great. See you there.'],
              ],
            },
          ],
          examples: [
            { en: 'Would you like to come to dinner on Thursday?', es: '¿Querés venir a cenar el jueves?' },
            { en: "Sorry, I can't. I'm busy on Saturday.", es: 'Perdón, no puedo. El sábado estoy ocupada.' },
          ],
          errors: [
            { bad: 'Would you like come?', good: 'Would you like to come?', why: 'Con verbo: to.' },
            { bad: 'Do you like to come to my party?', good: 'Would you like to come to my party?', why: 'Para invitar: would.' },
            { bad: 'I like a coffee, please.', good: "I'd like a coffee, please.", why: 'Para pedir: I\'d like.' },
          ],
        },
        {
          id: 'email',
          title: 'Cómo escribir un mail',
          summary: 'En los exámenes Cambridge es una de las tareas más frecuentes: A2 Key pide 25 palabras o más, y B1 Preliminary alrededor de 100.',
          rules: [
            'Saludo: Hi + nombre, / Dear + nombre,',
            'Cierre: Best wishes, / Love, (familia y amigos) / See you soon,',
            'Siempre: decí cuándo, dónde y a qué hora.',
            'Si rechazás: pedí perdón y explicá por qué.',
          ],
          examples: [
            { en: "Hi Kate, Would you like to come to dinner on Thursday? See you soon, Lucy", es: 'Estructura típica de invitación.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Planes',
          words: words(`a match|un partido|mætʃ
a party|una fiesta|ˈpɑːti
a ticket|una entrada|ˈtɪkɪt
an exhibition|una muestra|ˌeksɪˈbɪʃn
the entrance|la entrada|ˈentrəns
the Tube|el subte de Londres|tjuːb
busy|ocupado/a|ˈbɪzi
hungry|con hambre|ˈhʌŋɡri
dinner|cena|ˈdɪnə`),
        },
      ],
      sounds: [{ title: 'Would you like…', note: 'Would you se une: /wʊdʒu/.', words: ['Would you like a pizza?', 'Would you like to see a film?'] }],
      phrases: phrases(`Would you like to come to the match with me on Sunday?|¿Querés venir conmigo al partido el domingo?
Yeah, I'd love to.|Sí, me encantaría.
Let's meet at half past three.|Encontrémonos a las tres y media.
See you there.|Nos vemos ahí.
Would you like a burger?|¿Querés una hamburguesa?
How about a coffee?|¿Qué tal un café?
I'd like to ask you something.|Quisiera preguntarte algo.
I don't think it's a good idea.|No me parece buena idea.
Sorry, I can't. I'm busy.|Perdón, no puedo. Estoy ocupado/a.`),
      dialogues: [
        {
          title: 'Una invitación',
          lines: [
            { who: 'Mati', en: 'Would you like to come to a party at my house?', es: '¿Querés venir a una fiesta en casa?' },
            { who: 'Sofi', en: "Yes, I'd love to. Thanks! When is it?", es: 'Sí, me encantaría. ¡Gracias! ¿Cuándo es?' },
            { who: 'Mati', en: "It's on Friday at eight.", es: 'El viernes a las ocho.' },
            { who: 'Sofi', en: 'Great! Would you like some help?', es: '¡Genial! ¿Querés que te ayude?' },
            { who: 'Mati', en: "No, thanks. See you there!", es: 'No, gracias. ¡Nos vemos ahí!' },
          ],
          questions: [{ q: 'When is the party?', a: 'Friday at 8.00', o: ['Friday at 8.00', 'Saturday at 8.00', 'Friday at 6.00'] }],
        },
      ],
      speaking: ['Invite a friend to a party. Give the day and time.', 'Refuse an invitation politely.', 'Offer a friend something to eat and drink.', "Suggest a plan with Let's."],
      writing: [
        {
          id: 'w-invite',
          title: 'Mail de invitación',
          kind: 'email',
          prompt: 'Escribile a un amigo o amiga para invitarlo/a a algo. Decí qué es, cuándo y a qué hora, y quién más va.',
          min: 25,
          max: 60,
          must: ['Saludo con Hi o Dear', 'Would you like to + verbo', 'Día y hora', 'Cierre (Love, / See you soon,)'],
          model: "Hi Vicky,\nWould you like to come to dinner on Thursday? I'm inviting Ana and Leo, too. Can you come at 8.00? After dinner we can watch a film.\nSee you soon,\nJulia",
        },
        {
          id: 'w-reply',
          title: 'Responder una invitación',
          kind: 'email',
          prompt: 'Tu amiga te invita a una fiesta el sábado, pero no podés ir. Respondele: agradecé, explicá por qué y proponé otro plan.',
          min: 25,
          max: 60,
          must: ['Agradecé', "Sorry, I can't…", 'Explicá con because', 'Proponé otro plan'],
          model: "Dear Vicky,\nThank you for your email. I'm sorry, but I can't come on Saturday because I have an exam on Monday and I need to study. How about a coffee on Tuesday?\nBest wishes,\nJulia",
        },
      ],
      ex: [
        mc('Would you like ___ to the cinema?', 'to go', ['to go', 'go', 'going']),
        mc('A: Would you like a coffee? B: ___', 'Yes, please.', ['Yes, please.', 'Yes, I would like.', 'Yes, I like.']),
        mc("A: Would you like to come? B: ___", "Yes, I'd love to.", ["Yes, I'd love to.", 'Yes, I love.', 'Yes, I do.']),
        mc("Do you like dancing? means…", 'in general', ['in general', 'an invitation', 'right now']),
        mc('To order politely you say…', "I'd like a sandwich, please.", ["I'd like a sandwich, please.", 'I like a sandwich.', 'I want sandwich.']),
        mc('To suggest a plan you say…', "Let's meet at six.", ["Let's meet at six.", 'Lets to meet at six.', 'We meet at six?']),
        gap('Would you ___ a pizza?', ['like']),
        gap("I'd ___ to. Thanks!", ['love']),
        gap("___ meet at the station.", ["Let's"]),
        gap('How ___ a coffee?', ['about']),
        gap("Sorry, I ___. I'm busy.", ["can't", 'cannot']),
        gap('See you ___.', ['there', 'soon', 'later']),
        order('Would you like to come to the party?', '¿Querés venir a la fiesta?'),
        order("I'd like a coffee, please.", 'Quisiera un café, por favor.'),
        order("Let's meet at half past three.", 'Encontrémonos a las tres y media.'),
        tr('¿Querés una hamburguesa?', ['Would you like a burger']),
        tr('Sí, me encantaría.', ["Yes, I'd love to", 'Yes, I would love to']),
        tr('Perdón, no puedo.', ["Sorry, I can't", 'Sorry, I cannot', "Sorry I can't"]),
        tr('¿Qué tal un café?', ['How about a coffee']),
        fix('Would you like come to dinner?', ['Would you like to come to dinner?'], 'Falta to.'),
        fix('I like a tea, please.', ["I'd like a tea, please.", 'I would like a tea, please.'], "Para pedir: I'd like."),
        fix('Do you like to come tomorrow?', ['Would you like to come tomorrow?'], 'Invitación: would.'),
        fix('Lets go!', ["Let's go!"], 'Apóstrofo.'),
        pick('Would you like a pizza?', ['Would you like a pizza?', 'Do you like pizza?']),
        pick("I'd like a coffee.", ['I like coffee.', "I'd like a coffee."]),
        listen('Would you like to see a film?', '¿Querés ver una película?'),
        listen("Sorry, I can't. I'm busy on Saturday night.", 'Perdón, no puedo. El sábado a la noche estoy ocupada.'),
        speak('Would you like to come to a party?'),
        speak("Yes, I'd love to. Thanks!"),
      ],
    }),
  ],
}
