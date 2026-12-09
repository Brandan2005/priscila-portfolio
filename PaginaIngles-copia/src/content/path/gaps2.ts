/* Segunda tanda de temas del programa. */
import { G, P, type PathUnit } from './builder'

export const a2more: PathUnit[] = [
  {
    title: 'Make o do',
    g: G(`makedo|Make y do
Los dos se traducen hacer, pero van con palabras distintas.
R make: crear o producir: make a cake, make a mistake;do: tareas y actividades: do homework, do the dishes;make a decision, make a call, make money, make friends;do exercise, do your best, do business;do something, do nothing
T Make|Do;make a mistake|do homework;make a call|do the shopping;make dinner|do exercise;make plans|do your best
E I made a mistake.|Cometí un error.;Can you do me a favour?|¿Me hacés un favor?;She makes good money.|Gana bien.
X I did a mistake.|I made a mistake.|Error: make.;I have to make my homework.|I have to do my homework.|Tarea: do.
M Don't ___ so much noise!|make|do|have;I need to ___ the shopping.|do|make|take;Can I ___ a phone call?|make|do|say
P She always ___ her best. (presente)|does;We have to ___ a decision today.|make;I ___ a cake yesterday.|made
S Make y do|Make es diptongo: /meɪk/. Do es /duː/.|make a mistake, do your best, make friends`),
    adult: P(`Tareas de la casa y del trabajo
housework|tareas de la casa;laundry|ropa para lavar;bed|cama;mistake|error;decision|decisión;progress|progreso;favour|favor;business|negocios
I do the laundry on Sundays.|Lavo la ropa los domingos.;Did you make the bed?|¿Hiciste la cama?;We're making good progress.|Estamos avanzando bien.;We do business with Brazil.|Hacemos negocios con Brasil.
Rosa:Can you do me a favour?|¿Me hacés un favor?;Juan:Sure. What do you need?|Claro. ¿Qué necesitás?;Rosa:Can you make a call for me?|¿Podés hacer una llamada por mí?;Juan:No problem. I'll do it now.|No hay problema. La hago ahora.
Q What does Rosa need?|A phone call|Help with the laundry|Some money
T What housework do you do?;What's the biggest mistake you've made?;How do you make new friends?
W En casa|Contá qué tareas hacés en casa y cuáles no.|At home, I do the shopping and my husband makes dinner. We both do the laundry at the weekend. I always make the bed, but I hate doing the dishes. Sometimes I make plans with friends and do nothing at home.`),
  },
  {
    title: 'Los dos, ninguno',
    g: G(`both|Both, either, neither
Para hablar de dos personas o cosas.
R both: los dos, con verbo en plural;either: cualquiera de los dos;neither: ninguno de los dos;both… and;either… or;neither… nor
E Both my sisters live in Rosario.|Mis dos hermanas viven en Rosario.;You can use either door.|Podés usar cualquiera de las dos puertas.;Neither of them speaks English.|Ninguno de los dos habla inglés.
X Both of they are here.|Both of them are here.|Después de of: them.;Neither of them don't like it.|Neither of them likes it.|Neither ya es negativo.
M ___ my parents are teachers.|Both|Either|Neither;I don't like ___ of them.|either|neither|both;___ Ana nor Tom came.|Neither|Either|Both
P You can have either tea ___ coffee.|or;Both Sara ___ Luis work here.|and;Neither Ana ___ Tom called me.|nor
S Either|Se dice /ˈaɪðə/ o /ˈiːðə/; las dos valen.|either, neither, both`),
    adult: P(`Elegir entre dos
option|opción;choice|elección;prefer|preferir;similar|parecido;different|distinto;agree|estar de acuerdo;half|mitad;together|juntos
Both options are expensive.|Las dos opciones son caras.;I don't mind, either is fine.|No me importa, cualquiera está bien.;Neither hotel has a pool.|Ninguno de los hoteles tiene pileta.;We both prefer the beach.|Los dos preferimos la playa.
Ana:Do you want the red one or the blue one?|¿Querés la roja o la azul?;Pablo:Either is fine.|Cualquiera está bien.;Ana:Do both of them fit?|¿Te quedan las dos?;Pablo:No, neither of them fits!|¡No, ninguna me queda!
Q How many fit Pablo?|None|One|Both
T What do you and your best friend both like?;Do you prefer tea or coffee, or neither?;What choice was hard for you?
W Dos ciudades|Compará dos lugares con both y neither.|I have visited both Rosario and Córdoba. Both cities are friendly and neither is too expensive. I could live in either of them, but my family is in Rosario, so I prefer it.`),
  },
  {
    title: 'Pude y logré',
    g: G(`able|Be able to, could y manage to
Can solo existe en presente y could en pasado: para el resto va be able to.
R could: habilidad general en pasado;was able to o managed to: lo lograste una vez;will be able to: futuro;have been able to;Después de want: to be able to
E I could swim when I was five.|Sabía nadar a los cinco.;I'll be able to help you tomorrow.|Mañana voy a poder ayudarte.;We managed to finish on time.|Logramos terminar a tiempo.
X I will can help you.|I will be able to help you.|Can no va con will.;I want can speak English.|I want to be able to speak English.|Después de want: to be able to.
M Next year I ___ drive.|will be able to|will can|can to;She ___ read when she was four.|could|can|is able;We ___ to fix it in the end.|managed|could|can
P I haven't been ___ to call her.|able;He ___ to escape. (logró)|managed;Will you ___ able to come?|be
S Able|Suena /ˈeɪbl/.|be able to, able to help, I'll be able`),
    adult: P(`Lograrlo
fix|arreglar;solve|resolver;escape|escapar;reach|alcanzar;afford|poder pagar;succeed|tener éxito;attempt|intento;finally|por fin
I wasn't able to reach him.|No pude ubicarlo.;We managed to solve the problem.|Logramos resolver el problema.;I'll be able to afford it next year.|El año que viene voy a poder pagarlo.;She could speak three languages at ten.|A los diez hablaba tres idiomas.
Ines:Did you fix the printer?|¿Arreglaste la impresora?;Rui:Yes, I finally managed to fix it.|Sí, por fin logré arreglarla.;Ines:Will you be able to print today?|¿Vas a poder imprimir hoy?;Rui:Yes, after lunch.|Sí, después de almorzar.
Q What did Rui fix?|The printer|The phone|The car
T What could you do when you were a child?;What will you be able to do next year?;What have you managed to do this year?
W Un logro|Contá algo que lograste.|Last year I wasn't able to speak in meetings, but I practised every week. In the end, I managed to give a short talk in English. Next year, I hope I'll be able to work with clients.`),
  },
  {
    title: 'Aburrido o aburrida la cosa',
    g: G(`edinges|Adjetivos con -ed e -ing
-ed dice cómo te sentís; -ing, cómo es algo.
R bored / boring;tired / tiring;interested / interesting;excited / exciting;I'm bored: me aburro;It's boring: es aburrido;Con personas, -ing dice cómo son
T Cómo me siento|Cómo es;bored|boring;tired|tiring;confused|confusing;surprised|surprising
E I'm interested in art.|Me interesa el arte.;This job is tiring.|Este trabajo es agotador.;The news was surprising.|La noticia fue sorprendente.
X I am interesting in music.|I am interested in music.|Cómo te sentís: -ed.;The film was bored.|The film was boring.|Cómo es la película: -ing.
M I was very ___ by the news.|surprised|surprising|surprise;That class is so ___!|boring|bored|bore;She felt ___ after the trip.|tired|tiring|tire
P The instructions are ___ (confuse).|confusing;I'm ___ (excite) about the trip.|excited;It was an ___ (amaze) concert.|amazing
S La ed en adjetivos|Bored termina en /d/, tired en /d/, interested en /ɪd/.|bored, tired, interested`),
    adult: P(`Cómo me siento
annoyed|molesto;annoying|molesto (algo);worried|preocupado;worrying|preocupante;embarrassed|avergonzado;embarrassing|vergonzoso;disappointed|decepcionado;disappointing|decepcionante
I'm worried about the exam.|Estoy preocupado por el examen.;The results were disappointing.|Los resultados fueron decepcionantes.;It was so embarrassing!|¡Fue muy vergonzoso!;That noise is really annoying.|Ese ruido es muy molesto.
Mara:How was the meeting?|¿Cómo estuvo la reunión?;Teo:Boring. I was so bored.|Aburrida. Me aburrí mucho.;Mara:And the results?|¿Y los resultados?;Teo:Disappointing. Everyone was worried.|Decepcionantes. Todos estaban preocupados.
Q How did people feel?|Worried|Excited|Surprised
T What makes you annoyed?;What's the most embarrassing thing that has happened to you?;What are you interested in?
W Un mal día|Contá un día que salió mal.|Yesterday was a tiring day. The meeting was boring and I was worried about a client. My boss was disappointed with the results, which was embarrassing. When I got home, I felt exhausted, but a good film made me feel relaxed.`),
  },
]

