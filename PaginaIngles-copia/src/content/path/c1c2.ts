/* C1 y C2: unidades 5 a 10. Los adolescentes y chicos avanzados comparten estos temas. */
import { G, P, type PathUnit } from './builder'

export const c1: PathUnit[] = [
  {
    title: 'Hablar en público',
    g: G(`discourse|Marcadores del discurso
Guían a quien escucha: ordenan, matizan y cambian de tema.
R Para empezar: To begin with;Para enfatizar: What's more;Para volver: Getting back to;Para concluir: All things considered;Para conceder: Admittedly, granted
E To begin with, let me explain the context.|Para empezar, explico el contexto.;Admittedly, it's not perfect.|Es cierto que no es perfecto.;All things considered, it went well.|En conjunto, salió bien.
X On the other side, it has problems.|On the other hand, it has problems.|La expresión es on the other hand.;In the other hand, I agree.|On the other hand, I agree.|La preposición es on.
M ___, the plan has flaws.|Admittedly|Moreover to|Despite;___ considered, it was a success.|All things|All the things|Every things;Getting back ___ my point…|to|at|for
P To ___ with, let's see the data.|begin;What's ___, it's cheaper.|more;As I was ___, the plan is good.|saying
S Ritmo y pausas|Bajá la velocidad en los conectores.|To begin with, ... , What's more, ... , All things considered, ...`),
    adult: P(`Presentaciones
audience|público;slide|diapositiva;outline|esbozar;highlight|destacar;takeaway|idea clave;address|abordar;wrap up|cerrar;engage|captar
Let me outline the main points.|Permítanme esbozar los puntos principales.;I'd like to highlight three findings.|Quisiera destacar tres hallazgos.;The key takeaway is simple.|La idea clave es simple.;Let's wrap up with a question.|Cerremos con una pregunta.
Coach:How will you open your talk?|¿Cómo vas a abrir tu charla?;Elena:With a story that engages the audience.|Con una historia que capte al público.;Coach:And the structure?|¿Y la estructura?;Elena:I'll outline three points and wrap up with a takeaway.|Voy a esbozar tres puntos y cerrar con una idea clave.
Q How will Elena open her talk?|With a story|With a joke|With statistics
T Give a two-minute talk on a topic you know.;What makes a great speaker?;How do you deal with nerves?
W Guion|Escribí la apertura de una charla.|Good morning, everyone. To begin with, I'd like to tell you a short story. Three years ago, our team almost failed. Today, I'll outline what we learned and highlight three ideas. Admittedly, none of them is easy, but all of them work.`),
  },
  {
    title: 'Lo que debería haberse hecho',
    g: G(`modpast|Modales en pasado
Para criticar, deducir y especular sobre el pasado.
R should have + participio: crítica;must have: deducción segura;can't have: imposible;might have: posible;needn't have: lo hiciste sin necesidad
E You should have told me.|Me lo tendrías que haber dicho.;She must have forgotten.|Se debe haber olvidado.;He can't have left yet.|No puede haberse ido todavía.
X You should have came earlier.|You should have come earlier.|Participio de come: come.;He must went home.|He must have gone home.|Deducción: must have + participio.
M She looks happy; she ___ passed.|must have|should have|needn't have;We ___ cooked so much; nobody came.|needn't have|mustn't have|can't have;You ___ called, I was worried.|should have|must|can have
P They ___ have got lost, it's impossible.|can't;I might ___ left it at home.|have;You ___ have brought wine, but thanks!|needn't
S Should've|Suena /ʃʊdəv/, nunca should of.|should've, must've, might've`),
    adult: P(`Análisis de errores
hindsight|retrospectiva;oversight|descuido;flaw|falla;mishandled|manejado mal;foresee|prever;accountable|responsable;lesson learned|lección aprendida;root cause|causa raíz
We should have foreseen the problem.|Deberíamos haber previsto el problema.;It must have been an oversight.|Debe haber sido un descuido.;The crisis was mishandled.|La crisis se manejó mal.;The root cause can't have been the software.|La causa raíz no pudo ser el software.
Liv:What went wrong with the launch?|¿Qué salió mal con el lanzamiento?;Tomás:We should have tested it more.|Deberíamos haberlo probado más.;Liv:Could we have foreseen that?|¿Podríamos haberlo previsto?;Tomás:In hindsight, yes. It was an oversight.|Viéndolo ahora, sí. Fue un descuido.
Q What should the team have done?|Tested it more|Launched earlier|Hired more staff
T What should you have done differently last year?;Analyse a public mistake made by a company.;How do you take responsibility?
W Informe de incidente|Explicá qué salió mal.|The launch failed for several reasons. We should have tested the system earlier, and the team must have underestimated the workload. In hindsight, the flaw could have been foreseen. We need to be accountable and learn this lesson.`),
  },
  {
    title: 'Escribir con autoridad',
    g: G(`formal|Registro formal y subjuntivo
En textos formales el inglés usa estructuras que casi no aparecen en el habla.
R It is essential that he be…;I suggest that she attend;Should you need…: inversión condicional;Had I known…;Were it not for…
E It is vital that she be informed.|Es vital que se le informe.;Should you need help, contact us.|Si necesitara ayuda, contáctenos.;Had I known, I would have come.|De haberlo sabido, habría venido.
X I suggest her to attend.|I suggest that she attend.|Suggest no va con persona + to.;If should you need help, call.|Should you need help, call.|Sin if.
M ___ you require assistance, call us.|Should|Would|If should;___ I known, I'd have helped.|Had|Have|If had;I recommend that he ___ a lawyer.|consult|consults|to consult
P ___ it not for her, we would have failed.|Were;It is crucial that everyone ___ present.|be;___ you wish to cancel, write to us.|Should
S Inglés formal|Pronunciá sin contracciones.|I would, it is, we have`),
    adult: P(`Documentos serios
hereby|por la presente;clause|cláusula;terms|términos;liable|responsable;notify|notificar;comply|cumplir;pursuant to|conforme a;undersigned|abajo firmante
Please notify us in writing.|Por favor, notifíquenos por escrito.;The company is not liable for losses.|La empresa no se hace responsable de pérdidas.;All staff must comply with the terms.|Todo el personal debe cumplir los términos.;Should you disagree, please respond.|Si no estuviera de acuerdo, responda.
Legal:Have you read clause five?|¿Leíste la cláusula cinco?;Marisa:Yes. Are we liable for delays?|Sí. ¿Somos responsables por demoras?;Legal:Only should we fail to notify them.|Solo si no les notificamos.;Marisa:Then we must comply in writing.|Entonces debemos cumplir por escrito.
Q When are they liable?|If they don't notify them|Always|Never
T Explain a contract in simple words.;When do you use formal language?;What's the most formal thing you've written?
W Carta formal|Redactá una notificación.|Dear Ms Reid, I hereby notify you of our decision to terminate the agreement. Should you require further information, please do not hesitate to contact us. It is essential that all documents be returned by Friday. Yours sincerely, A. Ruiz`),
  },
  {
    title: 'Argumentar sin pelear',
    g: G(`nuance|Concesión y precisión
Para argumentar con matices en examen C1.
R Much as I admire…;While it is true that…;Be that as it may;Not that…;Even so; that said
E Much as I admire him, I disagree.|Por más que lo admiro, no estoy de acuerdo.;While it is true that it costs more, it lasts longer.|Si bien es cierto que cuesta más, dura más.;That said, I'd still go.|Dicho eso, igual iría.
X As much I like it, I won't buy.|Much as I like it, I won't buy it.|El orden es much as.;Be as it may, we continue.|Be that as it may, we continue.|Expresión fija.
M ___ as I love her, she's wrong.|Much|Very|So;___ that as it may, we need a plan.|Be|Being|Been;___ it is true, it isn't the whole story.|While|Despite|However
P That ___, it's a risk worth taking.|said;Not ___ I mind, but why ask me?|that;Even ___, we should try.|so
S Entonación de concesión|Subí en la primera parte, bajá en la segunda.|While it's true..., much as I like it...`),
    adult: P(`Ética y sociedad
privacy|privacidad;surveillance|vigilancia;inequality|desigualdad;accountability|rendición de cuentas;censorship|censura;bias|sesgo;trade-off|compromiso;safeguard|salvaguarda
While it is true that AI helps, bias remains a problem.|Si bien la IA ayuda, el sesgo sigue siendo un problema.;There's a trade-off between privacy and safety.|Hay un equilibrio entre privacidad y seguridad.;Much as I value freedom, we need safeguards.|Por más que valoro la libertad, necesitamos salvaguardas.;Accountability must come first.|La rendición de cuentas debe estar primero.
Nico:Should cities use facial recognition?|¿Las ciudades deberían usar reconocimiento facial?;Jime:Much as it helps police, it threatens privacy.|Por más que ayude a la policía, amenaza la privacidad.;Nico:Be that as it may, crime is falling.|Sea como sea, baja el delito.;Jime:Even so, we need safeguards.|Aun así, necesitamos salvaguardas.
Q What does Jime want?|Safeguards|No police|More cameras
T Discuss privacy versus safety.;Is inequality inevitable?;Should AI be regulated?
W Ensayo C1|Argumentá con matices.|While it is true that surveillance can reduce crime, it comes at a price. Much as I understand the need for safety, citizens should not lose their privacy. That said, a reasonable trade-off exists if strong safeguards and accountability are guaranteed.`),
  },
  {
    title: 'Vocabulario que suena culto',
    g: G(`vocabc1|Sinónimos precisos y prefijos
En C1 se elige la palabra exacta, no la general.
R Evitá very: exhausted, freezing, delighted;Prefijos: under-, over-, mis-, re-;Verbos fuertes: tackle, foster, undermine;Sufijos: -ness, -ity, -ment
E The policy undermined public trust.|La medida minó la confianza pública.;We need to tackle the issue.|Debemos abordar el problema.;She was delighted with the result.|Estaba encantada con el resultado.
X I am very exhausted.|I am absolutely exhausted.|Con adjetivos extremos: absolutely.;We must tackle with this issue.|We must tackle this issue.|Tackle no lleva with.
M The report ___ the importance of training.|underlines|underlies|undergoes;It's ___ freezing today!|absolutely|very|quite much;He ___ the situation completely.|misjudged|disjudged|unjudged
P She was ___ (encantada) to hear the news.|delighted;They ___ (subestimaron) the risk.|underestimated;We need to ___ (fomentar) creativity.|foster
S Palabras largas|Identificá la sílaba fuerte.|underestimate, opportunity, responsibility`),
    adult: P(`Cultura y arte
masterpiece|obra maestra;thought-provoking|que invita a pensar;critically acclaimed|elogiado;poignant|conmovedor;understated|sobrio;nuanced|con matices;compelling|convincente;pretentious|pretencioso
It's a poignant and understated film.|Es una película conmovedora y sobria.;The novel is thought-provoking.|La novela invita a pensar.;It was critically acclaimed, yet I found it pretentious.|Fue elogiada, pero me pareció pretenciosa.;Her performance was compelling.|Su actuación fue convincente.
Ana:What did you make of the exhibition?|¿Qué te pareció la muestra?;Bruno:Some pieces were thought-provoking.|Algunas obras invitaban a pensar.;Ana:I found it a bit pretentious.|A mí me pareció algo pretenciosa.;Bruno:It's more nuanced than it seems.|Tiene más matices de los que parece.
Q What did Ana think?|It was pretentious.|It was a masterpiece.|It was funny.
T Describe a work of art that moved you.;What book would you call a masterpiece?;Is modern art pretentious?
W Crítica|Escribí una crítica cultural.|The film is a poignant and understated portrait of old age. Although critically acclaimed, it never becomes pretentious. The lead performance is compelling and the ending is thought-provoking. It may well be the director's masterpiece.`),
  },
  {
    title: 'Trabajar en inglés',
    g: G(`softener|Suavizar y negociar
En el trabajo internacional, el tono importa tanto como el contenido.
R Softeners: slightly, a bit, somewhat;Would you mind…? I was hoping…;Pasado de cortesía: I wanted to ask;Negociar: If you…, we could…;Rechazar: I'm afraid that won't be possible
E I was hoping we could talk.|Esperaba que pudiéramos hablar.;I'm afraid that won't be possible.|Me temo que no será posible.;If you can pay now, we could offer a discount.|Si pagan ahora, podríamos ofrecer un descuento.
X Could you to send it today?|Could you send it today?|Could sin to.;I want that you call me.|I'd like you to call me.|Want + persona + to.
M I'm ___ that won't be possible.|afraid|sorry to|scared;Would you ___ waiting?|mind|care|like to;It's ___ more expensive than we expected.|slightly|very much|quite much
P I was ___ you could help.|hoping/wondering;If you agree, we ___ start on Monday.|could;Would you mind ___ (send) it?|sending
S Tono amable|Subí un poco el tono al pedir.|Could you..., Would you mind..., I was hoping...`),
    adult: P(`Negociación
offer|oferta;counteroffer|contraoferta;leverage|ventaja;concession|concesión;terms|condiciones;bottom line|mínimo aceptable;deal-breaker|condición excluyente;win-win|ganar-ganar
We could meet you halfway.|Podríamos llegar a un punto medio.;That's a deal-breaker for us.|Eso es excluyente para nosotros.;I'm afraid that's our bottom line.|Me temo que ese es nuestro mínimo.;We're looking for a win-win.|Buscamos que ganemos todos.
Client:Could you lower the price by ten percent?|¿Podrían bajar el precio un diez por ciento?;Pilar:I'm afraid that's slightly too much.|Me temo que es un poco demasiado.;Client:What can you offer?|¿Qué pueden ofrecer?;Pilar:If you sign for two years, we could offer five.|Si firman por dos años, podríamos ofrecer cinco.
Q What is Pilar's offer?|Five percent for two years|Ten percent|No discount
T Negotiate a higher salary with me.;What is your deal-breaker in a job?;How do you say no politely?
W Correo de negociación|Respondé a una oferta.|Dear Tom, thank you for your offer. I'm afraid the price is slightly above our budget. If you could offer a five percent discount, we would be happy to sign a two-year contract. I believe this would be a win-win. Best regards, Pilar`),
  },
]

