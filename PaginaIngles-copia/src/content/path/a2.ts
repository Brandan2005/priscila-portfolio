/* A2: unidades 5 a 12 (las 1 a 4 están en routes/a2b1.ts). */
import { G, P, type PathUnit } from './builder'

export const a2: PathUnit[] = [
  {
    title: 'Pasado simple',
    g: G(`past-a2|Pasado simple: preguntas y negativo
Para acciones terminadas. El negativo y la pregunta llevan did, y el verbo vuelve a su forma base.
R Regulares: + ed;Irregulares: se aprenden (go, went);Negativo: didn't + verbo base;Pregunta: Did + persona + verbo base;Respuesta corta: Yes, I did
T Afirmativo|Negativo|Pregunta;She went.|She didn't go.|Did she go?;They worked.|They didn't work.|Did they work?
E Did you see the film?|¿Viste la película?;We didn't go out.|No salimos.;What did you buy?|¿Qué compraste?
X Did you went out?|Did you go out?|Después de did, verbo base.;I didn't saw him.|I didn't see him.|Después de didn't, verbo base.
M ___ you call her?|Did|Do|Was;She didn't ___ the email.|send|sent|sends;What ___ they eat?|did|were|do
P We ___ (buy) a new car last month.|bought;I ___ (not / sleep) well last night.|didn't sleep/did not sleep;Where ___ you go on Sunday?|did
S Did you…?|En el habla rápida suena /dɪdʒu/.|Did you know?, Did you go?, Did you see?`),
    kid: P(`Un cuento de piratas
pirate|pirata;ship|barco;island|isla;treasure|tesoro;map|mapa;found|encontró;sailed|navegó;hid|escondió
The pirate found a map.|El pirata encontró un mapa.;They sailed to a small island.|Navegaron a una isla chiquita.;Did they find the treasure?|¿Encontraron el tesoro?;They didn't see the crocodile!|¡No vieron al cocodrilo!
Tom:Did the pirates find the gold?|¿Los piratas encontraron el oro?;Ana:Yes, they did. It was under a tree.|Sí. Estaba abajo de un árbol.;Tom:Who hid it there?|¿Quién lo escondió ahí?;Ana:An old captain.|Un viejo capitán.
Q Where was the gold?|Under a tree|In the ship|In a cave
T Did you read a story this week?;What did you do last summer?;Who did you play with yesterday?
W Mi cuento|Inventá el final de un cuento de piratas.|One day, a pirate found an old map. He sailed to an island with his friends. They walked for hours and they found the treasure under a tree. They were very happy.`),
    teen: P(`Lo que pasó el finde
party|fiesta;invited|invitó;left|me fui;met|conocí;lost|perdí;missed|perdí (el colectivo);funny|gracioso;embarrassing|vergonzoso
I missed the last bus.|Perdí el último colectivo.;Did you meet anyone new?|¿Conociste a alguien?;She didn't invite me.|No me invitó.;I left the party early.|Me fui temprano de la fiesta.
Lola:Did you go to Martu's party?|¿Fuiste a la fiesta de Martu?;Nacho:Yes, but I left early.|Sí, pero me fui temprano.;Lola:Why? What happened?|¿Por qué? ¿Qué pasó?;Nacho:I lost my phone, so I went home.|Perdí el celular, así que me volví.
Q Why did Nacho leave?|He lost his phone.|He missed the bus.|He was bored.
T What did you do last weekend?;What's the most embarrassing thing that happened to you?;Did you meet anyone new this year?
W Una anécdota|Contá algo gracioso que te pasó.|Last Friday I went to a party with my friends. I met a girl and we talked a lot. Then I lost my phone! I didn't find it, so I went home early. It was embarrassing.`),
    adult: P(`Experiencia laboral
hired|contrató;left|dejé;studied|estudié;degree|título;company|empresa;salary|sueldo;promotion|ascenso;retired|se jubiló
I left my job in 2023.|Dejé mi trabajo en 2023.;Did you study at university?|¿Estudiaste en la universidad?;They hired me last year.|Me contrataron el año pasado.;He didn't get the promotion.|No consiguió el ascenso.
Interviewer:Why did you leave your last job?|¿Por qué dejó su último trabajo?;Dana:The company moved to another city.|La empresa se mudó de ciudad.;Interviewer:How long did you work there?|¿Cuánto tiempo trabajó ahí?;Dana:I worked there for six years.|Seis años.
Q Why did Dana leave?|The company moved.|She had a bad salary.|She retired.
T Tell me about your first job.;What did you study?;When did you start your current job?
W Mi historia laboral|Contá en breve tu experiencia.|I studied accounting in Rosario and I finished my degree in 2015. I started at a small company and I stayed for five years. Then I left and I got a better job.`),
  },
  {
    title: 'Comprar y pedir',
    g: G(`some|some, any, a lot of, too
Algunas cosas se cuentan y otras no. Eso cambia las palabras que las acompañan.
R Contables: a, some, many, how many;Incontables: some, much, how much;some en afirmativo y ofrecimientos;any en negativo y preguntas;too + adjetivo: demasiado;enough: suficiente
T Contable|Incontable;How many eggs?|How much milk?;a lot of eggs|a lot of milk;not many eggs|not much milk
E How much is this jacket?|¿Cuánto sale esta campera?;We don't have any milk.|No tenemos leche.;It's too big for me.|Me queda muy grande.
X How much apples do you want?|How many apples do you want?|Apples se cuenta.;I have many money.|I have a lot of money.|Money no se cuenta.
M How ___ sugar do you want?|much|many|often;There isn't ___ rice.|any|some|a;These shoes are ___ small.|too|very much|enough
P Would you like ___ tea?|some;I don't have ___ time.|much;How ___ people came?|many
S Too y two|Suenan igual: /tuː/.|too big, too much, two cups`),
    kid: P(`En la juguetería
shop|negocio;price|precio;money|plata;buy|comprar;cheap|barato;expensive|caro;doll|muñeca;kite|barrilete
How much is this kite?|¿Cuánto sale este barrilete?;I don't have enough money.|No tengo suficiente plata.;There are a lot of toys here.|Acá hay muchos juguetes.;That doll is too expensive.|Esa muñeca es demasiado cara.
Leo:Excuse me, how much is this ball?|Perdón, ¿cuánto sale esta pelota?;Woman:It's five pounds.|Cinco libras.;Leo:I only have some coins.|Solo tengo algunas monedas.;Woman:This small one is cheap.|Esta chiquita es barata.
Q What does Leo have?|Some coins|A lot of money|No money
T What toy do you want?;How much money do you have?;Do you have many books?
W Mi lista|Escribí qué comprarías con tus ahorros.|I want a new kite, but it's too expensive. I don't have enough money. I have some coins in a box. I can buy some sweets and a small ball.`),
    teen: P(`Comprar online
sale|ofertas;size|talle;delivery|envío;fit|quedar bien;return|devolver;try on|probarse;discount|descuento;out of stock|sin stock
These jeans don't fit.|Estos jeans no me quedan.;There aren't any left in my size.|No quedan en mi talle.;Delivery is too expensive.|El envío es demasiado caro.;Is there a discount for students?|¿Hay descuento para estudiantes?
Sol:How much are those sneakers?|¿Cuánto salen esas zapatillas?;Vale:There's a big discount today.|Hoy hay mucho descuento.;Sol:Are there any in size 38?|¿Hay en 38?;Vale:No, they're out of stock.|No, están sin stock.
Q Why can't Sol buy them?|They are out of stock.|They are too expensive.|She has no money.
T Do you buy clothes online?;How much do you spend a month?;What's the last thing you bought?
W Reseña|Escribí una reseña de algo que compraste.|I bought some sneakers online last month. There was a big discount, but delivery was too expensive. They fit well and they look great. I don't have any problems with them.`),
    adult: P(`Supermercado y restaurante
menu|menú;starter|entrada;main course|plato principal;tip|propina;bottle|botella;kilo|kilo;bag|bolsa;change|vuelto
Could I have some water, please?|¿Me trae agua, por favor?;We don't have much time.|No tenemos mucho tiempo.;How much is a kilo of tomatoes?|¿Cuánto sale el kilo de tomate?;This soup is too salty.|Esta sopa está muy salada.
Waiter:Are you ready to order?|¿Listos para pedir?;Elsa:Yes. Could I have the chicken, please?|Sí. El pollo, por favor.;Waiter:Would you like any drinks?|¿Algo para tomar?;Elsa:Just a bottle of water, thanks.|Solo una botella de agua, gracias.
Q What does Elsa drink?|Water|Wine|Coffee
T How much do you spend on food?;Order a meal in English.;What do you always buy?
W Lista y receta|Escribí qué necesitás comprar para una cena.|I'm cooking dinner for six people on Friday. I need a kilo of tomatoes, some chicken and a lot of rice. We don't have any wine, so I need two bottles.`),
  },
  {
    title: 'Las reglas del juego',
    g: G(`must|Must, have to, should
Para obligación, prohibición y consejo.
R must / have to: obligación;don't have to: no hace falta;mustn't: está prohibido;should: consejo;Con he y she: has to, should sin s
T Forma|Significa;You must stop.|Es obligatorio.;You mustn't smoke.|Está prohibido.;You don't have to pay.|No hace falta.;You should rest.|Te conviene.
E You should drink more water.|Deberías tomar más agua.;I have to work tomorrow.|Mañana tengo que trabajar.;You mustn't park here.|Acá no se puede estacionar.
X She have to go.|She has to go.|Con she: has to.;You should to rest.|You should rest.|Should no lleva to.
M You ___ pay; it's free.|don't have to|mustn't|should;You ___ use your phone in the exam.|mustn't|don't have to|should;You look ill. You ___ see a doctor.|should|mustn't|can to
P She ___ to wear a uniform.|has;You ___ eat so much sugar. (consejo, negativo)|shouldn't/should not;I ___ to get up early tomorrow.|have
S Have to|Suena /hæftə/, con f.|have to, has to, had to`),
    kid: P(`Reglas del recreo
rule|regla;uniform|uniforme;wash|lavar;hands|manos;tidy|ordenar;share|compartir;shout|gritar;polite|educado
You must wash your hands.|Tenés que lavarte las manos.;You mustn't shout in class.|No se puede gritar en clase.;You should share your toys.|Deberías compartir tus juguetes.;I have to tidy my room.|Tengo que ordenar mi cuarto.
Dad:You have to tidy your room.|Tenés que ordenar tu cuarto.;Mia:Do I have to do it now?|¿Tengo que hacerlo ahora?;Dad:Yes. And you should say please!|Sí. ¡Y deberías decir por favor!;Mia:OK. Please can I play later?|Bueno. ¿Puedo jugar después, por favor?
Q What does Mia have to do?|Tidy her room|Wash the dog|Do homework
T What rules are there at home?;What do you have to do every day?;What should a good friend do?
W Reglas de casa|Escribí las reglas de tu casa.|In my house, I have to tidy my room and wash my hands before dinner. I mustn't shout. I should go to bed early. I don't have to cook.`),
    teen: P(`Reglas del colegio
detention|sanción;allowed|permitido;phone|celular;on time|a horario;dress code|código de vestimenta;cheat|copiarse;permission|permiso;break|recreo
You mustn't cheat in tests.|No podés copiarte en las pruebas.;We don't have to wear a uniform.|No tenemos que usar uniforme.;You should talk to your teacher.|Deberías hablar con tu profe.;You have to be on time.|Tenés que llegar a horario.
Mel:Do we have to wear a uniform?|¿Hay que usar uniforme?;Ale:No, we don't, but we mustn't use phones.|No, pero no se puede usar el celular.;Mel:Not even at break?|¿Ni en el recreo?;Ale:At break it's OK.|En el recreo sí.
Q When can they use phones?|At break|In class|Never
T What rules at school do you hate?;Should students have homework?;What do you have to do at home?
W Propuesta|Proponé cambiar una regla del colegio.|I think students shouldn't have to wear a uniform. We should be able to choose our clothes. But we must respect the dress code. Teachers don't have to agree, but they should listen.`),
    adult: P(`Salud y trámites
appointment|turno;prescription|receta;symptom|síntoma;form|formulario;ID|documento;fee|arancel;deadline|fecha límite;headache|dolor de cabeza
You have to fill in this form.|Tiene que completar este formulario.;You should make an appointment.|Debería sacar turno.;You don't have to pay a fee.|No tiene que pagar arancel.;You mustn't drive after this medicine.|No debe manejar después de este remedio.
Pharmacist:Do you have a prescription?|¿Tiene receta?;Ivo:No, I don't. I have a bad headache.|No. Tengo un fuerte dolor de cabeza.;Pharmacist:You should take these. You don't need one.|Debería tomar estas. No necesita receta.;Ivo:Thanks a lot.|Muchas gracias.
Q Does Ivo need a prescription?|No, he doesn't.|Yes, he does.|We don't know.
T What should people do to stay healthy?;What do you have to do at work?;Give me advice about learning English.
W Consejos|Dale consejos a alguien que viene a tu ciudad.|You should take the bus because taxis are expensive. You have to buy a card first. You mustn't walk alone late at night, but you don't have to worry too much.`),
  },
  {
    title: 'Contar mientras pasa',
    g: G(`pastc|Pasado continuo
Para describir lo que estaba pasando cuando pasó otra cosa.
R was / were + ing;when + pasado simple;while + pasado continuo;La acción larga va en continuo y la corta en simple
E I was cooking when the phone rang.|Estaba cocinando cuando sonó el teléfono.;What were you doing at nine?|¿Qué estabas haciendo a las nueve?;While she was running, it started to rain.|Mientras corría, empezó a llover.
X I was cook when he arrived.|I was cooking when he arrived.|Falta ing.;They was sleeping.|They were sleeping.|Con they: were.
M It ___ when I left.|was raining|rained|is raining;I saw him while I ___.|was walking|walked|am walking;What ___ you doing?|were|did|was
P She ___ (read) when I called.|was reading;We ___ (play) when it started to snow.|were playing;I fell ___ I was running.|while
S Was y were débiles|Sin acento suenan /wəz/ y /wə/.|I was working, they were sleeping, was it raining?`),
    kid: P(`Un susto
scared|asustado;noise|ruido;dark|oscuro;ghost|fantasma;suddenly|de repente;forest|bosque;storm|tormenta;brave|valiente
I was sleeping when I heard a noise.|Dormía cuando escuché un ruido.;It was raining in the forest.|Llovía en el bosque.;Suddenly, the lights went out.|De repente se apagaron las luces.;I wasn't scared.|No me asusté.
Mia:What were you doing when the storm started?|¿Qué hacías cuando empezó la tormenta?;Leo:I was reading in bed.|Leía en la cama.;Mia:Were you scared?|¿Te asustaste?;Leo:A bit, but I was brave!|¡Un poco, pero fui valiente!
Q What was Leo doing?|Reading in bed|Playing outside|Eating
T What were you doing at eight this morning?;Tell a scary story.;Are you brave?
W Una noche rara|Contá una historia con un ruido en la noche.|It was a dark night and it was raining. I was sleeping when I heard a noise. I was scared. Suddenly, I saw my cat! She was playing with my shoes.`),
    teen: P(`Momentos raros
walking|caminando;bumped into|me crucé con;crush|persona que te gusta;fell|me caí;recording|grabando;laughing|riéndose;noticed|noté;stranger|desconocido
I was walking home when I saw my crush.|Volvía a casa cuando vi a la persona que me gusta.;Everyone was laughing at me.|Todos se reían de mí.;I fell while I was skating.|Me caí mientras patinaba.;She was recording when it happened.|Grababa cuando pasó.
Cata:What were you doing when you fell?|¿Qué hacías cuando te caíste?;Ema:I was skating and looking at my phone.|Patinaba y miraba el celular.;Cata:Was anyone there?|¿Había alguien?;Ema:Yes, my crush was watching!|¡Sí, me estaba mirando quien me gusta!
Q Why did Ema fall?|She was looking at her phone.|It was raining.|Someone pushed her.
T Tell me about an embarrassing moment.;What were you doing last night at ten?;Have you ever bumped into someone famous?
W Qué vergüenza|Contá un momento vergonzoso.|Last week I was walking to school and looking at my phone. Suddenly, I bumped into my teacher. All my friends were laughing. I was so embarrassed that I ran away.`),
    adult: P(`Un imprevisto
accident|accidente;traffic|tránsito;broke down|se rompió;insurance|seguro;witness|testigo;damage|daño;police|policía;on the way|en camino
I was driving to work when the car broke down.|Iba al trabajo cuando se rompió el auto.;There was a lot of traffic.|Había mucho tránsito.;What were you doing when it happened?|¿Qué hacía cuando pasó?;It was raining heavily.|Llovía fuerte.
Agent:What were you doing when the accident happened?|¿Qué hacía cuando ocurrió el accidente?;Tina:I was waiting at the traffic lights.|Esperaba en el semáforo.;Agent:Was there any damage?|¿Hubo daños?;Tina:Yes, the back of the car.|Sí, en la parte de atrás.
Q Where was Tina?|At the traffic lights|At home|In a car park
T Tell me about a bad day at work.;Where were you when you heard important news?;Have you had a problem on the road?
W Informe|Contá a tu seguro qué pasó.|I was driving to work at eight o'clock. It was raining and there was a lot of traffic. While I was waiting at the lights, a car hit mine. There was some damage.`),
  },
  {
    title: 'Si pasa esto',
    g: G(`cond1|Primer condicional y when
Para hablar de lo que va a pasar si se cumple algo posible.
R If + presente, will + verbo;No se usa will después de if;when, before, as soon as: igual que if;unless = if not;might: tal vez
E If it rains, we'll stay at home.|Si llueve, nos quedamos en casa.;I'll call you when I arrive.|Te llamo cuando llegue.;I might go out tonight.|Tal vez salga esta noche.
X If it will rain, I'll stay.|If it rains, I'll stay.|Después de if, presente.;I'll call you when I will arrive.|I'll call you when I arrive.|Después de when, presente.
M If you study, you ___ pass.|will|are|would;I'll tell her when she ___.|arrives|will arrive|arrive;We ___ go, I'm not sure.|might|must|will to
P If he ___ (be) late, we'll start.|is;I ___ (call) you if I have time.|will call/'ll call;Text me as soon as you ___ (get) home.|get
S 'll|Es muy corta: /l/ pegada a la palabra.|I'll, you'll, we'll, it'll`),
    kid: P(`Si llueve
rain|lloviznar;snow|nevar;umbrella|paraguas;boots|botas;coat|abrigo;cloud|nube;wind|viento;sunny|soleado
If it snows, we'll make a snowman.|Si nieva, haremos un muñeco.;If it's sunny, I'll go to the park.|Si hay sol, voy a la plaza.;You'll get wet if you don't take a coat.|Te vas a mojar si no llevás abrigo.;I might stay at home.|Tal vez me quede en casa.
Mum:Take your boots. It might rain.|Llevá las botas. Tal vez llueva.;Tom:If it rains, I'll play at Leo's house.|Si llueve, juego en lo de Leo.;Mum:Call me when you arrive.|Llamame cuando llegues.;Tom:OK, Mum!|¡Bueno, ma!
Q Where will Tom play if it rains?|At Leo's house|In the park|At school
T What will you do if it rains on Saturday?;What will you do when you get home?;What will happen if you don't sleep?
W Mis planes|Contá qué vas a hacer según el clima.|If it's sunny tomorrow, I'll go to the park with my friends. If it rains, I'll stay at home and read. I might play with my cat.`),
    teen: P(`Si me va bien
pass|aprobar;fail|desaprobar;grade|nota;exam|examen;allowed|dejar;ground|penitencia;save|ahorrar;trip|viaje de egresados
If I pass, I'll have a party.|Si apruebo, hago una fiesta.;My parents will ground me if I fail.|Si desapruebo, me castigan.;I might get a good grade.|Quizás saque buena nota.;I'll save money for the trip.|Voy a ahorrar para el viaje.
Luca:What will you do if you fail maths?|¿Qué hacés si desaprobás matemática?;Juli:My parents won't let me go on the trip.|Mis padres no me van a dejar ir al viaje.;Luca:I'll help you if you want.|Te ayudo si querés.;Juli:Thanks! Can we start on Monday?|¡Gracias! ¿Empezamos el lunes?
Q What will happen if Juli fails?|She won't go on the trip.|She'll have a party.|She'll change school.
T What will you do when you finish school?;If you have free time this weekend, what will you do?;What happens if you get a bad grade?
W Mi plan|Escribí tu plan para fin de año.|If I pass all my exams, my parents will let me go on the trip. I'll save money this summer. If I get a job, I might buy a new phone. I'll work hard.`),
    adult: P(`Negocios y decisiones
deal|acuerdo;budget|presupuesto;deadline|plazo;client|cliente;contract|contrato;offer|oferta;delay|demora;refund|reembolso
If the client agrees, we'll sign the contract.|Si el cliente acepta, firmamos.;We'll lose the deal unless we reduce the price.|Perdemos el acuerdo si no bajamos el precio.;I'll send it as soon as I finish.|Lo mando apenas termine.;There might be a delay.|Puede haber una demora.
Nora:Will we finish before the deadline?|¿Vamos a terminar antes del plazo?;Beto:If the team works on Saturday, we will.|Si el equipo trabaja el sábado, sí.;Nora:What if the client says no?|¿Y si el cliente dice que no?;Beto:We'll change the offer.|Cambiamos la oferta.
Q What will they do if the client says no?|Change the offer|Sign the contract|Stop working
T What will you do if you get a better job?;What will you do as soon as you speak English well?;What might change next year?
W Email de trabajo|Avisale a un cliente sobre una demora.|Dear Mr Hill, there might be a short delay. If everything goes well, we will finish on Friday. I'll send you the report as soon as it is ready. Best regards, Paula`),
  },
  {
    title: 'Cómo hacés las cosas',
    g: G(`adv|Adverbios y descripciones
Los adjetivos describen cosas; los adverbios describen cómo se hace algo.
R Adjetivo + ly: quick, quickly;good: well;fast y hard no cambian;Aburrido: bored (cómo estoy) y boring (cómo es);look, sound, feel + adjetivo
E She speaks slowly.|Habla despacio.;He plays the guitar very well.|Toca muy bien la guitarra.;This film is boring and I'm bored.|Esta película es aburrida y estoy aburrido.
X He drives very good.|He drives very well.|Adverbio de good: well.;I am boring in this class.|I am bored in this class.|Yo estoy bored.
M She sings ___.|beautifully|beautiful|beauty;He works very ___.|hard|hardly|hardy;The news was ___.|surprising|surprised|surprise
P Please drive ___ (careful).|carefully;I can't hear you, speak ___ (loud).|loudly;I'm ___ in history. (interés)|interested
S Las sílabas -ly|El acento no se mueve.|quickly, slowly, carefully`),
    kid: P(`Carrera de animales
race|carrera;quickly|rápido;slowly|despacio;quietly|en voz baja;loudly|fuerte;tortoise|tortuga;rabbit|conejo;winner|ganador
The rabbit runs quickly.|El conejo corre rápido.;The tortoise walks slowly.|La tortuga camina despacio.;The children shouted loudly.|Los chicos gritaron fuerte.;She won the race easily.|Ganó la carrera fácilmente.
Teacher:Who was the winner?|¿Quién ganó?;Leo:The tortoise! She walked slowly but she didn't stop.|¡La tortuga! Caminó despacio pero no paró.;Teacher:And the rabbit?|¿Y el conejo?;Leo:He slept happily under a tree!|¡Durmió feliz abajo de un árbol!
Q Why did the tortoise win?|She didn't stop.|She ran fast.|The rabbit was ill.
T Who runs quickly in your class?;What can you do well?;What do you do slowly?
W Una carrera|Contá una carrera entre dos animales.|A cat and a dog had a race. The dog ran quickly, but it stopped to eat. The cat walked quietly and won easily. The dog was very surprised.`),
    teen: P(`Series y reseñas
plot|trama;boring|aburrido;exciting|emocionante;scary|que da miedo;acting|actuación;ending|final;badly|mal;spoiler|spoiler
The plot was really exciting.|La trama fue muy emocionante.;I was bored after ten minutes.|A los diez minutos me aburrí.;The actors played their parts badly.|Actuaron mal.;Don't give me a spoiler!|¡No me hagas spoiler!
Tobi:Did you like the last episode?|¿Te gustó el último capítulo?;Ari:The ending was disappointing.|El final fue decepcionante.;Tobi:Really? I was so surprised!|¿En serio? ¡Yo me sorprendí mucho!;Ari:The acting was good, but the plot was boring.|La actuación estuvo bien, pero la trama fue aburrida.
Q What did Ari think of the ending?|It was disappointing.|It was exciting.|It was funny.
T What's the best series you've seen?;What makes a film boring?;Who acts really well?
W Reseña|Escribí una reseña de una serie.|I watched a new series last week. The plot was exciting and the actors played their parts very well. I was a bit bored in the middle, but the ending was surprising. I recommend it.`),
    adult: P(`Personalidad y trabajo
reliable|confiable;hard-working|trabajador;friendly|amable;patient|paciente;organised|ordenado;carefully|con cuidado;efficiently|eficientemente;politely|con educación
She works very efficiently.|Trabaja de manera muy eficiente.;He's reliable and hard-working.|Es confiable y trabajador.;Please read the contract carefully.|Por favor, lea el contrato con atención.;She answered politely.|Respondió con educación.
Rafa:What's the new assistant like?|¿Cómo es el nuevo asistente?;Olga:She's friendly and very organised.|Es amable y muy ordenada.;Rafa:Does she work well?|¿Trabaja bien?;Olga:Yes, she works quickly and carefully.|Sí, rápido y con cuidado.
Q What is the new assistant like?|Organised|Lazy|Rude
T How would your friends describe you?;Who is the most patient person you know?;What do you do carefully?
W Recomendación|Recomendá a un compañero para un trabajo.|I recommend Laura for this job. She is reliable and hard-working. She speaks to clients politely and she organises her work very well. She always finishes on time.`),
  },
  {
    title: 'Viajes y lugares',
    g: G(`trip-a2|Preguntas útiles y direcciones
Para arreglártelas cuando viajás: pedir, preguntar y ubicarte.
R Could I…? para pedir con cortesía;Would you like…? para ofrecer;How long…? How far…?;Direcciones: go straight on, turn left, take the second right;by bus, on foot
E Could you tell me the way to the station?|¿Me dice cómo llegar a la estación?;How long does it take?|¿Cuánto se tarda?;Would you like a window seat?|¿Quiere ventanilla?
X How can I go to the station?|How can I get to the station?|Llegar a un lugar: get to.;I go to work by foot.|I go to work on foot.|Se dice on foot.
M How ___ does it take?|long|much|far;___ you like a coffee?|Would|Do|Are;Go straight ___ and turn left.|on|in|to
P ___ I have the bill, please?|Could/Can;Take the second ___ on the right. (calle)|street/road;We went there ___ train.|by
S Entonación de preguntas|Could you…? sube al final.|Could you help me?, Would you like tea?, Excuse me?`),
    kid: P(`Excursión
bus|colectivo;museum|museo;guide|guía;ticket|entrada;left|izquierda;right|derecha;lost|perdido;excuse me|perdón
Excuse me, where is the museum?|Perdón, ¿dónde está el museo?;Go straight on and turn right.|Andá derecho y doblá a la derecha.;Could I have a ticket, please?|¿Me da una entrada, por favor?;We went there by bus.|Fuimos en colectivo.
Mia:Excuse me, I'm lost. Where's the museum?|Perdón, me perdí. ¿Dónde está el museo?;Guide:Turn left at the park.|Doblá a la izquierda en la plaza.;Mia:Is it far?|¿Está lejos?;Guide:No, it takes five minutes.|No, cinco minutos.
Q How long does it take?|Five minutes|Ten minutes|An hour
T How do you get to school?;Give directions to your house.;What's the best museum you know?
W Excursión|Contá cómo fue una excursión.|Last week we went to the museum by bus. We got lost, but a guide helped us. We turned left at the park. We saw some dinosaurs and it was great!`),
    teen: P(`Viajar con amigos
hostel|hostel;backpack|mochila;ticket|pasaje;platform|andén;map|mapa;check in|registrarse;sightseeing|pasear;bus station|terminal
How long does the bus take?|¿Cuánto tarda el micro?;Could you show me on the map?|¿Me lo mostrás en el mapa?;We stayed in a cheap hostel.|Nos quedamos en un hostel barato.;Which platform is it?|¿Qué andén es?
Rami:Excuse me, is this the bus to Córdoba?|Disculpe, ¿este es el micro a Córdoba?;Driver:No, that one's on platform six.|No, ese está en el andén seis.;Rami:How long does it take?|¿Cuánto tarda?;Driver:About nine hours.|Unas nueve horas.
Q Which platform is the bus on?|Six|Nine|Two
T Where would you like to travel with friends?;What do you put in your backpack?;How do you find your way in a new city?
W Viaje soñado|Armá un plan de viaje con amigos.|We would like to go to Córdoba by bus. It takes nine hours, but tickets are cheap. We'll stay in a hostel near the bus station. We want to go sightseeing and hiking.`),
    adult: P(`Aeropuerto y hotel
boarding pass|tarjeta de embarque;gate|puerta;luggage|equipaje;check-in|registro;reservation|reserva;single room|habitación simple;customs|aduana;currency|moneda
Could I see your passport, please?|¿Me muestra su pasaporte?;Your flight leaves from gate twelve.|Su vuelo sale por la puerta doce.;I have a reservation for two nights.|Tengo una reserva por dos noches.;Is breakfast included?|¿Está incluido el desayuno?
Clerk:Good evening. Do you have a reservation?|Buenas noches. ¿Tiene reserva?;Ramiro:Yes, a single room for two nights.|Sí, una simple por dos noches.;Clerk:Could I see your passport?|¿Me muestra su pasaporte?;Ramiro:Here you are. Is breakfast included?|Aquí tiene. ¿Incluye desayuno?
Q How long will Ramiro stay?|Two nights|One week|One night
T Book a hotel room in English.;What do you do at the airport?;What is the worst trip you've had?
W Reclamo|Escribí al hotel por un problema.|Dear Sir, I had a reservation for a single room last week, but the room was noisy and breakfast was not included. Could you give me a refund, please? Thank you.`),
  },
  {
    title: 'Cartas y mensajes',
    g: G(`link|Conectores y orden del relato
Unir ideas hace que escribas mejor y que se entienda el orden.
R and, but, so, because;First, then, after that, finally;also y too;although al inicio o en el medio;for example
E I was tired, so I went to bed.|Estaba cansada, así que me acosté.;Although it was cold, we went out.|Aunque hacía frío, salimos.;First, open the file. Then, save it.|Primero abrí el archivo. Después, guardalo.
X I stayed at home because of I was ill.|I stayed at home because I was ill.|Because + oración.;Although it rained, but we went.|Although it rained, we went.|No se combinan.
M I like it ___ it's cheap.|because|so|but;It was late, ___ we took a taxi.|so|because|although;___, turn off the lights.|Finally|Although|Because
P She was ill, ___ she went to work.|but;___ it was expensive, I bought it.|Although;I also like tea. = I like tea ___.|too
S Pausas|Hacé una pausa corta después de un conector.|First, ... , Then, ... , Finally, ...`),
    kid: P(`Carta a un amigo
letter|carta;dear|querido;love|cariños;because|porque;then|después;first|primero;finally|al final;also|también
Dear Ana, how are you?|Querida Ana, ¿cómo estás?;I like my new school because it's big.|Me gusta mi escuela nueva porque es grande.;First we had lunch, then we played.|Primero almorzamos, después jugamos.;I also have a new friend.|También tengo un amigo nuevo.
Mia:Can I read your letter?|¿Puedo leer tu carta?;Leo:Yes! It's for my grandma.|¡Sí! Es para mi abuela.;Mia:Why are you writing to her?|¿Por qué le escribís?;Leo:Because she lives far away.|Porque vive lejos.
Q Why does Leo write?|His grandma lives far away.|It's homework.|He is bored.
T Who do you write to?;What's the first thing you do in the morning?;Why do you like your best friend?
W Carta|Escribile una carta a un amigo.|Dear Lola, how are you? I'm at my grandma's house because it's the holidays. First we went to the river, then we had a picnic. I also saw a horse! Love, Mia`),
    teen: P(`Chats y emails
subject|asunto;attachment|adjunto;reply|respuesta;teacher|profe;sorry|disculpas;however|sin embargo;so|así que;thanks in advance|gracias de antemano
Sorry, I forgot my homework.|Perdón, me olvidé la tarea.;I was ill, so I couldn't come.|Estaba enfermo, así que no pude ir.;Although I studied, I failed.|Aunque estudié, desaprobé.;Thanks in advance for your reply.|Gracias de antemano por responder.
Vicky:How do I write to the teacher?|¿Cómo le escribo a la profe?;Toni:Start with Dear Ms Paz.|Empezá con Dear Ms Paz.;Vicky:Can I use emojis?|¿Puedo usar emojis?;Toni:No! And don't forget the subject.|¡No! Y no te olvides del asunto.
Q How should Vicky start?|Dear Ms Paz|Hi teacher!|Hello guys
T When do you write formally?;What's the difference between a chat and an email?;Do you prefer audios or texts?
W Email a la profe|Avisale a tu profe que no fuiste.|Dear Ms Paz, I'm sorry I didn't come to class on Monday. I was ill, so I stayed at home. Could you send me the homework, please? Thanks in advance. Best wishes, Martín`),
    adult: P(`Correo formal
Dear Sir or Madam|Estimados;I look forward to|Espero;regards|saludos;enclosed|adjunto;apply for|postularse;request|solicitud;regarding|con respecto a;sincerely|atentamente
I am writing to apply for the job.|Le escribo para postularme al puesto.;I look forward to hearing from you.|Espero su respuesta.;Please find my CV attached.|Adjunto mi CV.;Regarding your email, the meeting is on Monday.|Con respecto a su correo, la reunión es el lunes.
Julia:How do I end a formal email?|¿Cómo termino un correo formal?;Mateo:I look forward to hearing from you.|Con I look forward to hearing from you.;Julia:And then?|¿Y después?;Mateo:Kind regards, and your name.|Kind regards y tu nombre.
Q What goes after that phrase?|Kind regards|See you!|Love
T What emails do you write at work?;How do you start a formal email?;Do you prefer calls or emails?
W Postulación|Escribí un correo para postularte.|Dear Sir or Madam, I am writing to apply for the job of receptionist. I have three years of experience and I speak English. Please find my CV attached. I look forward to hearing from you. Kind regards, Lucía Sosa`),
  },
]
