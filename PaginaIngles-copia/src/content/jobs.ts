/* Inglés según lo que hacés. Todo el contenido es original. */
import type { Dialogue, Phrase, Word } from './types'
import { phrases, words } from './types'
import type { Cefr } from './levels'

export interface JobPack {
  id: string
  label: string
  why: string
  mission: string[]
  words: Word[]
  phrases: Phrase[]
  talk: Dialogue
}

const L = (who: string, en: string, es: string) => ({ who, en, es })

export const jobs: JobPack[] = [
  {
    id: 'hospitality', label: 'Gastronomía', why: 'Atender a turistas y clientes extranjeros con seguridad.',
    mission: ['Tomá el pedido de una mesa de turistas', 'Explicá un plato típico argentino', 'Resolvé una queja por una demora'],
    words: words(`waiter|mozo/a|ˈweɪtə
bill|cuenta|bɪl
tip|propina|tɪp
booking|reserva|ˈbʊkɪŋ
starter|entrada|ˈstɑːtə
main course|plato principal|ˌmeɪn ˈkɔːs
dessert|postre|dɪˈzɜːt
gluten-free|sin gluten|ˌɡluːtn ˈfriː
allergic to|alérgico a|əˈlɜːdʒɪk tə
well done|bien cocido|ˌwel ˈdʌn
medium rare|a punto|ˌmiːdiəm ˈreə
still water|agua sin gas|ˌstɪl ˈwɔːtə
sparkling water|agua con gas|ˌspɑːklɪŋ ˈwɔːtə
take away|para llevar|ˈteɪk əweɪ`),
    phrases: phrases(`Are you ready to order?|¿Ya están listos para pedir?
Would you like something to drink?|¿Quieren algo para tomar?
How would you like your steak?|¿Cómo quiere la carne?
Are you allergic to anything?|¿Tiene alguna alergia?
I'll be right back.|Enseguida vuelvo.
I'm sorry about the wait.|Disculpe la demora.
Can I get you anything else?|¿Les traigo algo más?
Would you like to pay by card or in cash?|¿Paga con tarjeta o en efectivo?`),
    talk: { title: 'Una mesa de turistas', lines: [L('Waiter', 'Good evening. Are you ready to order?', 'Buenas noches. ¿Ya pueden pedir?'), L('Guest', "Yes, what's the empanada filling?", 'Sí, ¿de qué son las empanadas?'), L('Waiter', "They're filled with beef, onion and egg. We also have a vegetarian one.", 'Son de carne, cebolla y huevo. También tenemos vegetarianas.'), L('Guest', "I'm allergic to eggs, so I'll have the vegetarian one.", 'Soy alérgica al huevo, voy a pedir la vegetariana.'), L('Waiter', "Of course. I'll tell the kitchen.", 'Claro. Le aviso a la cocina.')], questions: [{ q: 'Why does the guest choose the vegetarian empanada?', a: 'She is allergic to eggs.', o: ['She is allergic to eggs.', 'She does not eat beef.', 'It is cheaper.'] }] },
  },
  {
    id: 'tech', label: 'Programación y tecnología', why: 'Trabajar con equipos internacionales y entrar a empresas de afuera.',
    mission: ['Contá en qué estás trabajando en una daily', 'Explicá un bug a un compañero', 'Presentá tu proyecto en una entrevista'],
    words: words(`deadline|fecha límite|ˈdedlaɪn
bug|error de software|bʌɡ
feature|funcionalidad|ˈfiːtʃə
release|lanzamiento|rɪˈliːs
stand-up|reunión diaria|ˈstænd ʌp
code review|revisión de código|ˈkəʊd rɪˌvjuː
pull request|pedido de cambios|ˈpʊl rɪˌkwest
blocker|impedimento|ˈblɒkə
requirements|requisitos|rɪˈkwaɪəmənts
deploy|desplegar|dɪˈplɔɪ
fix|arreglar|fɪks
stakeholder|parte interesada|ˈsteɪkhəʊldə
backlog|lista de pendientes|ˈbæklɒɡ
remote work|trabajo remoto|rɪˌməʊt ˈwɜːk`),
    phrases: phrases(`Yesterday I worked on…|Ayer trabajé en…
Today I'm going to…|Hoy voy a…
I'm blocked by…|Estoy trabado por…
Could you review my pull request?|¿Podés revisar mi pull request?
I can't reproduce the bug.|No puedo reproducir el bug.
Can you share your screen?|¿Podés compartir pantalla?
Let's take this offline.|Hablemos de esto aparte.
It should be ready by Friday.|Debería estar listo para el viernes.`),
    talk: { title: 'Daily con el equipo', lines: [L('Lead', "Morning, everyone. Priya, what's your update?", 'Buen día a todos. Priya, ¿novedades?'), L('Priya', 'Yesterday I fixed the login bug. Today I\'m working on the payment feature.', 'Ayer arreglé el bug de login. Hoy trabajo en pagos.'), L('Lead', 'Any blockers?', '¿Algún impedimento?'), L('Priya', "Yes, I'm waiting for the API keys from the client.", 'Sí, espero las claves de API del cliente.'), L('Lead', "OK, I'll chase them after this call.", 'Bien, los contacto después de esta llamada.')], questions: [{ q: 'What is blocking Priya?', a: 'Keys from the client', o: ['Keys from the client', 'The login bug', 'Her manager'] }] },
  },
  {
    id: 'architecture', label: 'Arquitectura y construcción', why: 'Presentar proyectos y coordinar con clientes y proveedores.',
    mission: ['Presentá un proyecto a un cliente', 'Explicá un cambio de presupuesto', 'Describí un plano en una reunión'],
    words: words(`floor plan|plano de planta|ˈflɔː plæn
site|obra|saɪt
budget|presupuesto|ˈbʌdʒɪt
contractor|contratista|kənˈtræktə
building permit|permiso de obra|ˈbɪldɪŋ ˌpɜːmɪt
scale model|maqueta|ˈskeɪl ˌmɒdl
beam|viga|biːm
load-bearing wall|pared portante|ˌləʊd ˌbeərɪŋ ˈwɔːl
renovation|reforma|ˌrenəˈveɪʃn
sustainable|sustentable|səˈsteɪnəbl
natural light|luz natural|ˌnætʃrəl ˈlaɪt
square metres|metros cuadrados|ˌskweə ˈmiːtəz
drawing|plano, dibujo|ˈdrɔːɪŋ
schedule|cronograma|ˈʃedjuːl`),
    phrases: phrases(`The design is based on…|El diseño se basa en…
This wall can't be removed.|Esta pared no se puede sacar.
We're slightly over budget.|Estamos un poco excedidos del presupuesto.
Work on site starts in March.|La obra empieza en marzo.
Let me walk you through the plans.|Te muestro los planos paso a paso.
We could use a cheaper material.|Podríamos usar un material más barato.`),
    talk: { title: 'Reunión con clienta', lines: [L('Architect', 'Let me walk you through the floor plan. The kitchen opens onto the garden.', 'Te muestro el plano. La cocina da al jardín.'), L('Client', 'Could we remove this wall as well?', '¿Podríamos sacar también esta pared?'), L('Architect', "I'm afraid not. It's a load-bearing wall.", 'Me temo que no. Es portante.'), L('Client', 'And are we still on budget?', '¿Seguimos dentro del presupuesto?'), L('Architect', "We're slightly over, but we could use a cheaper floor.", 'Un poco excedidos, pero podríamos usar un piso más barato.')], questions: [{ q: 'Why can\'t they remove the wall?', a: 'It supports the building.', o: ['It supports the building.', 'It is too expensive.', 'The client likes it.'] }] },
  },
  {
    id: 'health', label: 'Salud', why: 'Atender a pacientes extranjeros y leer información médica.',
    mission: ['Preguntá qué síntomas tiene un paciente', 'Explicá cómo tomar un medicamento', 'Tranquilizá a una familia'],
    words: words(`patient|paciente|ˈpeɪʃnt
symptom|síntoma|ˈsɪmptəm
appointment|turno|əˈpɔɪntmənt
prescription|receta|prɪˈskrɪpʃn
blood pressure|presión arterial|ˈblʌd ˌpreʃə
fever|fiebre|ˈfiːvə
pain|dolor|peɪn
injection|inyección|ɪnˈdʒekʃn
treatment|tratamiento|ˈtriːtmənt
ward|sala de internación|wɔːd
surgery|cirugía|ˈsɜːdʒəri
dizzy|mareado/a|ˈdɪzi
take your temperature|tomar la temperatura|ˌteɪk jɔː ˈtemprətʃə
medical history|historia clínica|ˌmedɪkl ˈhɪstri`),
    phrases: phrases(`What seems to be the problem?|¿Qué le pasa?
Where does it hurt?|¿Dónde le duele?
How long have you had this pain?|¿Hace cuánto tiene este dolor?
Are you taking any medication?|¿Toma algún medicamento?
Take one tablet twice a day.|Tome un comprimido dos veces por día.
There's nothing to worry about.|No hay de qué preocuparse.`),
    talk: { title: 'En la guardia', lines: [L('Nurse', 'What seems to be the problem?', '¿Qué le pasa?'), L('Patient', "I've had a pain in my chest since this morning.", 'Tengo dolor en el pecho desde esta mañana.'), L('Nurse', 'Are you taking any medication?', '¿Toma algún medicamento?'), L('Patient', 'Only for my blood pressure.', 'Solo para la presión.'), L('Nurse', "OK. I'll take your temperature and the doctor will see you shortly.", 'Bien. Le tomo la temperatura y enseguida la ve el médico.')], questions: [{ q: 'What medication does the patient take?', a: 'For blood pressure', o: ['For blood pressure', 'For pain', 'None'] }] },
  },
  {
    id: 'teaching', label: 'Educación', why: 'Dar clases, leer material y participar en congresos.',
    mission: ['Explicá una consigna a un grupo', 'Hablá con una familia sobre un alumno', 'Presentate en un congreso'],
    words: words(`lesson plan|planificación|ˈlesn plæn
assignment|trabajo práctico|əˈsaɪnmənt
grade|nota|ɡreɪd
term|trimestre|tɜːm
syllabus|programa|ˈsɪləbəs
classroom management|manejo del aula|ˌklɑːsruːm ˈmænɪdʒmənt
feedback|devolución|ˈfiːdbæk
parents' meeting|reunión de padres|ˌpeərənts ˈmiːtɪŋ
headteacher|director/a|ˌhedˈtiːtʃə
pupil|alumno/a|ˈpjuːpl
hand in|entregar|ˌhænd ˈɪn
mark|corregir|mɑːk`),
    phrases: phrases(`Work in pairs, please.|Trabajen de a dos, por favor.
Hand in your work by Friday.|Entreguen el trabajo para el viernes.
Let's go over the answers.|Repasemos las respuestas.
She's making good progress.|Está progresando bien.`),
    talk: { title: 'Reunión con una familia', lines: [L('Teacher', "Thanks for coming. Leo's making good progress in reading.", 'Gracias por venir. Leo progresa bien en lectura.'), L('Mother', "That's a relief. What about maths?", 'Qué alivio. ¿Y matemática?'), L('Teacher', 'He finds it harder, so I suggest ten minutes of practice a day.', 'Le cuesta más, sugiero diez minutos de práctica por día.')], questions: [{ q: 'What does the teacher suggest?', a: 'Daily maths practice', o: ['Daily maths practice', 'More reading', 'A new school'] }] },
  },
  {
    id: 'sales', label: 'Comercio y ventas', why: 'Vender, negociar y atender clientes de otros países.',
    mission: ['Ofrecé un producto a un cliente', 'Resolvé una devolución', 'Negociá un descuento'],
    words: words(`customer|cliente|ˈkʌstəmə
discount|descuento|ˈdɪskaʊnt
receipt|ticket|rɪˈsiːt
refund|reembolso|ˈriːfʌnd
size|talle|saɪz
in stock|en stock|ɪn ˈstɒk
out of stock|sin stock|ˌaʊt əv ˈstɒk
fitting room|probador|ˈfɪtɪŋ ruːm
invoice|factura|ˈɪnvɔɪs
delivery|entrega|dɪˈlɪvəri
quote|presupuesto|kwəʊt
target|objetivo|ˈtɑːɡɪt`),
    phrases: phrases(`Can I help you?|¿Lo ayudo?
What size are you looking for?|¿Qué talle busca?
Do you have your receipt?|¿Tiene el ticket?
I can offer you a 10% discount.|Puedo ofrecerle un 10% de descuento.
We'll deliver it by Monday.|Se lo entregamos para el lunes.`),
    talk: { title: 'Una devolución', lines: [L('Customer', "Hi, I'd like to return this jacket. It's too small.", 'Hola, quiero devolver esta campera. Me queda chica.'), L('Assistant', 'Do you have your receipt?', '¿Tiene el ticket?'), L('Customer', 'Yes, here you are.', 'Sí, acá está.'), L('Assistant', 'Would you like a refund or a bigger size?', '¿Quiere reembolso o un talle más grande?')], questions: [{ q: 'What is wrong with the jacket?', a: 'It is too small.', o: ['It is too small.', 'It is broken.', 'It is expensive.'] }] },
  },
  {
    id: 'office', label: 'Oficina y administración', why: 'Escribir mails, participar en reuniones y atender llamadas.',
    mission: ['Escribí un mail para pedir una reunión', 'Atendé una llamada y tomá un mensaje', 'Reprogramá una entrevista'],
    words: words(`meeting|reunión|ˈmiːtɪŋ
agenda|orden del día|əˈdʒendə
attachment|archivo adjunto|əˈtætʃmənt
report|informe|rɪˈpɔːt
schedule|agenda|ˈʃedjuːl
reschedule|reprogramar|ˌriːˈʃedjuːl
take a message|tomar un mensaje|ˌteɪk ə ˈmesɪdʒ
extension|interno|ɪkˈstenʃn
human resources|recursos humanos|ˌhjuːmən rɪˈzɔːsɪz
payroll|nómina|ˈpeɪrəʊl
out of office|fuera de la oficina|ˌaʊt əv ˈɒfɪs
follow up|hacer seguimiento|ˌfɒləʊ ˈʌp`),
    phrases: phrases(`I'm calling about…|Llamo por…
Could I speak to Ms Ross, please?|¿Podría hablar con la Sra. Ross?
I'll put you through.|Le paso la llamada.
Please find attached…|Adjunto…
I look forward to hearing from you.|Quedo a la espera de su respuesta.
Could we reschedule for Tuesday?|¿Podríamos pasarlo al martes?`),
    talk: { title: 'Una llamada', lines: [L('Caller', 'Good morning. Could I speak to Ms Ross, please?', 'Buen día. ¿Podría hablar con la Sra. Ross?'), L('Assistant', "I'm afraid she's in a meeting. Can I take a message?", 'Me temo que está en una reunión. ¿Le dejo un mensaje?'), L('Caller', 'Please ask her to call Dan Webb about the contract.', 'Pídale que llame a Dan Webb por el contrato.')], questions: [{ q: 'Why can\'t Ms Ross answer?', a: 'She is in a meeting.', o: ['She is in a meeting.', 'She is on holiday.', 'She is ill.'] }] },
  },
  {
    id: 'tourism', label: 'Turismo y hotelería', why: 'Recibir viajeros y dar información con confianza.',
    mission: ['Hacé el check-in de un huésped', 'Recomendá un paseo por tu ciudad', 'Resolvé un problema con una habitación'],
    words: words(`guest|huésped|ɡest
check in|registrarse|ˌtʃek ˈɪn
check out|dejar el hotel|ˌtʃek ˈaʊt
front desk|recepción|ˌfrʌnt ˈdesk
single room|habitación simple|ˌsɪŋɡl ˈruːm
double room|habitación doble|ˌdʌbl ˈruːm
tour guide|guía de turismo|ˈtʊə ɡaɪd
sightseeing|turismo, paseo|ˈsaɪtsiːɪŋ
day trip|excursión|ˈdeɪ trɪp
luggage|equipaje|ˈlʌɡɪdʒ
fully booked|completo|ˌfʊli ˈbʊkt
wake-up call|llamada de despertador|ˈweɪk ʌp kɔːl`),
    phrases: phrases(`Welcome to the hotel.|Bienvenido al hotel.
May I see your passport?|¿Me permite su pasaporte?
Breakfast is served from 7 to 10.|El desayuno se sirve de 7 a 10.
I'd recommend visiting…|Le recomendaría visitar…
I'm sorry for the inconvenience.|Disculpe las molestias.`),
    talk: { title: 'Check-in', lines: [L('Receptionist', 'Welcome. May I see your passport?', 'Bienvenida. ¿Me permite su pasaporte?'), L('Guest', 'Here you are. Is breakfast included?', 'Tome. ¿El desayuno está incluido?'), L('Receptionist', "Yes, it's served from seven to ten in the garden room.", 'Sí, se sirve de siete a diez en el salón del jardín.')], questions: [{ q: 'Where is breakfast served?', a: 'In the garden room', o: ['In the garden room', 'In the bedroom', 'At the front desk'] }] },
  },
  {
    id: 'general', label: 'Otro o no trabajo', why: 'Usar el inglés en tu vida diaria y en tus viajes.',
    mission: ['Presentate a alguien nuevo', 'Pedí ayuda en la calle', 'Contá qué hiciste el fin de semana'],
    words: words(`hobby|pasatiempo|ˈhɒbi
neighbour|vecino/a|ˈneɪbə
journey|viaje|ˈdʒɜːni
appointment|turno|əˈpɔɪntmənt
bargain|ganga|ˈbɑːɡən
queue|fila|kjuː`),
    phrases: phrases(`Could you say that again, please?|¿Podrías repetirlo, por favor?
What does this word mean?|¿Qué significa esta palabra?
How do you say this in English?|¿Cómo se dice esto en inglés?
Could you speak more slowly?|¿Podrías hablar más despacio?`),
    talk: { title: 'En la calle', lines: [L('Visitor', 'Excuse me, could you speak more slowly, please?', 'Disculpe, ¿podría hablar más despacio?'), L('Local', 'Sure. The museum is near the square, about ten minutes on foot.', 'Claro. El museo está cerca de la plaza, a diez minutos caminando.')], questions: [{ q: 'How far is the museum?', a: 'Ten minutes on foot', o: ['Ten minutes on foot', 'Ten minutes by car', 'Next to the bus stop'] }] },
  },
]

