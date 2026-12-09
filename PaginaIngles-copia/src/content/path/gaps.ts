/* Temas que faltaban en el programa. Se suman al final de cada nivel. */
import { G, P, type PathUnit } from './builder'

export const a2gaps: PathUnit[] = [
  {
    title: 'Verdades y horarios',
    g: G(`zero|Zero conditional y futuro con presente
If + presente, presente para lo que siempre pasa. El presente también habla de futuro.
R Zero: If you heat ice, it melts;When = if en verdades generales;Present continuous: planes con fecha;Present simple: horarios fijos;Después de when y if no va will
E If you don't sleep, you feel tired.|Si no dormís, te sentís cansado.;I'm meeting Ana on Friday.|El viernes me veo con Ana.;The train leaves at nine.|El tren sale a las nueve.
X If it rains, the street will always get wet.|If it rains, the street always gets wet.|Verdad general: presente.;I meet Ana on Friday, we arranged it.|I'm meeting Ana on Friday, we arranged it.|Plan acordado: present continuous.
M If you heat water, it ___.|boils|will boiled|boiling;The bus ___ at eight tomorrow.|leaves|is leave|left;I ___ the dentist on Monday.|'m seeing|see to|saw
P If you mix red and white, you ___ pink.|get;The film ___ at seven tonight.|starts;We ___ dinner with Tom on Sunday.|are having/'re having
S Horarios|Marcá la hora con claridad.|at nine, at half past six, on Friday`),
    adult: P(`Agenda de la semana
timetable|horario;appointment|turno;arrange|acordar;departure|salida;arrival|llegada;boil|hervir;melt|derretirse;usually|normalmente
The train leaves at nine.|El tren sale a las nueve.;I'm seeing the doctor on Tuesday.|El martes veo al médico.;If you press this button, the light goes on.|Si apretás este botón, se prende la luz.;When I drink coffee at night, I can't sleep.|Cuando tomo café de noche, no puedo dormir.
Ana:What are you doing on Friday?|¿Qué hacés el viernes?;Leo:I'm having lunch with my sister.|Almuerzo con mi hermana.;Ana:What time does your train leave?|¿A qué hora sale tu tren?;Leo:It leaves at ten.|Sale a las diez.
Q When does Leo's train leave?|At ten|At nine|At noon
T What are you doing this weekend?;What happens if you don't sleep enough?;What time does your first class or job start?
W Mi semana|Contá tus planes y un horario fijo.|I'm seeing my doctor on Tuesday and I'm having dinner with friends on Friday. My English class starts at seven. If I finish work late, I take a taxi. I always feel better when I sleep well.`),
  },
  {
    title: 'Mío, tuyo y yo mismo',
    g: G(`possess|Pronombres posesivos y reflexivos
Mine reemplaza a my + sustantivo. Myself indica que la acción vuelve a la persona.
R mine, yours, his, hers, ours, theirs;No llevan sustantivo: It's mine;myself, yourself, himself, herself, ourselves, themselves;by myself = solo;each other = entre sí
T Adjetivo|Pronombre|Reflexivo;my|mine|myself;your|yours|yourself;her|hers|herself;our|ours|ourselves;their|theirs|themselves
E This phone is mine.|Este celular es mío.;I did it myself.|Lo hice yo mismo.;They help each other.|Se ayudan entre sí.
X This is my.|This is mine.|Sin sustantivo: mine.;She hurt herself and she cried herself.|She hurt herself and she cried.|Cry no lleva reflexivo.
M Is this pen ___?|yours|your|you;We painted the room ___.|ourselves|ours|us;That car is ___.|theirs|their|them
P I cut ___ with a knife.|myself;The red bag is ___. (ella)|hers;Enjoy ___ at the party! (vos)|yourself
S Terminación -self|Acento al final: myself.|myself, yourself, herself`),
    adult: P(`En casa y en el trabajo
belong|pertenecer;borrow|pedir prestado;lend|prestar;share|compartir;himself|él mismo;herself|ella misma;each other|mutuamente;own|propio
Is this coat yours?|¿Este abrigo es tuyo?;That one is mine.|Ese es mío.;She taught herself English.|Aprendió inglés sola.;We help each other at work.|Nos ayudamos en el trabajo.
Eva:Whose umbrella is this? Is it yours?|¿De quién es este paraguas? ¿Es tuyo?;Raúl:No, mine is black.|No, el mío es negro.;Eva:Maybe it's hers.|Quizás sea de ella.;Raúl:Ask her yourself!|¡Preguntale vos!
Q What colour is Raúl's umbrella?|Black|Red|Blue
T What did you teach yourself?;What's yours in your house?;Do you share things with your colleagues?
W Aprendí solo|Contá algo que aprendiste por tu cuenta.|I taught myself to cook when I moved to my own flat. My sister helped me at first, but the recipes are mine now. We often cook for each other at the weekend.`),
  },
]

