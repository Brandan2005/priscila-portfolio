import { gap, fix, lesson, listen, mc, order, phrases, pick, speak, tr, words, type Unit } from '../types'

export const file6: Unit = {
  id: 'f6',
  n: 6,
  title: 'File 6',
  theme: 'Trabajos y tu día a día',
  lessons: [
    lesson({
      id: '6A',
      title: 'Old friends?',
      sb: [37, 38],
      wb: [31, 32],
      bank: [
        { label: 'Grammar Bank 6A', page: 103 },
        { label: 'Vocabulary Bank: Jobs and places of work', page: 125 },
      ],
      goals: ['Hablar de trabajos', 'Usar present simple con he, she, it', 'Preguntar Why? y responder Because…', 'Escribir sobre el trabajo de alguien'],
      grammar: [
        {
          id: 'ps-third',
          title: 'Present simple: he, she, it',
          summary: 'En tercera persona el verbo lleva -s en afirmativo. En negativo y pregunta la s pasa al auxiliar: doesn\'t y does.',
          rules: [
            'Afirmativo: He works, She lives, It finishes.',
            "Negativo: He doesn't work. (el verbo pierde la s)",
            "Pregunta: Does she work? Yes, she does. / No, she doesn't.",
            'Con palabra interrogativa: Where does he work? What does she do?',
            'Ortografía: + es después de ch, sh, s, ss, x (watches, finishes). Consonante + y → -ies (studies).',
            'Irregulares: have → has, go → goes, do → does.',
          ],
          tables: [
            {
              head: ['', 'I / you / we / they', 'he / she / it'],
              rows: [
                ['+', 'I work.', 'He works.'],
                ['−', "I don't work.", "He doesn't work."],
                ['?', 'Do you work?', 'Does she work?'],
                ['Corta', "Yes, I do. / No, I don't.", "Yes, she does. / No, she doesn't."],
              ],
            },
            {
              head: ['Verbo', 'Tercera persona', 'Regla'],
              rows: [
                ['live', 'lives', '+ s'],
                ['watch', 'watches', '+ es'],
                ['study', 'studies', 'consonante + y → ies'],
                ['have / go / do', 'has / goes / does', 'irregulares'],
              ],
            },
          ],
          examples: [
            { en: 'She works in a hospital.', es: 'Trabaja en un hospital.' },
            { en: "He doesn't speak English at work.", es: 'No habla inglés en el trabajo.' },
            { en: 'What does your sister do?', es: '¿A qué se dedica tu hermana?' },
          ],
          errors: [
            { bad: 'She work in a bank.', good: 'She works in a bank.', why: 'Falta la s de tercera persona: el error más penalizado en A1-A2.' },
            { bad: "He doesn't works.", good: "He doesn't work.", why: 'La s ya está en doesn\'t.' },
            { bad: 'Does she works?', good: 'Does she work?', why: 'Lo mismo en preguntas.' },
            { bad: 'She have a dog.', good: 'She has a dog.', why: 'Have es irregular.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'Trabajos',
          words: words(`a teacher|un/a profesor/a|ˈtiːtʃə
a doctor|un/a médico/a|ˈdɒktə
a nurse|un/a enfermero/a|nɜːs
a journalist|un/a periodista|ˈdʒɜːnəlɪst
a waiter|un/a mozo/a|ˈweɪtə
a shop assistant|un/a vendedor/a|ˈʃɒp əˌsɪstənt
a receptionist|un/a recepcionista|rɪˈsepʃənɪst
a police officer|un/a policía|pəˈliːs ˌɒfɪsə
a factory worker|un/a obrero/a|ˈfæktri ˌwɜːkə
a taxi driver|un/a taxista|ˈtæksi ˌdraɪvə
a lawyer|un/a abogado/a|ˈlɔːjə
a chef|un/a chef|ʃef
a barman|un barman|ˈbɑːmən
a banker|un/a banquero/a|ˈbæŋkə`),
        },
        {
          title: 'Lugares de trabajo y situación',
          words: words(`in a hospital|en un hospital|ɪn ə ˈhɒspɪtl
in a shop|en un negocio|ɪn ə ˈʃɒp
in a restaurant|en un restaurante|ɪn ə ˈrestrɒnt
in an office|en una oficina|ɪn ən ˈɒfɪs
in a school|en una escuela|ɪn ə ˈskuːl
in a factory|en una fábrica|ɪn ə ˈfæktri
from home|desde casa|frəm ˈhəʊm
in the street|en la calle|ɪn ðə ˈstriːt
a company|una empresa|ˈkʌmpəni
unemployed|desempleado/a|ˌʌnɪmˈplɔɪd
retired|jubilado/a|rɪˈtaɪəd
a student|un/a estudiante|ˈstjuːdnt
economics|economía|ˌekəˈnɒmɪks
customers|clientes|ˈkʌstəməz
dishes|platos|ˈdɪʃɪz
meetings|reuniones|ˈmiːtɪŋz
multinational|multinacional|ˌmʌltiˈnæʃnəl
intelligent|inteligente|ɪnˈtelɪdʒənt
blonde|rubio/a|blɒnd`),
        },
      ],
      sounds: [
        { title: 'Terminación -es = /ɪz/', note: 'Solo suma una sílaba después de ch, sh, s, x.', words: ['finishes', 'teaches', 'watches'] },
        { title: 'Terminación sin sílaba extra', words: ['does', 'goes', 'likes', 'lives', 'writes'] },
      ],
      phrases: phrases(`What does she do?|¿A qué se dedica?
Where does he work?|¿Dónde trabaja?
She's a journalist.|Es periodista.
She doesn't wear glasses.|No usa anteojos.
He's married to Laura.|Está casado con Laura.
Great to see you.|Qué bueno verte.
How sad!|¡Qué triste!
I love your shoes.|Me encantan tus zapatos.
Why? Because…|¿Por qué? Porque…`),
      dialogues: [
        {
          title: 'Hablando de trabajo',
          lines: [
            { who: 'Lía', en: 'What does your brother do?', es: '¿A qué se dedica tu hermano?' },
            { who: 'Tomi', en: "He's a nurse.", es: 'Es enfermero.' },
            { who: 'Lía', en: 'Where does he work?', es: '¿Dónde trabaja?' },
            { who: 'Tomi', en: 'He works in a hospital in La Plata.', es: 'En un hospital de La Plata.' },
            { who: 'Lía', en: 'Does he like his job?', es: '¿Le gusta su trabajo?' },
            { who: 'Tomi', en: 'Yes, he does, because he helps people.', es: 'Sí, porque ayuda a la gente.' },
          ],
          questions: [{ q: 'Why does he like his job?', a: 'He helps people.', o: ['He helps people.', 'He works at night.', 'It is near his house.'] }],
        },
      ],
      speaking: ['What do you do?', 'What does your mother do?', 'Where does your best friend work?', 'Do you speak English at work? Why?', 'Describe a person you know who has a job.'],
      writing: [
        {
          id: 'w-job',
          title: 'Dos personas y sus trabajos',
          kind: 'paragraph',
          prompt: 'Escribí un párrafo sobre dos personas que conozcas: qué hacen, dónde trabajan, si hablan inglés y si les gusta su trabajo. Explicá por qué con because.',
          min: 50,
          max: 70,
          must: ['Verbos con -s en tercera persona', "Al menos una negación con doesn't", 'Usá because', 'Nombrá el lugar de trabajo'],
          model: "My mother is a teacher. She works at a primary school in Paraná. She doesn't speak English at work, but she loves her job because she likes children. My friend Gabi is a waiter. He works in a restaurant in the city centre and he speaks English because a lot of tourists go there.",
        },
      ],
      ex: [
        mc('She ___ in an office.', 'works', ['works', 'work', 'is work']),
        mc('He ___ TV every day.', 'watches', ['watches', 'watchs', 'watch']),
        mc('My sister ___ history.', 'studies', ['studies', 'studys', 'study']),
        mc('He ___ two children.', 'has', ['has', 'have', 'haves']),
        mc("She ___ meat.", "doesn't eat", ["doesn't eat", "don't eat", "doesn't eats"]),
        mc('___ he speak English?', 'Does', ['Does', 'Do', 'Is']),
        mc('A: Does she like her job? B: Yes, she ___', 'does.', ['does.', 'do.', 'likes.']),
        mc('A doctor works in a…', 'hospital', ['hospital', 'factory', 'school']),
        mc('A person who has no job is…', 'unemployed', ['unemployed', 'retired', 'married']),
        gap('He ___ to work by bus. (go)', ['goes']),
        gap('She ___ her homework at night. (do)', ['does']),
        gap('The film ___ at 10. (finish)', ['finishes']),
        gap('What ___ he do?', ['does']),
        gap('Where ___ she work?', ['does']),
        gap('He ___ like coffee. (no)', ["doesn't", 'does not']),
        gap('A person who works in a restaurant serving food is a ___.', ['waiter']),
        order('What does your sister do?', '¿A qué se dedica tu hermana?'),
        order("He doesn't speak French.", 'Él no habla francés.'),
        order('Does she live near here?', '¿Vive cerca de acá?'),
        tr('Ella trabaja en un hospital.', ['She works in a hospital']),
        tr('Él no tiene auto.', ["He doesn't have a car", 'He does not have a car']),
        tr('¿A qué se dedica ella?', ['What does she do']),
        tr('Mi padre está jubilado.', ["My father's retired", 'My father is retired']),
        tr('Porque le gusta.', ['Because he likes it', 'Because she likes it']),
        fix('She work in a bank.', ['She works in a bank.'], 'Falta la s.'),
        fix("He don't like fish.", ["He doesn't like fish."], "Con he: doesn't."),
        fix('Does she speaks Spanish?', ['Does she speak Spanish?'], 'Verbo base después de does.'),
        fix('He have a big house.', ['He has a big house.'], 'Have → has.'),
        fix('My brother is work in a shop.', ['My brother works in a shop.'], 'Sobra is.'),
        pick('She watches TV.', ['She watches TV.', 'She watch TV.']),
        pick('finishes', ['finish', 'finishes']),
        listen('What does he do?', '¿A qué se dedica él?'),
        listen('He works in a hospital.', 'Trabaja en un hospital.'),
        speak("Does he like his job? Yes, he does."),
        speak('She teaches French.'),
      ],
    }),
    lesson({
      id: '6B',
      title: 'Good morning, goodnight',
      sb: [39, 40],
      wb: [33, 34],
      bank: [
        { label: 'Grammar Bank 6B', page: 103 },
        { label: 'Vocabulary Bank: A typical day', page: 126 },
      ],
      goals: ['Describir tu día', 'Usar always, usually, sometimes, never', 'Ordenar acciones con then y after', 'Diferenciar make y do'],
      grammar: [
        {
          id: 'adverbs-frequency',
          title: 'Adverbios de frecuencia',
          summary: 'Dicen con qué frecuencia hacés algo, y van antes del verbo principal.',
          rules: [
            'always 100% · usually · sometimes 50% · never 0%.',
            'Van antes del verbo: I always have breakfast.',
            'Van después de be: She is usually tired.',
            'En preguntas, después del sujeto: Do you usually get up early?',
            "Never va con verbo positivo: He never eats meat (no «doesn't never»).",
          ],
          tables: [
            {
              head: ['Adverbio', 'Ejemplo'],
              rows: [
                ['always', 'I always have breakfast.'],
                ['usually', 'They usually finish at 5.'],
                ['sometimes', 'She sometimes watches TV.'],
                ['never', 'He never eats meat.'],
              ],
            },
          ],
          examples: [
            { en: 'What time do you usually get up?', es: '¿A qué hora te levantás normalmente?' },
            { en: 'I never go to bed before 12.', es: 'Nunca me acuesto antes de las 12.' },
          ],
          errors: [
            { bad: 'I have always breakfast.', good: 'I always have breakfast.', why: 'Antes del verbo principal.' },
            { bad: "He doesn't never eat meat.", good: 'He never eats meat.', why: 'No hay doble negación.' },
            { bad: 'Usually does she go shopping?', good: 'Does she usually go shopping?', why: 'Después del sujeto.' },
          ],
        },
        {
          id: 'make-do-go',
          title: 'make, do y go',
          summary: 'Algunas combinaciones se memorizan.',
          rules: [
            'make dinner, make coffee.',
            'do housework, do homework, do exercise.',
            'go to the gym, go to the cinema, go to work, go to school, go to bed.',
            'go home sin to: nunca «go to home».',
            'Se dice by bus, by train, by car.',
          ],
          examples: [
            { en: 'I make dinner at 8.', es: 'Hago la cena a las 8.' },
            { en: 'She goes home at 6.', es: 'Vuelve a casa a las 6.' },
          ],
          errors: [
            { bad: 'I go to home.', good: 'I go home.', why: 'Home no lleva to.' },
            { bad: 'I do dinner.', good: 'I make dinner.', why: 'Cocinar algo: make.' },
          ],
        },
      ],
      vocab: [
        {
          title: 'A typical day',
          words: words(`get up|levantarse|ˌɡet ˈʌp
have breakfast|desayunar|ˌhæv ˈbrekfəst
have a shower|ducharse|ˌhæv ə ˈʃaʊə
go to work|ir a trabajar|ˌɡəʊ tə ˈwɜːk
have a coffee|tomar un café|ˌhæv ə ˈkɒfi
have lunch|almorzar|ˌhæv ˈlʌntʃ
finish work|terminar de trabajar|ˌfɪnɪʃ ˈwɜːk
go home|volver a casa|ˌɡəʊ ˈhəʊm
go shopping|ir de compras|ˌɡəʊ ˈʃɒpɪŋ
go to the gym|ir al gimnasio|ˌɡəʊ tə ðə ˈdʒɪm
make dinner|hacer la cena|ˌmeɪk ˈdɪnə
have dinner|cenar|ˌhæv ˈdɪnə
do housework|hacer las tareas de la casa|ˌduː ˈhaʊswɜːk
watch TV|mirar tele|ˌwɒtʃ tiː ˈviː
have a bath|bañarse|ˌhæv ə ˈbɑːθ
go to bed|acostarse|ˌɡəʊ tə ˈbed`),
        },
        {
          title: 'Más palabras',
          words: words(`feel tired|sentirse cansado|ˌfiːl ˈtaɪəd
every morning|todas las mañanas|ˌevri ˈmɔːnɪŋ
on the way to work|camino al trabajo|ˌɒn ðə weɪ tə ˈwɜːk
after work|después del trabajo|ˌɑːftə ˈwɜːk
then|después, entonces|ðen
a tour guide|un/a guía turístico/a|ˈtʊə ɡaɪd
an apartment|un departamento (EE. UU.)|əˈpɑːtmənt
the subway|el subte (EE. UU.)|ˈsʌbweɪ
an omelette|un omelette|ˈɒmlət
a morning person|persona madrugadora|ə ˈmɔːnɪŋ ˌpɜːsn`),
        },
      ],
      sounds: [
        { title: '/j/ como en yacht', words: ['yes', 'you', 'young', 'yellow'] },
        { title: '/juː/', words: ['usually', 'student', 'music', 'beautiful'] },
      ],
      phrases: phrases(`Are you a morning person?|¿Sos madrugador/a?
What time do you get up?|¿A qué hora te levantás?
At eight o'clock.|A las ocho.
He gets up at about 9.30.|Se levanta alrededor de las 9.30.`),
      dialogues: [
        {
          title: '¿Sos madrugadora?',
          lines: [
            { who: 'Fer', en: 'What time do you usually get up?', es: '¿A qué hora te levantás normalmente?' },
            { who: 'Caro', en: "At half past six. I always have a shower and then I have breakfast.", es: 'A las seis y media. Siempre me ducho y después desayuno.' },
            { who: 'Fer', en: 'Do you go to work by bus?', es: '¿Vas a trabajar en colectivo?' },
            { who: 'Caro', en: 'Yes, but I sometimes walk. I never drive.', es: 'Sí, pero a veces camino. Nunca manejo.' },
          ],
          questions: [{ q: 'What does Caro do first?', a: 'She has a shower.', o: ['She has a shower.', 'She has breakfast.', 'She walks to work.'] }],
        },
      ],
      speaking: ['What time do you usually get up?', 'Are you a morning person? Why?', 'Describe your typical evening.', 'What do you always do at the weekend?', 'Do you ever eat fast food?'],
      writing: [
        {
          id: 'w-day',
          title: 'Mi día típico',
          kind: 'paragraph',
          prompt: 'Escribí sobre tu mañana y tu tarde. Usá adverbios de frecuencia y palabras para ordenar como then, after breakfast, after work.',
          min: 50,
          max: 80,
          must: ['Al menos tres adverbios de frecuencia', 'Then o after breakfast para ordenar', 'Horas con at', 'Go home sin to'],
          model: "I usually get up at seven o'clock. I always have a shower and then I have breakfast. I never have a big breakfast, only coffee and toast. I go to work by bus. After work, I sometimes go to the gym. I usually go home at eight and I make dinner.",
        },
      ],
      ex: [
        mc('Choose the correct sentence:', 'I always have breakfast.', ['I always have breakfast.', 'I have always breakfast.', 'Always I have breakfast.']),
        mc('Choose the correct sentence:', 'He never eats meat.', ['He never eats meat.', "He doesn't never eat meat.", 'He eats never meat.']),
        mc('Choose the correct sentence:', 'She is usually late.', ['She is usually late.', 'She usually is late.', 'Usually she late is.'], 'Después de be.'),
        mc('Which frequency is 0%?', 'never', ['never', 'sometimes', 'usually']),
        mc('___ dinner', 'make', ['make', 'do', 'go']),
        mc('___ housework', 'do', ['do', 'make', 'have']),
        mc('I go ___ at 6.', 'home', ['home', 'to home', 'at home']),
        gap('I ___ a shower in the morning.', ['have'], 'me ducho'),
        gap('He gets ___ at 7.', ['up']),
        gap('We go to ___ at 11 at night.', ['bed'], 'acostarse'),
        gap('She ___ to the gym after work.', ['goes']),
        gap('What time do you ___ get up?', ['usually'], 'generalmente'),
        gap('I ___ shopping on Saturdays.', ['go']),
        order('I usually go to work by bus.', 'Generalmente voy al trabajo en colectivo.'),
        order('What time do you usually have lunch?', '¿A qué hora almorzás normalmente?'),
        order('She never goes to bed early.', 'Nunca se acuesta temprano.'),
        order('They sometimes have dinner at home.', 'A veces cenan en casa.'),
        tr('Siempre desayuno.', ['I always have breakfast']),
        tr('Nunca miro tele.', ['I never watch TV']),
        tr('¿A qué hora te levantás?', ['What time do you get up']),
        tr('Vuelvo a casa a las seis.', ['I go home at six', "I go home at six o'clock", 'I go home at 6']),
        fix('I go to home at 5.', ['I go home at 5.'], 'Sin to.'),
        fix('I sometimes am tired.', ["I'm sometimes tired.", 'I am sometimes tired.'], 'Después de be.'),
        fix('She do housework on Sundays.', ['She does housework on Sundays.'], 'Tercera persona.'),
        fix('We do dinner at 9.', ['We make dinner at 9.', 'We have dinner at 9.'], 'Make dinner.'),
        pick('usually', ['usually', 'yellow', 'young']),
        pick('music', ['music', 'magic', 'Monday']),
        listen('What time do you usually go to bed?', '¿A qué hora te acostás normalmente?'),
        listen('At about eight o\'clock.', 'Alrededor de las ocho.'),
        speak('What time do you usually have dinner?'),
        speak('I always listen to music in the car.'),
      ],
    }),
    lesson({
      id: 'RC3',
      kind: 'revise',
      title: 'Revise and Check 5 & 6',
      sb: [41, 42],
      bank: [{ label: 'Words and phrases to learn', page: 132 }],
      goals: [
        'Decir a qué te dedicás',
        'Preguntar a qué se dedican otras personas',
        'Decir qué desayunás',
        'Decir qué se come en tu país',
        'Preguntar y decir la hora',
        'Contar tu día típico',
        'Preguntar por el día de otras personas',
      ],
    }),
  ],
}