export const b1more: PathUnit[] = [
  {
    title: 'Quién hizo qué',
    g: G(`subjq|Preguntas de sujeto y de objeto
Si preguntás por quién hace la acción, no va do.
R Sujeto: Who called you?;Objeto: Who did you call?;What happened? sin did;Which y how many funcionan igual;Con preposición al final: Who are you talking to?
E Who wrote this book?|¿Quién escribió este libro?;What happened?|¿Qué pasó?;Who did you see?|¿A quién viste?
X Who did call you?|Who called you?|Pregunta de sujeto: sin did.;What did happen?|What happened?|Sin did.
M Who ___ the window?|broke|did break|did broke;Who ___ you meet?|did|are|have;What ___ yesterday?|happened|did happen|was happen
P Who ___ you waiting for?|are;How many people ___ to the party? (vinieron)|came;What are you looking ___?|at/for
S Preposición al final|No se acentúa: Who for?|Who are you with?, What is it for?, Where are you from?`),
    adult: P(`Averiguar qué pasó
witness|testigo;responsible|responsable;blame|culpar;find out|averiguar;report|informar;incident|incidente;statement|declaración;damage|daño
Who is responsible for this?|¿Quién es responsable de esto?;What caused the damage?|¿Qué causó el daño?;Who did you report it to?|¿A quién se lo informaste?;Who told you that?|¿Quién te dijo eso?
Boss:What happened to the delivery?|¿Qué pasó con la entrega?;Sol:The truck broke down.|Se rompió el camión.;Boss:Who did you speak to?|¿Con quién hablaste?;Sol:I spoke to the driver.|Hablé con el chofer.
Q Who did Sol speak to?|The driver|The client|The boss
T Who taught you English first?;What happened in your last holiday?;Who do you talk to when you have a problem?
W Un incidente|Contá un problema: qué pasó y quién hizo qué.|Something strange happened at work last week. Somebody left the door open, and nobody knows who did it. My manager asked who had the keys and who she should call. In the end, the guard found out what had happened.`),
  },
  {
    title: 'Antes, después, hasta',
    g: G(`timecl|Oraciones de tiempo
Después de when, before, after, until y as soon as va presente, aunque se hable de futuro.
R as soon as: apenas;until: hasta que;before / after + ing;while: mientras;by the time: para cuando;No va will después de estas palabras
E I'll call you as soon as I arrive.|Te llamo apenas llegue.;Wait here until I come back.|Esperá acá hasta que vuelva.;After finishing work, I went home.|Después de terminar de trabajar, me fui a casa.
X I'll wait until you will come.|I'll wait until you come.|Después de until, presente.;Before go out, close the door.|Before going out, close the door.|Before + ing.
M I'll text you when I ___ home.|get|will get|got;We'll stay ___ it stops raining.|until|during|by;___ having lunch, we went for a walk.|After|During|While to
P She'll call as soon as she ___ (land).|lands;Don't leave before ___ (say) goodbye.|saying;By the time you ___ (arrive), I'll be gone.|arrive
S Conectores de tiempo|Acento en la palabra clave.|as SOON as, unTIL, beFORE`),
    adult: P(`Organizar un viaje
pack|hacer la valija;check out|dejar el hotel;land|aterrizar;taxi rank|parada de taxis;on arrival|al llegar;confirm|confirmar;boarding|embarque;delay|demora
I'll call you as soon as I land.|Te llamo apenas aterrice.;Pack your bag before going to bed.|Armá tu valija antes de acostarte.;We can't leave until the taxi arrives.|No podemos irnos hasta que llegue el taxi.;By the time we get there, it'll be dark.|Para cuando lleguemos, va a ser de noche.
Mel:When will you call?|¿Cuándo vas a llamar?;Gus:As soon as I get to the hotel.|Apenas llegue al hotel.;Mel:Don't forget your passport before leaving.|No te olvides el pasaporte antes de salir.;Gus:I won't. I'll check it when I pack.|No. Lo reviso cuando arme la valija.
Q When will Gus call?|When he gets to the hotel|Before leaving|Tomorrow
T What will you do as soon as you get home?;What do you do before going to bed?;What are you waiting for until you start something new?
W Instrucciones|Dale instrucciones a alguien que cuida tu casa.|Before leaving, please lock the door. Water the plants as soon as you arrive, and don't turn off the heating until the house is warm. When you finish, send me a message. I'll call you after I land.`),
  },
  {
    title: 'Todos, cada uno',
    g: G(`every|All, every, each, no one
Palabras para hablar de grupos.
R every + singular: Every student has a book;each: cada uno por separado;all + plural: All students;everyone, everything con verbo singular;no one, nothing, nowhere con verbo afirmativo;none of + plural
E Everyone is here.|Están todos.;Each room has a TV.|Cada habitación tiene tele.;Nobody knows.|Nadie sabe.
X Everybody are happy.|Everybody is happy.|Singular.;Nobody doesn't know.|Nobody knows.|Un solo negativo.
M ___ student has a card.|Every|All|Some;___ of them came.|None|No|Nobody;Everything ___ ready.|is|are|be
P I didn't see ___. (nadie)|anybody/anyone;There's ___ to eat. (nada)|nothing;___ of the rooms has a desk. (cada una)|Each
S Everyone|Tres sílabas: /ˈevriwʌn/.|everyone, everything, everywhere`),
    adult: P(`El equipo
everyone|todos;anywhere|en cualquier lado;nowhere|en ningún lado;someone|alguien;staff|personal;member|miembro;whole|entero;entire|todo
Everyone in the team agrees.|Todos en el equipo están de acuerdo.;Nobody told me.|Nadie me avisó.;Each member has a task.|Cada miembro tiene una tarea.;I can't find it anywhere.|No lo encuentro por ningún lado.
Hugo:Has everyone arrived?|¿Llegaron todos?;Vera:Nobody from sales is here.|No hay nadie de ventas.;Hugo:Did someone tell them?|¿Alguien les avisó?;Vera:I told each of them.|Se lo dije a cada uno.
Q Who is missing?|People from sales|Everyone|Vera
T Does everyone in your family speak English?;Is there anywhere you want to live?;Is there someone who inspires you?
W Mi equipo|Describí un grupo al que pertenecés.|In my team, everyone has a clear job and each person helps the others. Nobody works alone. Every Monday we have a short meeting, and if someone has a problem, everybody listens. None of us wants to leave.`),
  },
]