export const b1gaps: PathUnit[] = [
  {
    title: 'Hace rato que',
    g: G(`ppc|Present perfect continuous
have / has been + ing para algo que empezó antes y sigue, o que acaba de terminar y se nota.
R I have been working;How long have you been…?;for y since;Simple = resultado: I've written two emails;Continuo = duración: I've been writing all day;Verbos de estado no van en continuo: know, like
T Simple|Continuo;I've read 50 pages.|I've been reading all morning.;She has called twice.|She has been calling all day.
E I've been waiting for an hour.|Hace una hora que espero.;It has been raining all day.|Llovió todo el día.;How long have you been learning English?|¿Hace cuánto estudiás inglés?
X I am waiting here for an hour.|I have been waiting here for an hour.|Empezó antes y sigue.;I've been knowing her for years.|I've known her for years.|Know no va en continuo.
M She's tired because she ___ all day.|has been working|is working|worked;How long ___ here?|have you been living|are you living|do you live;I ___ him since 2015.|have known|have been knowing|know
P We have ___ waiting for twenty minutes.|been;It's been ___ (rain) since morning.|raining;How long have you ___ (study) English?|been studying
S Been débil|Suena /bɪn/.|I've been, she's been, they've been`),
    adult: P(`Desde cuándo
recently|últimamente;lately|últimamente;waiting room|sala de espera;queue|fila;exhausted|agotado;working on|trabajando en;how long|cuánto tiempo;so far|hasta ahora
I've been working on this report all week.|Estuve toda la semana con este informe.;How long have you been waiting?|¿Hace cuánto esperás?;She's been feeling ill lately.|Últimamente se siente mal.;We've been living here since 2019.|Vivimos acá desde 2019.
Doctor:How long have you been feeling like this?|¿Hace cuánto te sentís así?;Juan:I've been having headaches for two weeks.|Hace dos semanas que tengo dolores de cabeza.;Doctor:Have you been sleeping well?|¿Estás durmiendo bien?;Juan:Not really, I've been working late.|No mucho, trabajo hasta tarde.
Q Why isn't Juan sleeping well?|He's been working late.|He's on holiday.|He has a new baby.
T How long have you been learning English?;What have you been doing lately?;What have you been working on this month?
W Últimamente|Contá qué estuviste haciendo este mes.|I've been studying English for two years, and lately I've been practising every day. I've also been working on a new project, so I've been feeling tired. So far, I've finished half of it.`),
  },
  {
    title: 'A, an, the o nada',
    g: G(`articles|Artículos
El español y el inglés no los usan igual.
R a / an: primera mención o uno cualquiera;the: algo ya conocido o único;Sin artículo: plurales y abstractos en general: Dogs are friendly;Life is short;No llevan the: países, comidas, idiomas;Sí llevan: the UK, the USA, the sun
E I saw a dog. The dog was small.|Vi un perro. El perro era chico.;Life is beautiful.|La vida es hermosa.;I love music.|Me encanta la música.
X The life is short.|Life is short.|En general, sin the.;She is doctor.|She is a doctor.|Profesiones llevan a o an.
M ___ sun is very hot.|The|A|An;I like ___ coffee.|-|the|a;He's ___ engineer.|an|a|the
P She plays ___ piano.|the;I went to ___ bed early. (nada)|-;Can you open ___ window, please?|the
S The con vocal|Antes de vocal suena /ði/.|the apple, the end, the sun`),
    adult: P(`Generalizar
in general|en general;society|sociedad;nature|naturaleza;health|salud;people|gente;the rich|los ricos;money|dinero;education|educación
Money doesn't buy happiness.|El dinero no compra la felicidad.;Education is important.|La educación es importante.;The education I had was excellent.|La educación que tuve fue excelente.;People are friendly here.|La gente es amable acá.
Ana:Do you think money is important?|¿Creés que el dinero es importante?;Leo:Yes, but health is more important.|Sí, pero la salud es más importante.;Ana:And the money you earn?|¿Y el dinero que ganás?;Leo:The money I earn pays the bills.|El que gano paga las cuentas.
Q What is more important for Leo?|Health|Money|Work
T What is most important in life?;Do people in your city read a lot?;Is education expensive in your country?
W Qué importa|Escribí qué es importante para vos.|Health and family are the most important things in life. Money is useful, but it doesn't buy happiness. The people I love give me energy, and the time I spend with them is the best part of my day.`),
  },
]

