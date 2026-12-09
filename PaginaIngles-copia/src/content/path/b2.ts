/* B2: unidades 5 a 10 (las 1 a 4 están en routes/b2c2.ts). Los chicos usan el paquete adolescente. */
import { G, P, type PathUnit } from './builder'

export const b2: PathUnit[] = [
  {
    title: 'Hacer que otros lo hagan',
    g: G(`caus|Causativo: have / get something done
Cuando otra persona hace algo por vos.
R have + objeto + participio;get + objeto + participio (más informal);También para cosas malas: I had my phone stolen;get someone to do something
E I had my hair cut.|Me corté el pelo (en la peluquería).;We're having the house painted.|Nos están pintando la casa.;I got my brother to help me.|Hice que mi hermano me ayudara.
X I cut my hair at the hairdresser's.|I had my hair cut at the hairdresser's.|Otra persona lo hizo.;I had repaired my car.|I had my car repaired.|El objeto va en el medio.
M She had her bag ___.|stolen|stole|steal;We need to get the roof ___.|fixed|fix|fixing;I got him ___ me.|to help|help|helped
P I'm having my teeth ___ (check).|checked;He got his car ___ (wash).|washed;They had a pool ___ (build).|built
S Had y had got|La s de 's y el participio se oyen poco.|had it done, get it fixed, had them cleaned`),
    teen: P(`Cambios de look
hairdresser's|peluquería;pierced|perforado;dyed|teñido;tattoo|tatuaje;braces|brackets;screen|pantalla;repaired|reparado;stolen|robado
I had my nose pierced.|Me hice un piercing en la nariz.;I'm getting my hair dyed.|Me voy a teñir el pelo.;She had her phone stolen.|Le robaron el celular.;I need to get my screen repaired.|Tengo que arreglar la pantalla.
Rena:Your hair looks amazing!|¡Tu pelo está increíble!;Dolo:Thanks, I had it cut yesterday.|Gracias, me lo corté ayer.;Rena:Did you get it dyed too?|¿También te lo teñiste?;Dolo:Yes, my mum got a friend to do it.|Sí, mi mamá hizo que lo hiciera una amiga.
Q Who dyed Dolo's hair?|Her mum's friend|Her mum|Dolo herself
T What have you had done recently?;Would you get a tattoo?;What do you need to get repaired?
W Antes y después|Contá un cambio de look.|Last month I had my hair cut and dyed blue. My parents weren't happy, but I love it. I also had my ears pierced. Next year I'd like to get a small tattoo.`),
    adult: P(`Hogar y servicios
plumber|plomero;electrician|electricista;boiler|caldera;estimate|presupuesto;installed|instalado;serviced|service hecho;renovated|refaccionado;landlord|propietario
We're having the kitchen renovated.|Estamos reformando la cocina.;I need to get the boiler serviced.|Tengo que hacerle el service a la caldera.;We had solar panels installed.|Nos instalaron paneles solares.;I got the plumber to give me an estimate.|Hice que el plomero me pasara un presupuesto.
Abel:When are you having the flat painted?|¿Cuándo te pintan el departamento?;Reina:Next week, if the landlord agrees.|La semana que viene, si el propietario acepta.;Abel:Did you get an estimate?|¿Pediste presupuesto?;Reina:Yes, I had two people come round.|Sí, hice venir a dos personas.
Q What does Reina need?|The landlord's agreement|A new job|A plumber
T What have you had repaired recently?;What do you do yourself and what do you have done?;Describe a home problem you solved.
W Reclamo al propietario|Escribí al propietario por un arreglo.|Dear Mr Paz, the boiler has stopped working, so I need to get it serviced. Could you have it repaired this week? I have asked a plumber for an estimate and I will send it to you. Regards, Lucía`),
  },
  {
    title: 'Ojalá',
    g: G(`wish2|Wish, if only, I'd rather
Para deseos, arrepentimientos y preferencias.
R wish + pasado: quisiera que fuera distinto ahora;wish + had + participio: arrepentimiento del pasado;wish + would: queja sobre otro;I'd rather + verbo: preferencia;It's time + pasado
T Quiero decir|Forma;Ahora|I wish I knew.;Antes|I wish I had known.;Molestia|I wish you would stop.
E I wish I had more time.|Ojalá tuviera más tiempo.;If only I had listened!|¡Si hubiera escuchado!;I'd rather stay in tonight.|Prefiero quedarme hoy.
X I wish I have more money.|I wish I had more money.|Wish + pasado.;I wish I didn't said that.|I wish I hadn't said that.|Arrepentimiento: had + participio.
M I wish I ___ taller.|were|am|will be;If only I ___ him yesterday!|had called|called|call;I'd rather ___ at home.|stay|to stay|staying
P It's time we ___ (leave).|left;I wish you ___ (stop) doing that.|would stop;I wish I ___ (not / eat) so much.|hadn't eaten/had not eaten
S Wish y watch|/w/ se hace con los labios redondos.|wish, would, what, wonder`),
    teen: P(`Arrepentimientos
regret|arrepentirse;deleted|borré;posted|publiqué;admit|admitir;confess|confesar;peer pressure|presión de grupo;mature|maduro;learn a lesson|aprender la lección
I wish I hadn't posted that photo.|Ojalá no hubiera subido esa foto.;If only I had told the truth.|Si tan solo hubiera dicho la verdad.;I'd rather not talk about it.|Prefiero no hablar de eso.;I wish people would stop judging me.|Ojalá la gente dejara de juzgarme.
Jaz:Do you regret leaving the team?|¿Te arrepentís de dejar el equipo?;Beni:Sometimes. I wish I had stayed.|A veces. Ojalá me hubiera quedado.;Jaz:Why don't you go back?|¿Por qué no volvés?;Beni:I'd rather try something new.|Prefiero probar algo nuevo.
Q How does Beni feel?|He has some regrets.|He's angry with the coach.|He is very happy.
T What do you wish you could change?;What do you regret?;What would you rather do tonight?
W Carta a mí mismo|Contá qué harías diferente.|I wish I had studied harder last year. If only I hadn't spent so much time online! I'd rather not repeat the same mistake, so this year I'll be more mature and organised.`),
    adult: P(`Decisiones de vida
career path|camino profesional;settle down|asentarse;emigrate|emigrar;turn down|rechazar;regret|arrepentirse;opportunity|oportunidad;hindsight|mirada retrospectiva;work-life balance|equilibrio entre trabajo y vida
I wish I had taken that opportunity.|Ojalá hubiera aprovechado esa oportunidad.;If only I'd emigrated when I was young.|Si hubiera emigrado de joven.;I'd rather earn less and have more time.|Prefiero ganar menos y tener más tiempo.;It's time we thought about moving.|Ya es hora de pensar en mudarnos.
Carla:Do you ever regret turning down that job?|¿Alguna vez te arrepentís de rechazar ese trabajo?;Ian:In hindsight, I wish I'd accepted it.|Viéndolo ahora, ojalá hubiera aceptado.;Carla:But you have a better life now.|Pero ahora tenés mejor vida.;Ian:True. I'd rather have the time.|Es cierto. Prefiero tener tiempo.
Q What does Ian value more?|Time|Money|Status
T What opportunity do you wish you had taken?;Would you rather earn more or have more free time?;Is it time you changed something?
W Consejo a un joven|Contá algo que harías distinto.|If I could go back, I would study languages. I wish I hadn't turned down that scholarship. In hindsight, it was a great opportunity. I'd rather regret what I've done than what I haven't.`),
  },
  {
    title: 'Se dice que',
    g: G(`passadv|Pasiva avanzada
Para informar con distancia: noticias, informes, ensayos.
R It is said that…;He is believed to be…;Pasado: is thought to have left;Con modales: must be done;being + participio: I hate being told
E It is said that he left the country.|Se dice que dejó el país.;She is thought to be the best.|Se cree que es la mejor.;The bridge must be repaired.|Hay que reparar el puente.
X He is said that he is rich.|He is said to be rich.|He is said to + verbo.;It must to be done today.|It must be done today.|Must sin to.
M The thief is believed ___ abroad.|to have fled|fleeing|fled;Prices are expected ___.|to rise|rising|rise;I don't like ___ what to do.|being told|been told|to tell
P It ___ (report) that the prime minister resigned.|is reported/was reported;She is known ___ have three houses.|to;It has to ___ finished today.|be
S Formal y neutral|Ritmo parejo, sin énfasis personal.|It is thought, is said to, are believed`),
    teen: P(`Noticias y fake news
fake news|noticias falsas;source|fuente;headline|titular;claim|afirmación;share|compartir;viral|viral;fact-check|verificar;biased|parcial
It is said that the video is fake.|Se dice que el video es falso.;The claim has not been checked.|La afirmación no se verificó.;The rumour is believed to have started online.|Se cree que el rumor empezó en internet.;Sources should be checked.|Hay que revisar las fuentes.
Paz:Did you see the news about the singer?|¿Viste la noticia de la cantante?;Tin:She's said to have left the band.|Se dice que dejó la banda.;Paz:Is that true?|¿Es cierto?;Tin:It hasn't been confirmed. Check the source.|No se confirmó. Revisá la fuente.
Q What's the problem with the news?|It hasn't been confirmed.|It's old.|It's boring.
T How do you know if news is real?;Have you shared something fake?;Should platforms be made to check facts?
W Informe|Escribí una noticia con lenguaje impersonal.|A new school is to be built in our town. It is said that it will open next year. The project is believed to have cost a lot, but this has not been confirmed.`),
    adult: P(`Informes y resultados
survey|encuesta;report|informe;figures|cifras;expected|previsto;estimated|estimado;decline|caída;growth|crecimiento;findings|hallazgos
Sales are expected to rise by five percent.|Se prevé que las ventas suban un cinco por ciento.;It was reported that the deal had failed.|Se informó que el acuerdo había fallado.;The report must be sent by Friday.|El informe debe enviarse antes del viernes.;Growth is estimated to have slowed.|Se estima que el crecimiento se desaceleró.
Diana:What do the figures show?|¿Qué muestran las cifras?;Ramón:Sales are estimated to have fallen.|Se estima que las ventas cayeron.;Diana:Is it expected to continue?|¿Se prevé que siga?;Ramón:The market is thought to be recovering.|Se cree que el mercado se recupera.
Q How is the market now?|Thought to be recovering|Falling fast|Closed
T Summarise a report you've read.;What is expected to happen in your sector?;What do surveys say about work?
W Resumen ejecutivo|Resumí resultados en tono formal.|This report summarises the findings of our survey. Sales are estimated to have fallen by three percent. However, growth is expected to return next year. It is recommended that costs should be reviewed.`),
  },
  {
    title: 'Más información en menos palabras',
    g: G(`part|Oraciones de participio y relativos avanzados
Para unir ideas y escribir como en examen B2.
R Having finished, she left;Walking home, I saw him;Reducidas: the man sitting there;which para comentar toda la frase;whose, in which, most of whom
E Having finished the report, I went home.|Tras terminar el informe, me fui.;The woman sitting there is my boss.|La mujer sentada ahí es mi jefa.;He arrived late, which annoyed everyone.|Llegó tarde, lo que molestó a todos.
X Having finish the work, she left.|Having finished the work, she left.|Having + participio.;He passed, what surprised us.|He passed, which surprised us.|Comentario: which.
M ___ the news, she cried.|Hearing|Heard|To hearing;The man ___ next to you is my uncle.|standing|stands|stood;There were ten people, most of ___ were tired.|whom|who|which
P ___ eaten, we left. (haber)|Having;The book, ___ cover is red, is mine.|whose;She won, ___ was a surprise.|which
S Pausas en relativas|Comas = pausas.|my boss, who is new, / which was great,`),
    teen: P(`Contar una historia mejor
narrator|narrador;twist|giro;plot|trama;character|personaje;scene|escena;setting|ambientación;gripping|atrapante;villain|villano
Having lost everything, the hero returned home.|Tras perderlo todo, el héroe volvió a casa.;The girl wearing a mask is the villain.|La chica con máscara es la villana.;The ending, which nobody expected, was brilliant.|El final, que nadie esperaba, fue brillante.;It's a gripping story.|Es una historia atrapante.
Teacher:Your story is good. How can you improve it?|Tu historia es buena. ¿Cómo la mejorás?;Alex:I could join these sentences.|Podría unir estas oraciones.;Teacher:Right. Try starting with Having.|Bien. Probá empezar con Having.;Alex:Having escaped, she ran to the forest.|Tras escapar, corrió al bosque.
Q What does the teacher suggest?|Joining sentences|Adding a villain|Changing the ending
T What's the best twist you've seen?;Describe a great villain.;Tell a story with a surprise.
W Relato|Escribí el comienzo de una historia.|Having missed the last train, Eva started walking. The man following her was wearing a dark coat, which frightened her. Hearing a noise, she turned round. There was nobody there, but the street was suddenly silent.`),
    adult: P(`Currículum y logros
achievement|logro;responsible for|a cargo de;led|lideré;increased|aumenté;background|formación;skilled|calificado;team|equipo;experience|experiencia
Having worked in sales, I understand clients.|Después de trabajar en ventas, entiendo a los clientes.;I led a team of ten, most of whom were new.|Lideré un equipo de diez, la mayoría nuevos.;I increased sales, which led to a promotion.|Aumenté las ventas, lo que me dio un ascenso.;The person responsible for it is my manager.|La persona a cargo es mi gerente.
Hr:Tell me about your background.|Cuénteme su formación.;Rosa:Having studied marketing, I joined a small firm.|Después de estudiar marketing, entré en una firma chica.;Hr:What was your main achievement?|¿Cuál fue su mayor logro?;Rosa:I doubled our clients, which surprised everyone.|Dupliqué los clientes, lo que sorprendió a todos.
Q What did Rosa achieve?|She doubled the clients.|She became the CEO.|She moved abroad.
T What's your biggest achievement?;Describe your background.;Talk about a team you worked with.
W Carta de presentación|Escribí una carta breve con tus logros.|Having worked in customer service for six years, I am confident that I could do this job. I led a team of ten, most of whom had no experience, and we increased sales, which led to my promotion.`),
  },
  {
    title: 'Contraste y razón',
    g: G(`contrast|Conectores avanzados
Para escribir ensayos y hablar con precisión.
R despite / in spite of + sustantivo o ing;although + oración;however al inicio;whereas para comparar;due to + sustantivo;as a result, therefore;in order to, so as to
E Despite the rain, we went out.|A pesar de la lluvia, salimos.;However, there's a problem.|Sin embargo, hay un problema.;The flight was cancelled due to fog.|Se canceló el vuelo por la niebla.
X Despite it rained, we went.|Despite the rain, we went.|Despite + sustantivo.;Due to it was late, we left.|Because it was late, we left.|Due to + sustantivo.
M ___ being tired, she finished.|Despite|Although|However;I like tea, ___ my sister prefers coffee.|whereas|despite|because of;___ , it wasn't enough.|However|Despite|Due to
P We left early ___ order to arrive on time.|in;The game stopped ___ to the rain.|due;He was tired. ___, he went to work. (sin embargo)|However/Nevertheless
S Ritmo de ensayo|Pausa después del conector.|However, ... , Therefore, ... , As a result, ...`),
    teen: P(`Ensayos para el examen
essay|ensayo;paragraph|párrafo;introduction|introducción;conclusion|conclusión;furthermore|además;on the other hand|por otro lado;overall|en general;claim|afirmar
On the other hand, there are disadvantages.|Por otro lado, hay desventajas.;Furthermore, it saves time.|Además, ahorra tiempo.;Overall, I believe it's positive.|En general, creo que es positivo.;Despite the benefits, it's expensive.|A pesar de los beneficios, es caro.
Teacher:How do you plan an essay?|¿Cómo planificás un ensayo?;Sofi:An introduction, two paragraphs and a conclusion.|Introducción, dos párrafos y conclusión.;Teacher:What about linking words?|¿Y los conectores?;Sofi:However, furthermore and overall!|¡However, furthermore y overall!
Q How many body paragraphs does Sofi plan?|Two|One|Five
T Should students study a language abroad?;What are the pros and cons of social media?;How do you plan an essay?
W Ensayo|Escribí un ensayo breve.|Some people say that students should not use phones at school. Despite the risks, phones can be useful for learning. However, they can also distract us. Overall, I believe schools should allow them with clear rules.`),
    adult: P(`Debatir temas actuales
inflation|inflación;policy|política;impact|impacto;benefit|beneficio;drawback|desventaja;sustainable|sostenible;economy|economía;therefore|por lo tanto
Due to inflation, prices have risen sharply.|Por la inflación, los precios subieron mucho.;Despite the cost, the policy has benefits.|A pesar del costo, la medida tiene beneficios.;It's sustainable, whereas the old system wasn't.|Es sostenible, mientras que el sistema viejo no.;Therefore, we need to change.|Por lo tanto, debemos cambiar.
Lía:Why are people against the new policy?|¿Por qué se oponen a la nueva medida?;Ariel:Due to the cost, mainly.|Sobre todo por el costo.;Lía:Yet it has clear benefits.|Pero tiene claros beneficios.;Ariel:True. However, the impact isn't immediate.|Cierto. Sin embargo, el impacto no es inmediato.
Q What is the main reason for opposition?|The cost|Pollution|The law
T What are the drawbacks of remote work?;How does inflation affect you?;Is sustainable living realistic?
W Opinión|Escribí una columna corta.|Despite the cost, I believe public transport should be improved. It is cleaner and safer, whereas private cars cause pollution and traffic. Therefore, governments should invest in it, even if the benefits take time.`),
  },
  {
    title: 'Hablar del futuro con precisión',
    g: G(`futperf|Futuro perfecto y expresiones de futuro
Para decir qué estará terminado en un momento futuro.
R will have + participio;by + fecha;be about to: a punto de;be due to: previsto;will have been + ing: duración;this time next year
E By June, I'll have finished the course.|Para junio, voy a haber terminado el curso.;The train is about to leave.|El tren está por salir.;The report is due on Friday.|El informe vence el viernes.
X By 2030 I will finish my degree.|By 2030 I will have finished my degree.|Con by + fecha: will have.;I'm about leaving.|I'm about to leave.|About to + verbo.
M By six, we ___ dinner.|will have had|will have|have;She's ___ to start the exam.|about|due|going;Next month I'll have been working here ___ a year.|for|since|during
P The plane is ___ to land at nine. (previsto)|due;By then, they ___ (leave).|will have left;I'll ___ been living here for ten years.|have
S Will have|En habla rápida: /wɪləv/.|will have, she'll have, they'll have`),
    teen: P(`Metas y logros
goal|meta;deadline|fecha límite;degree|título;saved up|ahorrado;fluent|fluido;achieve|lograr;challenge|desafío;milestone|hito
By next summer I'll have saved up for the trip.|Para el verano voy a haber ahorrado para el viaje.;I'm about to finish my first novel.|Estoy por terminar mi primera novela.;By 25, I'll have got my degree.|A los 25 voy a estar recibido.;I want to be fluent by then.|Quiero ser fluido para entonces.
Noe:Where do you see yourself at twenty-five?|¿Dónde te ves a los veinticinco?;Mati:I'll have finished university by then.|Para entonces ya me habré recibido.;Noe:And after that?|¿Y después?;Mati:I'll have saved up to travel.|Habré ahorrado para viajar.
Q What will Mati do after university?|Travel|Get married|Start a band
T What will you have achieved by 25?;What are you about to do?;What's your biggest challenge?
W Mis metas|Contá lo que habrás logrado.|By the time I'm twenty-five, I'll have finished university and I'll have become fluent in English. I'm about to start saving money, because I'd like to live abroad for a year.`),
    adult: P(`Proyectos y plazos
milestone|hito;launch|lanzar;due|previsto;roadmap|hoja de ruta;completed|completado;stakeholder|interesado;on track|en camino;sign off|aprobar
By March, we'll have completed phase one.|Para marzo habremos completado la fase uno.;The product is due to launch in May.|El producto se lanza en mayo.;We're about to sign off the budget.|Estamos por aprobar el presupuesto.;We're on track to finish on time.|Vamos en camino de terminar a tiempo.
Gabi:Will the project be ready by May?|¿Estará listo para mayo?;Sergio:By then, we'll have tested everything.|Para entonces habremos probado todo.;Gabi:Are we on track?|¿Vamos bien?;Sergio:Yes, we're about to reach the next milestone.|Sí, estamos por llegar al próximo hito.
Q Is the project on track?|Yes, it is.|No, it's late.|It's cancelled.
T What will you have done by next year?;Describe a project and its deadlines.;What are you about to start?
W Actualización de proyecto|Enviá un estado de avance.|Dear all, we are on track to launch in May. By the end of March, we'll have completed phase one, and we're about to sign off the budget. I'll send the updated roadmap on Friday.`),
  },
]
