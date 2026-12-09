/* Simulacro de entrevista laboral completa, de 90 a 120 minutos, por etapas. */
export interface Stage {
  id: string
  title: string
  minutes: number
  intro: string
  phrases: string[]
  q: { q: string; tip: string; model: string }[]
}

const Q = (q: string, tip: string, model: string) => ({ q, tip, model })

export const interviewStages: Stage[] = [
  {
    id: 'open', title: 'Saludo y charla inicial', minutes: 5,
    intro: 'Los primeros minutos crean la impresión. Sonreí, agradecé y respondé breve.',
    phrases: ['Thank you for having me.', "It's a pleasure to meet you.", 'Yes, it was easy to find.'],
    q: [
      Q('Hello, thanks for coming in. How are you today?', 'Respondé corto y devolvé la pregunta.', "I'm very well, thank you. How are you?"),
      Q('Did you find us easily?', 'Una frase alcanza.', 'Yes, thank you. The directions were very clear.'),
      Q('Can I get you some water or a coffee?', 'Aceptá o rechazá con cortesía.', "A glass of water would be great, thank you."),
      Q('Is this a good time to start?', 'Mostrate lista.', 'Yes, of course. I am ready when you are.'),
      Q('Have you been to this part of town before?', 'Charla informal: no te extiendas.', "Not often, but it seems like a nice area."),
    ],
  },
  {
    id: 'about', title: 'Presentación personal', minutes: 10,
    intro: 'Armá un minuto: quién sos, qué hiciste y por qué estás acá. No cuentes tu vida entera.',
    phrases: ['I have … years of experience in …', 'Currently, I work as …', "I'm especially interested in …"],
    q: [
      Q('Tell me about yourself.', 'Presente, pasado y futuro, en un minuto.', 'I have five years of experience in customer service. Currently, I lead a small team, and I am looking for a role where I can grow.'),
      Q('Walk me through your CV.', 'Por orden y destacando logros.', 'I started as an assistant in 2018. Two years later I was promoted, and since then I have managed client accounts.'),
      Q('How would you describe yourself in three words?', 'Tres palabras y un ejemplo.', 'Reliable, curious and organised. For example, I always plan my week in advance.'),
      Q('What do you do in your free time?', 'Algo real que muestre quién sos.', 'I enjoy running and I am learning English, because I like setting goals.'),
      Q('Why did you choose this career?', 'Contá el motivo real.', 'I have always enjoyed helping people solve problems, so this field was a natural choice.'),
      Q('What makes you different from other candidates?', 'Una combinación concreta.', 'I combine technical knowledge with very good communication with clients.'),
    ],
  },
  {
    id: 'motivation', title: 'Motivación y empresa', minutes: 10,
    intro: 'Quieren saber si investigaste. Nombrá algo específico de la empresa.',
    phrases: ['What attracted me to this role is …', 'I read that your company …', 'I would like to contribute by …'],
    q: [
      Q('Why do you want to work here?', 'Algo concreto de la empresa.', 'I admire your focus on customers, and I read about your new project in Latin America.'),
      Q('What do you know about our company?', 'Dos datos y una opinión.', 'You started ten years ago and you now work in six countries. I like how you have grown.'),
      Q('Why are you interested in this position?', 'Uní tu experiencia con el puesto.', 'It matches my experience and it would let me take on more responsibility.'),
      Q('Why are you leaving your current job?', 'Nunca hables mal de nadie.', 'I have learned a lot there, but I am ready for a new challenge.'),
      Q('Where do you see yourself in five years?', 'Crecer sin parecer que te vas.', 'I hope to be leading projects and helping new colleagues.'),
      Q('What are you looking for in your next role?', 'Tres cosas claras.', 'A good team, real responsibility and the chance to keep learning.'),
      Q('What motivates you at work?', 'Un ejemplo vale más.', 'Solving a difficult problem for a client motivates me more than anything.'),
    ],
  },
  {
    id: 'experience', title: 'Experiencia laboral', minutes: 15,
    intro: 'Hablá de resultados, no solo de tareas. Usá números cuando puedas.',
    phrases: ['I was responsible for …', 'As a result, …', 'I managed to reduce …'],
    q: [
      Q('Describe your current role.', 'Tareas y un resultado.', 'I am responsible for ten clients, and last year I increased renewals by fifteen percent.'),
      Q('What are your main responsibilities?', 'Las tres más importantes.', 'I plan the schedule, train new staff and deal with complaints.'),
      Q('What is your biggest professional achievement?', 'Situación, acción y resultado.', 'I reorganised our process, and we reduced delays by half.'),
      Q('Tell me about a project you are proud of.', 'Decí qué hiciste vos.', 'I led the launch of a new service. I coordinated four people and we finished on time.'),
      Q('How has your job changed since you started?', 'Mostrá crecimiento.', 'I started with simple tasks, and now I make decisions about the budget.'),
      Q('What tools or software do you use?', 'Concretos y con nivel.', 'I use Excel every day, and I also have experience with our sales system.'),
      Q('Have you managed people before?', 'Si no, hablá de liderar sin cargo.', 'Yes, I have managed three people. I also train new colleagues.'),
      Q('What have you learned from your last job?', 'Un aprendizaje real.', 'I learned to stay calm and to communicate problems early.'),
      Q('Is there a gap in your CV you can explain?', 'Breve y sin disculparte.', 'Yes, I took a year to care for my family, and I also did an online course.'),
    ],
  },
  {
    id: 'skills', title: 'Fortalezas y debilidades', minutes: 10,
    intro: 'Una fortaleza con ejemplo y una debilidad real con lo que hacés para mejorarla.',
    phrases: ['One of my strengths is …', "I'm working on …", 'For example, …'],
    q: [
      Q('What is your greatest strength?', 'Fortaleza + ejemplo.', 'My greatest strength is organisation. For example, I manage several deadlines without problems.'),
      Q('What is your biggest weakness?', 'Real, sin ser grave, y qué hacés.', 'I sometimes find public speaking difficult, so I have been practising in meetings.'),
      Q('What would your colleagues say about you?', 'Citá algo que te dijeron.', 'They would say I am calm and always ready to help.'),
      Q('What would your manager say you need to improve?', 'Mostrá autocrítica.', 'Probably delegating more. I am learning to trust others with tasks.'),
      Q('What skills would you like to develop?', 'Relacionalo con el puesto.', 'I would like to improve my English and my data analysis.'),
      Q('How do you stay organised?', 'Tu método.', 'I use a task list and I review priorities every morning.'),
      Q('How do you handle stress?', 'Algo concreto.', 'I break big tasks into small steps and I take short breaks.'),
    ],
  },
  {
    id: 'behaviour', title: 'Preguntas de comportamiento (STAR)', minutes: 20,
    intro: 'Respondé con STAR: situación, tarea, acción y resultado. Usá pasado y "I", no "we".',
    phrases: ['The situation was …', 'What I did was …', 'In the end, …'],
    q: [
      Q('Tell me about a time you solved a difficult problem.', 'Usá STAR.', 'A client system failed before a launch. I found a temporary solution, informed everyone, and we launched on time.'),
      Q('Describe a time you disagreed with your manager.', 'Respeto y resultado.', 'I disagreed about a deadline. I showed the data calmly, and we agreed on a new date.'),
      Q('Tell me about a mistake you made.', 'Asumí y contá qué aprendiste.', 'I once sent the wrong figures. I told my boss at once, corrected them and added a review step.'),
      Q('Give an example of working under pressure.', 'Plazo y prioridad.', 'We lost a colleague before a deadline, so I reorganised the work and we delivered on time.'),
      Q('Tell me about a difficult customer.', 'Escuchar, solucionar, cerrar.', 'A customer was angry about a delay. I listened, apologised and offered a solution, and he stayed with us.'),
      Q('Describe a conflict in your team.', 'Tu rol en resolverlo.', 'Two colleagues disagreed. I spoke to both and we agreed clear responsibilities.'),
      Q('Tell me about a time you showed leadership.', 'No hace falta tener cargo.', 'When my boss was away, I organised the team and kept the project moving.'),
      Q('Describe a time you had to learn something quickly.', 'Cómo aprendiste.', 'I had to learn a new system in a week, so I took a course and asked a colleague for help.'),
      Q('Tell me about a time you failed.', 'Honestidad y aprendizaje.', 'A proposal I wrote was rejected. I asked for feedback and the next one was accepted.'),
      Q('Give an example of good teamwork.', 'Decí tu aporte.', 'Our team shared the workload during a busy season, and I took care of the schedule.'),
      Q('Tell me about a time you went beyond your duties.', 'Un plus concreto.', 'I stayed to train a new colleague because the team needed it.'),
      Q('Describe a change you had to adapt to.', 'Actitud positiva.', 'Our company moved to remote work, so I learned new tools and helped others.'),
    ],
  },
  {
    id: 'situation', title: 'Casos y situaciones', minutes: 15,
    intro: 'Son hipotéticas: usá "I would…". Pensá en voz alta y ordená tu respuesta.',
    phrases: ['First, I would …', "I'd start by …", 'It would depend on …'],
    q: [
      Q('What would you do if you missed a deadline?', 'Avisar antes y proponer plan.', 'I would tell my manager as soon as possible and propose a new plan.'),
      Q('What would you do if a colleague was not doing their job?', 'Primero hablar.', 'First, I would speak to them privately and offer to help.'),
      Q('How would you deal with an unhappy client?', 'Escuchar y resolver.', 'I would listen, apologise and find a solution as quickly as possible.'),
      Q('What would you do in your first ninety days here?', 'Aprender, conocer, aportar.', 'I would learn the processes, meet the team and look for a first small improvement.'),
      Q('What would you do if you disagreed with a decision?', 'Decirlo y aceptar.', 'I would share my opinion with reasons, and then support the final decision.'),
      Q('How would you prioritise three urgent tasks?', 'Criterio claro.', 'I would check the impact and the deadlines, and I would ask my manager if necessary.'),
      Q('If you noticed a colleague breaking a rule, what would you do?', 'Ética.', 'I would speak to them first, and report it if it was serious.'),
      Q('How would you explain our product to a new customer?', 'Simple y con beneficios.', 'I would start with the problem it solves and then show one clear example.'),
    ],
  },
  {
    id: 'technical', title: 'Preguntas de tu rubro', minutes: 15,
    intro: 'Responderlas depende de tu trabajo. Practicá explicar cosas técnicas con palabras simples.',
    phrases: ['In simple terms, …', 'In my experience, …', 'The way I usually do it is …'],
    q: [
      Q('What does a normal working day look like for you?', 'Rutina con presente simple.', 'I start by checking my tasks, then I meet clients, and I finish with reports.'),
      Q('Explain something from your job to someone who knows nothing about it.', 'Sin jerga.', 'In simple terms, I make sure that orders arrive on time.'),
      Q('What are the most common problems in your field?', 'Dos y cómo los resolvés.', 'Delays and poor communication. I reduce them with clear planning.'),
      Q('How do you stay up to date in your industry?', 'Fuentes reales.', 'I follow two newsletters and I take a short course every year.'),
      Q('Which of your skills would you use most in this role?', 'Uní habilidad y puesto.', 'I would use my planning skills, because the role involves many deadlines.'),
      Q('What certifications or training do you have?', 'Lo relevante.', 'I have a degree in administration and a certificate in project management.'),
      Q('How do you measure the quality of your work?', 'Indicadores.', 'I look at client feedback and at how many tasks are finished on time.'),
      Q('What is the hardest part of this kind of job?', 'Honesto y cómo lo manejás.', 'Busy periods are hard, but planning ahead helps a lot.'),
    ],
  },
  {
    id: 'practical', title: 'Condiciones del puesto', minutes: 10,
    intro: 'Sueldo, horarios y disponibilidad. Investigá antes y hablá con tranquilidad.',
    phrases: ['My salary expectation is around …', "I'm flexible about …", 'I could start in …'],
    q: [
      Q('What are your salary expectations?', 'Un rango investigado.', 'Based on my experience and the market, I am looking for around that range. I am open to discussing it.'),
      Q('When could you start?', 'Respetá tu preaviso.', 'I would need to give two weeks of notice, so I could start after that.'),
      Q('Are you willing to travel or relocate?', 'Honesto.', 'Yes, I can travel for work, although I would prefer not to relocate.'),
      Q('Can you work weekends or evenings?', 'Decí tus límites.', 'I can work some weekends if I know in advance.'),
      Q('Would you prefer remote, hybrid or office work?', 'Flexible.', 'I work well in all of them, but I think hybrid gives the best balance.'),
      Q('Are you interviewing with other companies?', 'Sin dar nombres.', 'Yes, I am in contact with two other companies, but this role is my first choice.'),
      Q('Do you have any commitments we should know about?', 'Solo lo necesario.', 'No, nothing that would affect the job.'),
    ],
  },
  {
    id: 'english', title: 'Tu inglés en entrevista', minutes: 5,
    intro: 'Qué decir si no entendés o te falta una palabra. Usar esto muestra nivel.',
    phrases: ['Could you repeat that, please?', 'Let me think for a moment.', 'What I mean is …'],
    q: [
      Q('How would you rate your English?', 'Honesto y con ejemplo.', 'I would say it is intermediate. I can work with clients, and I am improving every week.'),
      Q('Have you used English at work?', 'Un caso real.', 'Yes, I write emails to clients and I join calls with colleagues abroad.'),
      Q('What do you say when you do not understand a question?', 'Pedí que repitan.', 'Sorry, could you say that again, please?'),
      Q('How do you say you need time to think?', 'Ganá tiempo.', "That's a good question. Let me think for a moment."),
      Q('How do you correct yourself if you make a mistake?', 'Rápido y sin drama.', 'Sorry, what I mean is that I worked there for two years.'),
    ],
  },
  {
    id: 'questions', title: 'Tus preguntas', minutes: 10,
    intro: 'Siempre llevá preguntas. No haber preparado ninguna da mala impresión.',
    phrases: ['Could you tell me more about …?', 'What does success look like …?', 'What are the next steps?'],
    q: [
      Q('Do you have any questions for us?', 'Tené al menos tres.', 'Yes, could you tell me more about the team I would be working with?'),
      Q('Ask about the team.', 'Preguntá en inglés.', 'How many people are in the team, and how do you work together?'),
      Q('Ask what success looks like in this job.', 'Muestra interés real.', 'What would success look like in the first six months?'),
      Q('Ask about training.', 'Crecer.', 'What training and development do you offer?'),
      Q('Ask about challenges.', 'Muestra madurez.', 'What are the main challenges of this role?'),
      Q('Ask about company culture.', 'Cómo es trabajar ahí.', 'How would you describe the culture here?'),
      Q('Ask about the next steps.', 'Siempre al final.', 'What are the next steps in the process?'),
    ],
  },
  {
    id: 'close', title: 'Cierre y seguimiento', minutes: 5,
    intro: 'Cerrá con entusiasmo y agradecé. Después mandá un mail breve.',
    phrases: ['Thank you for your time.', "I'm very interested in this role.", 'I look forward to hearing from you.'],
    q: [
      Q('Is there anything else you would like to add?', 'Una frase de cierre.', 'Only that I am very interested in the role, and I believe I could contribute a lot.'),
      Q('Thank you for coming. We will be in touch.', 'Agradecé.', 'Thank you very much for your time. It was a pleasure to meet you.'),
      Q('Write the follow-up email out loud.', 'Mandalo en 24 horas.', 'Dear Ms Reid, thank you for meeting me today. I enjoyed our conversation, and I look forward to hearing from you.'),
      Q('How do you ask for feedback if you are rejected?', 'Con elegancia.', 'Thank you for letting me know. Would it be possible to get some feedback?'),
      Q('How do you accept an offer?', 'Con alegría y por escrito.', 'Thank you so much. I am delighted to accept the offer.'),
    ],
  },
]

export const interviewTotal = interviewStages.reduce((a, s) => a + s.q.length, 0)