export const b2gaps: PathUnit[] = [
  {
    title: 'Había estado haciendo',
    g: G(`papc|Past perfect continuous
had been + ing cuenta la duración de algo antes de otro momento del pasado.
R She had been working for hours;Se usa con for y since;Explica una causa pasada: He was tired because he had been running;Past perfect simple: resultado terminado;No con verbos de estado
E I had been waiting for an hour when she arrived.|Hacía una hora que esperaba cuando llegó.;Her eyes were red because she had been crying.|Tenía los ojos rojos porque había estado llorando.;How long had you been living there?|¿Hacía cuánto vivías ahí?
X I was waiting for two hours when he came.|I had been waiting for two hours when he came.|Duración antes de otro pasado.;She had been knowing him for years.|She had known him for years.|Know no va en continuo.
M They were wet because they ___ in the rain.|had been walking|have been walking|walk;He was tired: he ___ all night.|had been driving|has driven|drives;How long ___ there before you moved?|had you been living|have you lived|did you living
P She had ___ working there for ten years.|been;I had been ___ (wait) for ages.|waiting;He ___ been sleeping when it happened.|had
S Had been|Suena /əd bɪn/, muy unido.|I'd been, she'd been, they'd been`),
    adult: P(`Antes de que pasara
exhausted|agotado;sweating|transpirando;long-term|a largo plazo;resign|renunciar;burnout|agotamiento;overtime|horas extra;previously|anteriormente;eventually|finalmente
She had been working overtime for months.|Hacía meses que hacía horas extra.;He had been planning to resign.|Venía planeando renunciar.;I'd been feeling exhausted for weeks.|Hacía semanas que estaba agotado.;Eventually, she left the company.|Finalmente dejó la empresa.
Laura:Why did you leave your last job?|¿Por qué dejaste tu último trabajo?;Hugo:I'd been working twelve hours a day for a year.|Hacía un año que trabajaba doce horas por día.;Laura:Had you been thinking about it?|¿Lo venías pensando?;Hugo:Yes, for a long time.|Sí, hacía mucho.
Q Why did Hugo leave?|He had been working too much.|He moved abroad.|He was fired.
T What had you been doing before your current job?;Tell me about a time you were exhausted. Why?;What had you been studying before English?
W Un cambio|Contá qué venía pasando antes de un cambio importante.|By the time I changed jobs, I had been working in the same office for eight years. I had been feeling bored for months, and I had been looking for something new. Eventually, a friend offered me a position.`),
  },
  {
    title: 'Contar lo que preguntaron',
    g: G(`reported2|Reported questions y órdenes
Las preguntas indirectas pierden el orden de pregunta. Las órdenes usan to.
R He asked where I lived;Sí o no: asked if / whether;Órdenes: told me to wait;Negativo: told me not to go;Verbos: suggest, advise, warn, refuse;El tiempo retrocede: is, was
E She asked if I was ready.|Me preguntó si estaba lista.;He told me not to worry.|Me dijo que no me preocupara.;They advised us to leave.|Nos aconsejaron irnos.
X She asked me where did I live.|She asked me where I lived.|Orden de afirmación.;He told me don't go.|He told me not to go.|Orden negativa: not to.
M He asked me ___.|how old I was|how old was I|how old am I;She told us ___ early.|to arrive|arrive|arriving;I asked ___ he was coming.|if|that|what
P The doctor advised me ___ rest.|to;She asked me ___ I liked it. (si)|if/whether;They told him ___ to smoke.|not
S Reporting verbs|Acento en la segunda sílaba de advise, suggest.|advise, suggest, refuse, explain`),
    adult: P(`Lo que dijo el jefe
advise|aconsejar;warn|advertir;refuse|negarse;promise|prometer;admit|admitir;deny|negar;remind|recordar;insist|insistir
My boss asked if I could work on Saturday.|Mi jefe me preguntó si podía trabajar el sábado.;She warned me not to be late.|Me advirtió que no llegara tarde.;He refused to sign the contract.|Se negó a firmar el contrato.;They reminded us to send the report.|Nos recordaron mandar el informe.
Teo:What did the manager want?|¿Qué quería el gerente?;Mar:She asked why the report was late.|Me preguntó por qué se atrasó el informe.;Teo:And what did you say?|¿Y qué dijiste?;Mar:I promised to finish it today.|Prometí terminarlo hoy.
Q What did Mar promise?|To finish the report|To work on Saturday|To call a client
T Report a conversation you had this week.;What advice did someone give you?;What did your teacher tell you to do?
W Una reunión|Contá lo que se dijo en una reunión.|In yesterday's meeting, my manager asked why sales were falling. She told us to call every client and warned us not to promise discounts. I suggested changing the price, but she refused.`),
  },
]