export const b2more: PathUnit[] = [
  {
    title: 'Los mil usos de get',
    g: G(`get|Get y sus significados
Get es uno de los verbos más usados y cambia según lo que venga.
R get + objeto: conseguir, recibir;get + lugar: llegar;get + adjetivo: ponerse;get + participio: pasiva informal;get used to: acostumbrarse;get on with: llevarse bien
T Uso|Ejemplo;conseguir|get a job;llegar|get home;ponerse|get angry;pasiva|get hired
E I got a new job.|Conseguí trabajo nuevo.;It's getting late.|Se hace tarde.;He got fired.|Lo despidieron.
X I'm getting used to work here.|I'm getting used to working here.|To es preposición: -ing.;I got to home late.|I got home late.|Get home sin to.
M What time did you ___ home?|get|arrive|reach to;It's ___ dark.|getting|doing|making;I can't ___ used to this weather.|get|take|do
P She got ___ (fire) last week.|fired;Do you get ___ with your boss?|on/along;It took me a year to get used to ___ (drive) here.|driving
S Got y get|La t final casi no se suelta.|got it, get up, get on`),
    adult: P(`Vida laboral
promoted|ascendido;fired|despedido;hired|contratado;paid|pagado;stuck|atascado;rid of|deshacerse de;touch|contacto;ahead|adelante
She got promoted last year.|La ascendieron el año pasado.;I got stuck in traffic.|Me quedé atascado en el tránsito.;I'll get in touch next week.|Te contacto la semana que viene.;We need to get rid of these files.|Hay que deshacerse de estos archivos.
Laura:How did you get the job?|¿Cómo conseguiste el trabajo?;Omar:I got in touch with an old colleague.|Contacté a un excolega.;Laura:Are you getting used to it?|¿Te estás acostumbrando?;Omar:Yes, and I get on well with the team.|Sí, y me llevo bien con el equipo.
Q How did Omar get the job?|Through an old colleague|Through an advert|From his brother
T How did you get your first job?;What did it take you long to get used to?;What do you want to get rid of?
W Mi primer trabajo|Contá cómo conseguiste un trabajo.|I got my first job through a friend who got in touch with me. It took me months to get used to getting up early, but I got on well with my colleagues. A year later, I got promoted.`),
  },
  {
    title: 'Formar palabras',
    g: G(`wordform|Formación de palabras
Con prefijos y sufijos multiplicás tu vocabulario. Es un clásico de los exámenes.
R -tion, -ment, -ness forman sustantivos;-ful, -less, -able, -ous forman adjetivos;-ly forma adverbios;un-, in-, im-, dis- dan lo contrario;re- repite;over- y under- exceso y falta
T Palabra|Familia;decide|decision, decisive;care|careful, careless, carefully;able|ability, unable, enable;succeed|success, successful
E He made an important decision.|Tomó una decisión importante.;That was careless.|Fue un descuido.;It's impossible.|Es imposible.
X It was a very success event.|It was a very successful event.|Antes del sustantivo: adjetivo.;She is very unpatient.|She is very impatient.|Prefijo im-.
M His ___ surprised us.|decision|decide|decisive;Be ___ with that glass.|careful|care|carefully;That's ___.|impossible|unpossible|inpossible
P It's a great ___ (achieve).|achievement;She spoke ___ (confident).|confidently;Their ___ (happy) was obvious.|happiness
S Acento que se mueve|Cambia con el sufijo.|PHOtograph, phoTOgraphy, photoGRAPHic`),
    adult: P(`Palabras de la oficina
efficiency|eficiencia;reliable|confiable;unemployment|desempleo;development|desarrollo;productive|productivo;responsibility|responsabilidad;improvement|mejora;disagreement|desacuerdo
Unemployment is falling.|El desempleo está bajando.;We've seen a clear improvement.|Vimos una mejora clara.;She has a lot of responsibility.|Tiene mucha responsabilidad.;There was a disagreement about the budget.|Hubo un desacuerdo por el presupuesto.
Ana:Why was the meeting so unproductive?|¿Por qué fue tan improductiva la reunión?;Leo:There was a disagreement about the plan.|Hubo un desacuerdo por el plan.;Ana:Was there any improvement?|¿Hubo alguna mejora?;Leo:A small one. It's a slow development.|Una chica. Es un desarrollo lento.
Q What was the disagreement about?|The plan|The salary|The office
T What improvement would you like at work?;What makes someone reliable?;What responsibility do you have?
W Informe breve|Escribí sobre mejoras en tu trabajo.|Our team has shown a clear improvement this year. Productivity has grown, and there is less disagreement in meetings. However, unemployment in the sector remains a concern, so reliable staff and continuous development are essential.`),
  },
]

