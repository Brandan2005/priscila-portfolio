import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file11: Unit = {
  id: 'f11',
  n: 11,
  title: 'File 11',
  theme: 'El pasado: verbos regulares e irregulares',
  lessons: [
    lesson({
      id: '11A',
      title: 'A new life in the USA',
      sb: [67, 68],
      wb: [55, 56],
      bank: [{ label: 'Grammar Bank 11A', page: 113 }],
      goals: ['Formar el past simple regular', 'Pronunciar -ed correctamente', 'Preguntar y negar con did', 'Contar una experiencia en otro país'],
      grammar: [
        {
          id: 'past-regular',
          title: 'Past simple: verbos regulares',
          summary: 'Se agrega -ed y la forma es igual para todas las personas. Para negar y preguntar se usa did, y el verbo vuelve a su forma base.',
          rules: [
            'Afirmativo: I worked. She arrived. They studied.',
            "Negativo: didn't + verbo base: He didn't want a coffee.",
            'Pregunta: Did + sujeto + verbo base: Did you watch TV?',
            "Respuesta corta: Yes, I did. / No, I didn't.",
            'Ortografía: + ed (work → worked), termina en e: + d (live → lived), consonante + y → ied (study → studied), consonante-vocal-consonante: se duplica (stop → stopped).',
          ],
          tables: [
            {
              head: ['Regla', 'Verbo', 'Pasado'],
              rows: [
                ['+ ed', 'work, finish', 'worked, finished'],
                ['termina en e: + d', 'live, change', 'lived, changed'],
                ['consonante + y: -ied', 'study, cry', 'studied, cried'],
                ['duplica', 'stop, travel', 'stopped, travelled'],
              ],
            },
            {
              head: ['Sonido de -ed', 'Cuándo', 'Ejemplos'],
              rows: [
                ['/d/', 'después de sonidos sonoros', 'arrived, played, listened'],
                ['/t/', 'después de /p k f s ʃ tʃ/', 'booked, looked, packed, watched'],
                ['/ɪd/', 'solo después de /t/ o /d/: agrega una sílaba', 'rented, invited, wanted, needed'],
              ],
            },
          ],
          examples: [
            { en: 'We rented a house near the university.', es: 'Alquilamos una casa cerca de la universidad.' },
            { en: "They didn't want to sleep.", es: 'No querían dormir.' },
            { en: 'Did she walk to work? Yes, she did.', es: '¿Fue caminando al trabajo? Sí.' },
          ],
          errors: [
            { bad: "I didn't arrived.", good: "I didn't arrive.", why: 'Con didn\'t, verbo base.' },
            { bad: 'Did you watched TV?', good: 'Did you watch TV?', why: 'Con did, verbo base.' },
            { bad: 'He studyed.', good: 'He studied.', why: 'Consonante + y → ied.' },
            { bad: 'worked /wɜːkɪd/', good: 'worked /wɜːkt/', why: 'La -ed casi nunca agrega una sílaba.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Regular verbs',
          words: words(`decide|decidir|dɪˈsaɪd
invite|invitar|ɪnˈvaɪt
offer|ofrecer|ˈɒfə
miss|extrañar, perder|mɪs
visit|visitar|ˈvɪzɪt
pick|recoger, elegir|pɪk
return|volver|rɪˈtɜːn
rent|alquilar|rent
book|reservar|bʊk
pack|empacar|pæk
arrive|llegar|əˈraɪv
stay|quedarse|steɪ
start|empezar|stɑːt
need|necesitar|niːd`),
        },
        {
          title: 'Vivir afuera',
          words: words(`abroad|en el exterior|əˈbrɔːd
a designer|un/a diseñador/a|dɪˈzaɪnə
a National Park|un parque nacional|ˌnæʃnəl ˈpɑːk
public transport|transporte público|ˌpʌblɪk ˈtrænspɔːt
a trumpet|una trompeta|ˈtrʌmpɪt
a sports club|un club deportivo|ˈspɔːts klʌb
blueberries|arándanos|ˈbluːbəriz
cheaper than|más barato que|ˈtʃiːpə ðən
a dream|un sueño|driːm
a journey|un viaje|ˈdʒɜːni
heavy|pesado/a|ˈhevi`),
        },
      ],
      sounds: [
        { title: '-ed = /d/', words: ['arrived', 'played', 'listened', 'travelled'] },
        { title: '-ed = /t/', words: ['booked', 'looked', 'packed', 'stopped', 'talked'] },
        { title: '-ed = /ɪd/', note: 'Solo después de t o d: suma una sílaba.', words: ['rented', 'invited', 'wanted', 'waited', 'decided', 'needed'] },
      ],
      phrases: phrases(`We wanted to live abroad.|Queríamos vivir en el exterior.
At first…|Al principio…
Did you decide to go?|¿Decidieron ir?
Yes, we did.|Sí.`),
      dialogues: [
        {
          title: 'Un año afuera',
          lines: [
            { who: 'Gabi', en: 'Did you like living in Canada?', es: '¿Te gustó vivir en Canadá?' },
            { who: 'Rama', en: 'Yes, I did, but at first I missed my family.', es: 'Sí, pero al principio extrañaba a mi familia.' },
            { who: 'Gabi', en: 'Did you work there?', es: '¿Trabajaste ahí?' },
            { who: 'Rama', en: 'Yes, I worked in a café and I studied English.', es: 'Sí, trabajé en un café y estudié inglés.' },
            { who: 'Gabi', en: 'Why did you return?', es: '¿Por qué volviste?' },
            { who: 'Rama', en: 'My visa finished in June.', es: 'Mi visa terminó en junio.' },
          ],
          questions: [{ q: 'What did Rama miss?', a: 'The family', o: ['The food', 'The family', 'The job'] }],
        },
      ],
      speaking: ['Did you listen to the radio this morning?', 'Did you walk to work or school yesterday?', 'Did you watch TV last night? What?', 'Did you study English last weekend?', 'Do you know anyone who lived in another country?'],
      ex: [
        mc('Past of work:', 'worked', ['worked', 'workt', 'worken']),
        mc('Past of study:', 'studied', ['studied', 'studyed', 'studed']),
        mc('Past of stop:', 'stopped', ['stopped', 'stoped', 'stoppt']),
        mc('Past of live:', 'lived', ['lived', 'liveed', 'livd']),
        mc('Past of travel:', 'travelled', ['travelled', 'travelt', 'travellied']),
        mc('She ___ the film.', "didn't like", ["didn't like", "didn't liked", "not liked"]),
        mc('___ you visit your parents?', 'Did', ['Did', 'Do', 'Were']),
        mc('A: Did they arrive late? B: No, they ___', "didn't.", ["didn't.", "don't.", "weren't."]),
        mc('In which verb is -ed pronounced /ɪd/?', 'wanted', ['wanted', 'worked', 'played']),
        mc('In which verb is -ed pronounced /t/?', 'looked', ['looked', 'needed', 'arrived']),
        gap('We ___ tennis yesterday. (play)', ['played']),
        gap('I ___ a house near the beach. (rent)', ['rented']),
        gap('He ___ a big bag. (carry)', ['carried']),
        gap('They ___ for the bus. (wait)', ['waited']),
        gap('I ___ TV last night. (no watch)', ["didn't watch", 'did not watch']),
        gap('___ you finish your homework?', ['Did']),
        gap('Where ___ you study?', ['did']),
        order('Did you like the concert?', '¿Te gustó el recital?'),
        order("We didn't stay at a hotel.", 'No nos quedamos en un hotel.'),
        order('When did you arrive in Japan?', '¿Cuándo llegaste a Japón?'),
        order('They invited their friends to the pub.', 'Invitaron a sus amigos al bar.'),
        tr('Ayer trabajé mucho.', ['I worked a lot yesterday', 'Yesterday I worked a lot']),
        tr('¿Miraste la película?', ['Did you watch the film']),
        tr('No estudié.', ["I didn't study", 'I did not study']),
        tr('Extrañamos a nuestros amigos.', ['We missed our friends']),
        fix("He didn't worked yesterday.", ["He didn't work yesterday."], "Con didn't, verbo base."),
        fix('Did you liked it?', ['Did you like it?'], 'Con did, verbo base.'),
        fix('She studyed French.', ['She studied French.'], 'Ortografía.'),
        fix('They stoped at a café.', ['They stopped at a café.'], 'Doble p.'),
        pick('wanted', ['want', 'wanted']),
        pick('We booked our flights.', ['We book our flights.', 'We booked our flights.']),
        pick('rented', ['rent', 'rented']),
        listen('We arrived in North Carolina.', 'Llegamos a Carolina del Norte.'),
        listen('She looked at the books.', 'Miró los libros.'),
        speak('We packed seven heavy suitcases.'),
        speak('We invited our friends to our local pub.'),
      ],
    }),
    lesson({
      id: '11B',
      title: 'How was your day?',
      sb: [69, 70],
      wb: [57, 58],
      bank: [
        { label: 'Grammar Bank 11B', page: 113 },
        { label: 'Writing Bank 5: a blog post', page: 88 },
      ],
      goals: ['Usar got, went, had, did', 'Contar qué hiciste ayer', 'Usar frases con get, go, have, do', 'Escribir un blog ordenando con then y after that'],
      grammar: [
        {
          id: 'past-irregular',
          title: 'Past simple irregular: get, go, have, do',
          summary: 'Los irregulares cambian solo en afirmativo. En negativo y pregunta se usa did + verbo base, igual que los regulares.',
          rules: [
            'get → got, go → went, have → had, do → did.',
            "Negativo: I didn't go. (nunca «didn't went»)",
            'Pregunta: Did you have breakfast? (nunca «Did you had…?»)',
            'QuASI: What time did you get up?',
            'Did puede ser auxiliar o verbo principal: What did you do? I did my homework.',
          ],
          tables: [
            {
              head: ['Presente', 'Pasado +', 'Pasado −', 'Pasado ?'],
              rows: [
                ['I get up', 'I got up', "I didn't get up", 'Did you get up?'],
                ['I go', 'I went', "I didn't go", 'Did you go?'],
                ['I have', 'I had', "I didn't have", 'Did you have?'],
                ['I do', 'I did', "I didn't do", 'Did you do?'],
              ],
            },
          ],
          examples: [
            { en: 'I got up late yesterday.', es: 'Ayer me levanté tarde.' },
            { en: 'We went to the beach.', es: 'Fuimos a la playa.' },
            { en: 'What did you do last night?', es: '¿Qué hiciste anoche?' },
          ],
          errors: [
            { bad: "I didn't went.", good: "I didn't go.", why: 'Verbo base con didn\'t.' },
            { bad: 'Did you had lunch?', good: 'Did you have lunch?', why: 'Verbo base con did.' },
            { bad: 'I goed to work.', good: 'I went to work.', why: 'Go es irregular.' },
            { bad: 'Where you went?', good: 'Where did you go?', why: 'Falta did.' },
          ],
        },
        {
          id: 'sequencing',
          title: 'Ordenar un relato',
          summary: 'Fundamental para el writing del parcial y para la historia con imágenes de A2 Key.',
          rules: ['First, … / Then, … / After that, … / After breakfast, … / In the evening, … / Finally, …'],
          examples: [
            { en: 'I got up at 7. Then I had a shower. After that, I went to work.', es: 'Me levanté a las 7. Después me duché. Luego fui a trabajar.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Verb phrases',
          words: words(`get a flight|tomar un vuelo|ˌɡet ə ˈflaɪt
get a taxi|tomar un taxi|ˌɡet ə ˈtæksi
get home|llegar a casa|ˌɡet ˈhəʊm
get up early|levantarse temprano|ˌɡet ʌp ˈɜːli
have a coffee|tomar un café|ˌhæv ə ˈkɒfi
have a nice day|pasar un lindo día|ˌhæv ə naɪs ˈdeɪ
have a shower|ducharse|ˌhæv ə ˈʃaʊə
have breakfast|desayunar|ˌhæv ˈbrekfəst
have dinner|cenar|ˌhæv ˈdɪnə
have lunch|almorzar|ˌhæv ˈlʌntʃ
go out|salir|ˌɡəʊ ˈaʊt
go to bed|acostarse|ˌɡəʊ tə ˈbed
go to school|ir a la escuela|ˌɡəʊ tə ˈskuːl
do homework|hacer la tarea|ˌduː ˈhəʊmwɜːk
do housework|hacer las tareas de la casa|ˌduː ˈhaʊswɜːk
do sport|hacer deporte|ˌduː ˈspɔːt
do yoga|hacer yoga|ˌduː ˈjəʊɡə`),
        },
        {
          title: 'Más palabras',
          words: words(`an early flight|un vuelo temprano|ən ˌɜːli ˈflaɪt
an exam|un examen|ɪɡˈzæm
a noise|un ruido|nɔɪz
eyes|ojos|aɪz
an operation|una operación|ˌɒpəˈreɪʃn
a soldier|un/a soldado|ˈsəʊldʒə
a special day|un día especial|ˌspeʃl ˈdeɪ
the 21st century|el siglo XXI|ðə ˌtwenti fɜːst ˈsentʃəri
pretty|lindo/a|ˈprɪti
shave|afeitarse|ʃeɪv
enjoy|disfrutar|ɪnˈdʒɔɪ
go to hospital|ir al hospital|ˌɡəʊ tə ˈhɒspɪtl
get married|casarse|ˌɡet ˈmærid
have a party|hacer una fiesta|ˌhæv ə ˈpɑːti`),
        },
      ],
      sounds: [{ title: 'Ritmo en el pasado', note: 'Did you suena /dɪdʒu/.', words: ['What time did you get up?', 'Did you have breakfast?', 'What did you do then?'] }],
      phrases: phrases(`I'm back.|Ya volví.
How was your day?|¿Cómo estuvo tu día?
Did you have a good day?|¿Tuviste un buen día?
Yes, I had a great day.|Sí, tuve un día genial.
ask somebody to marry you|pedirle a alguien que se case con vos`),
      dialogues: [
        {
          title: '¿Cómo estuvo tu día?',
          lines: [
            { who: 'Ana', en: "Hi! I'm back. How was your day?", es: '¡Hola! Ya volví. ¿Cómo estuvo tu día?' },
            { who: 'Lucas', en: 'It was fine. I got up early and I went to the gym.', es: 'Bien. Me levanté temprano y fui al gimnasio.' },
            { who: 'Ana', en: 'Did you have lunch at home?', es: '¿Almorzaste en casa?' },
            { who: 'Lucas', en: "No, I didn't. I had a sandwich at work.", es: 'No. Comí un sándwich en el trabajo.' },
            { who: 'Ana', en: 'And what did you do after work?', es: '¿Y qué hiciste después del trabajo?' },
            { who: 'Lucas', en: 'I did the housework. Look!', es: 'Hice las tareas de la casa. ¡Mirá!' },
          ],
          questions: [{ q: 'Where did Lucas have lunch?', a: 'At work', o: ['At home', 'At work', 'At the gym'] }],
        },
      ],
      speaking: ['What time did you get up yesterday?', 'Did you have breakfast? What did you have?', 'Where did you go last weekend?', 'What did you do last night?', 'Tell me about your day yesterday, from morning to night.'],
      writing: [
        {
          id: 'w-blog',
          title: 'Blog: mi día de ayer',
          kind: 'story',
          prompt: 'Escribí un post contando qué hiciste ayer. Ordená los hechos con then, after that, after breakfast, in the evening.',
          min: 60,
          max: 100,
          must: ['Verbos en pasado (regulares e irregulares)', 'Then / After that para ordenar', "Una negación con didn't + verbo base", 'Una opinión final con was'],
          model: "Yesterday was a busy day for me. I got up at 6.30 and I had a shower. Then I had breakfast. I didn't eat very much because I was nervous about my English exam. After that, I went to the institute by bus. The exam was difficult, but I answered all the questions. In the evening, I went out for dinner with my family. It was a good day!",
        },
      ],
      ex: [
        mc('Past of go:', 'went', ['went', 'goed', 'gone']),
        mc('Past of have:', 'had', ['had', 'haved', 'has']),
        mc('Past of get:', 'got', ['got', 'getted', 'gotten up']),
        mc('Past of do:', 'did', ['did', 'doed', 'done']),
        mc('I ___ to the cinema yesterday.', "didn't go", ["didn't go", "didn't went", 'not went']),
        mc('___ you have breakfast?', 'Did', ['Did', 'Do you did', 'Had']),
        mc('What ___ you do last night?', 'did', ['did', 'do', 'were']),
        mc('___ yoga', 'do', ['do', 'have', 'get']),
        mc('___ a taxi', 'get', ['get', 'do', 'make']),
        gap('We ___ to the beach last Sunday. (go)', ['went']),
        gap('I ___ up at 7 this morning. (get)', ['got']),
        gap('She ___ a great day. (have)', ['had']),
        gap('They ___ their homework. (do)', ['did']),
        gap('He ___ have lunch. (negative)', ["didn't", 'did not']),
        gap('What time ___ you go to bed?', ['did']),
        gap('First I got up. ___ I had breakfast.', ['Then'], 'después'),
        order('What time did you get up?', '¿A qué hora te levantaste?'),
        order("I didn't have breakfast this morning.", 'Esta mañana no desayuné.'),
        order('Where did you go on Saturday?', '¿Adónde fuiste el sábado?'),
        order('We had lunch in the café.', 'Almorzamos en el café.'),
        tr('Ayer fui al gimnasio.', ['I went to the gym yesterday', 'Yesterday I went to the gym']),
        tr('¿Qué hiciste anoche?', ['What did you do last night']),
        tr('No fui a clase.', ["I didn't go to class", 'I did not go to class']),
        tr('¿Cómo estuvo tu día?', ['How was your day']),
        tr('Tuvimos una fiesta.', ['We had a party']),
        fix("I didn't went to work.", ["I didn't go to work."], "Con didn't: verbo base."),
        fix('Did you had a good day?', ['Did you have a good day?'], 'Con did: verbo base.'),
        fix('Where you went?', ['Where did you go?'], 'Falta did.'),
        fix('We goed to Mar del Plata.', ['We went to Mar del Plata.'], 'Irregular.'),
        pick('We went to the British Museum.', ['We went to the British Museum.', 'We go to the British Museum.']),
        pick('I had toast and coffee.', ['I have toast and coffee.', 'I had toast and coffee.']),
        listen('What did you have?', '¿Qué comiste?'),
        listen('I got up at 7.30.', 'Me levanté a las 7.30.'),
        speak('What did you do then?'),
        speak('I had toast and coffee.'),
      ],
    }),
    lesson({
      id: 'PE6',
      kind: 'practical',
      title: 'Is there a bank near here?',
      sb: [71, 72],
      wb: [59, 60],
      goals: ['Preguntar cómo llegar', 'Dar indicaciones', 'Usar preposiciones de lugar', 'Sonar amable al preguntar'],
      grammar: [
        {
          id: 'directions',
          title: 'Indicaciones y preposiciones de lugar',
          summary: 'Con pocas frases podés pedir y dar direcciones. Aparece seguido en exámenes orales.',
          rules: [
            'next to = al lado de; opposite = enfrente de; between = entre.',
            'on the corner (of) = en la esquina (de).',
            'on the left / on the right = a la izquierda / derecha.',
            'Turn left. Turn right. Go straight on.',
            'Para ser amable: Excuse me. Is there a … near here?',
          ],
          tables: [
            {
              head: ['Frase', 'Significado'],
              rows: [
                ['Turn left.', 'Doblá a la izquierda.'],
                ['Turn right.', 'Doblá a la derecha.'],
                ['Go straight on.', 'Seguí derecho.'],
                ["It's on the corner.", 'Está en la esquina.'],
                ["It's opposite the bank.", 'Está enfrente del banco.'],
              ],
            },
          ],
          examples: [
            { en: "There's one on the corner of King Street.", es: 'Hay uno en la esquina de King Street.' },
            { en: "It's between the cinema and the gym.", es: 'Está entre el cine y el gimnasio.' },
          ],
          errors: [
            { bad: 'next the bank', good: 'next to the bank', why: 'Next va con to.' },
            { bad: 'opposite of the bank', good: 'opposite the bank', why: 'Opposite no lleva of.' },
            { bad: 'Go straight.', good: 'Go straight on.', why: 'Frase fija en británico.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Prepositions of place',
          words: words(`next to|al lado de|ˈnekst tə
opposite|enfrente de|ˈɒpəzɪt
between|entre|bɪˈtwiːn
on the corner|en la esquina|ɒn ðə ˈkɔːnə
on the left|a la izquierda|ɒn ðə ˈleft
on the right|a la derecha|ɒn ðə ˈraɪt`),
        },
        {
          title: 'La ciudad',
          words: words(`a cash machine|un cajero|ˈkæʃ məˌʃiːn
a train station|una estación de tren|ˈtreɪn ˌsteɪʃn
a hospital|un hospital|ˈhɒspɪtl
a chemist's|una farmacia|ˈkemɪsts
a post office|un correo|ˈpəʊst ˌɒfɪs
a bookshop|una librería|ˈbʊkʃɒp
a factory|una fábrica|ˈfæktri
a road|una calle, ruta|rəʊd
a street|una calle|striːt`),
        },
      ],
      sounds: [{ title: 'Entonación amable', note: 'Al pedir algo a un desconocido, la voz sube y baja más. Una voz plana suena brusca.', words: ['Excuse me.', 'Is there a bank near here?', 'Thanks very much.'] }],
      phrases: phrases(`Is there a cash machine near here?|¿Hay un cajero cerca?
Thanks very much.|Muchas gracias.
You're welcome.|De nada.
I don't believe it!|¡No lo puedo creer!
Excuse me, this cash machine isn't working.|Disculpe, este cajero no funciona.
It only takes about 15 minutes.|Tarda solo unos 15 minutos.
Turn left when you leave the station.|Doblá a la izquierda cuando salgas de la estación.`),
      dialogues: [
        {
          title: 'Cómo llegar',
          lines: [
            { who: 'Tourist', en: 'Excuse me. Is there a bank near here?', es: 'Disculpe. ¿Hay un banco cerca?' },
            { who: 'Woman', en: 'Yes. Go straight on and turn left. It\'s on the right, next to the cinema.', es: 'Sí. Siga derecho y doble a la izquierda. Está a la derecha, al lado del cine.' },
            { who: 'Tourist', en: 'Sorry, where is it?', es: 'Perdón, ¿dónde está?' },
            { who: 'Woman', en: 'Next to the cinema, opposite the park.', es: 'Al lado del cine, enfrente del parque.' },
            { who: 'Tourist', en: 'Thanks very much.', es: 'Muchas gracias.' },
            { who: 'Woman', en: "You're welcome.", es: 'De nada.' },
          ],
          questions: [{ q: 'Where is the bank?', a: 'Next to the cinema', o: ['Opposite the cinema', 'Next to the cinema', 'On the corner'] }],
        },
      ],
      speaking: ['Explain how to go from your house to the nearest bus stop.', 'Is there a bank near your house? Where is it?', 'Ask for directions to the train station, politely.'],
      ex: [
        mc('The bank is ___ the cinema and the gym.', 'between', ['between', 'next', 'opposite of']),
        mc('The hotel is ___ the station.', 'next to', ['next to', 'next', 'next of']),
        mc('The park is ___ the school.', 'opposite', ['opposite', 'opposite of', 'opposite to of']),
        mc('Spanish «seguí derecho» is…', 'Go straight on.', ['Go straight on.', 'Turn right.', 'Go right.']),
        mc('After "Thanks very much" you say…', "You're welcome.", ["You're welcome.", 'Excuse me.', 'Sorry.']),
        gap('Turn ___ at the corner. (izquierda)', ['left']),
        gap('Turn ___. (derecha)', ['right']),
        gap('Go ___ on.', ['straight']),
        gap("It's on the ___ of King Street.", ['corner']),
        gap('Is there a bank ___ here?', ['near']),
        gap("This cash machine isn't ___.", ['working']),
        order('Is there a cash machine near here?', '¿Hay un cajero cerca?'),
        order("It's opposite the school.", 'Está enfrente de la escuela.'),
        order('Turn left and go straight on.', 'Doblá a la izquierda y seguí derecho.'),
        tr('Doblá a la derecha.', ['Turn right']),
        tr('Está al lado del banco.', ["It's next to the bank", 'It is next to the bank']),
        tr('¿Hay un hospital cerca?', ['Is there a hospital near here']),
        tr('¡No lo puedo creer!', ["I don't believe it"]),
        fix("It's next the park.", ["It's next to the park.", 'It is next to the park.'], 'Next to.'),
        fix("It's opposite of the bank.", ["It's opposite the bank.", 'It is opposite the bank.'], 'Sin of.'),
        fix('Turn at left.', ['Turn left.'], 'Sin at.'),
        pick('Turn left.', ['Turn left.', 'Turn right.']),
        pick('opposite', ['opposite', 'between', 'next to']),
        listen('Excuse me. Is there a bank near here?', 'Disculpe. ¿Hay un banco cerca?'),
        listen("It's on the right.", 'Está a la derecha.'),
        speak('Excuse me. Is there a cash machine near here?'),
        speak("Yes, there's one on the corner of King Street and East Road."),
      ],
    }),
  ],
}
