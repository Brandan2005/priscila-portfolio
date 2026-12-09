/* B1: unidades 5 a 12 (las 1 a 4 están en routes/a2b1.ts). */
import { G, P, type PathUnit } from './builder'

export const b1: PathUnit[] = [
  {
    title: 'Antes era distinto',
    g: G(`usedto|Used to y would
Para hábitos y estados del pasado que ya no son así.
R used to + verbo: I used to play;Negativo: didn't use to;Pregunta: Did you use to…?;would: solo para acciones repetidas, no estados;be used to + ing: estar acostumbrado
E I used to live in a small town.|Antes vivía en un pueblo chico.;We didn't use to have a car.|Antes no teníamos auto.;Did you use to play tennis?|¿Jugabas al tenis?
X I use to play tennis when I was a child.|I used to play tennis when I was a child.|En afirmativo: used to.;Did you used to smoke?|Did you use to smoke?|Con did: use to.
M I ___ eat meat, but now I'm vegetarian.|used to|use to|am used to;She ___ like coffee.|didn't use to|didn't used to|not used to;I'm used to ___ early.|getting up|get up|got up
P We ___ go to the beach every summer.|used to;Did you ___ have long hair?|use to;I'm not used to ___ (drive) on the left.|driving
S Used to|Suena /juːstə/, con s.|used to, use to, didn't use to`),
    kid: P(`Cuando era chiquito
crawl|gatear;cry|llorar;nap|siesta;afraid of|miedo a;cartoons|dibujos;kindergarten|jardín;teddy bear|osito;bottle|mamadera
I used to sleep with a teddy bear.|Antes dormía con un osito.;My brother used to cry a lot.|Mi hermano lloraba mucho.;I didn't use to like carrots.|Antes no me gustaba la zanahoria.;Did you use to watch cartoons?|¿Mirabas dibujos?
Grandma:When I was a girl, we didn't use to have phones.|Cuando era chica, no teníamos celulares.;Mia:What did you use to do?|¿Qué hacías?;Grandma:I used to play in the street.|Jugaba en la calle.;Mia:That sounds fun!|¡Qué divertido!
Q What did Grandma use to do?|Play in the street|Watch cartoons|Use a phone
T What did you use to do when you were small?;What were you afraid of?;What is different now?
W Antes y ahora|Contá cómo eras y cómo sos ahora.|When I was small, I used to sleep with a teddy bear and I was afraid of the dark. I didn't use to eat vegetables. Now I'm bigger and I'm not afraid. I still love cartoons.`),
    teen: P(`Cómo cambié
shy|tímido;grow up|crecer;primary school|primaria;hobby|pasatiempo;trend|moda;change|cambiar;childhood|infancia;nowadays|hoy en día
I used to be very shy.|Antes era muy tímido.;Nowadays I don't watch TV.|Hoy no miro tele.;We used to play outside after school.|Jugábamos afuera después de clases.;Did you use to like that band?|¿Te gustaba esa banda?
Mica:Is this you? Your hair!|¿Sos vos? ¡Tu pelo!;Lean:I used to dye it blue.|Me lo teñía de azul.;Mica:Did your parents use to get angry?|¿Tus padres se enojaban?;Lean:Yes, all the time!|¡Sí, siempre!
Q What did Lean use to do?|Dye his hair|Play guitar|Skip school
T How have you changed since primary school?;What trend did you use to follow?;What did you use to hate?
W Yo a los ocho|Compará quién eras con quién sos.|I used to be shy when I was at primary school. I didn't use to speak in class and I had one friend. Nowadays I'm more confident. I'm used to talking to new people.`),
    adult: P(`Mi ciudad, antes
factory|fábrica;neighbourhood|barrio;pollution|contaminación;quiet|tranquilo;crowded|lleno;nowadays|hoy;knocked down|demolieron;grew up|crecí
There used to be a factory here.|Acá había una fábrica.;I grew up in a quiet neighbourhood.|Crecí en un barrio tranquilo.;People didn't use to lock their doors.|La gente no cerraba con llave.;I'm not used to living in a big city.|No estoy acostumbrado a vivir en una ciudad grande.
Sara:Did you use to live around here?|¿Vivías por acá?;Elías:Yes, there used to be a cinema on this corner.|Sí, en esta esquina había un cine.;Sara:What happened to it?|¿Qué pasó?;Elías:They knocked it down in the nineties.|Lo demolieron en los noventa.
Q What happened to the cinema?|It was knocked down.|It moved.|It's still open.
T How has your city changed?;What did you use to do at weekends?;What are you used to now that was hard before?
W Mi barrio|Compará tu barrio de antes con el de hoy.|I grew up in a quiet neighbourhood. There used to be a cinema near my house and children used to play in the street. Nowadays it is crowded and noisy, but there are more shops.`),
  },
  {
    title: 'Me gusta hacerlo',
    g: G(`ger|Gerundio o infinitivo
Algunos verbos van con ing y otros con to.
R + ing: enjoy, finish, mind, avoid, suggest;+ to: want, decide, hope, need, promise;Después de preposición: ing;Sujeto de oración: Swimming is fun;para explicar el motivo: to + verbo
T Con ing|Con to;enjoy reading|want to read;avoid eating|decide to eat;good at singing|hope to sing
E I enjoy cooking.|Disfruto cocinar.;She decided to leave.|Decidió irse.;I'm good at remembering names.|Soy bueno para recordar nombres.
X I want going home.|I want to go home.|Want + to.;I went there for buy bread.|I went there to buy bread.|Motivo: to + verbo.
M I enjoy ___ in the rain.|walking|to walk|walk;She promised ___ me.|to call|calling|call;He left without ___ goodbye.|saying|to say|say
P Do you mind ___ (wait) a moment?|waiting;We hope ___ (see) you soon.|to see;I'm interested in ___ (learn) Italian.|learning
S Acento en verbos largos|Marcá la sílaba fuerte.|enjoy, decide, promise, remember`),
    kid: P(`Mis pasatiempos
collect|coleccionar;stickers|figuritas;skating|patinar;baking|cocinar tortas;gardening|jardinería;magic tricks|trucos de magia;camp|campamento;hope|esperar
I enjoy collecting stickers.|Me gusta coleccionar figuritas.;She wants to learn magic tricks.|Quiere aprender trucos de magia.;I'm good at skating.|Soy bueno patinando.;We decided to bake a cake.|Decidimos hacer una torta.
Tom:What do you enjoy doing at camp?|¿Qué te gusta hacer en el campamento?;Ana:I love swimming, but I'm not good at climbing.|Me encanta nadar, pero no soy buena trepando.;Tom:I want to try it.|Quiero probar.;Ana:Let's go tomorrow!|¡Vamos mañana!
Q What is Ana bad at?|Climbing|Swimming|Baking
T What do you enjoy doing?;What are you good at?;What do you want to learn?
W Un hobby|Contá tu pasatiempo y qué querés aprender.|I enjoy collecting stickers and I'm good at skating. I want to learn magic tricks because they look amazing. I hope to show them to my friends at my birthday party.`),
    teen: P(`Lo que hago y evito
avoid|evitar;can't stand|no soportar;keen on|entusiasmado con;give up|dejar;practise|practicar;mind|molestar;fed up with|harto de;look forward to|esperar con ganas
I can't stand waking up early.|No soporto levantarme temprano.;I've decided to give up sugar.|Decidí dejar el azúcar.;I'm fed up with studying.|Estoy harto de estudiar.;I'm looking forward to seeing you.|Tengo ganas de verte.
Ona:Do you mind helping me with this song?|¿Te molesta ayudarme con esta canción?;Fran:Not at all. I enjoy playing it.|Para nada. Me gusta tocarla.;Ona:I want to record it this weekend.|Quiero grabarla este finde.;Fran:I'm looking forward to hearing it.|Tengo ganas de escucharla.
Q What does Ona want to do?|Record a song|Give up music|Go to a concert
T What can't you stand doing?;What are you looking forward to?;What are you fed up with?
W Lo que amo y odio|Contá qué te gusta y qué evitás.|I enjoy playing the guitar and I want to start a band. I can't stand doing homework at night, so I try to finish it early. I'm looking forward to going on holiday.`),
    adult: P(`Trabajo y vida personal
manage|lograr;afford|poder pagar;consider|considerar;postpone|posponer;recommend|recomendar;retire|jubilarse;commute|viajar al trabajo;overtime|horas extra
I can't afford to buy a flat.|No me alcanza para comprar un departamento.;I managed to finish on time.|Logré terminar a tiempo.;We're considering moving abroad.|Estamos considerando mudarnos afuera.;She recommended seeing a specialist.|Recomendó ver a un especialista.
Pedro:Have you considered changing jobs?|¿Pensaste en cambiar de trabajo?;Lidia:Yes, I'm tired of working overtime.|Sí, estoy cansada de hacer horas extra.;Pedro:What do you want to do?|¿Qué querés hacer?;Lidia:I'd like to work from home.|Me gustaría trabajar desde casa.
Q What is Lidia tired of?|Working overtime|Working from home|Her boss
T What can't you afford at the moment?;What are you considering doing?;What do you avoid doing at work?
W Un cambio|Contá un cambio que estás considerando.|I'm considering changing my job because I'm tired of commuting. I want to work closer to home. I can't afford to stop working, but I hope to find something soon.`),
  },
  {
    title: 'Verbos con partícula',
    g: G(`phr|Phrasal verbs comunes
Un verbo y una partícula cambian de significado juntos.
R look for: buscar;give up: abandonar;find out: averiguar;turn on, turn off;pick up: recoger;Si el objeto es pronombre va en el medio: turn it off
T Phrasal|Significa;put on|ponerse;take off|sacarse;get up|levantarse;run out of|quedarse sin
E Turn it off, please.|Apagalo, por favor.;I'm looking for my glasses.|Estoy buscando mis anteojos.;We ran out of milk.|Nos quedamos sin leche.
X Turn off it.|Turn it off.|El pronombre va en el medio.;I am searching my keys.|I am looking for my keys.|Buscar: look for.
M Please ___ your shoes.|take off|take on|take up;I gave ___ smoking.|up|off|in;Can you pick me ___ at eight?|up|on|to
P I need to find ___ the time of the train.|out;We ran ___ of petrol.|out;Put your coat ___, it's cold.|on
S Acento en la partícula|La partícula suele ir fuerte.|get UP, give UP, turn OFF`),
    kid: P(`Aventura en casa
wake up|despertarse;put on|ponerse;take off|sacarse;look for|buscar;fall over|caerse;clean up|limpiar;turn on|prender;hurry up|apurarse
Put on your jacket.|Ponete la campera.;I'm looking for my hat.|Estoy buscando mi gorro.;Hurry up, we're late!|¡Apurate, llegamos tarde!;I fell over in the garden.|Me caí en el jardín.
Dad:Wake up, Mia! Put on your shoes.|¡Despertate, Mia! Ponete los zapatos.;Mia:I'm looking for them!|¡Los estoy buscando!;Dad:Look under the bed. Hurry up!|Mirá abajo de la cama. ¡Apurate!;Mia:Found them!|¡Los encontré!
Q Where are the shoes?|Under the bed|In the garden|At school
T What do you look for every morning?;What do you put on when it's cold?;Who wakes you up?
W Mañana apurada|Contá una mañana a las corridas.|I woke up late yesterday. I put on my clothes quickly and I looked for my bag. I fell over in the kitchen! My mum said: hurry up! We arrived at school on time.`),
    teen: P(`Amigos y peleas
hang out|juntarse;fall out|pelearse;make up|amigarse;get on with|llevarse bien;break up|cortar;turn down|rechazar;let down|decepcionar;catch up|ponerse al día
I fell out with my best friend.|Me peleé con mi mejor amiga.;They broke up last month.|Cortaron el mes pasado.;I get on well with my sister.|Me llevo bien con mi hermana.;Let's catch up this weekend.|Pongámonos al día este finde.
Gala:Are you still hanging out with Lucas?|¿Seguís juntándote con Lucas?;Rocío:No, we fell out.|No, nos peleamos.;Gala:Why don't you make up?|¿Por qué no se amigan?;Rocío:He let me down.|Me decepcionó.
Q Why doesn't Rocío make up?|He let her down.|He moved away.|She is busy.
T Who do you get on with?;What do you do when you fall out with a friend?;Who do you hang out with?
W Una pelea|Dale un consejo a alguien que se peleó.|You fell out with your friend, but you shouldn't give up. Talk to her and try to make up. Good friends sometimes let you down, but if you get on well, it's worth it.`),
    adult: P(`En el trabajo
carry out|realizar;set up|armar;deal with|ocuparse de;put off|posponer;call off|cancelar;take over|hacerse cargo;work out|resolver;fill in|completar
We put off the meeting until Friday.|Pospusimos la reunión al viernes.;I'll deal with the client.|Yo me ocupo del cliente.;They called off the project.|Cancelaron el proyecto.;Could you fill in this form?|¿Podés completar este formulario?
Gerente:Who's going to deal with the complaint?|¿Quién se ocupa del reclamo?;Sofía:I can take over from Juan.|Puedo tomar el lugar de Juan.;Gerente:Good. Can you set up a call?|Bien. ¿Podés armar una llamada?;Sofía:Sure, I'll do it this afternoon.|Claro, esta tarde.
Q What will Sofía do?|Set up a call|Call off a project|Leave the company
T What do you put off doing?;How do you deal with difficult people?;Who would take over if you were away?
W Actualización|Escribí un resumen para tu equipo.|Hi team, we have put off the meeting until Friday. Sofía will take over from Juan and deal with the client. Please fill in the form before Thursday. We will work out the details then.`),
  },
  {
    title: 'Mirar al futuro',
    g: G(`fut-b1|Futuro continuo y predicciones
Para decir qué vas a estar haciendo y qué tan seguro estás.
R will be + ing: acción en curso en el futuro;be likely to: probable;definitely, probably;may, might: posibilidad;by + fecha: antes de
E This time tomorrow I'll be flying to Lima.|Mañana a esta hora estaré volando a Lima.;It's likely to rain.|Es probable que llueva.;She'll probably get the job.|Probablemente consiga el trabajo.
X I will to be working.|I will be working.|Sin to.;Probably I will come.|I will probably come.|Probably va después de will.
M At nine I'll ___ studying.|be|been|to be;She ___ win, she's very good.|will probably|probably will to|is probably win;He ___ late; I'm not sure.|may be|maybe|must to
P This time next week we'll be ___ (lie) on a beach.|lying;I'll ___ finish by Friday. (probablemente)|probably;It's ___ to be a hot summer.|likely
S Will be|Suena /wɪl bi/ muy unido.|I'll be, she'll be, we'll be`),
    kid: P(`En el año 2080
robot|robot;spaceship|nave;planet|planeta;flying car|auto volador;moon|luna;alien|extraterrestre;future|futuro;invent|inventar
In 2080, robots will be cleaning our houses.|En 2080 los robots limpiarán las casas.;People will probably live on the moon.|La gente probablemente viva en la luna.;I might have a flying car.|Tal vez tenga un auto volador.;Aliens may visit us.|Los extraterrestres quizás nos visiten.
Ana:What will you be doing in twenty years?|¿Qué vas a estar haciendo en veinte años?;Leo:I'll be flying a spaceship!|¡Voy a estar volando una nave!;Ana:Where will you go?|¿Adónde vas a ir?;Leo:Probably to Mars.|Probablemente a Marte.
Q Where will Leo probably go?|To Mars|To the moon|To school
T What will schools be like in 2080?;What will you be doing in twenty years?;What will robots do?
W El futuro|Imaginá tu vida en 2080.|In 2080, I'll be living on the moon with my family. Robots will be cooking our food and I'll probably have a flying car. Aliens might be my neighbours. It will be great!`),
    teen: P(`Dentro de diez años
career|carrera;university|universidad;abroad|afuera;independent|independiente;graduate|recibirse;gap year|año sabático;scholarship|beca;achieve|lograr
In ten years I'll be working abroad.|En diez años voy a estar trabajando afuera.;I'll probably go to university.|Seguramente vaya a la universidad.;I might take a gap year.|Tal vez me tome un año sabático.;She is likely to get a scholarship.|Es probable que consiga una beca.
Lara:What will you be doing this time next year?|¿Qué vas a estar haciendo el año que viene?;Eze:I'll be studying design, I hope.|Estudiando diseño, espero.;Lara:Will you stay in Rosario?|¿Te vas a quedar en Rosario?;Eze:Probably not. I might move to Buenos Aires.|Seguramente no. Tal vez me mude a Buenos Aires.
Q What will Eze be doing next year?|Studying design|Working abroad|Taking a gap year
T Where will you be living in ten years?;What do you hope to achieve?;Will you go to university?
W Mi yo del futuro|Escribite una carta a vos en diez años.|Dear future me, I hope you'll be working as a designer. You'll probably be living in Buenos Aires. I might have a scholarship and I'll be independent. Don't forget your friends!`),
    adult: P(`Tendencias y cambios
trend|tendencia;automation|automatización;forecast|pronóstico;remote|remoto;retirement|jubilación;investment|inversión;industry|industria;replace|reemplazar
Machines are likely to replace some jobs.|Es probable que las máquinas reemplacen algunos trabajos.;Most of us will be working remotely.|La mayoría trabajará a distancia.;The industry may change quickly.|La industria puede cambiar rápido.;I'll probably retire at sixty-five.|Seguramente me jubile a los sesenta y cinco.
Marta:Do you think AI will replace your job?|¿Creés que la IA va a reemplazar tu trabajo?;Hernán:Probably not, but it's likely to change it.|Seguramente no, pero es probable que lo cambie.;Marta:Are you learning new skills?|¿Estás aprendiendo cosas nuevas?;Hernán:Yes, I'll be taking a course next month.|Sí, el mes que viene hago un curso.
Q What will Hernán do next month?|Take a course|Change jobs|Retire
T How will your job change?;What are you likely to do next year?;What will people stop doing?
W Mi rubro en diez años|Escribí una predicción para tu sector.|In ten years, my industry will look very different. Automation is likely to replace some jobs, but people will still be needed. Most of us will probably be working remotely and learning new skills.`),
  },
  {
    title: 'Había pasado antes',
    g: G(`pperf|Pasado perfecto
Para contar lo que había pasado antes de otro momento del pasado.
R had + participio;Primero: past perfect. Después: past simple;by the time, already, before, after;Negativo: hadn't
E When I arrived, the film had started.|Cuando llegué, la película había empezado.;She had never seen snow before.|Nunca había visto nieve.;I realised I had left my keys at home.|Me di cuenta de que había dejado las llaves.
X When I arrived, he has left.|When I arrived, he had left.|Antes de otro pasado: had.;I had went there before.|I had gone there before.|Participio de go: gone.
M By ten, they ___ dinner.|had finished|have finished|finish;She was sad because she ___ her dog.|had lost|has lost|lose;I ___ never flown before that trip.|had|have|was
P The bus ___ (leave) when we got there.|had left;He ___ (not / eat) anything all day.|hadn't eaten/had not eaten;After she ___ (read) it, she called me.|had read
S 'd|Had se reduce a /d/.|I'd seen, she'd left, they'd gone`),
    kid: P(`El misterio del pastel
detective|detective;clue|pista;mystery|misterio;footprint|huella;thief|ladrón;disappeared|desapareció;stolen|robado;kitchen|cocina
The cake had disappeared.|La torta había desaparecido.;Someone had left a footprint.|Alguien había dejado una huella.;The detective found a clue.|El detective encontró una pista.;The dog had eaten it!|¡Se la había comido el perro!
Mia:Where's the cake? It was here!|¿Dónde está la torta? ¡Estaba acá!;Leo:Look! Someone had walked in the kitchen.|¡Mirá! Alguien había caminado por la cocina.;Mia:These footprints are small.|Estas huellas son chiquitas.;Leo:It was Toby, the dog!|¡Fue Toby, el perro!
Q Who ate the cake?|The dog|Mia|A thief
T Tell me a mystery story.;What had you done before school today?;Have you found a clue like a detective?
W El detective|Escribí un misterio corto.|When I came home, the cake had disappeared. Somebody had left a footprint in the kitchen. I was a detective for a day. I found a clue under the table. My dog had eaten the cake!`),
    teen: P(`Malentendidos
realised|me di cuenta;forgotten|olvidado;blocked|bloqueó;misunderstanding|malentendido;argument|discusión;apologise|pedir perdón;rumour|rumor;trust|confianza
I realised I had made a mistake.|Me di cuenta de que me había equivocado.;She had blocked me.|Me había bloqueado.;Someone had started a rumour.|Alguien había empezado un rumor.;I apologised, but it was too late.|Pedí perdón, pero era tarde.
Mili:Why were you angry at the party?|¿Por qué estabas enojado en la fiesta?;Ciro:Because Nico had told everyone my secret.|Porque Nico había contado mi secreto.;Mili:Had you trusted him?|¿Confiabas en él?;Ciro:Yes, for years.|Sí, hacía años.
Q Why was Ciro angry?|Nico had told his secret.|He had lost his phone.|He wasn't invited.
T Tell me about a misunderstanding.;Have you ever realised you were wrong?;How do you apologise?
W Un malentendido|Contá un malentendido con un amigo.|Last year I had an argument with my best friend. Someone had started a rumour about me, and I thought she had done it. Later I realised I had made a mistake, so I apologised.`),
    adult: P(`Anécdotas de viaje
missed|perdí;passport|pasaporte;realised|me di cuenta;locked out|quedarme afuera;cancelled|cancelado;already|ya;delayed|retrasado;stranded|varado
By the time we arrived, the flight had left.|Cuando llegamos, el vuelo había salido.;I realised I had left my passport at home.|Me di cuenta de que había dejado el pasaporte.;We had already paid for the hotel.|Ya habíamos pagado el hotel.;The airline had cancelled our flight.|La aerolínea había cancelado nuestro vuelo.
Javier:Why did you miss the wedding?|¿Por qué te perdiste el casamiento?;Nadia:Our flight had been cancelled.|Nos habían cancelado el vuelo.;Javier:Had you booked another?|¿Habían reservado otro?;Nadia:Yes, but we were stranded for a day.|Sí, pero quedamos varados un día.
Q Why did Nadia miss the wedding?|Her flight was cancelled.|She forgot.|She was ill.
T Tell me about a travel problem.;What had you done before you started this job?;Have you ever arrived too late?
W Un viaje complicado|Contá un viaje con problemas.|We arrived at the airport at nine, but the flight had already left. I had read the time wrong. We had paid for the hotel, so we took a bus. We were tired, but it was a good story.`),
  },
  {
    title: 'Preguntar con tacto',
    g: G(`indq|Preguntas indirectas y question tags
Para preguntar con cortesía y confirmar.
R Could you tell me where the bank is?;El orden es como en afirmativo;if para sí o no: Do you know if…?;Tags: afirmativo + negativo: It's cold, isn't it?;negativo + afirmativo: You aren't sure, are you?
E Do you know what time it opens?|¿Sabés a qué hora abre?;I wonder if she's coming.|Me pregunto si viene.;You speak English, don't you?|Hablás inglés, ¿no?
X Could you tell me where is the bank?|Could you tell me where the bank is?|Orden de afirmación.;Do you know what time does it open?|Do you know what time it opens?|Sin does.
M Do you know where ___?|she lives|does she live|lives she;It's late, ___?|isn't it|is it|doesn't it;You didn't call, ___?|did you|didn't you|do you
P Can you tell me ___ the shop is open? (si)|if/whether;She's your sister, ___ she?|isn't;They live here, ___ they?|don't
S Entonación de tags|Baja si confirmás; sube si preguntás.|isn't it?, don't you?, did you?`),
    kid: P(`Preguntas curiosas
wonder|preguntarse;curious|curioso;explain|explicar;why|por qué;guess|adivinar;answer|respuesta;planet|planeta;tell|decir
Do you know why the sky is blue?|¿Sabés por qué el cielo es azul?;Can you tell me where penguins live?|¿Me decís dónde viven los pingüinos?;You like space, don't you?|Te gusta el espacio, ¿no?;It's a big planet, isn't it?|Es un planeta grande, ¿no?
Leo:Do you know how many planets there are?|¿Sabés cuántos planetas hay?;Teacher:Yes, eight. You're curious, aren't you?|Sí, ocho. Sos curioso, ¿no?;Leo:Can you tell me which is the biggest?|¿Me decís cuál es el más grande?;Teacher:Jupiter!|¡Júpiter!
Q Which is the biggest planet?|Jupiter|Mars|Earth
T What do you wonder about?;Ask me a polite question.;What do you want to know about animals?
W Mis preguntas|Escribí preguntas para una astronauta.|Dear astronaut, I wonder what space smells like. Can you tell me how you sleep? Do you know if there are aliens? You are very brave, aren't you? Thank you!`),
    teen: P(`Con adultos
permission|permiso;polite|educado;principal|director;excuse|excusa;wonder|preguntarse;borrow|pedir prestado;appreciate|agradecer;extension|prórroga
I was wondering if I could have an extension.|Quería saber si podría tener una prórroga.;Could you tell me when the exam is?|¿Me podría decir cuándo es el examen?;You've read it, haven't you?|Lo leíste, ¿no?;I'd appreciate your help.|Le agradecería su ayuda.
Teo:Excuse me, do you know if the test is on Friday?|Disculpe, ¿sabe si la prueba es el viernes?;Teacher:It's on Monday. You've studied, haven't you?|Es el lunes. Estudiaste, ¿no?;Teo:Of course! Could you tell me which units are in it?|¡Claro! ¿Me dice qué unidades entran?;Teacher:Units five to eight.|De la cinco a la ocho.
Q When is the test?|On Monday|On Friday|Next month
T How do you ask a teacher for something?;How do you talk to adults you don't know?;Ask me politely about my day.
W Pedido a la directora|Pedile algo con educación a la directora.|Dear Ms Gómez, I was wondering if we could organise a music day at school. Could you tell me who we should talk to? I would appreciate your help. Kind regards, Ana`),
    adult: P(`Atención al cliente
complaint|reclamo;refund|reembolso;available|disponible;confirm|confirmar;apologise|disculparse;customer|cliente;assist|asistir;policy|política
Could you tell me when it will arrive?|¿Me podría decir cuándo llega?;I'd like to know if there's a refund.|Quisiera saber si hay reembolso.;You sent it yesterday, didn't you?|Lo enviaron ayer, ¿no?;Do you know who I should speak to?|¿Sabe con quién debería hablar?
Agent:How can I assist you?|¿En qué puedo ayudarla?;Eva:I'd like to know why my order is late.|Quisiera saber por qué se demora mi pedido.;Agent:Could you tell me your order number?|¿Me dice su número de pedido?;Eva:Of course. It's 4471.|Claro. Es 4471.
Q Why is Eva calling?|Her order is late.|She wants a job.|She lost her card.
T How do you make a complaint?;Have you worked with customers?;Ask me politely for information.
W Reclamo formal|Escribí un reclamo con cortesía.|Dear Sir or Madam, I would like to know why my order has not arrived. Could you tell me when it will be sent? If this is not possible, I'd like a refund. Kind regards, Eva Luna`),
  },
  {
    title: 'Demasiado, tan, suficiente',
    g: G(`so|so, such, too, enough
Para intensificar y expresar resultado.
R so + adjetivo: so cold;such a + adjetivo + sustantivo: such a nice day;too + adjetivo: demasiado;adjetivo + enough: suficientemente;so… that: tan… que
E It was so hot that we stayed inside.|Hacía tanto calor que nos quedamos adentro.;She's such a good teacher.|Es tan buena profesora.;He isn't old enough to drive.|No tiene edad para manejar.
X It's such cold today.|It's so cold today.|Con adjetivo solo: so.;She isn't enough old.|She isn't old enough.|Enough va después del adjetivo.
M It was ___ good film!|such a|so|so a;He's ___ young to vote.|too|enough|such;I don't have ___ money.|enough|too|so
P The soup is ___ hot to eat.|too;It was ___ a long trip that I slept.|such;Are you warm ___? (bastante)|enough
S So fuerte|So enfático se alarga.|so good, so tired, so happy`),
    kid: P(`Exagerar
giant|gigante;tiny|diminuto;huge|enorme;heavy|pesado;enough|suficiente;too|demasiado;loud|fuerte;wonderful|maravilloso
The elephant was so heavy that the bridge broke!|¡El elefante era tan pesado que se rompió el puente!;It's such a tiny mouse.|Es un ratón tan chiquito.;I'm not tall enough.|No soy tan alto.;This box is too heavy for me.|Esta caja es demasiado pesada para mí.
Tom:Can you carry this?|¿Podés llevar esto?;Ana:No, it's too heavy.|No, pesa demasiado.;Tom:You aren't strong enough!|¡No sos tan fuerte!;Ana:It's such a big box!|¡Es una caja enorme!
Q Why can't Ana carry it?|It's too heavy.|She's tired.|It's too small.
T What's too difficult for you?;Are you tall enough to reach the door?;What was so funny that you laughed a lot?
W Un cuento gigante|Escribí un cuento exagerado.|There was such a huge giant in my town! He was so tall that he couldn't get into any house. His shoes were too big for the street, but he was a wonderful friend.`),
    teen: P(`Quejas y elogios
exhausted|agotado;hilarious|muy gracioso;unfair|injusto;awful|espantoso;loud|fuerte;crowded|lleno;worth it|valer la pena;stressed|estresado
The concert was so crowded that I couldn't move.|El recital estaba tan lleno que no me podía mover.;It's such an unfair rule.|Es una regla tan injusta.;I'm too tired to go out.|Estoy demasiado cansado para salir.;It wasn't cheap enough.|No era lo bastante barato.
Dani:How was the trip?|¿Cómo fue el viaje?;Flor:It was so hot that we couldn't sleep.|Hacía tanto calor que no podíamos dormir.;Dani:Was it worth it?|¿Valió la pena?;Flor:Yes! It was such a hilarious week.|¡Sí! Fue una semana muy divertida.
Q Why couldn't they sleep?|It was too hot.|It was noisy.|They were excited.
T What is so unfair at school?;What are you too young to do?;What's the most hilarious thing you've seen?
W Mi queja|Quejate con humor de algo.|My school bus is awful. It's so crowded that I can't breathe, and it's such a long trip! I'm too tired to study when I get home. Is it worth it? Not at all.`),
    adult: P(`Opinar sobre servicios
overpriced|muy caro;outstanding|excelente;disappointing|decepcionante;spacious|amplio;cramped|apretado;service|servicio;value for money|relación precio-calidad;recommend|recomendar
The service was so slow that we left.|La atención fue tan lenta que nos fuimos.;It was such a disappointing meal.|Fue una comida tan decepcionante.;The room wasn't big enough.|La habitación no era bastante grande.;It's too overpriced for what you get.|Es demasiado caro para lo que dan.
Iris:How was the new restaurant?|¿Qué tal el restaurante nuevo?;Lucio:The food was outstanding, but it's overpriced.|La comida es excelente, pero caro.;Iris:Would you recommend it?|¿Lo recomendarías?;Lucio:For a special night, yes.|Para una noche especial, sí.
Q What is the problem with the restaurant?|It's expensive.|The food is bad.|It's cramped.
T Describe the best service you have had.;What is overpriced in your city?;Write a short review out loud.
W Reseña|Escribí una reseña de un hotel.|We stayed at the Hotel Sur last week. The room was so cramped that we couldn't open our suitcases, and breakfast wasn't good enough. It was such a disappointing stay. I wouldn't recommend it.`),
  },
  {
    title: 'Dar tu opinión',
    g: G(`agree|Opinar, acordar y mostrar desacuerdo
Para participar en una charla o en la parte oral de un examen.
R In my opinion, I think that;So do I: yo también (afirmativo);Neither do I: yo tampoco;I agree / I don't agree (no I am agree);What do you think? Why do you say that?
T Te dicen|Si te pasa igual;I like it.|So do I.;I can't swim.|Neither can I.;I'm tired.|So am I.
E I totally agree with you.|Estoy muy de acuerdo.;I see what you mean, but…|Entiendo, pero…;So do I.|Yo también.
X I am agree with you.|I agree with you.|Agree es verbo.;According to me, it's wrong.|In my opinion, it's wrong.|No se dice according to me.
M I love it. ___ do I.|So|Neither|Too;I don't smoke. ___ do I.|Neither|So|Either;In ___ opinion, it's fine.|my|me|mine
P I ___ with you. (estar de acuerdo)|agree;Neither ___ I. (can)|can;I see what you ___, but I disagree.|mean
S Énfasis en opinión|Acentuá la palabra clave.|I DO agree, I REALLY think, not at ALL`),
    kid: P(`¿Qué es mejor?
better|mejor;opinion|opinión;agree|acuerdo;fair|justo;pet|mascota;summer|verano;winter|invierno;because|porque
I think summer is better than winter.|Creo que el verano es mejor que el invierno.;I agree with you.|Estoy de acuerdo.;That isn't fair!|¡Eso no es justo!;So do I.|Yo también.
Mia:I think cats are better than dogs.|Creo que los gatos son mejores.;Leo:I don't agree. Dogs are more fun.|No estoy de acuerdo. Los perros son más divertidos.;Mia:But cats are clean.|Pero los gatos son limpios.;Leo:OK, I like both.|Bueno, me gustan los dos.
Q What does Leo prefer?|Dogs|Cats|Birds
T Is summer better than winter?;Are books better than films?;Do you agree with your friends?
W Mi opinión|Decí qué preferís y por qué.|I think summer is better than winter because I can swim. My friend doesn't agree. She likes snow. In my opinion, the best thing about summer is that we don't have school.`),
    teen: P(`Debate en clase
debate|debate;argument|argumento;point|punto;against|en contra;in favour of|a favor de;influence|influencia;ban|prohibir;honestly|honestamente
I'm in favour of banning phones in class.|Estoy a favor de prohibir los celulares.;I see your point, but I disagree.|Entiendo tu punto, pero no estoy de acuerdo.;Honestly, I don't think it works.|Honestamente, no creo que funcione.;Neither do I.|Yo tampoco.
Teacher:Should we ban phones?|¿Deberíamos prohibir los celulares?;Lupe:I'm against it. We use them to learn.|Estoy en contra. Los usamos para aprender.;Sami:I see your point, but people get distracted.|Te entiendo, pero la gente se distrae.;Lupe:That's true.|Es verdad.
Q What is Sami's argument?|People get distracted.|Phones are expensive.|Teachers hate them.
T Should school start later?;Are influencers a good example?;Should homework be banned?
W Argumento|Defendé una postura.|In my opinion, school should start later. Teenagers need more sleep and they can't concentrate at seven. Some people are against it, but I think students would get better results.`),
    adult: P(`Reuniones
proposal|propuesta;advantage|ventaja;disadvantage|desventaja;concern|preocupación;compromise|acuerdo;suggest|sugerir;agree|acordar;point of view|punto de vista
I see your point of view.|Entiendo tu punto de vista.;My main concern is the cost.|Mi principal preocupación es el costo.;I'd like to suggest a compromise.|Quisiera sugerir un punto medio.;I'm afraid I don't agree.|Lamento no estar de acuerdo.
Dir:What do you think of the proposal?|¿Qué opinan de la propuesta?;Ceci:I agree, but my concern is the cost.|Estoy de acuerdo, pero me preocupa el costo.;Dir:What do you suggest?|¿Qué sugerís?;Ceci:We could start with a smaller project.|Podríamos empezar con un proyecto más chico.
Q What does Ceci suggest?|A smaller project|Stopping the project|A bigger budget
T How do you disagree politely?;What are the advantages of working from home?;Give your opinion on a recent decision.
W Propuesta|Escribí una propuesta a tu jefe.|I would like to suggest a change. In my opinion, we should work from home on Fridays. The main advantage is saving time. My only concern is communication, but we could have a short call every morning.`),
  },
]