export const c1more: PathUnit[] = [
  {
    title: 'Verbos con preposición',
    g: G(`dependent|Preposiciones dependientes
A este nivel se nota si la preposición sale natural.
R depend on, rely on, insist on;apply for, account for, cater for;object to, adapt to, contribute to;refrain from, benefit from;comply with, cope with;Después de preposición: -ing
E It depends on the weather.|Depende del clima.;She insisted on paying.|Insistió en pagar.;We must comply with the law.|Debemos cumplir la ley.
X It depends of the weather.|It depends on the weather.|Depend on.;I'm looking forward to hear from you.|I'm looking forward to hearing from you.|To es preposición.
M Children benefit ___ reading.|from|of|by;She objected ___ the plan.|to|at|for;We can't account ___ the loss.|for|to|of
P He insisted ___ seeing the manager.|on;Please refrain ___ smoking.|from;It's hard to cope ___ stress.|with
S Preposiciones débiles|Suenan muy cortas.|depend on, rely on, cope with`),
    adult: P(`Lenguaje profesional
stem from|provenir de;result in|dar como resultado;attribute to|atribuir a;consist of|consistir en;succeed in|lograr;abide by|acatar;engage in|participar en;subject to|sujeto a
The crisis stemmed from poor planning.|La crisis provino de la mala planificación.;The merger resulted in job losses.|La fusión dio como resultado pérdidas de empleo.;All offers are subject to approval.|Todas las ofertas están sujetas a aprobación.;We attribute this to market changes.|Lo atribuimos a cambios del mercado.
Nadia:What did the delay stem from?|¿De qué provino la demora?;Ciro:It can be attributed to a supplier problem.|Se puede atribuir a un problema de un proveedor.;Nadia:Did it result in any losses?|¿Dio lugar a pérdidas?;Ciro:Minor ones, subject to confirmation.|Menores, sujetas a confirmación.
Q What caused the delay?|A supplier problem|The weather|A strike
T What do your results depend on?;What can a company's success be attributed to?;What did your last big problem stem from?
W Análisis|Explicá causas y consecuencias de un problema.|The decline in sales stemmed from poor communication with customers. This resulted in fewer renewals, which can largely be attributed to slow responses. We should engage in regular reviews and abide by clear standards, subject to the director's approval.`),
  },
]

