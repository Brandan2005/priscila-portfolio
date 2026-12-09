/* Conversaciones del tutor propio: temas por edad y dificultad. */
import type { AgeGroup } from '@/lib/age'
import type { Band } from './jobs'

export interface Topic {
  id: string
  label: string
  q: string[]
}

const t = (id: string, label: string, ...q: string[]): Topic => ({ id, label, q })

export const topics: Record<AgeGroup, Record<Band, Topic[]>> = {
  kid: {
    basic: [
      t('me', 'Yo', 'How old are you?', 'What is your favourite colour?', 'Do you have a brother or a sister?', 'What is your favourite food?', 'Can you swim?'),
      t('pets', 'Animales', 'Do you like animals?', 'Do you have a pet?', 'What is your favourite animal?', 'Are cats better than dogs?', 'What animal can run very fast?'),
      t('school', 'La escuela', 'Do you like your school?', 'Who is your best friend?', 'What is your favourite subject?', 'What is in your school bag?', 'What do you do at break time?'),
      t('play', 'Jugar', 'What games do you like?', 'Do you play football?', 'What do you do on Saturdays?', 'Do you like video games?', 'What is your favourite toy?'),
    ],
    mid: [
      t('holiday', 'Vacaciones', 'Where did you go on your last holiday?', 'What did you do there?', 'Do you prefer the beach or the mountains?', 'Who did you go with?', 'Where do you want to go next?'),
      t('hero', 'Superhéroes', 'Who is your favourite hero?', 'What can that hero do?', 'What superpower do you want?', 'What would you do with it?', 'Who is the strongest hero?'),
      t('day', 'Mi día', 'What did you do yesterday?', 'What time do you go to bed?', 'What do you help with at home?', 'What do you usually eat for lunch?', 'What was the best part of your week?'),
    ],
    high: [
      t('invent', 'Inventos', 'What would you invent to help people?', 'How would it work?', 'Who would use it most?', 'What is the best invention ever?', 'Why do you think so?'),
      t('books', 'Historias', 'What is the best story you have read?', 'What happens in it?', 'Which character would you like to be?', 'How would you change the ending?', 'Why do people like stories?'),
    ],
  },
  teen: {
    basic: [
      t('me', 'Sobre mí', 'What do you do after school?', 'What kind of music do you like?', 'Who is your best friend?', 'What is your favourite app?', 'What do you do at the weekend?'),
      t('series', 'Series y juegos', 'What series are you watching?', 'Who is your favourite character?', 'Do you play video games?', 'What game do you play most?', 'Do you play with friends?'),
      t('food', 'Salir', 'Where do you go with your friends?', 'What do you like to eat when you go out?', 'Do you like going to the cinema?', 'What time do you get home?', 'What did you do last Saturday?'),
    ],
    mid: [
      t('social', 'Redes', 'How much time do you spend on your phone?', 'Which social network do you use most?', 'Have you ever posted something and regretted it?', 'Do you think influencers are real?', 'Could you live without your phone for a week?'),
      t('future', 'Mi futuro', 'What do you want to do after school?', 'Would you like to study abroad?', 'What job would you hate?', 'What are you good at?', 'Where do you see yourself in ten years?'),
      t('school', 'El colegio', 'What would you change about your school?', 'Which teacher has helped you most?', 'Do you think homework is useful?', 'What subject should every student learn?', 'How do you prepare for exams?'),
    ],
    high: [
      t('ai', 'Tecnología', 'Should students be allowed to use AI for homework?', 'How will technology change your generation?', 'What are the risks of being online all the time?', 'Is it possible to have real friends online?', 'What would you ban on the internet?'),
      t('world', 'El mundo', 'What problem in the world worries you most?', 'What could young people do about it?', 'Should sixteen-year-olds be able to vote?', 'Do adults listen to teenagers enough?', 'What would you change if you were president?'),
    ],
  },
  adult: {
    basic: [
      t('me', 'Sobre mí', 'Where are you from?', 'What do you do?', 'Do you have children?', 'What do you do in your free time?', 'What time do you get up?'),
      t('day', 'Mi día', 'What did you do yesterday?', 'What do you usually have for breakfast?', 'How do you get to work?', 'What do you do at the weekend?', 'What is your favourite day of the week?'),
      t('travel', 'Viajes', 'Do you like travelling?', 'Where did you go on your last holiday?', 'Do you prefer hotels or apartments?', 'What country do you want to visit?', 'What do you always take on a trip?'),
    ],
    mid: [
      t('work', 'Trabajo', 'What do you like most about your job?', 'What was your first job?', 'What is the hardest part of your work?', 'Would you like to work from home?', 'What would your dream job be?'),
      t('life', 'Vida diaria', 'How do you relax after a long day?', 'What have you learned recently?', 'What is the best meal you have ever had?', 'How has your city changed?', 'What would you like to do more often?'),
      t('plans', 'Planes', 'What are your plans for next year?', 'Why are you learning English?', 'How do you practise outside class?', 'What will you do when you speak English well?', 'Which place would you like to live in?'),
    ],
    high: [
      t('society', 'Sociedad', 'How has remote work changed people\'s lives?', 'Is social media doing more harm than good?', 'Should the government regulate artificial intelligence?', 'What would you change about the education system?', 'How do you think cities will change in twenty years?'),
      t('career', 'Carrera', 'What has been the biggest challenge of your career?', 'How do you deal with difficult colleagues?', 'What makes a good leader?', 'Would you sacrifice salary for a better work-life balance?', 'What advice would you give your younger self?'),
    ],
  },
}

/** Reacciones por palabra clave: el tutor muestra que leyó lo que escribiste. */
export const reactions: [RegExp, string[]][] = [
  [/\b(love|like|enjoy|favourite|favorite|great|amazing|best)\b/i, ['Nice!', 'That sounds great!', 'Cool!', 'I like that too!']],
  [/\b(don'?t|doesn'?t|never|hate|boring|bad|worst|can'?t)\b/i, ['I see.', 'Oh, I understand.', 'Fair enough.', 'That makes sense.']],
  [/\b(dog|cat|pet|fish|horse|rabbit)s?\b/i, ['Animals are wonderful!']],
  [/\b(football|soccer|tennis|basketball|swim|swimming|gym)\b/i, ['Sport is good for you!']],
  [/\b(work|job|office|boss)\b/i, ['Work is a big part of life.']],
  [/\b(music|song|guitar|piano|sing)\b/i, ['Music makes everything better.']],
  [/\b(tired|sad|sick|stressed|worried)\b/i, ["I'm sorry to hear that."]],
  [/\b(happy|excited|fine|good|well)\b/i, ["That's good to hear!"]],
]

/** Si te trabás: cómo empezar la respuesta. */
export const starters: Record<Band, string[]> = {
  basic: ['I like…', 'I have…', 'My favourite … is …', "I don't…", 'Yes, I do. / No, I don\'t.'],
  mid: ['I think that…', 'Last week I…', "I've never…", "I'd like to…", 'It depends on…'],
  high: ['In my opinion,…', 'On the one hand,…', 'What I find interesting is…', 'It could be argued that…', 'Having said that,…'],
}
