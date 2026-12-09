import { fix, gap, lesson, listen, mc, order, phrases, speak, tr, words, type Unit } from '../types'

export const a2Units: Unit[] = [
  {
    id: 'a2-1', n: 1, title: 'Comparar y elegir', theme: 'Comparativos y superlativos',
    lessons: [lesson({
      id: 'A2-1', title: 'Better, faster, the best',
      goals: ['Comparar personas y cosas', 'Usar superlativos', 'Dar opiniones al elegir'],
      grammar: [{
        id: 'comparatives', title: 'Comparativos y superlativos',
        summary: 'Para comparar dos cosas se usa -er o more; para destacar una entre varias, the -est o the most.',
        rules: ['Adjetivo corto: + er than / the + est: cheap, cheaper, the cheapest.', 'Termina en y: -ier / -iest: easy, easier, the easiest.', 'Adjetivo largo: more / the most: more expensive, the most expensive.', 'Irregulares: good, better, the best; bad, worse, the worst; far, further, the furthest.', 'Igualdad: as big as. Negación: not as big as.'],
        tables: [{ head: ['Adjetivo', 'Comparativo', 'Superlativo'], rows: [['cheap', 'cheaper', 'the cheapest'], ['big', 'bigger', 'the biggest'], ['easy', 'easier', 'the easiest'], ['expensive', 'more expensive', 'the most expensive'], ['good', 'better', 'the best'], ['bad', 'worse', 'the worst']] }],
        examples: [{ en: 'The train is faster than the bus.', es: 'El tren es más rápido que el colectivo.' }, { en: "It's the best pizza in town.", es: 'Es la mejor pizza de la ciudad.' }, { en: "My flat isn't as big as yours.", es: 'Mi departamento no es tan grande como el tuyo.' }],
        errors: [{ bad: 'more cheap', good: 'cheaper', why: 'Adjetivo corto: -er.' }, { bad: 'bigger that', good: 'bigger than', why: 'Se compara con than.' }, { bad: 'the most good', good: 'the best', why: 'Irregular.' }],
      }],
      vocab: [{ title: 'Describir', words: words(`crowded|lleno de gente|ˈkraʊdɪd
quiet|tranquilo|ˈkwaɪət
comfortable|cómodo|ˈkʌmftəbl
dangerous|peligroso|ˈdeɪndʒərəs
safe|seguro|seɪf
modern|moderno|ˈmɒdn
noisy|ruidoso|ˈnɔɪzi
tall|alto|tɔːl
heavy|pesado|ˈhevi
light|liviano|laɪt`) }],
      sounds: [{ title: '/ə/ en than', note: 'Than casi no se acentúa: /ðən/.', words: ['bigger than', 'faster than', 'better than'] }],
      phrases: phrases(`I think it's better than…|Creo que es mejor que…
It's not as good as…|No es tan bueno como…
Which one do you prefer?|¿Cuál preferís?`),
      dialogues: [{ title: 'Elegir un hotel', lines: [{ who: 'Ana', en: 'The Plaza is cheaper, but the Royal is more comfortable.', es: 'El Plaza es más barato, pero el Royal es más cómodo.' }, { who: 'Rob', en: "Which one is the nearest to the beach?", es: '¿Cuál está más cerca de la playa?' }, { who: 'Ana', en: 'The Plaza, and it is quieter too.', es: 'El Plaza, y además es más tranquilo.' }], questions: [{ q: 'Which hotel is nearer to the beach?', a: 'The Plaza', o: ['The Plaza', 'The Royal'] }] }],
      speaking: ['Compare your city with another city.', 'What is the best restaurant you know? Why?', 'Is it better to live in a house or a flat?'],
      writing: [{ id: 'a2w1', title: 'Comparar dos lugares', kind: 'paragraph', prompt: 'Compará dos lugares que conozcas y decí cuál preferís y por qué.', min: 50, max: 70, must: ['Dos comparativos', 'Un superlativo', 'Usá because'], model: "Rosario is bigger than Paraná, and the nightlife is better. But Paraná is quieter and the people are friendlier. The river is the most beautiful thing in both cities. I prefer Paraná because I like quiet places and it is cheaper to live there." }],
      ex: [mc('This phone is ___ than my old one.', 'better', ['better', 'more good', 'gooder']), mc("It's ___ city in the country.", 'the biggest', ['the biggest', 'the most big', 'bigger']), mc('Trains are ___ than planes.', 'slower', ['slower', 'more slow', 'slowest']), gap('easy → ___', 'easier', 'comparativo'), gap('bad → ___', 'worse', 'comparativo'), gap('hot → ___', 'hotter', 'comparativo'), gap("It's not ___ cold as yesterday.", 'as'), gap('She is taller ___ me.', 'than'), order('This is the most expensive car here.', 'Este es el auto más caro de acá.'), order('My sister is younger than me.', 'Mi hermana es menor que yo.'), tr('Es más barato que el otro.', ["It's cheaper than the other one", 'It is cheaper than the other one']), tr('Es la mejor película del año.', ["It's the best film of the year", 'It is the best film of the year']), fix('He is more tall than me.', ['He is taller than me.', "He's taller than me."], 'Corto: -er.'), fix('It is the most good hotel.', ['It is the best hotel.', "It's the best hotel."], 'Irregular.'), listen('The train is faster than the bus.'), speak('Which one do you prefer?')],
    })],
  },
  {
    id: 'a2-2', n: 2, title: 'Planes y predicciones', theme: 'going to y will',
    lessons: [lesson({
      id: 'A2-2', title: "What's next?",
      goals: ['Hablar de planes', 'Hacer predicciones', 'Tomar decisiones en el momento'],
      grammar: [{
        id: 'future', title: 'going to / will / present continuous',
        summary: 'El inglés elige el futuro según la intención, no solo según el tiempo.',
        rules: ['going to: planes ya decididos: I\'m going to study medicine.', 'will: decisión de último momento, promesa o predicción: I\'ll help you.', 'Present continuous: citas con fecha: I\'m meeting Ana at 6.', "Negativo de will: won't.", 'Con going to se necesita be: I am going to.'],
        tables: [{ head: ['Uso', 'Forma', 'Ejemplo'], rows: [['Plan', 'be going to', "We're going to move."], ['Decisión ahora', 'will', "I'll have the fish."], ['Cita', 'present continuous', "I'm seeing the doctor at 3."], ['Predicción', 'will', "It'll be cold tomorrow."]] }],
        examples: [{ en: "I'm going to learn to drive.", es: 'Voy a aprender a manejar.' }, { en: "Don't worry, I'll carry that.", es: 'No te preocupes, lo llevo yo.' }],
        errors: [{ bad: 'I going to travel.', good: "I'm going to travel.", why: 'Falta be.' }, { bad: 'I will to call you.', good: "I'll call you.", why: 'Will no lleva to.' }],
      }],
      vocab: [{ title: 'Planes de vida', words: words(`get a job|conseguir trabajo|ˌɡet ə ˈdʒɒb
save money|ahorrar|ˌseɪv ˈmʌni
learn to drive|aprender a manejar|ˌlɜːn tə ˈdraɪv
move house|mudarse|ˌmuːv ˈhaʊs
next year|el año que viene|ˌnekst ˈjɪə
soon|pronto|suːn
tonight|esta noche|təˈnaɪt
probably|probablemente|ˈprɒbəbli`) }],
      sounds: [{ title: 'gonna', note: 'En el habla rápida, going to suena gonna. No se escribe así en un examen.', words: ["I'm going to go.", "We're going to win."] }],
      phrases: phrases(`I'll have the soup, please.|Yo voy a pedir la sopa.
What are you doing tonight?|¿Qué hacés esta noche?
I promise I'll call.|Prometo que voy a llamar.`),
      dialogues: [{ title: 'Planes', lines: [{ who: 'Tina', en: 'What are you going to do after the course?', es: '¿Qué vas a hacer después del curso?' }, { who: 'Ivo', en: "I'm going to look for a job in Chile.", es: 'Voy a buscar trabajo en Chile.' }, { who: 'Tina', en: "That's great! I'm sure you'll find something.", es: '¡Genial! Seguro vas a encontrar algo.' }], questions: [{ q: 'What is Ivo going to do?', a: 'Look for a job', o: ['Look for a job', 'Study in Chile', 'Stay at home'] }] }],
      speaking: ['What are you going to do next weekend?', 'What will your city be like in 20 years?', 'What are your plans for next year?'],
      writing: [{ id: 'a2w2', title: 'Mis planes', kind: 'paragraph', prompt: 'Contá tus planes para el año que viene y una predicción sobre tu futuro.', min: 50, max: 70, must: ['going to', 'will', 'Conectores'], model: "Next year I'm going to finish my English course and I'm going to look for a better job. I want to save money because I'm going to travel to Peru with my sister. I think it will be a good year. I'm sure I'll speak better English." }],
      ex: [mc("I've decided. I ___ study nursing.", "'m going to", ["'m going to", "'ll to", 'going']), mc('A: The phone is ringing. B: I ___ answer it.', "'ll", ["'ll", "'m going to to", 'am']), mc("I ___ the dentist at 4 tomorrow.", "'m seeing", ["'m seeing", 'see', 'saw']), gap('It ___ rain tomorrow. (negativo, will)', ["won't", 'will not']), gap('Are you ___ to visit her?', 'going'), gap('I ___ help you. I promise.', ['will', "'ll"]), order('We are going to buy a new car.', 'Vamos a comprar un auto nuevo.'), order("I think it'll be sunny tomorrow.", 'Creo que mañana va a estar soleado.'), tr('Voy a aprender a manejar.', ["I'm going to learn to drive", 'I am going to learn to drive']), tr('Te llamo mañana.', ["I'll call you tomorrow", 'I will call you tomorrow']), fix('I will to go tomorrow.', ['I will go tomorrow.', "I'll go tomorrow."], 'Sin to.'), fix('She going to work.', ["She's going to work.", 'She is going to work.'], 'Falta be.'), listen("What are you doing tonight?"), speak("I'm going to learn to drive.")],
    })],
  },
  {
    id: 'a2-3', n: 3, title: 'Experiencias', theme: 'Present perfect',
    lessons: [lesson({
      id: 'A2-3', title: 'Have you ever…?',
      goals: ['Hablar de experiencias', 'Usar ever, never, just, yet', 'Diferenciarlo del pasado simple'],
      grammar: [{
        id: 'pp-intro', title: 'Present perfect: experiencias',
        summary: 'Se usa have + participio para experiencias de vida sin decir cuándo. Si decís cuándo, es pasado simple.',
        rules: ['Forma: have / has + participio: I have seen, she has gone.', 'Have you ever…? = ¿Alguna vez…?', "never = nunca: I've never been to Italy.", "just = recién; yet = todavía (en negativas y preguntas).", 'Con fecha o tiempo terminado: pasado simple: I saw it last year.'],
        tables: [{ head: ['+', '−', '?'], rows: [["I've been to Peru.", "I haven't been to Peru.", 'Have you been to Peru?'], ["She's eaten sushi.", "She hasn't eaten sushi.", 'Has she eaten sushi?']] }],
        examples: [{ en: 'Have you ever flown in a helicopter?', es: '¿Alguna vez volaste en helicóptero?' }, { en: "I've just finished.", es: 'Recién terminé.' }, { en: "She hasn't called yet.", es: 'Todavía no llamó.' }],
        errors: [{ bad: 'I have seen him yesterday.', good: 'I saw him yesterday.', why: 'Con yesterday: pasado simple.' }, { bad: 'Have you ever went?', good: 'Have you ever been?', why: 'Va el participio.' }],
      }],
      vocab: [{ title: 'Experiencias', words: words(`abroad|en el exterior|əˈbrɔːd
try|probar|traɪ
win a prize|ganar un premio|ˌwɪn ə ˈpraɪz
break a bone|quebrarse un hueso|ˌbreɪk ə ˈbəʊn
meet someone famous|conocer a alguien famoso|ˌmiːt sʌmwʌn ˈfeɪməs
ride a horse|andar a caballo|ˌraɪd ə ˈhɔːs
already|ya|ɔːlˈredi
yet|todavía|jet`) }],
      sounds: [{ title: 'been', note: 'En británico suena /biːn/; en habla rápida, /bɪn/.', words: ['been', 'seen', 'eaten'] }],
      phrases: phrases(`Have you ever been to…?|¿Alguna vez fuiste a…?
Not yet.|Todavía no.
Never in my life!|¡Jamás en mi vida!`),
      dialogues: [{ title: 'Viajes', lines: [{ who: 'Lu', en: 'Have you ever been to Brazil?', es: '¿Alguna vez fuiste a Brasil?' }, { who: 'Gus', en: 'Yes, I have. I went to Rio in 2022.', es: 'Sí. Fui a Río en 2022.' }, { who: 'Lu', en: "I've never been, but I've always wanted to go.", es: 'Yo nunca fui, pero siempre quise ir.' }], questions: [{ q: 'When did Gus go to Rio?', a: 'In 2022', o: ['In 2022', 'Never', 'Last week'] }] }],
      speaking: ['Have you ever been abroad? Where did you go?', 'Have you ever met anyone famous?', 'What have you never done?'],
      ex: [mc('___ you ever eaten sushi?', 'Have', ['Have', 'Did', 'Are']), mc('I ___ to Spain in 2019.', 'went', ['went', 'have been', 'have gone']), mc("She has ___ finished. She's very happy.", 'just', ['just', 'yet', 'ever']), mc("I haven't finished ___.", 'yet', ['yet', 'just', 'already']), gap('see → I have ___', 'seen', 'participio'), gap('go → She has ___', ['gone', 'been'], 'participio'), gap('eat → We have ___', 'eaten', 'participio'), gap("I've ___ been to Asia. (0%)", 'never'), order('Have you ever been to Italy?', '¿Alguna vez fuiste a Italia?'), order("I've never ridden a horse.", 'Nunca anduve a caballo.'), tr('Nunca probé el sushi.', ["I've never tried sushi", 'I have never tried sushi']), tr('¿Ya terminaste?', ['Have you finished yet', 'Have you already finished']), fix('I have went to Paris.', ['I have been to Paris.', "I've been to Paris.", 'I have gone to Paris.'], 'Participio.'), fix('I have seen her last week.', ['I saw her last week.'], 'Tiempo terminado.'), listen('Have you ever flown in a helicopter?'), speak("I've never been to Italy.")],
    })],
  },
  {
    id: 'a2-4', n: 4, title: 'Cantidades y obligaciones', theme: 'Quantifiers y modales',
    lessons: [lesson({
      id: 'A2-4', title: 'How much do you need?',
      goals: ['Hablar de cantidades', 'Diferenciar much y many', 'Expresar obligación y consejo'],
      grammar: [{
        id: 'quant-modals', title: 'much / many, have to, should',
        summary: 'Los incontables no tienen plural. Have to expresa obligación; should, consejo.',
        rules: ['many + contables: many friends.', 'much + incontables: much money (sobre todo en negativas y preguntas).', 'a lot of sirve para ambos en afirmativo.', 'a few (contables) / a little (incontables) = un poco.', "have to = obligación; don't have to = no hace falta.", "should = consejo: You should rest."],
        tables: [{ head: ['', 'Contable', 'Incontable'], rows: [['¿Cuánto?', 'How many eggs?', 'How much milk?'], ['Poco', 'a few eggs', 'a little milk'], ['Mucho', 'a lot of eggs', 'a lot of milk']] }],
        examples: [{ en: "I don't have much time.", es: 'No tengo mucho tiempo.' }, { en: "You don't have to pay.", es: 'No hace falta que pagues.' }, { en: 'You should see a doctor.', es: 'Deberías ver a un médico.' }],
        errors: [{ bad: 'many money', good: 'a lot of money', why: 'Money es incontable.' }, { bad: 'informations', good: 'information', why: 'No tiene plural.' }, { bad: 'You should to go.', good: 'You should go.', why: 'Sin to.' }],
      }],
      vocab: [{ title: 'Incontables frecuentes', words: words(`money|dinero|ˈmʌni
information|información|ˌɪnfəˈmeɪʃn
advice|consejo|ədˈvaɪs
furniture|muebles|ˈfɜːnɪtʃə
news|noticias|njuːz
luggage|equipaje|ˈlʌɡɪdʒ
traffic|tránsito|ˈtræfɪk
weather|clima|ˈweðə`) }],
      sounds: [{ title: 'have to', note: 'Suena /hæftə/, con f.', words: ['I have to go.', 'You have to pay.'] }],
      phrases: phrases(`How much is it?|¿Cuánto cuesta?
You should try it.|Deberías probarlo.
There isn't much left.|No queda mucho.`),
      dialogues: [{ title: 'Antes del viaje', lines: [{ who: 'Vera', en: 'How much luggage can I take?', es: '¿Cuánto equipaje puedo llevar?' }, { who: 'Agent', en: 'One bag, but you have to pay for a second one.', es: 'Un bolso, pero tiene que pagar por el segundo.' }, { who: 'Vera', en: 'Do I have to print my ticket?', es: '¿Tengo que imprimir el pasaje?' }, { who: 'Agent', en: "No, you don't have to. You can show it on your phone.", es: 'No hace falta. Puede mostrarlo en el celular.' }], questions: [{ q: 'Does Vera need to print her ticket?', a: 'No', o: ['Yes', 'No'] }] }],
      speaking: ['How many languages do you speak?', 'What do you have to do at work?', 'What should a tourist see in your city?'],
      ex: [mc('How ___ brothers do you have?', 'many', ['many', 'much', 'lot']), mc('How ___ sugar do you want?', 'much', ['much', 'many', 'few']), mc('Can you give me some ___?', 'advice', ['advice', 'advices', 'an advice']), mc("You ___ pay. It's free.", "don't have to", ["don't have to", "mustn't have", 'have not']), gap('You ___ go to the doctor. (consejo)', 'should'), gap('I have a ___ friends here.', 'few'), gap('There is a ___ milk in the fridge.', 'little'), order('How much money do you need?', '¿Cuánto dinero necesitás?'), order('You should drink more water.', 'Deberías tomar más agua.'), tr('Tengo que trabajar el sábado.', ['I have to work on Saturday']), tr('No tengo mucho tiempo.', ["I don't have much time", 'I do not have much time']), fix('I need many informations.', ['I need a lot of information.', 'I need much information.'], 'Incontable.'), fix('You should to rest.', ['You should rest.'], 'Sin to.'), listen("I don't have much time."), speak('You should try it.')],
    })],
  },
]