export const c2more: PathUnit[] = [
  {
    title: 'Phrasal verbs avanzados',
    g: G(`phrasalc2|Phrasal verbs de nivel alto
Muchos tienen varios sentidos y aparecen en prensa y en charlas.
R bring about: provocar;come across: dar con, parecer;carry on: continuar;put forward: proponer;rule out: descartar;live up to: estar a la altura;Algunos no se separan
E The reform brought about major changes.|La reforma provocó grandes cambios.;He came across as arrogant.|Pareció arrogante.;We can't rule it out.|No podemos descartarlo.
X We can't rule out it.|We can't rule it out.|El pronombre va en el medio.;She came across arrogant.|She came across as arrogant.|Come across as.
M The film didn't live up ___ expectations.|to|with|for;She put ___ a proposal.|forward|across|off;What brought ___ the change?|about|off|in
P They ruled ___ any possibility of a deal.|out;He comes ___ as very confident.|across;Carry ___ with your work.|on
S Ritmo de phrasal verbs|Acento en la partícula.|bring aBOUT, rule OUT, put FORward`),
    adult: P(`Prensa y análisis
back down|ceder;fall through|caerse (un plan);play down|restar importancia;step down|renunciar;stand out|destacarse;sort out|resolver;weigh up|sopesar;wind up|terminar
The minister stepped down last night.|El ministro renunció anoche.;The deal fell through.|El acuerdo se cayó.;He tried to play down the crisis.|Intentó restarle importancia a la crisis.;We need to weigh up the options.|Tenemos que sopesar las opciones.
Sara:Did the merger go ahead?|¿Avanzó la fusión?;Iván:No, it fell through at the last minute.|No, se cayó en el último momento.;Sara:Did the CEO back down?|¿Cedió el director?;Iván:He played it down, then stepped down.|Le restó importancia y después renunció.
Q What happened to the CEO?|He stepped down.|He was promoted.|He bought the firm.
T Tell me about a plan that fell through.;What helps you stand out?;How do you weigh up a big decision?
W Noticia|Escribí una noticia breve de economía.|The long-awaited merger fell through last night, bringing about the resignation of the chief executive, who had tried to play down the crisis. Analysts are weighing up the consequences, and few rule out further changes at the top.`),
  },
]
