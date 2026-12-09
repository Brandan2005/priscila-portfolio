/* A1 propio: 12 unidades con gramática común y temas para cada edad. */
import { G, P, type PathUnit } from './builder'

export const a1: PathUnit[] = [
  {
    title: 'Hola, soy yo',
    g: G(`be1|Verbo to be: I, you
Para decir quién sos y cómo estás se usa to be: am con I, are con you.
R I am = I'm;You are = You're;Negativo: I'm not, you aren't;Pregunta: Are you…? Se invierte el orden
T Afirmativo|Negativo|Pregunta;I'm|I'm not|Am I?;You're|You aren't|Are you?
E I'm Lucía.|Soy Lucía.;Are you OK?|¿Estás bien?;I'm not tired.|No estoy cansada.
X I Lucía.|I'm Lucía.|Falta el verbo am.;You is my friend.|You are my friend.|Con you va are.
M ___ you from Spain?|Are|Am|Is;I ___ ten years old.|am|is|are;I'm ___ a doctor.|not|no|don't
P I ___ happy.|am/'m;___ you Tom?|Are;You ___ my teacher.|are/'re
S Contracciones|Se dicen como una sola sílaba.|I'm, you're, I'm not`),
    kid: P(`Hola, amigos
hello|hola;friend|amigo;name|nombre;boy|nene;girl|nena;happy|contento;teacher|maestra;goodbye|chau
Hello! I'm Mia.|¡Hola! Soy Mia.;You are my friend.|Sos mi amigo.;Are you happy?|¿Estás contento?;I'm not a teacher.|No soy maestra.
Mia:Hello! I'm Mia. What's your name?|¡Hola! Soy Mia. ¿Cómo te llamás?;Leo:I'm Leo. Are you in my class?|Soy Leo. ¿Estás en mi clase?;Mia:Yes, I am!|¡Sí!
Q Who is in the class?|Mia|A teacher|A dog
T What's your name?;Are you happy today?;Who is your friend?
W Me presento|Escribí tu nombre, tu edad y si estás contento.|Hello! I'm Sofi. I'm nine years old. I'm happy today. You are my friend.`),
    teen: P(`Primer día
new|nuevo;class|clase;classmate|compañero;nice|lindo;cool|genial;nervous|nervioso;name|nombre;see you|nos vemos
Hi, I'm new here.|Hola, soy nuevo acá.;Are you in my class?|¿Estás en mi clase?;I'm a bit nervous.|Estoy un poco nervioso.;You're really nice.|Sos muy buena onda.
Zoe:Hi! Are you new?|¡Hola! ¿Sos nuevo?;Max:Yes, I'm Max. I'm a bit nervous.|Sí, soy Max. Estoy un poco nervioso.;Zoe:Don't worry. I'm Zoe. See you in class!|No te preocupes. Soy Zoe. ¡Nos vemos en clase!
Q How is Max?|Nervous|Angry|Tired
T Are you a good student?;Are you nervous on the first day?;Who is your classmate?
W Mi perfil|Escribí una bio corta para tu perfil.|Hi, I'm Nico. I'm fifteen and I'm from Rosario. I'm a student. I'm not very tall, but I'm a good friend.`),
    adult: P(`Presentarse
pleased to meet you|encantado;colleague|colega;manager|gerente;neighbour|vecino;tired|cansado;married|casado;single|soltero;fine|bien
Pleased to meet you.|Encantado de conocerte.;I'm your new neighbour.|Soy tu nuevo vecino.;Are you the manager?|¿Sos el gerente?;I'm not married.|No estoy casado.
Ana:Good morning. I'm Ana, your new colleague.|Buen día. Soy Ana, tu nueva colega.;Pablo:Pleased to meet you, Ana. I'm Pablo.|Encantado, Ana. Soy Pablo.;Ana:Are you the manager?|¿Sos el gerente?;Pablo:No, I'm not. I'm an engineer.|No, soy ingeniero.
Q What is Pablo's job?|Engineer|Manager|Neighbour
T Introduce yourself.;Are you married or single?;Are you tired today?
W Presentación|Presentate en un mensaje corto a un grupo nuevo.|Good morning, everyone. I'm Clara and I'm your new colleague. I'm from Córdoba. I'm married and I'm a nurse. Pleased to meet you all.`),
  },
  {
    title: 'Países y números',
    g: G(`be2|Verbo to be: he, she, it, we, they
Con he, she, it va is. Con we, they va are.
R He is = He's;She is = She's;It is = It's;We are = We're;They are = They're;Negativo: isn't, aren't
T Persona|Forma|Ejemplo;he, she, it|is|She's from Peru.;we, you, they|are|They're from Chile.
E She's from Brazil.|Ella es de Brasil.;They aren't here.|No están acá.;Is he your brother?|¿Es tu hermano?
X She are from Peru.|She is from Peru.|Con she va is.;They is friends.|They are friends.|Con they va are.
M He ___ my brother.|is|are|am;We ___ from Argentina.|are|is|am;___ she a student?|Is|Are|Am
P It ___ a big country.|is/'s;They ___ my friends.|are/'re;She ___ Italian, she's French.|isn't/is not
S Números con -teen y -ty|-teen se acentúa al final; -ty, al principio.|thirteen, thirty, fifteen, fifty`),
    kid: P(`Banderas y números
flag|bandera;country|país;one|uno;ten|diez;twenty|veinte;old|de edad;Argentina|Argentina;Brazil|Brasil
She's from Brazil.|Ella es de Brasil.;He's eight years old.|Él tiene ocho años.;We are from Argentina.|Somos de Argentina.;They are in my team.|Están en mi equipo.
Ben:Is she from Brazil?|¿Ella es de Brasil?;Mia:Yes, she is. She's ten.|Sí. Tiene diez.;Ben:Is she in your team?|¿Está en tu equipo?;Mia:Yes! We are friends.|¡Sí! Somos amigas.
Q How old is the girl?|Ten|Eight|Twenty
T How old are you?;Where are you from?;How old is your friend?
W Mi amigo|Contá de dónde es y cuántos años tiene un amigo.|This is Tomi. He is my friend. He's ten years old. He's from Salta. We are in the same class.`),
    teen: P(`Gente famosa
famous|famoso;singer|cantante;player|jugador;actor|actor;country|país;age|edad;fan|fan;band|banda
She's a famous singer.|Es una cantante famosa.;He isn't from England.|No es de Inglaterra.;They are my favourite band.|Son mi banda favorita.;Is she from Colombia?|¿Es de Colombia?
Lu:Is he your favourite player?|¿Es tu jugador favorito?;Dani:Yes, he is. He's twenty-five.|Sí. Tiene veinticinco.;Lu:Is he from Spain?|¿Es de España?;Dani:No, he isn't. He's from Brazil.|No, es de Brasil.
Q Where is the player from?|Brazil|Spain|England
T Who is your favourite singer?;Where is he or she from?;How old is your favourite actor?
W Mi ídolo|Escribí sobre una persona famosa que te guste.|My favourite singer is Tini. She's from Argentina. She isn't very old. She's a great singer and she's very famous. I'm a big fan.`),
    adult: P(`Datos personales
nationality|nacionalidad;phone number|teléfono;address|dirección;email|email;age|edad;city|ciudad;passport|pasaporte;surname|apellido
What's your phone number?|¿Cuál es tu teléfono?;She's Italian, but she's from Rome.|Es italiana, de Roma.;We are from Mendoza.|Somos de Mendoza.;Is this your passport?|¿Es tu pasaporte?
Clerk:What's your surname?|¿Cuál es su apellido?;Guest:It's Romero. R-O-M-E-R-O.|Romero. R-O-M-E-R-O.;Clerk:And your phone number?|¿Y su teléfono?;Guest:It's 341 555 0192.|Es 341 555 0192.
Q What is the guest's surname?|Romero|Rome|Mendoza
T Spell your surname.;Where are you from?;What's your nationality?
W Ficha|Completá en frases tus datos para una inscripción.|My name is Laura Díaz. I'm thirty-two years old. I'm Argentinian and I'm from Mendoza. My email is laura@mail.com. My husband is from Chile.`),
  },
  {
    title: 'Cosas de todos los días',
    g: G(`things|a / an, plurales, this y that
A y an van con una sola cosa. Para más de una se agrega s.
R a + consonante: a book;an + vocal: an apple;Plural: + s (books);-ch, -sh, -s: + es (watches);Irregulares: child, children; person, people;this y these cerca; that y those lejos
T Cerca|Lejos;this book|that book;these books|those books
E This is an apple.|Esto es una manzana.;Those are my keys.|Esas son mis llaves.;I have two watches.|Tengo dos relojes.
X It's a apple.|It's an apple.|Antes de vocal va an.;This are my books.|These are my books.|Plural: these.
M It's ___ umbrella.|an|a|the;___ are my shoes.|These|This|That;Two ___ are here.|people|peoples|persons
P There are two ___ on the table. (box)|boxes;___ is my pen, here in my hand.|This;She's ___ teacher.|a
S Sonido de la s final|Es /s/, /z/ o /ɪz/ según la palabra.|books, pens, watches`),
    kid: P(`Mi mochila
bag|mochila;book|libro;pencil|lápiz;rubber|goma;ruler|regla;toy|juguete;box|caja;chair|silla
This is my bag.|Esta es mi mochila.;These are my pencils.|Estos son mis lápices.;Is that your toy?|¿Ese es tu juguete?;It's an orange rubber.|Es una goma naranja.
Tom:What's this?|¿Qué es esto?;Ana:It's a ruler.|Es una regla.;Tom:And those?|¿Y esos?;Ana:Those are my pencils.|Esos son mis lápices.
Q What is Ana's?|Pencils|A toy|A chair
T What's in your bag?;How many books have you got?;What's on your table?
W En mi mochila|Contá qué hay en tu mochila.|This is my bag. It's blue. In my bag, I have a book, two pencils and an orange rubber. This is my favourite pencil.`),
    teen: P(`Mis cosas
phone|celular;headphones|auriculares;charger|cargador;keys|llaves;wallet|billetera;jacket|campera;sneakers|zapatillas;laptop|notebook
These are my new headphones.|Estos son mis auriculares nuevos.;Is that your phone?|¿Ese es tu celular?;Those sneakers are cool.|Esas zapatillas están buenas.;It's an old laptop.|Es una notebook vieja.
Ivy:Are those your sneakers?|¿Esas son tus zapatillas?;Sam:Yes, they're new.|Sí, son nuevas.;Ivy:They're cool! Is this your jacket too?|¡Están buenas! ¿Esta campera también es tuya?;Sam:No, that's Leo's.|No, esa es de Leo.
Q Whose jacket is it?|Leo's|Sam's|Ivy's
T What's in your pockets?;What are your favourite things?;Is your phone new or old?
W Lo que llevo|Describí lo que llevás siempre con vos.|These are my things. This is my phone and these are my headphones. My keys are in my jacket. This is an old wallet, but it's my favourite.`),
    adult: P(`En la oficina y en casa
desk|escritorio;printer|impresora;notebook|cuaderno;receipt|recibo;glasses|anteojos;umbrella|paraguas;key|llave;document|documento
This is my desk.|Este es mi escritorio.;Those documents are for you.|Esos documentos son para vos.;Is this your umbrella?|¿Este paraguas es tuyo?;These are my glasses.|Estos son mis anteojos.
Eva:Excuse me, is this your umbrella?|Disculpá, ¿este paraguas es tuyo?;Raúl:No, that's Marta's.|No, ese es de Marta.;Eva:And these keys?|¿Y estas llaves?;Raúl:Yes, those are mine. Thanks!|Sí, esas son mías. ¡Gracias!
Q Whose are the keys?|Raúl's|Marta's|Eva's
T What's on your desk?;What do you have in your bag?;Name five things in the room.
W Mi lugar de trabajo|Describí tu escritorio o tu mesa.|This is my desk. It's small, but it's nice. On my desk there's a notebook and an umbrella. Those documents are for my boss. These are my glasses.`),
  },
  {
    title: 'Mi familia',
    g: G(`poss|Posesivos y 's
Para decir de quién es algo: my, your, his, her, our, their, o nombre + 's.
R I, my;you, your;he, his;she, her;we, our;they, their;Ana's car = el auto de Ana;No se dice the car of Ana
T Pronombre|Posesivo;he|his;she|her;we|our;they|their
E My sister's name is Eva.|Mi hermana se llama Eva.;Her dad is a nurse.|Su papá es enfermero.;This is Tom's room.|Esta es la pieza de Tom.
X She is the mother of Ana.|She is Ana's mother.|Se usa 's.;He is her brother of Luis.|He is Luis's brother.|Se usa 's.
M ___ name is Peter. (he)|His|Her|He;This is ___ house. (we)|our|us|we;Is that ___ car? (they)|their|there|they
P That's my mother___ bag.|'s;___ brother is tall. (she)|Her;What's ___ name? (you)|your
S El sonido /ð/|Lengua entre los dientes, con voz.|mother, father, brother, their`),
    kid: P(`Mi familia
mum|mamá;dad|papá;sister|hermana;brother|hermano;grandma|abuela;grandpa|abuelo;baby|bebé;cousin|primo
This is my mum.|Esta es mi mamá.;Her name is Rosa.|Se llama Rosa.;My brother's toy is red.|El juguete de mi hermano es rojo.;Our dog is small.|Nuestro perro es chiquito.
Mia:Who's that?|¿Quién es?;Leo:That's my grandma.|Es mi abuela.;Mia:What's her name?|¿Cómo se llama?;Leo:Her name is Nora.|Se llama Nora.
Q Who is Nora?|Leo's grandma|Mia's mum|A teacher
T Who is in your family?;What's your mum's name?;Have you got a cousin?
W Dibujo a mi familia|Presentá a tu familia.|This is my family. My mum's name is Rosa and my dad's name is Juan. My brother is six. Our dog is Toby. I love my family.`),
    teen: P(`Familia y amigos
parents|padres;stepmum|madrastra;only child|hijo único;twin|mellizo;best friend|mejor amigo;boyfriend|novio;girlfriend|novia;relative|pariente
My parents are from Tucumán.|Mis padres son de Tucumán.;Her twin sister is really funny.|Su melliza es muy graciosa.;I'm an only child.|Soy hijo único.;This is my best friend's dog.|Este es el perro de mi mejor amigo.
Ema:Is that your sister?|¿Esa es tu hermana?;Gus:No, she's my cousin. I'm an only child.|No, es mi prima. Soy hijo único.;Ema:Her hair is amazing.|Su pelo es increíble.;Gus:I know! Her mum's a hairdresser.|¡Ya sé! Su mamá es peluquera.
Q What is Gus's relationship with the girl?|Cousin|Sister|Friend
T Tell me about your best friend.;Are you an only child?;Who is the funniest person in your family?
W Mi persona favorita|Contá quién es la persona más importante para vos.|My best friend is Cami. Her parents are from Tucumán, but she's from here. Her twin brother is my classmate. Cami's dog is really funny. She's a great friend.`),
    adult: P(`La familia
husband|marido;wife|esposa;son|hijo;daughter|hija;parents|padres;children|hijos;nephew|sobrino;in-laws|familia política
My husband's name is Luis.|Mi marido se llama Luis.;Their daughter is a lawyer.|Su hija es abogada.;Our children are at school.|Nuestros hijos están en la escuela.;My wife's parents are in Italy.|Los padres de mi esposa están en Italia.
Paula:Is that your son?|¿Ese es tu hijo?;Omar:No, he's my nephew. My son is twelve.|No, es mi sobrino. Mi hijo tiene doce.;Paula:What's your wife's name?|¿Cómo se llama tu esposa?;Omar:Her name is Sara.|Se llama Sara.
Q How old is Omar's son?|Twelve|Ten|Twenty
T Tell me about your family.;Are your parents from here?;Who is the oldest person in your family?
W Mi familia|Escribí a un colega sobre tu familia.|My family is small. My husband's name is Luis and our daughter is nine. Her name is Vera. My parents are from Santa Fe. Luis's sister is my best friend.`),
  },
  {
    title: 'Lo que tengo y lo que me gusta',
    g: G(`have|Have, like y preguntas con do
Have y like son verbos normales: la pregunta y el negativo llevan do.
R I have a car;I don't have a car;Do you have a car?;Respuesta corta: Yes, I do. No, I don't;like + cosa: I like pizza;like + ing: I like swimming
E Do you have a pet?|¿Tenés mascota?;I don't like fish.|No me gusta el pescado.;We like singing.|Nos gusta cantar.
X I no have a car.|I don't have a car.|El negativo lleva don't.;You have a pet?|Do you have a pet?|La pregunta lleva do.
M ___ you like coffee?|Do|Are|Is;I ___ have a pen.|don't|not|no;Do you have a car? Yes, I ___.|do|have|am
P We ___ like cold weather.|don't/do not;___ they have a dog?|Do;I like ___ (swim).|swimming
S Do you…?|En el habla rápida suena /dju/.|Do you like?, Do you have?, Do you know?`),
    kid: P(`Comida rica
pizza|pizza;ice cream|helado;apple|manzana;milk|leche;juice|jugo;chocolate|chocolate;chicken|pollo;vegetables|verduras
I like ice cream.|Me gusta el helado.;I don't like vegetables.|No me gustan las verduras.;Do you like apples?|¿Te gustan las manzanas?;We have pizza today.|Hoy tenemos pizza.
Mum:Do you like chicken?|¿Te gusta el pollo?;Leo:Yes, I do. But I don't like vegetables!|Sí. ¡Pero no me gustan las verduras!;Mum:Do you like apples?|¿Te gustan las manzanas?;Leo:Yes, I do!|¡Sí!
Q What doesn't Leo like?|Vegetables|Chicken|Apples
T What food do you like?;Do you like milk?;What do you have for lunch?
W Mi comida favorita|Contá qué te gusta comer y qué no.|I like pizza and chocolate. I don't like vegetables. I have milk in the morning. My sister likes apples. Do you like ice cream? I love it!`),
    teen: P(`Gustos
playlist|lista de música;pizza|pizza;burger|hamburguesa;gaming|jugar videojuegos;reading|leer;dancing|bailar;pet|mascota;skateboard|patineta
I don't like reading.|No me gusta leer.;Do you have a skateboard?|¿Tenés patineta?;I like gaming with friends.|Me gusta jugar con amigos.;We have the same playlist.|Tenemos la misma lista.
Nina:Do you like dancing?|¿Te gusta bailar?;Theo:No, I don't. I like gaming.|No. Me gusta jugar.;Nina:Do you have a good playlist?|¿Tenés una buena lista?;Theo:Yes, I do. Listen to this!|Sí. ¡Escuchá esto!
Q What does Theo like?|Gaming|Dancing|Reading
T What do you like doing after school?;Do you have a pet?;What don't you like?
W Sobre mí|Escribí tus gustos para conocer gente nueva.|I like gaming and music. I have a great playlist. I don't like reading, but I like films. I don't have a pet. Do you like burgers? I love them!`),
    adult: P(`Comida y compras
coffee|café;tea|té;bread|pan;cheese|queso;wine|vino;breakfast|desayuno;dinner|cena;bill|cuenta
I don't have breakfast.|No desayuno.;Do you like red wine?|¿Te gusta el vino tinto?;We have dinner at nine.|Cenamos a las nueve.;Do you have a table for two?|¿Tienen mesa para dos?
Waiter:Do you have a reservation?|¿Tiene reserva?;Sara:No, I don't. Do you have a table for two?|No. ¿Tienen mesa para dos?;Waiter:Yes, we do. Do you like the window?|Sí. ¿Le gusta junto a la ventana?;Sara:Yes, thank you.|Sí, gracias.
Q Does Sara have a reservation?|No, she doesn't.|Yes, she does.|We don't know.
T What do you have for breakfast?;Do you like cooking?;What's your favourite restaurant?
W Mis comidas|Contá qué desayunás y qué te gusta cenar.|I have coffee and bread for breakfast. I don't like tea. We have dinner at nine. I like cheese and red wine. Do you like cooking? I love it.`),
  },
  {
    title: 'Mi rutina',
    g: G(`ps1|Presente simple: I, you, we, they
Para rutinas y cosas que siempre son así.
R I work, you work;Negativo: don't + verbo;Pregunta: Do + persona + verbo;at + hora: at seven;on + día: on Monday;in + parte del día: in the morning
T Cuándo|Preposición;at|at six o'clock;on|on Friday;in|in the evening
E I get up at seven.|Me levanto a las siete.;We don't work on Sunday.|No trabajamos los domingos.;What time do you go to bed?|¿A qué hora te acostás?
X I am get up at seven.|I get up at seven.|No se usa am con otro verbo.;What time you go to bed?|What time do you go to bed?|Falta do.
M I get up ___ eight.|at|in|on;We have English ___ Tuesday.|on|at|in;What time ___ you finish?|do|are|is
P I ___ (not / work) on Saturday.|don't work/do not work;They live ___ a small house.|in;I study ___ the evening.|in
S La hora|o'clock se une: /əˈklɒk/.|six o'clock, half past two, quarter past nine`),
    kid: P(`Mi día
get up|levantarse;have breakfast|desayunar;go to school|ir a la escuela;play|jugar;do homework|hacer la tarea;have a bath|bañarse;go to bed|acostarse;Monday|lunes
I get up at seven.|Me levanto a las siete.;I go to school in the morning.|Voy a la escuela a la mañana.;We play in the park.|Jugamos en la plaza.;I don't go to school on Saturday.|No voy a la escuela el sábado.
Ana:What time do you go to bed?|¿A qué hora te acostás?;Tom:At nine. And you?|A las nueve. ¿Y vos?;Ana:At half past eight.|A las ocho y media.;Tom:Do you play after school?|¿Jugás después de la escuela?
Q What time does Tom go to bed?|At nine|At eight|At seven
T What time do you get up?;What do you do after school?;What do you do on Saturday?
W Mi día|Contá qué hacés en un día de escuela.|I get up at seven and I have breakfast. I go to school in the morning. I do my homework in the afternoon. I go to bed at nine.`),
    teen: P(`Semana típica
wake up|despertarse;training|entrenamiento;homework|tarea;scroll|mirar el celular;hang out|juntarse;weekend|fin de semana;late|tarde;usually|normalmente
I wake up late at the weekend.|El finde me despierto tarde.;We hang out on Friday.|Nos juntamos el viernes.;I have training on Tuesday.|Tengo entrenamiento el martes.;I don't do homework on Sunday.|No hago la tarea el domingo.
Rita:Do you want to hang out on Friday?|¿Querés juntarte el viernes?;Kai:I have training at six.|Tengo entrenamiento a las seis.;Rita:What time do you finish?|¿A qué hora terminás?;Kai:At eight. See you then!|A las ocho. ¡Nos vemos!
Q What does Kai have on Friday?|Training|An exam|A party
T What time do you wake up?;What do you do at the weekend?;When do you see your friends?
W Mi semana|Escribí cómo es tu semana.|I wake up at seven and I go to school. I have training on Tuesday and Thursday. I hang out with friends on Friday. I don't do homework on Sunday.`),
    adult: P(`Jornada laboral
start work|empezar a trabajar;finish|terminar;commute|viaje al trabajo;lunch break|almuerzo;meeting|reunión;gym|gimnasio;shift|turno;day off|día libre
I start work at nine.|Empiezo a trabajar a las nueve.;We have a meeting on Monday.|Tenemos una reunión el lunes.;I don't work on Sunday.|No trabajo los domingos.;What time do you finish?|¿A qué hora terminás?
Hugo:What time do you start?|¿A qué hora empezás?;Vera:At eight, but I finish at five.|A las ocho, pero termino a las cinco.;Hugo:Do you go to the gym?|¿Vas al gimnasio?;Vera:Yes, on my day off.|Sí, en mi día libre.
Q When does Vera go to the gym?|On her day off|At eight|After lunch
T Describe a normal day.;How do you get to work?;What do you do on your day off?
W Mi jornada|Contá cómo es tu día de trabajo.|I get up at six thirty and I start work at eight. I have a lunch break at one. I finish at five. I go to the gym on Tuesday and Friday.`),
  },
  {
    title: 'Las otras personas',
    g: G(`ps2|Presente simple: he, she, it
Con he, she, it el verbo lleva s. El negativo y la pregunta usan does.
R She works;-ch, -sh, -o: + es (watches, goes);consonante + y: studies;have: has;Negativo: doesn't + verbo sin s;Pregunta: Does + persona + verbo sin s
T Afirmativo|Negativo|Pregunta;He works.|He doesn't work.|Does he work?;She goes.|She doesn't go.|Does she go?
E She lives in Rosario.|Vive en Rosario.;He doesn't drink coffee.|No toma café.;Does your dad cook?|¿Tu papá cocina?
X She work in a bank.|She works in a bank.|Con she el verbo lleva s.;He doesn't works.|He doesn't work.|Después de doesn't, sin s.
M My sister ___ in Lima.|lives|live|living;___ he speak English?|Does|Do|Is;She ___ like fish.|doesn't|don't|isn't
P He ___ (study) at night.|studies;Tom ___ (not / have) a car.|doesn't have/does not have;My mum ___ (go) to work by bus.|goes
S La s de la tercera persona|Suena /s/, /z/ o /ɪz/.|works, lives, watches`),
    kid: P(`Animales
lion|león;monkey|mono;elephant|elefante;bird|pájaro;eat|comer;live|vivir;jump|saltar;fly|volar
A monkey eats bananas.|El mono come bananas.;A bird flies.|El pájaro vuela.;A lion doesn't eat grass.|El león no come pasto.;Does an elephant swim?|¿El elefante nada?
Tom:Does a lion eat fruit?|¿El león come fruta?;Mia:No, it doesn't. It eats meat.|No. Come carne.;Tom:Where does it live?|¿Dónde vive?;Mia:It lives in Africa.|Vive en África.
Q What does a lion eat?|Meat|Fruit|Grass
T What does your pet eat?;What animal do you like?;Where does a monkey live?
W Mi animal favorito|Contá cómo es y qué hace.|My favourite animal is the monkey. It lives in the jungle. It eats bananas and it jumps a lot. It doesn't fly, but it climbs very well.`),
    teen: P(`Gente que admiro
coach|entrenador;streamer|streamer;posts|publica;trains|entrena;writes|escribe;records|graba;earns|gana;followers|seguidores
She posts videos every day.|Sube videos todos los días.;My coach doesn't shout.|Mi entrenador no grita.;He trains six days a week.|Entrena seis días por semana.;Does she have many followers?|¿Tiene muchos seguidores?
Mora:Does he stream every day?|¿Hace streaming todos los días?;Fede:No, he doesn't. He studies at university.|No. Estudia en la facultad.;Mora:Does he earn money?|¿Gana plata?;Fede:Yes, he does.|Sí.
Q What does the streamer study at?|University|School|Home
T Who do you admire?;What does your best friend do after school?;Does your teacher give a lot of homework?
W Alguien que admiro|Contá qué hace esa persona.|I admire my coach. She trains the team three days a week. She doesn't shout and she listens to us. She works in a school too. She's a great person.`),
    adult: P(`Trabajos
doctor|médico;nurse|enfermera;waiter|mozo;driver|chofer;engineer|ingeniero;shop assistant|vendedor;earns|gana;hospital|hospital
My sister works in a hospital.|Mi hermana trabaja en un hospital.;He drives a taxi at night.|Maneja un taxi de noche.;She doesn't work on Sunday.|No trabaja los domingos.;What does your husband do?|¿A qué se dedica tu marido?
Ines:What does your wife do?|¿De qué trabaja tu esposa?;Rui:She's a nurse. She works at night.|Es enfermera. Trabaja de noche.;Ines:Does she like it?|¿Le gusta?;Rui:Yes, but she doesn't sleep much.|Sí, pero no duerme mucho.
Q When does Rui's wife work?|At night|In the morning|On Sundays
T What does your partner or friend do?;Where does your mother live?;Does your boss work a lot?
W Alguien que conozco|Escribí sobre el trabajo de alguien.|My brother is a driver. He lives in Córdoba and he works at night. He doesn't earn much, but he likes his job. He has two children.`),
  },
  {
    title: 'Dónde está',
    g: G(`there|There is / there are y preposiciones
Para decir qué hay en un lugar.
R There is + singular;There are + plural;Negativo: There isn't, There aren't;Pregunta: Is there…? Are there…?;in, on, under, next to, near, behind, opposite
T Singular|Plural;There's a bank.|There are two banks.;There isn't a park.|There aren't any shops.;Is there a bus?|Are there any buses?
E There's a park near my house.|Hay una plaza cerca de mi casa.;There aren't any eggs.|No hay huevos.;Is there a bank near here?|¿Hay un banco cerca?
X There is two beds.|There are two beds.|Plural: there are.;In my city have a park.|In my city there is a park.|No se usa have para decir hay.
M There ___ three chairs.|are|is|have;___ there a bathroom?|Is|Are|Do;The cat is ___ the table.|under|at|to
P There ___ a good café here.|is/'s;There aren't ___ shops.|any;The bank is next ___ the school.|to
S There's y there are|Se unen: /ðeəz/, /ðeərə/.|there's a, there are, is there`),
    kid: P(`Mi cuarto
bed|cama;room|cuarto;under|debajo;on|sobre;window|ventana;door|puerta;lamp|lámpara;wall|pared
There's a lamp on the table.|Hay una lámpara en la mesa.;There are toys under my bed.|Hay juguetes abajo de mi cama.;Is there a window in your room?|¿Hay una ventana en tu cuarto?;There isn't a TV.|No hay tele.
Ana:Where's the cat?|¿Dónde está el gato?;Tom:It's under the bed.|Abajo de la cama.;Ana:Is there a ball there too?|¿También hay una pelota?;Tom:Yes, there is!|¡Sí!
Q Where is the cat?|Under the bed|On the table|Next to the door
T What is there in your room?;Is there a toy on your bed?;What's on your wall?
W Mi cuarto|Describí tu cuarto.|This is my room. There's a bed and a small table. There are toys under my bed. There isn't a TV, but there's a big window.`),
    teen: P(`Mi barrio
neighbourhood|barrio;square|plaza;shopping centre|shopping;cinema|cine;bus stop|parada;gym|gimnasio;near|cerca;opposite|enfrente
There's a cinema near my school.|Hay un cine cerca del colegio.;There aren't any good cafés here.|Acá no hay buenos cafés.;Is there a gym in your neighbourhood?|¿Hay gimnasio en tu barrio?;The bus stop is opposite the square.|La parada está enfrente de la plaza.
Alma:Is there a good place for pizza here?|¿Hay algún lugar bueno de pizza?;Ian:Yes, there's one opposite the cinema.|Sí, hay uno enfrente del cine.;Alma:Is it near the bus stop?|¿Está cerca de la parada?;Ian:Yes, it's next to it.|Sí, al lado.
Q Where is the pizza place?|Opposite the cinema|Next to the school|In the shopping centre
T What is there in your neighbourhood?;Where do you meet your friends?;What isn't there, but you want?
W Mi barrio|Recomendá tu barrio a alguien nuevo.|My neighbourhood is nice. There's a big square and a cinema. There aren't any clubs, but there's a pizza place opposite the bus stop. It's near my school.`),
    adult: P(`Vivienda y ciudad
flat|departamento;kitchen|cocina;bathroom|baño;living room|living;balcony|balcón;garage|cochera;supermarket|supermercado;pharmacy|farmacia
There's a pharmacy opposite my flat.|Hay una farmacia enfrente de mi departamento.;There are two bedrooms.|Hay dos dormitorios.;Is there a garage?|¿Hay cochera?;There isn't a balcony.|No hay balcón.
Agent:The flat has a big kitchen.|El departamento tiene una cocina grande.;Mara:Is there a balcony?|¿Hay balcón?;Agent:No, there isn't, but there's a garage.|No, pero hay cochera.;Mara:Are there any shops near here?|¿Hay negocios cerca?
Q What doesn't the flat have?|A balcony|A garage|A kitchen
T Describe your home.;What is there near your house?;Is there a good supermarket in your area?
W Alquilo mi casa|Escribí un aviso para alquilar tu casa.|This flat is near the city centre. There are two bedrooms and a big kitchen. There isn't a garage, but there's a balcony. There's a supermarket next to the building.`),
  },
  {
    title: 'Lo que puedo hacer',
    g: G(`can|Can y can't
Can sirve para habilidad, permiso y pedidos. No cambia con he o she y no lleva to.
R I can swim;He can swim (sin s);Negativo: can't;Pregunta: Can you…?;Después de can, el verbo va sin to
E I can play the guitar.|Sé tocar la guitarra.;She can't drive.|No sabe manejar.;Can you help me?|¿Me ayudás?
X She cans swim.|She can swim.|Can no lleva s.;I can to speak English.|I can speak English.|Sin to.
M ___ you swim?|Can|Do|Are;He ___ cook very well.|can|cans|can to;I can't ___ the piano.|play|to play|plays
P She ___ speak French. (no)|can't/cannot;___ I go to the toilet?|Can;We can ___ (help) you.|help
S Can y can't|Can suena /kən/; can't, /kɑːnt/ y se acentúa.|I can swim, I can't swim, Can you?`),
    kid: P(`Soy capaz
swim|nadar;run|correr;jump|saltar;ride a bike|andar en bici;draw|dibujar;sing|cantar;climb|trepar;fast|rápido
I can ride a bike.|Sé andar en bici.;My sister can't swim.|Mi hermana no sabe nadar.;Can you draw a horse?|¿Sabés dibujar un caballo?;Birds can fly.|Los pájaros pueden volar.
Leo:Can you climb that tree?|¿Podés trepar ese árbol?;Mia:Yes, I can! Can you?|¡Sí! ¿Y vos?;Leo:No, I can't, but I can run fast.|No, pero corro rápido.;Mia:Let's play!|¡Juguemos!
Q What can Leo do?|Run fast|Climb trees|Fly
T What can you do very well?;Can you swim?;What can't you do?
W Lo que sé hacer|Contá qué sabés hacer y qué no.|I can run fast and I can draw. I can ride a bike, but I can't swim. My brother can sing. Can you climb a tree? I can't!`),
    teen: P(`Talentos
skate|andar en skate;cook|cocinar;edit videos|editar videos;speak|hablar;code|programar;dance|bailar;play the drums|tocar la batería;a bit|un poco
I can edit videos.|Sé editar videos.;She can't dance at all.|No sabe bailar para nada.;Can you code?|¿Sabés programar?;He can play the drums a bit.|Toca un poco la batería.
Pia:We need someone for the video. Can you edit?|Necesitamos a alguien para el video. ¿Sabés editar?;Joe:Yes, I can. I can't sing, though.|Sí. Pero no sé cantar.;Pia:That's OK. Can you come on Saturday?|Está bien. ¿Podés venir el sábado?;Joe:Sure!|¡Claro!
Q What can't Joe do?|Sing|Edit videos|Come on Saturday
T What is your talent?;What can't you do but want to learn?;Can you speak other languages?
W Soy bueno para|Postulate para un equipo o una banda.|Hi! I can play the drums and I can edit videos. I can't sing, but I can dance a bit. I can come on Saturdays. Can I join your band?`),
    adult: P(`Habilidades y pedidos
drive|manejar;type|tipear;fix|arreglar;speak English|hablar inglés;use a computer|usar la compu;help|ayudar;borrow|pedir prestado;repeat|repetir
Can you repeat that, please?|¿Podés repetir, por favor?;I can use a computer.|Sé usar la compu.;He can't drive.|No sabe manejar.;Can I borrow your pen?|¿Me prestás tu lapicera?
Boss:Can you speak English?|¿Hablás inglés?;Lía:Yes, I can, but not very well.|Sí, pero no muy bien.;Boss:Can you start on Monday?|¿Podés empezar el lunes?;Lía:Yes, I can. Can I ask a question?|Sí. ¿Puedo hacer una pregunta?
Q When can Lía start?|On Monday|Today|We don't know.
T What can you do well at work?;What can't you do?;Ask me for something politely.
W Mis habilidades|Escribí tus habilidades para un trabajo.|I can speak Spanish and a little English. I can use a computer and I can drive. I can't type very fast, but I can learn. I can start on Monday.`),
  },
  {
    title: 'Con qué frecuencia',
    g: G(`freq|Adverbios de frecuencia e imperativos
Always, usually, sometimes, never van antes del verbo y después de to be.
R I always get up early;She is never late;Orden: always, usually, often, sometimes, hardly ever, never;Imperativo: Open your book. Don't run.;How often…? pregunta la frecuencia
E I usually walk to work.|Normalmente voy caminando.;He is always happy.|Siempre está contento.;Don't touch that.|No toques eso.
X I go always to the gym.|I always go to the gym.|Antes del verbo.;She never is late.|She is never late.|Después de to be.
M I ___ eat fish; I hate it.|never|always|often;___ often do you run?|How|What|When;___ open the window, it's cold.|Don't|No|Not
P He is ___ tired. (siempre)|always;We ___ go out on Mondays. (nunca)|never;___ your book, please. (abrir)|Open
S El acento de always|Se acentúa al principio: /ˈɔːlweɪz/.|always, usually, sometimes`),
    kid: P(`Reglas de la clase
listen|escuchar;sit down|sentarse;stand up|pararse;open|abrir;close|cerrar;always|siempre;never|nunca;sometimes|a veces
Sit down, please.|Sentate, por favor.;Don't run in the classroom.|No corras en el aula.;I always listen to my teacher.|Siempre escucho a mi maestra.;We sometimes sing in class.|A veces cantamos en clase.
Teacher:Open your books, please.|Abran los libros, por favor.;Tom:I can't find my book!|¡No encuentro mi libro!;Teacher:Don't worry. Sit with Ana.|No te preocupes. Sentate con Ana.;Tom:Thank you!|¡Gracias!
Q Where does Tom sit?|With Ana|Near the door|On the floor
T What do you always do in the morning?;What do you never eat?;Say a class rule.
W Reglas de mi clase|Escribí las reglas de tu clase.|In my class, we always listen to the teacher. We never run. We sometimes sing. Don't eat in class! Sit down and open your book, please.`),
    teen: P(`Hábitos
sleep|dormir;scroll|ver el celular;exercise|hacer ejercicio;skip|saltearse;snack|colación;on time|a horario;rarely|casi nunca;often|seguido
I hardly ever go to bed early.|Casi nunca me acuesto temprano.;She's always on time.|Siempre llega a horario.;How often do you exercise?|¿Cada cuánto hacés ejercicio?;Don't use your phone in bed.|No uses el celular en la cama.
Bea:How often do you go to the gym?|¿Cada cuánto vas al gimnasio?;Rob:I usually go twice a week.|Normalmente, dos veces por semana.;Bea:I never go. I'm always tired.|Yo nunca voy. Siempre estoy cansada.;Rob:Don't stay up so late!|¡No te quedes hasta tan tarde!
Q Why doesn't Bea go?|She's always tired.|She has no money.|She doesn't like it.
T How often do you check your phone?;Are you always on time?;What do you never do?
W Mis hábitos|Contá tus hábitos buenos y malos.|I usually sleep seven hours. I'm never on time for school, and I often scroll on my phone in bed. I sometimes exercise, but I hardly ever eat well.`),
    adult: P(`Salud y hábitos
healthy|saludable;exercise|hacer ejercicio;smoke|fumar;sleep|dormir;walk|caminar;doctor|médico;medicine|remedio;twice a week|dos veces por semana
I usually walk to work.|Normalmente voy caminando.;How often do you exercise?|¿Cada cuánto hacés ejercicio?;Take this medicine twice a day.|Tomá este remedio dos veces por día.;Don't drink coffee at night.|No tomes café de noche.
Doctor:How often do you exercise?|¿Cada cuánto hace ejercicio?;Juan:I never exercise. I'm always busy.|Nunca. Siempre estoy ocupado.;Doctor:Walk thirty minutes a day.|Camine treinta minutos por día.;Juan:OK, I can try.|Bueno, puedo intentar.
Q What does the doctor say?|Walk every day.|Stop working.|Take medicine.
T How often do you go to the doctor?;What healthy things do you do?;What do you never do?
W Mi rutina saludable|Contá cuánto te cuidás.|I usually walk to work and I sometimes go to the gym. I never smoke. I always have a good breakfast, but I often go to bed late. I want to sleep more.`),
  },
  {
    title: 'Ahora mismo',
    g: G(`pc|Presente continuo
Para lo que pasa en este momento: be + verbo con ing.
R I am working;She is working;They are working;Negativo: isn't, aren't;Pregunta: Are you working?;write: writing; run: running
T Rutina|Ahora;I work every day.|I'm working now.;She plays tennis.|She's playing tennis.
E I'm watching a film.|Estoy viendo una película.;It's raining.|Está lloviendo.;What are you doing?|¿Qué estás haciendo?
X She working now.|She is working now.|Falta is.;I am study English now.|I am studying English now.|Falta ing.
M Look! It ___.|is raining|rains|rain;What ___ you doing?|are|do|is;They ___ sleeping.|aren't|don't|not
P She is ___ (run) in the park.|running;I'm ___ (write) a message.|writing;Why ___ he crying?|is
S La terminación -ing|Una sola nasal, sin g fuerte al final.|working, reading, singing`),
    kid: P(`¿Qué está pasando?
running|corriendo;eating|comiendo;sleeping|durmiendo;playing|jugando;reading|leyendo;painting|pintando;laughing|riendo;now|ahora
The dog is sleeping.|El perro está durmiendo.;We are playing in the garden.|Estamos jugando en el jardín.;Is she reading?|¿Está leyendo?;I'm not eating now.|Ahora no estoy comiendo.
Mum:What are you doing?|¿Qué estás haciendo?;Leo:I'm painting a dinosaur.|Estoy pintando un dinosaurio.;Mum:And your sister?|¿Y tu hermana?;Leo:She's reading.|Está leyendo.
Q What is Leo painting?|A dinosaur|A dog|A house
T What are you doing now?;What is your family doing?;Look outside. What is happening?
W Mirá la foto|Contá lo que pasa en la plaza ahora.|It's sunny today. The children are playing in the park. A boy is running and a girl is reading. The dog is sleeping. We are laughing.`),
    teen: P(`Mensajes
texting|mandando mensajes;waiting|esperando;coming|viniendo;watching|mirando;studying|estudiando;getting ready|preparándome;on my way|en camino;right now|ahora mismo
I'm on my way.|Estoy en camino.;What are you doing right now?|¿Qué estás haciendo ahora?;She isn't answering.|No contesta.;We're waiting for you.|Te estamos esperando.
Yani:Where are you? We're waiting!|¿Dónde estás? ¡Estamos esperando!;Bruno:I'm getting ready.|Me estoy preparando.;Yani:Are you coming by bus?|¿Venís en colectivo?;Bruno:Yes, I'm on my way in ten minutes.|Sí, salgo en diez minutos.
Q How is Bruno coming?|By bus|By car|On foot
T What are your friends doing now?;What series are you watching at the moment?;What are you studying this week?
W Mensaje al grupo|Mandá un mensaje contando qué estás haciendo.|Hi guys! I'm at home right now. I'm studying for a test, but I'm also watching a series. Are you coming tonight? I'm getting ready at eight. See you!`),
    adult: P(`Al teléfono
calling|llamando;working on|trabajando en;waiting|esperando;driving|manejando;busy|ocupado;call back|volver a llamar;at the moment|en este momento;hold on|aguarde
I'm calling about the invoice.|Llamo por la factura.;She's in a meeting at the moment.|Está en una reunión.;I'm driving, can I call you back?|Estoy manejando, ¿te llamo después?;We're working on it.|Estamos trabajando en eso.
Receptionist:Good morning. How can I help?|Buen día. ¿En qué puedo ayudarla?;Rosa:I'm calling for Mr Vega.|Llamo por el señor Vega.;Receptionist:He's having lunch at the moment.|Está almorzando.;Rosa:OK, I can call back later.|Bien, llamo más tarde.
Q Why can't Mr Vega answer?|He's having lunch.|He's driving.|He's on holiday.
T What are you working on these days?;What's your family doing now?;Practise: leave a phone message.
W Mensaje de voz|Escribí lo que dirías en un mensaje.|Hi, this is Marta. I'm calling about the meeting. I'm driving at the moment, but I'm working on the report. Can you call me back this afternoon? Thank you.`),
  },
  {
    title: 'Ayer',
    g: G(`wasp|Was, were y primer pasado
Para el pasado de be: was y were. Los verbos regulares terminan en ed.
R I, he, she, it: was;you, we, they: were;Negativo: wasn't, weren't;Regulares: + ed: worked, played;Irregulares comunes: went, had, saw, ate;yesterday, last week, ago
T Presente|Pasado;am, is|was;are|were;go|went;have|had
E I was at home yesterday.|Ayer estuve en casa.;We played football.|Jugamos al fútbol.;She went to the beach.|Fue a la playa.
X I were tired.|I was tired.|Con I va was.;Yesterday I go to school.|Yesterday I went to school.|Pasado de go: went.
M They ___ at the party.|were|was|are;We ___ to the zoo last week.|went|go|goes;Yesterday I ___ TV.|watched|watch|watching
P I ___ happy yesterday.|was;They ___ (not / be) here.|weren't/were not;She ___ (have) lunch at two.|had
S La ed final|Suena /t/, /d/ o /ɪd/.|worked, played, wanted`),
    kid: P(`Un día genial
zoo|zoológico;beach|playa;party|cumpleaños;yesterday|ayer;great|genial;went|fui;saw|vi;ate|comí
Yesterday I went to the zoo.|Ayer fui al zoológico.;It was great!|¡Estuvo genial!;I saw a big lion.|Vi un león grande.;We ate ice cream.|Comimos helado.
Ana:Where were you yesterday?|¿Dónde estabas ayer?;Tom:I was at my friend's party.|En el cumple de mi amigo.;Ana:Was it fun?|¿Estuvo divertido?;Tom:Yes! We played and ate cake.|¡Sí! Jugamos y comimos torta.
Q What did Tom eat?|Cake|Ice cream|Pizza
T Where were you yesterday?;What did you eat last night?;What did you play last weekend?
W Mi fin de semana|Contá qué hiciste.|Last Saturday I went to the beach with my family. It was sunny. I played with my brother and we ate ice cream. It was a great day!`),
    teen: P(`Anoche
last night|anoche;concert|recital;match|partido;amazing|increíble;tired|cansado;stayed|me quedé;watched|miré;went out|salí
Last night I watched a match.|Anoche vi un partido.;The concert was amazing.|El recital estuvo increíble.;We went out on Saturday.|Salimos el sábado.;I stayed at home.|Me quedé en casa.
Abril:Were you at the concert?|¿Estuviste en el recital?;Dante:Yes! It was amazing.|¡Sí! Estuvo increíble.;Abril:I stayed at home. I was tired.|Yo me quedé en casa. Estaba cansada.;Dante:Next time, then!|¡La próxima, entonces!
Q Why didn't Abril go?|She was tired.|She had no money.|It was late.
T What did you do last night?;Where were you on Saturday?;What was the last concert you saw?
W Mi sábado|Contale a un amigo qué hiciste.|Last Saturday I went out with my friends. We watched a match and then we had pizza. It was amazing. I was tired, so I stayed at home on Sunday.`),
    adult: P(`El último viaje
trip|viaje;flight|vuelo;hotel|hotel;visited|visité;weather|clima;last year|el año pasado;ago|hace;expensive|caro
We visited Bariloche last year.|El año pasado fuimos a Bariloche.;The hotel was expensive.|El hotel fue caro.;The flight was on time.|El vuelo salió a horario.;I went there two years ago.|Fui hace dos años.
Noa:Were you on holiday last week?|¿Estuviste de vacaciones la semana pasada?;Teo:Yes, I was in Salta.|Sí, en Salta.;Noa:How was the weather?|¿Cómo estuvo el clima?;Teo:It was great. We visited Cafayate.|Muy bueno. Fuimos a Cafayate.
Q Where was Teo?|In Salta|In Bariloche|At work
T Tell me about your last trip.;Where were you last weekend?;What was the best place you visited?
W Mi último viaje|Contá tu último viaje.|Last year I went to Bariloche with my husband. The hotel was expensive, but it was beautiful. We visited the lakes and the weather was great. It was a wonderful trip.`),
  },
]