export const b1Units: Unit[] = [
  {
    id: 'b1-1', n: 1, title: 'Hasta ahora', theme: 'Present perfect y pasado',
    lessons: [lesson({
      id: 'B1-1', title: 'For, since and so far',
      goals: ['Usar for y since', 'Contrastar present perfect y past simple', 'Hablar de tu experiencia laboral'],
      grammar: [{
        id: 'pp-for-since', title: 'Present perfect con for y since',
        summary: 'Para algo que empezó en el pasado y sigue ahora, el inglés usa present perfect. El español usa presente: «vivo acá hace 5 años».',
        rules: ['for + período: for five years.', 'since + punto de inicio: since 2020.', 'How long have you…? = ¿Hace cuánto…?', 'Present perfect continuous: enfatiza la actividad: I\'ve been working.', 'Past simple: hecho terminado: I lived there for 5 years (ya no).'],
        tables: [{ head: ['Español', 'Inglés'], rows: [['Vivo acá hace 5 años.', "I've lived here for 5 years."], ['Trabajo acá desde 2020.', "I've worked here since 2020."], ['Viví ahí 5 años.', 'I lived there for 5 years.']] }],
        examples: [{ en: 'How long have you been learning English?', es: '¿Hace cuánto estudiás inglés?' }, { en: "We've known each other since school.", es: 'Nos conocemos desde la escuela.' }],
        errors: [{ bad: 'I live here since 2020.', good: "I've lived here since 2020.", why: 'Sigue siendo cierto: present perfect.' }, { bad: 'since five years', good: 'for five years', why: 'Período: for.' }],
      }],
      vocab: [{ title: 'Trabajo y carrera', words: words(`apply for a job|postularse a un trabajo|əˌplaɪ fər ə ˈdʒɒb
experience|experiencia|ɪkˈspɪəriəns
skills|habilidades|skɪlz
colleague|colega|ˈkɒliːɡ
degree|título universitario|dɪˈɡriː
salary|sueldo|ˈsæləri
be in charge of|estar a cargo de|ˌbi ɪn ˈtʃɑːdʒ əv
get promoted|ser ascendido|ˌɡet prəˈməʊtɪd`) }],
      sounds: [{ title: "'ve y 's", note: 'Las contracciones casi no se oyen: entrená el oído.', words: ["I've worked", "she's lived", "we've known"] }],
      phrases: phrases(`How long have you been here?|¿Hace cuánto estás acá?
So far, so good.|Por ahora, todo bien.
I've been working on…|Estuve trabajando en…`),
      dialogues: [{ title: 'Una entrevista', lines: [{ who: 'Interviewer', en: 'How long have you worked in sales?', es: '¿Hace cuánto trabajás en ventas?' }, { who: 'Sol', en: "For six years. Before that I worked in a call centre.", es: 'Hace seis años. Antes trabajé en un call center.' }, { who: 'Interviewer', en: 'And have you ever managed a team?', es: '¿Alguna vez dirigiste un equipo?' }, { who: 'Sol', en: "Yes, I've been in charge of four people since last year.", es: 'Sí, estoy a cargo de cuatro personas desde el año pasado.' }], questions: [{ q: 'How many people does Sol manage?', a: 'Four', o: ['Four', 'Six', 'None'] }] }],
      speaking: ['How long have you lived in your home?', 'How long have you been studying English?', 'What have you done so far this year?'],
      writing: [{ id: 'b1w1', title: 'Mail de presentación', kind: 'email', prompt: 'Escribile a una empresa: contá tu experiencia, hace cuánto trabajás en tu área y por qué te interesa el puesto.', min: 90, max: 110, must: ['for y since', 'Past simple para trabajos anteriores', 'Saludo y cierre formal'], model: "Dear Ms Taylor,\nI am writing to apply for the receptionist position advertised on your website. I have worked in hotels for six years and I have been at the Hotel Sur in Mendoza since 2022. Before that, I worked in a travel agency, where I learned to deal with customers from different countries. I speak Spanish and English, and I enjoy solving problems. I would like to work for your company because I want to gain international experience. I am available for an interview at any time.\nI look forward to hearing from you.\nYours sincerely,\nLaura Ponce" }],
      ex: [mc("I've worked here ___ 2019.", 'since', ['since', 'for', 'from']), mc("She's been a nurse ___ ten years.", 'for', ['for', 'since', 'during']), mc('I ___ in Rome for two years, then I moved.', 'lived', ['lived', 'have lived', 'am living']), mc('How long ___ you known her?', 'have', ['have', 'do', 'did']), gap('We ___ been friends since school.', ['have', "'ve"]), gap("I've been waiting ___ an hour.", 'for'), gap('How ___ have you been here?', 'long'), order('How long have you been learning English?', '¿Hace cuánto estudiás inglés?'), order("I've worked here since last year.", 'Trabajo acá desde el año pasado.'), tr('Vivo acá hace tres años.', ["I've lived here for three years", 'I have lived here for three years', "I've been living here for three years"]), tr('Trabajo en ventas desde 2021.', ["I've worked in sales since 2021", 'I have worked in sales since 2021']), fix('I work here since 2018.', ["I've worked here since 2018.", 'I have worked here since 2018.'], 'Sigue vigente.'), fix('I have lived here since three years.', ['I have lived here for three years.', "I've lived here for three years."], 'Período: for.'), listen('How long have you worked in sales?'), speak("I've been in charge of four people since last year.")],
    })],
  },
  {
    id: 'b1-2', n: 2, title: 'Si pasara…', theme: 'Condicionales',
    lessons: [lesson({
      id: 'B1-2', title: 'If I were you',
      goals: ['Usar el primer y el segundo condicional', 'Dar consejos', 'Hablar de situaciones imaginarias'],
      grammar: [{
        id: 'conditionals', title: 'Primer y segundo condicional',
        summary: 'El primero habla de algo posible. El segundo, de algo imaginario o poco probable.',
        rules: ['Primero: If + presente, will + verbo: If it rains, I\'ll stay.', 'Segundo: If + pasado, would + verbo: If I had money, I\'d travel.', 'No se usa will ni would después de if.', 'If I were you… para dar consejos.', 'unless = if not.'],
        tables: [{ head: ['Tipo', 'If…', 'Resultado'], rows: [['1.º posible', 'If you study,', "you'll pass."], ['2.º imaginario', 'If I won the lottery,', "I'd buy a house."], ['Consejo', 'If I were you,', "I'd accept."]] }],
        examples: [{ en: "If I were you, I'd apologise.", es: 'Yo que vos, pediría perdón.' }, { en: "We won't go unless it stops raining.", es: 'No vamos a ir salvo que pare de llover.' }],
        errors: [{ bad: 'If it will rain, I stay.', good: "If it rains, I'll stay.", why: 'No va will después de if.' }, { bad: 'If I would have money…', good: 'If I had money…', why: 'Pasado después de if.' }],
      }],
      vocab: [{ title: 'Decisiones', words: words(`accept|aceptar|əkˈsept
refuse|negarse|rɪˈfjuːz
apologise|pedir perdón|əˈpɒlədʒaɪz
afford|poder pagar|əˈfɔːd
risk|riesgo|rɪsk
choice|elección|tʃɔɪs
unless|a menos que|ənˈles
in case|por si acaso|ɪn ˈkeɪs`) }],
      sounds: [{ title: "'d", note: "I'd casi no se oye. Escuchalo en pares.", words: ['I go', "I'd go", 'we like', "we'd like"] }],
      phrases: phrases(`If I were you, I'd…|Yo que vos…
What would you do if…?|¿Qué harías si…?
It depends on…|Depende de…`),
      dialogues: [{ title: 'Un consejo', lines: [{ who: 'Mora', en: "They've offered me a job in Lima, but the salary isn't great.", es: 'Me ofrecieron un trabajo en Lima, pero el sueldo no es muy bueno.' }, { who: 'Teo', en: "If I were you, I'd ask for more.", es: 'Yo que vos, pediría más.' }, { who: 'Mora', en: "And if they say no?", es: '¿Y si dicen que no?' }, { who: 'Teo', en: "Then you'll have to decide, but you won't lose anything by asking.", es: 'Tendrás que decidir, pero no perdés nada con preguntar.' }], questions: [{ q: 'What does Teo advise?', a: 'Ask for more money', o: ['Ask for more money', 'Refuse the job', 'Move to Lima now'] }] }],
      speaking: ['What would you do if you won a lot of money?', 'What will you do if you pass your exam?', 'If you could live anywhere, where would you live?'],
      writing: [{ id: 'b1w2', title: 'Artículo: un mundo sin celulares', kind: 'paragraph', prompt: 'Write an article: What would life be like without mobile phones? Would it be better or worse? Write about 100 words.', min: 90, max: 110, must: ['Segundo condicional', 'Título', 'Opinión con razones'], model: "Life without phones\nWhat would happen if mobile phones disappeared tomorrow? At first, most people would feel lost. We wouldn't know how to find a restaurant, pay for a coffee or contact our friends. However, I think there would also be some advantages. If we didn't have phones, we would talk more to the people around us, and we would sleep better. Children would play outside more often. In my opinion, life would be slower but happier. Of course, I wouldn't want to give up my phone completely, but I would love to use it less." }],
      ex: [mc('If it ___ tomorrow, we will stay home.', 'rains', ['rains', 'will rain', 'rained']), mc('If I ___ rich, I would travel.', 'were', ['were', 'am', 'will be']), mc('If I were you, I ___ accept.', 'would', ['would', 'will', 'am']), mc("We'll miss the bus ___ we hurry.", 'unless', ['unless', 'if', 'when']), gap('If you ___ hard, you will pass. (study)', 'study'), gap('If I had time, I ___ help you.', ['would', "'d"]), gap('What ___ you do if you lost your job?', 'would'), order("If I were you, I'd call her.", 'Yo que vos, la llamaría.'), order('What would you do if you won the lottery?', '¿Qué harías si ganaras la lotería?'), tr('Si llueve, me quedo en casa.', ["If it rains, I'll stay at home", 'If it rains I will stay at home']), tr('Si tuviera tiempo, viajaría.', ["If I had time, I'd travel", 'If I had time, I would travel']), fix('If it will rain, we stay.', ["If it rains, we'll stay.", 'If it rains, we will stay.'], 'Sin will tras if.'), fix('If I would know, I would tell you.', ['If I knew, I would tell you.', "If I knew, I'd tell you."], 'Pasado tras if.'), listen("If I were you, I'd ask for more."), speak('What would you do if you lost your job?')],
    })],
  },
  {
    id: 'b1-3', n: 3, title: 'Lo que pasó y quién lo hizo', theme: 'Voz pasiva y relativos',
    lessons: [lesson({
      id: 'B1-3', title: 'It was made in…',
      goals: ['Usar la voz pasiva', 'Unir ideas con who, which, where', 'Describir procesos y lugares'],
      grammar: [{
        id: 'passive-relative', title: 'Voz pasiva y oraciones de relativo',
        summary: 'La pasiva pone el foco en lo que pasó, no en quién lo hizo. Los relativos unen dos ideas.',
        rules: ['Pasiva: be + participio: It is made in China. It was built in 1900.', 'by indica quién: written by Borges.', 'who = personas; which = cosas; where = lugares; whose = de quien.', 'that puede reemplazar who/which.'],
        tables: [{ head: ['Tiempo', 'Ejemplo'], rows: [['Presente', 'English is spoken here.'], ['Pasado', 'The bridge was built in 1950.'], ['Futuro', 'You will be told soon.'], ['Perfecto', 'The email has been sent.']] }],
        examples: [{ en: "She's the woman who lives upstairs.", es: 'Es la mujer que vive arriba.' }, { en: "That's the café where we met.", es: 'Ese es el café donde nos conocimos.' }],
        errors: [{ bad: 'It was build in 1900.', good: 'It was built in 1900.', why: 'Participio.' }, { bad: 'The man which called', good: 'The man who called', why: 'Personas: who.' }],
      }],
      vocab: [{ title: 'Procesos y lugares', words: words(`build|construir|bɪld
invent|inventar|ɪnˈvent
design|diseñar|dɪˈzaɪn
produce|producir|prəˈdjuːs
grow|cultivar|ɡrəʊ
steal|robar|stiːl
arrest|detener|əˈrest
discover|descubrir|dɪˈskʌvə`) }],
      sounds: [{ title: 'Participios irregulares', words: ['built', 'written', 'stolen', 'grown'] }],
      phrases: phrases(`It's made of…|Está hecho de…
It was invented by…|Fue inventado por…
The person who…|La persona que…`),
      dialogues: [{ title: 'Un robo', lines: [{ who: 'Reporter', en: 'Was anything stolen?', es: '¿Robaron algo?' }, { who: 'Owner', en: 'Yes, two paintings were taken from the room where we keep the old collection.', es: 'Sí, se llevaron dos cuadros de la sala donde guardamos la colección antigua.' }, { who: 'Reporter', en: 'Has anyone been arrested?', es: '¿Detuvieron a alguien?' }, { who: 'Owner', en: 'Not yet, but the man who cleans the museum saw something.', es: 'Todavía no, pero el hombre que limpia el museo vio algo.' }], questions: [{ q: 'What was stolen?', a: 'Two paintings', o: ['Two paintings', 'Old coins', 'A camera'] }] }],
      speaking: ['What is your city known for?', 'Describe something that was invented in the last 50 years.', 'Who is the person who has helped you most?'],
      ex: [mc('Spanish ___ in Argentina.', 'is spoken', ['is spoken', 'speaks', 'is speaking']), mc('The Eiffel Tower ___ in 1889.', 'was built', ['was built', 'built', 'is built']), mc('She is the doctor ___ helped me.', 'who', ['who', 'which', 'where']), mc('This is the house ___ I grew up.', 'where', ['where', 'which', 'who']), mc('The film ___ we saw was great.', 'that', ['that', 'who', 'where']), gap('The email has ___ sent.', 'been'), gap('This book was written ___ a famous writer.', 'by'), gap('Coffee is ___ in Colombia. (grow)', 'grown'), order('The car was stolen last night.', 'Anoche robaron el auto.'), order('This is the woman who called you.', 'Esta es la mujer que te llamó.'), tr('El puente fue construido en 1950.', ['The bridge was built in 1950']), tr('Acá se habla inglés.', ['English is spoken here']), fix('The house was build in 2000.', ['The house was built in 2000.'], 'Participio.'), fix('The man which lives here is old.', ['The man who lives here is old.'], 'Who.'), listen('Has anyone been arrested?'), speak('It was invented by a woman.')],
    })],
  },
  {
    id: 'b1-4', n: 4, title: 'Contar lo que dijeron', theme: 'Estilo indirecto y narrar',
    lessons: [lesson({
      id: 'B1-4', title: 'She said that…',
      goals: ['Reportar lo que dijo alguien', 'Narrar con past continuous', 'Escribir una historia'],
      grammar: [{
        id: 'reported', title: 'Reported speech y past continuous',
        summary: 'Al contar lo que alguien dijo, el verbo suele retroceder un tiempo. Para narrar, el continuo da el contexto y el simple, la acción.',
        rules: ["«I'm tired» → She said (that) she was tired.", 'say sin persona; tell + persona: She told me.', 'Preguntas: He asked me where I lived (sin invertir).', 'Past continuous: was/were + -ing, acción en curso.', 'While I was cooking, the phone rang.'],
        tables: [{ head: ['Directo', 'Indirecto'], rows: [['I work here.', 'He said he worked there.'], ['I will call.', 'She said she would call.'], ['I saw it.', 'He said he had seen it.'], ['Where do you live?', 'She asked where I lived.']] }],
        examples: [{ en: 'He told me he was leaving.', es: 'Me dijo que se iba.' }, { en: 'I was walking home when it started to rain.', es: 'Volvía a casa cuando empezó a llover.' }],
        errors: [{ bad: 'She said me that…', good: 'She told me that…', why: 'Tell + persona.' }, { bad: 'He asked where did I live.', good: 'He asked where I lived.', why: 'Sin invertir.' }],
      }],
      vocab: [{ title: 'Narrar', words: words(`suddenly|de repente|ˈsʌdnli
at first|al principio|ət ˈfɜːst
in the end|al final|ɪn ði ˈend
luckily|por suerte|ˈlʌkɪli
unfortunately|lamentablemente|ʌnˈfɔːtʃənətli
meanwhile|mientras tanto|ˈmiːnwaɪl
realise|darse cuenta|ˈrɪəlaɪz
whisper|susurrar|ˈwɪspə`) }],
      sounds: [{ title: 'was débil', note: 'En narración, was suena /wəz/.', words: ['I was walking.', 'She was reading.'] }],
      phrases: phrases(`She told me that…|Me dijo que…
He asked me if…|Me preguntó si…
To make a long story short…|En resumen…`),
      dialogues: [{ title: 'Chisme de oficina', lines: [{ who: 'Dani', en: 'What did the boss say?', es: '¿Qué dijo el jefe?' }, { who: 'Rocío', en: 'He told us the office was moving next year.', es: 'Nos dijo que la oficina se muda el año que viene.' }, { who: 'Dani', en: 'Did he say where?', es: '¿Dijo adónde?' }, { who: 'Rocío', en: 'He said he would tell us on Friday.', es: 'Dijo que nos avisaría el viernes.' }], questions: [{ q: 'When will they know more?', a: 'On Friday', o: ['On Friday', 'Next year', 'Today'] }] }],
      speaking: ['Tell a story about a surprising day.', 'What did your teacher say in your last class?', 'What were you doing at 8 p.m. yesterday?'],
      writing: [{ id: 'b1w3', title: 'Historia de examen B1', kind: 'story', prompt: 'Write a story that begins: "When I opened the door, I couldn\'t believe my eyes." Write about 100 words.', min: 90, max: 110, must: ['Past simple y continuous', 'Conectores: suddenly, at first, in the end', 'Un final claro'], model: "When I opened the door, I couldn't believe my eyes. All my friends were standing in the living room and they were holding a big cake. It was my birthday, but I thought everybody had forgotten. At first, I didn't know what to say. Suddenly, my sister started to sing and everyone joined in. While we were eating, my best friend told me that they had planned the party for weeks. Unfortunately, the dog ate half of the cake, but nobody minded. In the end, we danced until midnight. It was the best birthday of my life." }],
      ex: [mc('She ___ me she was tired.', 'told', ['told', 'said', 'spoke']), mc('He ___ that he was busy.', 'said', ['said', 'told', 'talked']), mc('He asked me where ___.', 'I lived', ['I lived', 'did I live', 'do I live']), mc('I ___ when you called.', 'was sleeping', ['was sleeping', 'slept', 'sleep']), gap('While she ___ reading, the lights went out.', 'was'), gap('"I will call." → He said he ___ call.', 'would'), gap('"I am sad." → She said she ___ sad.', 'was'), order('She told me that she was leaving.', 'Me dijo que se iba.'), order('I was walking home when it started to rain.', 'Volvía a casa cuando empezó a llover.'), tr('Me preguntó si estaba bien.', ['He asked me if I was OK', 'She asked me if I was OK', 'He asked if I was OK', 'She asked if I was OK']), tr('De repente, se cortó la luz.', ['Suddenly, the lights went out', 'Suddenly the lights went out']), fix('She said me the truth.', ['She told me the truth.'], 'Tell + persona.'), fix('He asked what did I want.', ['He asked what I wanted.'], 'Sin invertir.'), listen('He told us the office was moving.'), speak('She told me that she was leaving.')],
    })],
  },
]
