/* A1, segunda parte: unidades 13 a 18. */
import { G, P, type PathUnit } from './builder'

export const a1more: PathUnit[] = [
  {
    title: 'Fechas y estaciones',
    g: G(`dates|Meses, fechas y ordinales
Para decir cuándo: in con meses y estaciones, on con fechas exactas.
R in + mes: in May;in + estación: in summer;on + fecha: on 5th May;Ordinales: first, second, third, fourth;Los meses van con mayúscula;When is…? pregunta la fecha
T Número|Ordinal;1|first;2|second;3|third;20|twentieth
E My birthday is in May.|Mi cumpleaños es en mayo.;The party is on 3rd June.|La fiesta es el 3 de junio.;It's cold in winter.|En invierno hace frío.
X My birthday is on May.|My birthday is in May.|Con el mes solo: in.;The class is in 5th March.|The class is on 5th March.|Con fecha exacta: on.
M It's hot ___ January in Argentina.|in|on|at;The exam is ___ 10th July.|on|in|at;When ___ your birthday?|is|are|do
P The second month is ___.|February;Three: third. Five: ___.|fifth;Christmas is ___ December.|in
S Ordinales|La terminación th se hace con la lengua entre los dientes.|fourth, fifth, twentieth`),
    kid: P(`Mi cumple
birthday|cumpleaños;present|regalo;candle|vela;balloon|globo;summer|verano;winter|invierno;month|mes;game|juego
My birthday is in March.|Mi cumpleaños es en marzo.;I'm ten on Saturday.|Cumplo diez el sábado.;We have balloons and a big cake.|Tenemos globos y una torta grande.;It's cold in July.|En julio hace frío.
Mia:When is your birthday?|¿Cuándo es tu cumple?;Leo:It's on 8th April.|Es el 8 de abril.;Mia:Do you have a party?|¿Hacés fiesta?;Leo:Yes! Come to my house!|¡Sí! ¡Vení a mi casa!
Q When is Leo's birthday?|On 8th April|In March|On Saturday
T When is your birthday?;What's your favourite month?;What do you do in summer?
W Mi cumple|Contá cuándo es tu cumpleaños y qué hacés.|My birthday is in March. I have a party at home with my friends. We have balloons and a big cake. I love presents!`),
    teen: P(`Planes del año
holidays|vacaciones;term|trimestre;exam|examen;festival|festival;calendar|calendario;spring|primavera;autumn|otoño;date|fecha
Our holidays start in December.|Nuestras vacaciones empiezan en diciembre.;The festival is on 21st September.|El festival es el 21 de septiembre.;We have exams in November.|Tenemos exámenes en noviembre.;What's the date today?|¿Qué fecha es hoy?
Nina:When's the concert?|¿Cuándo es el recital?;Theo:It's on 12th October.|Es el 12 de octubre.;Nina:Do we have exams in October?|¿Tenemos exámenes en octubre?;Theo:No, they're in November.|No, son en noviembre.
Q When are the exams?|In November|In October|On 12th October
T What's your favourite season?;When do your holidays start?;What's an important date for you?
W Mi año|Contá qué pasa en cada parte de tu año.|I start school in March. We have exams in November and the holidays start in December. My birthday is on 2nd May. My favourite season is spring.`),
    adult: P(`Agenda y turnos
appointment|turno;schedule|agenda;deadline|fecha límite;anniversary|aniversario;tomorrow|mañana;next week|la semana que viene;available|disponible;confirm|confirmar
My appointment is on 14th August.|Mi turno es el 14 de agosto.;Are you available on Friday?|¿Estás disponible el viernes?;Our anniversary is in June.|Nuestro aniversario es en junio.;The deadline is on 30th May.|La fecha límite es el 30 de mayo.
Clerk:When can you come?|¿Cuándo puede venir?;Vera:Are you open on 14th August?|¿Está abierto el 14 de agosto?;Clerk:Yes, at ten o'clock.|Sí, a las diez.;Vera:Perfect. Please confirm by email.|Perfecto. Confirme por email, por favor.
Q What time is the appointment?|At ten o'clock|At two o'clock|At noon
T When is your next holiday?;What's the most important date this month?;Book an appointment with me.
W Mensaje|Avisá la fecha de un turno.|Hello, I have an appointment on 14th August at ten o'clock. I'm not available in the afternoon. Please confirm by email. Thank you.`),
  },
  {
    title: 'Para mí, para vos',
    g: G(`obj|Pronombres objeto
Después de un verbo o preposición van me, you, him, her, it, us, them.
R I, me;he, him;she, her;we, us;they, them;Van después del verbo: I love her;Van después de preposición: with me, for them
T Sujeto|Objeto;I|me;he|him;she|her;we|us;they|them
E Call me tonight.|Llamame esta noche.;I can see them.|Los veo.;This is for you.|Esto es para vos.
X I love she.|I love her.|Después del verbo: her.;Come with I.|Come with me.|Después de with: me.
M Can you help ___? (nosotros)|us|we|our;I know ___. (él)|him|he|his;These are for ___. (ellos)|them|they|their
P She likes ___. (yo)|me;Look at ___! (ella)|her;I can't find ___. (las llaves)|them
S Him y her débiles|Sin acento la h casi no suena.|tell him, call her, see them`),
    kid: P(`Compartir
share|compartir;give|dar;help|ayudar;with|con;for|para;toy|juguete;friend|amigo;together|juntos
Give it to me, please.|Dámelo, por favor.;This toy is for you.|Este juguete es para vos.;Come and play with us.|Vení a jugar con nosotros.;I can help her.|La puedo ayudar.
Ana:Can you help me?|¿Me ayudás?;Tom:Yes! What's the problem?|¡Sí! ¿Qué pasa?;Ana:I can't find my dog. Can you see him?|No encuentro a mi perro. ¿Lo ves?;Tom:Yes, he's with them!|¡Sí, está con ellos!
Q Who is the dog with?|Them|Tom|Her mum
T Who helps you at home?;Who do you play with?;What do you share with your friends?
W Mi amiga|Contá qué hacés con un amigo.|My friend is Lola. I play with her every day. She helps me with my homework and I help her too. We love our dog and he loves us.`),
    teen: P(`Con quién
text|mandar mensaje;follow|seguir;invite|invitar;meet|encontrarse;tell|contar;trust|confiar;ignore|ignorar;call|llamar
I text her every day.|Le escribo todos los días.;Do you follow them?|¿Los seguís?;Tell me everything!|¡Contame todo!;He never calls me.|Nunca me llama.
Zoe:Do you know that boy?|¿Conocés a ese chico?;Max:Yes, I follow him online.|Sí, lo sigo en internet.;Zoe:Can you invite him to the party?|¿Podés invitarlo a la fiesta?;Max:Sure, I can text him now.|Claro, le escribo ahora.
Q How will Max invite the boy?|By text|By phone call|In person
T Who do you text every day?;Who do you trust?;Who do you follow online?
W Mis amigos|Contá con quién hablás y por qué.|I text my friends every day. I trust them and they trust me. My best friend is Ema. I meet her after school and I tell her everything.`),
    adult: P(`En el trabajo
ask|preguntar;send|enviar;email|email;client|cliente;team|equipo;boss|jefe;meeting|reunión;thank|agradecer
Please send me the file.|Por favor, mandame el archivo.;I can call them today.|Los puedo llamar hoy.;Can you ask him?|¿Podés preguntarle?;Thank you for helping us.|Gracias por ayudarnos.
Ivo:Did the client answer you?|¿Te contestó el cliente?;Sara:No. Can you call her?|No. ¿La podés llamar?;Ivo:Yes. Send me her number.|Sí. Mandame su número.;Sara:OK, thanks.|Bueno, gracias.
Q Who will call the client?|Ivo|Sara|The boss
T Who do you email most?;Who helps you at work?;Who do you ask when you have a problem?
W Pedido|Escribí un mensaje a un colega.|Hi Tom, can you help me? The client wants the file today. Please send it to me or to her. I can call them after the meeting. Thank you.`),
  },
  {
    title: 'Preguntar de todo',
    g: G(`wh|Palabras de pregunta
Se ponen al principio y después va el orden de pregunta.
R What: qué;Where: dónde;When: cuándo;Who: quién;Why: por qué;How: cómo;How old, how many, how much;Respuesta a why: because
E Where do you live?|¿Dónde vivís?;Why are you sad?|¿Por qué estás triste?;How many brothers do you have?|¿Cuántos hermanos tenés?
X Where you live?|Where do you live?|Falta do.;What is do you want?|What do you want?|No se mezcla is con do.
M ___ is your name?|What|Where|Who;___ do you work? In a bank.|Where|When|Why;___ old are you?|How|What|Why
P ___ is that man? He's my dad.|Who;___ are you late? Because of the bus.|Why;___ many cats do you have?|How
S Preguntas con wh|Bajan al final.|Where do you live?, What's your name?, How are you?`),
    kid: P(`Veinte preguntas
question|pregunta;answer|respuesta;guess|adivinar;who|quién;where|dónde;why|por qué;how many|cuántos;secret|secreto
What's in your hand?|¿Qué tenés en la mano?;How many legs does a spider have?|¿Cuántas patas tiene una araña?;Where does a fish live?|¿Dónde vive un pez?;Why is the sky blue?|¿Por qué es azul el cielo?
Tom:I have a secret. Guess!|Tengo un secreto. ¡Adiviná!;Mia:Where is it?|¿Dónde está?;Tom:It's in my bag.|En mi mochila.;Mia:Is it a toy?|¿Es un juguete?
Q Where is the secret?|In the bag|In his hand|At school
T Ask me three questions.;What's your favourite question?;How many friends do you have?
W Preguntas a mi héroe|Escribí preguntas para alguien que admires.|Hello! What's your name? Where do you live? How old are you? What do you eat? Why are you so strong? Who is your best friend?`),
    teen: P(`Conocer gente
hobby|pasatiempo;nickname|apodo;neighbourhood|barrio;favourite|favorito;band|banda;series|serie;weekend|finde;contact|contacto
What's your nickname?|¿Cuál es tu apodo?;Who's your favourite band?|¿Cuál es tu banda favorita?;How often do you go out?|¿Cada cuánto salís?;What do you do at the weekend?|¿Qué hacés el finde?
Dani:Where are you from?|¿De dónde sos?;Flor:I'm from Tucumán. And you?|Soy de Tucumán. ¿Y vos?;Dani:From here. What do you do at the weekend?|De acá. ¿Qué hacés el finde?;Flor:I play volleyball.|Juego al vóley.
Q What does Flor play?|Volleyball|Football|Tennis
T Ask me about my weekend.;What do you ask a new classmate?;Who do you talk to most?
W Entrevista|Escribí preguntas para conocer a alguien.|Hi! What's your name? Where do you live? What music do you like? Who is your favourite singer? How often do you play sports? What do you do at the weekend?`),
    adult: P(`Trámites y mostrador
form|formulario;price|precio;opening hours|horario;receipt|recibo;queue|fila;counter|mostrador;information|información;help desk|mesa de ayuda
What time do you open?|¿A qué hora abren?;How much does it cost?|¿Cuánto cuesta?;Where can I pay?|¿Dónde puedo pagar?;Who can help me?|¿Quién me puede ayudar?
Omar:Excuse me, where can I get this form?|Disculpe, ¿dónde consigo este formulario?;Clerk:At the help desk, on the left.|En la mesa de ayuda, a la izquierda.;Omar:How much is it?|¿Cuánto cuesta?;Clerk:It's free.|Es gratis.
Q How much is the form?|It's free.|Ten pounds|We don't know.
T Ask for information about a course.;What do you ask in a shop?;Where do you go when you have a problem?
W Consulta|Pedí información por mail.|Hello, I'd like some information. How much is the course? When does it start? Where are the classes? What do I need to bring? Thank you very much.`),
  },
  {
    title: 'Ropa y gustos',
    g: G(`wouldlike|Want to, would like to
Want es querer; would like es lo mismo, pero más amable.
R I want a coffee;I want to go;I'd like a coffee, please;I'd like to go;Would you like…? para ofrecer;Después de want y would like va to + verbo
E I'd like a blue shirt, please.|Quisiera una camisa azul, por favor.;Would you like some water?|¿Querés agua?;I want to buy new shoes.|Quiero comprar zapatos nuevos.
X I want go home.|I want to go home.|Want to + verbo.;I like a coffee, please.|I'd like a coffee, please.|Para pedir: I'd like.
M I'd ___ a tea, please.|like|want|likes;Would you like ___ sit here?|to|for|at;She wants ___ a new dress.|to buy|buy|buying
P ___ you like some cake?|Would;I'd like ___ try it on. (probármelo)|to;He ___ to go home. (quiere)|wants
S I'd like|La d casi se pega a like.|I'd like, she'd like, we'd like`),
    kid: P(`Disfraces
costume|disfraz;hat|sombrero;shoes|zapatos;dress|vestido;T-shirt|remera;socks|medias;wear|usar;pirate|pirata
I'd like to be a pirate.|Quisiera ser pirata.;I want a big hat.|Quiero un sombrero grande.;She's wearing a red dress.|Tiene un vestido rojo.;Would you like these socks?|¿Querés estas medias?
Mum:What would you like to wear?|¿Qué te querés poner?;Leo:I want to be a superhero!|¡Quiero ser superhéroe!;Mum:Would you like this blue T-shirt?|¿Querés esta remera azul?;Leo:Yes, please!|¡Sí, por favor!
Q What does Leo want to be?|A superhero|A pirate|A doctor
T What would you like to be at a party?;What are you wearing today?;What are your favourite clothes?
W Mi disfraz|Contá qué disfraz te gustaría.|I'd like to be a pirate. I want a big hat and black shoes. I'd like a red T-shirt too. My sister wants to be a princess.`),
    teen: P(`Mi estilo
hoodie|buzo;jeans|jeans;cap|gorra;trainers|zapatillas;style|estilo;try on|probarse;size|talle;changing room|probador
I'd like to try on these jeans.|Quisiera probarme estos jeans.;What size would you like?|¿Qué talle querés?;I want a black hoodie.|Quiero un buzo negro.;Where's the changing room?|¿Dónde está el probador?
Assistant:Would you like some help?|¿Te ayudo?;Mora:Yes. I'd like to try on this hoodie.|Sí. Quisiera probarme este buzo.;Assistant:What size?|¿Qué talle?;Mora:Medium, please.|Mediano, por favor.
Q What size does Mora want?|Medium|Small|Large
T Describe your style.;What would you like to buy?;What do you wear at the weekend?
W Lo que quiero|Contá qué ropa te gustaría comprar.|I want some new clothes. I'd like a black hoodie and blue jeans. I want to buy white trainers too. I like simple style, so I never wear big logos.`),
    adult: P(`De compras
suit|traje;shirt|camisa;coat|abrigo;cash|efectivo;card|tarjeta;discount|descuento;size|talle;exchange|cambiar
I'd like to pay by card.|Quisiera pagar con tarjeta.;Would you like a bag?|¿Quiere una bolsa?;I want to exchange this shirt.|Quiero cambiar esta camisa.;Do you have a bigger size?|¿Tiene un talle más grande?
Assistant:Can I help you?|¿Lo ayudo?;Raúl:I'd like a grey coat, please.|Quisiera un abrigo gris, por favor.;Assistant:Would you like to try it on?|¿Quiere probárselo?;Raúl:Yes, thank you.|Sí, gracias.
Q What colour coat does Raúl want?|Grey|Blue|Black
T Buy something from me.;Do you prefer cash or card?;What would you like to buy this month?
W Cambio de prenda|Escribí a una tienda para cambiar algo.|Hello, I'd like to exchange a shirt. It's too small and I want a bigger size. I paid by card. Would you like to see the receipt? Thank you.`),
  },
  {
    title: 'Cómo es',
    g: G(`describe|Describir personas y cosas
El adjetivo va antes del sustantivo y no cambia en plural.
R a tall man;two tall men (sin s en tall);be + adjetivo: She's tall;have + rasgo: He has short hair;What's she like? pregunta cómo es;very y quite antes del adjetivo
E She has long black hair.|Tiene pelo largo y negro.;They're very friendly.|Son muy amables.;He's quite tall.|Es bastante alto.
X She is a girl tall.|She is a tall girl.|El adjetivo va antes.;They are talls.|They are tall.|El adjetivo no lleva s.
M He ___ blue eyes.|has|is|are;It's a ___ car.|new red|red new|news red;What's your sister ___?|like|as|how
P She ___ short hair.|has;We have two ___ dogs. (small)|small;He's ___ friendly. (muy)|very
S Hair y her|Hair se abre: /heə/; her es más corto: /hɜː/.|hair, her, here`),
    kid: P(`Monstruos
monster|monstruo;eyes|ojos;teeth|dientes;funny|gracioso;scary|que asusta;tall|alto;short|bajo;hair|pelo
My monster has three eyes.|Mi monstruo tiene tres ojos.;It's very funny.|Es muy gracioso.;It has big green teeth.|Tiene dientes grandes y verdes.;It isn't scary.|No da miedo.
Ana:What's your monster like?|¿Cómo es tu monstruo?;Tom:It's tall and blue.|Es alto y azul.;Ana:Does it have hair?|¿Tiene pelo?;Tom:Yes, it has long pink hair!|¡Sí, pelo largo y rosa!
Q What colour is the monster's hair?|Pink|Blue|Green
T Describe your best friend.;Draw and describe a monster.;What does your teacher look like?
W Mi monstruo|Describí un monstruo inventado.|My monster is tall and green. It has three eyes and long pink hair. It has big teeth, but it isn't scary. It's very funny and it likes pizza.`),
    teen: P(`Personajes
character|personaje;personality|personalidad;smart|inteligente;funny|gracioso;mean|malo;quiet|callado;brave|valiente;good-looking|lindo
She's a very smart character.|Es un personaje muy inteligente.;He has short curly hair.|Tiene pelo corto y rulos.;My favourite character is quite quiet.|Mi personaje favorito es bastante callado.;What's he like?|¿Cómo es?
Sol:What's the new series like?|¿Cómo es la serie nueva?;Toni:It's great. The main character is really funny.|Genial. El protagonista es muy gracioso.;Sol:What does she look like?|¿Cómo es físicamente?;Toni:She's tall, with long red hair.|Alta, con pelo largo y rojo.
Q What's the main character like?|Funny|Mean|Quiet
T Describe your favourite character.;What's your best friend like?;What personality do you want in a friend?
W Mi personaje|Describí a tu personaje favorito.|My favourite character is Max. He is quite tall and he has short black hair. He's very brave and funny, but he's a bit quiet at school. Everybody likes him.`),
    adult: P(`Gente y lugares
colleague|colega;friendly|amable;serious|serio;beard|barba;glasses|anteojos;middle-aged|de mediana edad;neighbour|vecino;quiet|tranquilo
My boss is quite serious.|Mi jefe es bastante serio.;He's a middle-aged man with a beard.|Es un hombre de mediana edad con barba.;She wears glasses.|Usa anteojos.;It's a quiet street.|Es una calle tranquila.
Paula:What's your new colleague like?|¿Cómo es tu colega nuevo?;Hugo:He's very friendly.|Es muy amable.;Paula:What does he look like?|¿Cómo es físicamente?;Hugo:He's tall, with glasses and a beard.|Alto, con anteojos y barba.
Q What is the colleague like?|Friendly|Serious|Quiet
T Describe a colleague.;What's your neighbourhood like?;Describe someone in your family.
W Persona importante|Describí a alguien que conozcas.|My neighbour Elena is a middle-aged woman. She has short grey hair and she wears glasses. She's quite quiet, but she's very friendly. She lives in a small flat with two cats.`),
  },
  {
    title: 'Unir ideas',
    g: G(`and|and, but, or, so, because
Con pocas palabras ya podés hacer oraciones más largas.
R and suma;but contrasta;or da opciones;so indica resultado;because da la razón;also va antes del verbo
E I like tea, but I don't like coffee.|Me gusta el té, pero no el café.;It's late, so I'm going home.|Es tarde, así que me voy.;I'm happy because it's Friday.|Estoy contento porque es viernes.
X I study English because of I like it.|I study English because I like it.|Because + oración.;Do you want tea and coffee? Choose one.|Do you want tea or coffee? Choose one.|Para elegir: or.
M I'm tired, ___ I'm going to bed.|so|but|or;I like cats, ___ I don't like dogs.|but|so|because;Is it red ___ blue?|or|and|so
P I'm late ___ the bus didn't come.|because;It's sunny, ___ it's cold.|but;I play tennis ___ football. (suma)|and
S Pausa antes de but|Un pequeño corte ayuda a entender.|I like it, but..., It's late, so...`),
    kid: P(`Mis razones
because|porque;but|pero;or|o;so|así que;hungry|con hambre;thirsty|con sed;tired|cansado;sad|triste
I'm hungry, so I want a sandwich.|Tengo hambre, así que quiero un sándwich.;I like dogs because they are fun.|Me gustan los perros porque son divertidos.;Do you want milk or juice?|¿Querés leche o jugo?;I'm small, but I can run fast.|Soy chico, pero corro rápido.
Dad:Why are you sad?|¿Por qué estás triste?;Mia:Because I can't find my ball.|Porque no encuentro mi pelota.;Dad:Is it in your room or in the garden?|¿Está en tu cuarto o en el jardín?;Mia:I don't know!|¡No sé!
Q Why is Mia sad?|She can't find her ball.|She is hungry.|She is tired.
T Why do you like your best friend?;Do you prefer juice or milk?;What do you do when you are tired?
W Por qué me gusta|Contá algo que te gusta y por qué.|I like Saturdays because I don't go to school. I play with my friends, but I do my homework too. I'm tired at night, so I go to bed early.`),
    teen: P(`Decisiones
choose|elegir;prefer|preferir;decide|decidir;expensive|caro;boring|aburrido;tired|cansado;instead|en cambio;maybe|tal vez
I want to go, but I have an exam.|Quiero ir, pero tengo examen.;I'm tired, so I'm staying at home.|Estoy cansado, así que me quedo.;Do you prefer series or films?|¿Preferís series o películas?;I like it because it's different.|Me gusta porque es distinto.
Lu:Are you coming tonight?|¿Venís esta noche?;Ian:I want to, but I have no money.|Quiero, pero no tengo plata.;Lu:We can stay at my house or go to the park.|Podemos quedarnos en casa o ir a la plaza.;Ian:OK, the park!|¡Bueno, la plaza!
Q Why can't Ian go out?|He has no money.|He has an exam.|He is tired.
T Do you prefer staying in or going out? Why?;What do you do when you are bored?;What's a hard decision for you?
W Mi decisión|Contá una decisión y por qué la tomaste.|I wanted to go to the party, but I had an exam on Monday, so I stayed at home. I studied all day because I want good grades. I was tired, but I was happy.`),
    adult: P(`Por qué estudio inglés
reason|razón;travel|viajar;better job|mejor trabajo;abroad|afuera;difficult|difícil;useful|útil;practice|práctica;improve|mejorar
I study English because I want a better job.|Estudio inglés porque quiero un mejor trabajo.;It's difficult, but it's useful.|Es difícil, pero es útil.;I want to improve, so I practise every day.|Quiero mejorar, así que practico todos los días.;I can study in the morning or at night.|Puedo estudiar a la mañana o a la noche.
Ana:Why are you learning English?|¿Por qué estudiás inglés?;Pablo:Because I want to work abroad.|Porque quiero trabajar afuera.;Ana:Is it difficult?|¿Es difícil?;Pablo:Yes, but I practise every day.|Sí, pero practico todos los días.
Q Why is Pablo learning English?|To work abroad|To travel|For an exam
T Why are you learning English?;What's difficult for you?;When do you practise?
W Mi razón|Contá por qué estudiás inglés.|I study English because I want a better job. It's difficult, but it's very useful. I practise every day, so I can improve. I also want to travel abroad with my family.`),
  },
]