export const c1gaps: PathUnit[] = [
  {
    title: 'Todos los tiempos en juego',
    g: G(`tensesmix|Condicionales mixtos y tiempos en contraste
A este nivel se elige el tiempo por el matiz, no por la regla.
R Mixto: If I had studied, I would be a doctor now;Mixto inverso: If I were richer, I would have bought it;Perfecto continuo futuro: By June I'll have been working here for ten years;Presente histórico en relatos;Pasado para distancia: I was wondering
E If I hadn't moved, I wouldn't speak English now.|Si no me hubiera mudado, hoy no hablaría inglés.;If she weren't so shy, she would have said something.|Si no fuera tan tímida, habría dicho algo.;By May I'll have been living here for a decade.|Para mayo llevaré una década viviendo acá.
X If I would have known, I would come.|If I had known, I would have come.|Después de if no va would.;By June I will work here for ten years.|By June I will have been working here for ten years.|Duración hasta el futuro.
M If she ___ harder, she'd be a manager now.|had worked|would work|works;By 2030 they ___ here for twenty years.|will have been living|are living|live;If I weren't afraid of heights, I ___ the climb.|would have done|will do|did
P If you had listened, we ___ be lost now.|wouldn't/would not;I was ___ if you could help me.|wondering;By Friday I'll have ___ working on this for a month.|been
S Contracciones complejas|Practicá would've y she'd've.|would've, wouldn't've, she'd have`),
    adult: P(`Decisiones que marcaron
turning point|punto de quiebre;in retrospect|en retrospectiva;had it not been for|de no ser por;shape|moldear;regret|lamentar;legacy|legado;trajectory|trayectoria;decade|década
If I hadn't taken that job, I wouldn't be here now.|Si no hubiera tomado ese trabajo, hoy no estaría acá.;In retrospect, it was a turning point.|En retrospectiva, fue un punto de quiebre.;By next year, I'll have been teaching for a decade.|El año que viene llevaré una década enseñando.;That decision shaped my career.|Esa decisión moldeó mi carrera.
Eli:Do you regret moving abroad?|¿Te arrepentís de haberte ido?;Sam:If I hadn't left, I'd be earning more, but I wouldn't have met my wife.|Si no me hubiera ido, ganaría más, pero no habría conocido a mi esposa.;Eli:So it was a turning point.|Fue un punto de quiebre.;Sam:Absolutely, in retrospect.|Totalmente, viéndolo ahora.
Q What would Sam not have done if he had stayed?|Met his wife|Earned more|Become a teacher
T What was a turning point in your life?;If you had chosen another career, where would you be now?;How long will you have been working by the time you retire?
W Mi punto de quiebre|Analizá una decisión que cambió tu vida.|If I hadn't accepted that scholarship, I wouldn't be working in this field now. In retrospect, it was the turning point of my career. By next year, I'll have been living abroad for a decade, and I wouldn't change a thing.`),
  },
]