export const c2: PathUnit[] = [
  {
    title: 'Como se habla de verdad',
    g: G(`connected|Habla conectada
Los nativos unen palabras, comen sonidos y reducen vocales.
R Enlace: an apple suena anapple;Elisión: next day suena necks day;Asimilación: did you = didju;gonna, wanna, gotta;weak forms: to, of, for
E What are you up to?|¿En qué andás?;I'm gonna grab a coffee.|Voy a buscar un café.;Whatcha doing?|¿Qué hacés?
X I wanna to go.|I wanna go.|Wanna ya incluye to.;I gonna see her.|I'm gonna see her.|Falta be.
M Gonna means…|going to|want to|got to;Wanna means…|want to|going to|have to;Gotta means…|have got to|going to|want to
P In speech, did you sounds like ___.|didju/didjoo;In speech, kind of sounds like ___.|kinda;Lemme = let ___.|me
S Sonido real|Practicá lento y después a velocidad normal.|whatcha doing?, lemme see, I dunno`),
    adult: P(`Charla informal
what's up|qué onda;no worries|no hay problema;I reckon|me parece;mate|amigo;cheers|gracias;kind of|medio;sort of|como que;grab|agarrar
I reckon it's gonna rain.|Me parece que va a llover.;No worries, mate.|No hay problema, amigo.;Let's grab a bite.|Comamos algo.;It's kind of weird.|Es medio raro.
Ben:Hey, what's up? Wanna grab a coffee?|Che, ¿qué onda? ¿Vamos por un café?;Luz:Can't, I've gotta finish this.|No puedo, tengo que terminar esto.;Ben:No worries. Tomorrow?|No hay problema. ¿Mañana?;Luz:Yeah, sounds good. Cheers!|Sí, dale. ¡Gracias!
Q Why can't Luz go?|She has to finish something.|She's ill.|She doesn't like coffee.
T Tell me about your day like you would to a close friend.;What English do people use in series?;What do you find hardest to understand?
W Chat real|Escribí un chat informal entre amigos.|Hey! What's up? I reckon I'm gonna be late, sorry. Gotta finish some stuff at work. Wanna grab a bite after? No worries if you can't. There's a place near the station that's kinda cool. Cheers!`),
  },
  {
    title: 'Acentos y variedades',
    g: G(`varieties|Variedades del inglés
Para entender inglés de todo el mundo: Reino Unido, Estados Unidos, Australia, India y más.
R Británico: flat, lift, autumn;Americano: apartment, elevator, fall;Have got (UK), have (US);Fechas: 5/11 cambia según el país;R final: se pronuncia en EE. UU.
T UK|US;flat|apartment;lift|elevator;queue|line;biscuit|cookie;holiday|vacation
E I'll take the lift.|Voy por el ascensor.;Have you got the time?|¿Tenés hora?;We're on vacation.|Estamos de vacaciones.
X In the US, people say the lift.|In the US, people say the elevator.|Lift es británico.;In the UK, they say cookie for biscuit.|In the UK, they say biscuit for cookie.|Biscuit es británico.
M American for "flat" is…|apartment|house|floor;British for "line" is…|queue|row|cue;American for "autumn" is…|fall|winter|spring
P US: truck. UK: ___.|lorry;US: gas. UK: ___.|petrol;UK: pavement. US: ___.|sidewalk
S Inglés general|La r final cambia por región.|car, water, better`),
    adult: P(`Un mundo de ingleses
accent|acento;dialect|dialecto;slang|jerga;subtitle|subtítulo;native speaker|hablante nativo;mutually intelligible|mutuamente entendible;Scots|escocés;Aussie|australiano
Scots can be hard to understand.|El escocés puede ser difícil de entender.;Most speakers of English aren't native speakers.|La mayoría de los que hablan inglés no son nativos.;Aussie slang is full of short words.|La jerga australiana está llena de palabras cortas.;I watch series without subtitles now.|Ahora veo series sin subtítulos.
Mel:Can you follow Irish accents?|¿Entendés el acento irlandés?;Dino:I've been practising with series.|Practico con series.;Mel:With subtitles?|¿Con subtítulos?;Dino:In English, not Spanish.|En inglés, no en español.
Q How does Dino practise?|Series with English subtitles|Podcasts|Classes
T Which accent do you find hardest?;Do you want to sound native, or just be clear?;What English do you hear most?
W Reflexión|Escribí qué acento querés entender mejor.|I used to think only British English was correct, but most speakers of English aren't native speakers at all. Nowadays I watch series from Ireland and Australia, with English subtitles. Accents still surprise me, but I can follow much more than I could.`),
  },
  {
    title: 'Humor, ironía y doble sentido',
    g: G(`humour|Humor y juegos de palabras
Lo último que se aprende de una lengua es a reírse en ella.
R Understatement británico: not bad = muy bueno;Sarcasmo: Oh, great;Puns: juegos de palabras;Dry humour: seco, sin cambiar el tono;Tone matters: la entonación define el sentido
E That's not bad at all.|Está muy bien.;Oh, brilliant. Another meeting.|Genial. Otra reunión. (irónico);I'm not saying it's bad, but…|No digo que esté mal, pero…
X He said it's quite good, so he loved it.|He said it's quite good, so he thought it was OK.|En UK, quite good es tibio.;Not bad means it was bad.|Not bad usually means it was good.|Es un understatement.
M "With respect" often means…|I disagree|I admire you|I agree;"Oh, great" with a flat tone means…|It's bad news.|It's great news.|I'm hungry.;"Interesting" from a British boss may mean…|I don't like it.|I love it.|I'm bored by you.
P A joke based on two meanings is a ___.|pun;Not bad at all = ___ good.|very/really;Saying less than you mean is ___.|understatement
S Tono plano|Sarcasmo: voz baja y sin subir.|Oh, great., Lovely., Brilliant.`),
    adult: P(`Entender el chiste
pun|juego de palabras;punchline|remate;deadpan|inexpresivo;irony|ironía;sarcastic|sarcástico;self-deprecating|autocrítico;wit|ingenio;tongue-in-cheek|en broma
It's a tongue-in-cheek remark.|Es un comentario en broma.;His deadpan delivery is brilliant.|Su forma inexpresiva de contar es genial.;I missed the punchline.|Me perdí el remate.;British humour is often self-deprecating.|El humor británico suele ser autocrítico.
Rob:How was the meeting?|¿Qué tal la reunión?;Ines:Oh, thrilling. Three hours on the printer.|Apasionante. Tres horas sobre la impresora.;Rob:Are you being sarcastic?|¿Estás siendo sarcástica?;Ines:Me? Never.|¿Yo? Nunca.
Q How was the meeting?|Boring|Exciting|Short
T Tell a joke in English.;What's different about humour in English?;Have you misunderstood irony?
W Texto irónico|Escribí una reseña irónica.|What a thrilling evening at the Hotel Sur. The soup was at a refreshing room temperature, and the waiter's deadpan silence was a delight. I particularly enjoyed waiting two hours for dessert. Honestly, a masterpiece of tongue-in-cheek service.`),
  },
  {
    title: 'Expresiones que usa todo el mundo',
    g: G(`idioms|Modismos frecuentes
Los modismos no se traducen palabra por palabra.
R Se aprenden en contexto;No cambies las palabras: it's a piece of cake;Registro: varios son informales;Muchos vienen del deporte;Usalos con moderación
T Modismo|Significa;a piece of cake|muy fácil;break the ice|romper el hielo;hit the nail on the head|dar en el clavo;under the weather|medio enfermo
E It was a piece of cake.|Fue pan comido.;Let's call it a day.|Terminemos por hoy.;You hit the nail on the head.|Diste en el clavo.
X It rains cats and dogs yesterday.|It rained cats and dogs yesterday.|Tiempo verbal.;It was a cake of piece.|It was a piece of cake.|Expresión fija.
M I'm feeling under the ___.|weather|rain|sun;It costs an arm and a ___.|leg|hand|foot;Let's call it a ___.|day|night|time
P Don't beat around the ___.|bush;Once in a blue ___.|moon;That rings a ___.|bell
S Ritmo de modismos|Cada frase se dice de corrido.|piece of cake, break the ice, call it a day`),
    adult: P(`Modismos en la oficina
ballpark figure|cifra aproximada;touch base|hablar brevemente;on the same page|de acuerdo;bite the bullet|hacer de tripas corazón;back to square one|volver a empezar;the elephant in the room|el tema que nadie menciona;think outside the box|pensar distinto;a long shot|poco probable
Let's touch base next week.|Hablemos la semana próxima.;Give me a ballpark figure.|Dame una cifra aproximada.;We're back to square one.|Volvimos al punto de partida.;It's a long shot, but let's try.|Es poco probable, pero probemos.
Ceo:Are we on the same page?|¿Estamos de acuerdo?;Nora:Not quite. There's an elephant in the room.|No del todo. Hay un tema que nadie menciona.;Ceo:The budget?|¿El presupuesto?;Nora:Exactly. We need to bite the bullet.|Exacto. Hay que enfrentarlo.
Q What is the elephant in the room?|The budget|A client|An animal
T Which idiom would you use at work?;Which idioms have Spanish versions?;Tell a story with three idioms.
W Correo con modismos|Escribí un correo relajado de trabajo.|Hi Tom, just touching base about the project. I can give you a ballpark figure next week. It's a long shot, but if we think outside the box, we might avoid going back to square one. Let's make sure we're on the same page. Cheers, Nora`),
  },
  {
    title: 'Leer y escribir como nativo',
    g: G(`style|Estilo y economía
Escribir bien es elegir qué sacar.
R Oraciones cortas para el impacto;Verbos antes que sustantivos: decide, no make a decision;Sacá adverbios vacíos: really, very;Variá el largo;Voz activa cuando se puede
E We decided to leave.|Decidimos irnos.;The storm destroyed the bridge.|La tormenta destruyó el puente.;Silence. Then a knock.|Silencio. Después, un golpe.
X We made the decision of leaving.|We decided to leave.|Más directo.;It is a fact that there are many who think so.|Many think so.|Sacá relleno.
M Best style: ___|She decided.|She took a decision about it.|A decision was taken by her.;Cut: "in order to" often becomes…|to|for|by;Best: ___|Prices rose.|There was a rise of prices.|Prices experienced an increase.
P "Due to the fact that" = ___.|because;"At this point in time" = ___.|now;"In the event that" = ___.|if
S Ritmo de lectura|Las oraciones cortas se leen con más peso.|It ended., She knew., Nobody spoke.`),
    adult: P(`Lectura literaria
prose|prosa;narrator|narrador;metaphor|metáfora;subtext|subtexto;foreshadowing|anticipación;unreliable|poco fiable;stream of consciousness|flujo de conciencia;imagery|imágenes
The novel relies on subtext.|La novela se apoya en el subtexto.;The narrator is unreliable.|El narrador es poco fiable.;The prose is spare and precise.|La prosa es sobria y precisa.;The imagery foreshadows his death.|Las imágenes anticipan su muerte.
Prof:What do you make of the narrator?|¿Qué opinás del narrador?;Dalia:He's unreliable; he hides his guilt.|Es poco fiable; oculta su culpa.;Prof:Where do you see that?|¿Dónde lo ves?;Dalia:In the subtext of the last chapter.|En el subtexto del último capítulo.
Q What does the narrator hide?|His guilt|His name|His age
T Discuss a novel in English.;What makes prose good?;Which author would you read in English?
W Microrrelato|Escribí un relato de pocas palabras.|She read the letter twice. Outside, the rain kept its slow, patient rhythm. Nobody had told her the truth, and now nobody needed to. She folded the page, put it in the fire, and watched her old life curl into ash.`),
  },
  {
    title: 'Dominio total',
    g: G(`mastery|Precisión a nivel C2
Las diferencias mínimas cambian el sentido.
R Artículos con abstractos: Life is short;Colocación: strong tea, heavy rain;Adjetivos: order de opinión a material;Preposiciones dependientes;Falsos amigos avanzados
E She's actually coming.|En realidad, viene.;They were eventually rescued.|Finalmente fueron rescatados.;It's a lovely old wooden table.|Es una linda mesa vieja de madera.
X I assisted to the meeting.|I attended the meeting.|Falso amigo: assist.;Actually, the president is Ana. (ahora)|Currently, the president is Ana.|Actually = en realidad.
M I ___ the conference.|attended|assisted|helped;He ___ arrived, after hours.|eventually|actually|possibly;A ___ table.|lovely old wooden|wooden old lovely|old lovely wooden
P ___ rain fell all night. (fuerte)|Heavy;We need to ___ a decision.|make/take;She is sensitive, not ___ (sensata).|sensible
S Falsos amigos|Practicá las dos palabras en contraste.|actually, eventually, sensible, sensitive`),
    adult: P(`Falsos amigos
actually|en realidad;eventually|finalmente;sensible|sensato;embarrassed|avergonzado;library|biblioteca;argument|discusión;assist|ayudar;attend|asistir
Eventually, they reached an agreement.|Finalmente llegaron a un acuerdo.;It was a sensible decision.|Fue una decisión sensata.;I was so embarrassed.|Me dio mucha vergüenza.;Who attended the meeting?|¿Quién asistió a la reunión?
Colega:Did you assist at the meeting?|¿Asististe a la reunión?;Inés:You mean attend. Assist means help.|Querés decir attend. Assist es ayudar.;Colega:Actually, I always get that wrong!|¡En realidad, siempre me equivoco!;Inés:We all do.|Todos.
Q What does assist mean?|Help|Attend|Sign
T Which false friend confused you most?;What do you still get wrong?;Explain three false friends in English.
W Tu camino|Escribí cómo llegaste hasta acá con el inglés.|When I began, I translated everything from Spanish, and false friends embarrassed me constantly. Eventually, I stopped translating and started thinking in English. Actually, the real change came when I attended a course abroad. Today I make fewer mistakes, and learning never really ends.`),
  },
]