export const jobById = (id?: string) => jobs.find((j) => j.id === id) ?? jobs[jobs.length - 1]!

export type Band = 'basic' | 'mid' | 'high'
export const bandOf = (l: Cefr): Band => (l === 'A1' || l === 'A2' ? 'basic' : l === 'B1' || l === 'B2' ? 'mid' : 'high')

export interface InterviewQ {
  q: string
  tip: string
  answers: Record<Band, string>
}

export const interview: InterviewQ[] = [
  { q: 'Tell me about yourself.', tip: 'No cuentes tu vida: en un minuto, quién sos, qué hacés y qué buscás.', answers: { basic: "My name is Ana. I'm 28 and I'm from Córdoba. I like my job and I want to learn more.", mid: "I've been working in this field for five years. I enjoy solving problems and working with people, and I'm looking for a role where I can use my English every day.", high: "I'm a professional with five years' experience in this field. What drives me is solving problems for people, and I'm now keen to take on a role with broader responsibility." } },
  { q: 'Why do you want this job?', tip: 'Hablá de ellos y de lo que podés aportar, no solo de lo que necesitás.', answers: { basic: "I like this company. I want to work with people. I think this job is good for me.", mid: "I've read a lot about your company and I like how you treat your customers. I think my experience would be useful here, and I'd learn a lot too.", high: "What attracts me is your focus on long-term client relationships. It aligns closely with how I work, and I believe I could make a tangible contribution from early on." } },
  { q: 'What are your strengths?', tip: 'Elegí dos y dá un ejemplo real.', answers: { basic: "I work hard and I learn fast. I'm good with people.", mid: "I'm very organised and I stay calm under pressure. In my last job, I often managed the work alone during the busiest season.", high: "My main strength is remaining composed under pressure. Last summer, for instance, I took over a team mid-season and we still exceeded our targets." } },
  { q: 'What is your biggest weakness?', tip: 'Una debilidad real que estés mejorando. Nunca «soy perfeccionista» sin más.', answers: { basic: "My English is not very good, but I study every day.", mid: "I sometimes find it hard to say no to extra work, but I'm learning to set priorities and ask for help.", high: "I've tended to take on too much myself. I've been addressing that by delegating more, which has benefited both me and the team." } },
  { q: 'Tell me about a problem you solved at work.', tip: 'Situación, acción, resultado. En pasado.', answers: { basic: "A customer was angry because we were late. I said sorry and I found a solution. He was happy.", mid: "Once a customer complained about a serious mistake. I stayed calm, listened, found a solution and kept him informed. In the end he left a very good review.", high: "We once made a costly error during a busy period. I immediately arranged an alternative and followed up personally, which turned a complaint into a loyal client." } },
  { q: 'Where do you see yourself in five years?', tip: 'Mostrá ambición razonable y conexión con el puesto.', answers: { basic: "I want to have a better job and speak very good English.", mid: "I'd like to have more responsibility, perhaps leading a small team, and to keep improving my skills.", high: "I'd hope to have grown into a leadership position, ideally mentoring others while deepening my expertise." } },
  { q: 'Why did you leave your last job?', tip: 'Nunca hables mal de un empleador anterior.', answers: { basic: "I want a new job because I want to learn new things.", mid: "I enjoyed it, but there were no more opportunities to grow, so I decided to look for a new challenge.", high: "It was a valuable experience, but I'd reached a ceiling there and felt it was the right moment to seek a more demanding role." } },
  { q: 'Do you have any questions for us?', tip: 'Siempre decí que sí: muestra interés.', answers: { basic: 'Yes. What are the working hours?', mid: 'Yes. What would a typical day look like, and how is success measured in this role?', high: "Yes, thank you. What would you say are the main challenges facing the team over the next year?" } },
]

/** Arma una presentación a tu medida y a tu nivel. */
export function selfIntro(o: { name: string; job: string; years: string; goal: string }, band: Band): string {
  const name = o.name || 'Ana'
  const job = o.job || 'a waiter'
  const yrs = o.years || 'three'
  const goal = o.goal || 'work with international customers'
  if (band === 'basic') return `Hello, my name is ${name}. I'm ${job}. I have ${yrs} years of experience. I like my job. I want to ${goal}. Thank you.`
  if (band === 'mid') return `Hi, I'm ${name}. I've been working as ${job} for ${yrs} years, and I really enjoy it because I like learning new things. Now I'm looking for a job where I can ${goal}. I'm a hard-working person and I learn quickly.`
  return `Thank you for seeing me. I'm ${name}, and I've spent the last ${yrs} years working as ${job}. Over that time I've developed a strong sense of what makes a team work well. What excites me about this opportunity is the chance to ${goal}, and I'm confident I could add real value from the outset.`
}
