/* Palabras básicas con significado, pronunciación y un ejemplo de uso. */
import type { Word } from './types'

const RAW = `fish|pez, pescado|fɪʃ|I like fish.|Me gusta el pescado.
it|eso, lo, la (para cosas)|ɪt|It is a big house.|Es una casa grande.
six|seis|sɪks|She has six cats.|Tiene seis gatos.
england|Inglaterra|ˈɪŋɡlənd|London is in England.|Londres está en Inglaterra.
egg|huevo|eɡ|I have an egg for breakfast.|Desayuno un huevo.
eggs|huevos|eɡz|We need six eggs.|Necesitamos seis huevos.
cat|gato|kæt|The cat is on the bed.|El gato está en la cama.
man|hombre|mæn|That man is my teacher.|Ese hombre es mi profesor.
men|hombres|men|Two men are at the door.|Hay dos hombres en la puerta.
black|negro|blæk|I have a black car.|Tengo un auto negro.
thanks|gracias|θæŋks|Thanks for your help.|Gracias por tu ayuda.
bad|malo|bæd|It's a bad film.|Es una película mala.
up|arriba, hacia arriba|ʌp|Look up at the sky.|Mirá hacia arriba, al cielo.
young|joven|jʌŋ|My sister is very young.|Mi hermana es muy joven.
clock|reloj de pared|klɒk|The clock is on the wall.|El reloj está en la pared.
not|no (con verbos)|nɒt|I am not tired.|No estoy cansado.
what|qué, lo que|wɒt|What is your name?|¿Cómo te llamás?
bull|toro|bʊl|The bull is very strong.|El toro es muy fuerte.
good|bueno|ɡʊd|This is a good book.|Este es un buen libro.
woman|mujer|ˈwʊmən|That woman is a doctor.|Esa mujer es médica.
sugar|azúcar|ˈʃʊɡə|I don't take sugar.|No le pongo azúcar.
computer|computadora|kəmˈpjuːtə|My computer is new.|Mi computadora es nueva.
about|sobre, acerca de|əˈbaʊt|It's a book about dogs.|Es un libro sobre perros.
tree|árbol|triː|There is a tree in the garden.|Hay un árbol en el jardín.
please|por favor|pliːz|A coffee, please.|Un café, por favor.
people|gente, personas|ˈpiːpl|Many people live here.|Acá vive mucha gente.
car|auto|kɑː|My car is red.|Mi auto es rojo.
father|padre|ˈfɑːðə|My father is a driver.|Mi padre es chofer.
are|son, están, sos, sois (verbo to be)|ɑː|They are my friends.|Son mis amigos.
horse|caballo|hɔːs|She rides a horse.|Ella anda a caballo.
small|chico, pequeño|smɔːl|It's a small flat.|Es un departamento chico.
boot|bota|buːt|I lost a boot.|Perdí una bota.
blue|azul|bluː|The sky is blue.|El cielo es azul.
two|dos|tuː|I have two brothers.|Tengo dos hermanos.
early|temprano|ˈɜːli|I get up early.|Me levanto temprano.
day|día|deɪ|It's a beautiful day.|Es un día hermoso.
eight|ocho|eɪt|It's eight o'clock.|Son las ocho.
bike|bicicleta|baɪk|I go to work by bike.|Voy al trabajo en bici.
my|mi, mis|maɪ|This is my phone.|Este es mi celular.
night|noche|naɪt|I work at night.|Trabajo de noche.
toilet|baño, inodoro|ˈtɔɪlət|Where's the toilet?|¿Dónde está el baño?
owl|búho|aʊl|Owls fly at night.|Los búhos vuelan de noche.
out|afuera|aʊt|Let's go out tonight.|Salgamos esta noche.
house|casa|haʊs|We live in a small house.|Vivimos en una casa chica.
town|pueblo, ciudad chica|taʊn|I live in a small town.|Vivo en un pueblo.
no|no|nəʊ|No, thank you.|No, gracias.
ear|oreja, oído|ɪə|My ear hurts.|Me duele el oído.
here|acá|hɪə|Come here, please.|Vení acá, por favor.
beer|cerveza|bɪə|Two beers, please.|Dos cervezas, por favor.
really|realmente, muy|ˈrɪəli|It's really good.|Está muy bueno.
there|allá, ahí|ðeə|Your bag is over there.|Tu bolso está ahí.
airport|aeropuerto|ˈeəpɔːt|The airport is far.|El aeropuerto queda lejos.
tourist|turista|ˈtʊərɪst|She is a tourist.|Ella es turista.
euro|euro|ˈjʊərəʊ|It costs one euro.|Cuesta un euro.
europe|Europa|ˈjʊərəp|Spain is in Europe.|España está en Europa.
sure|seguro|ʃɔː|Are you sure?|¿Estás seguro?
board|pizarrón, tabla|bɔːd|Look at the board.|Mirá el pizarrón.
job|trabajo, empleo|dʒɒb|I have a new job.|Tengo un trabajo nuevo.
dog|perro|dɒɡ|My dog is friendly.|Mi perro es amigable.
played|jugó, tocó (pasado de play)|pleɪd|We played football.|Jugamos al fútbol.
green|verde|ɡriːn|She has green eyes.|Tiene ojos verdes.
big|grande|bɪɡ|It's a big city.|Es una ciudad grande.
vase|florero|vɑːz|The flowers are in a vase.|Las flores están en un florero.
very|muy|ˈveri|It's very cold.|Hace mucho frío.
mother|madre|ˈmʌðə|My mother is a nurse.|Mi madre es enfermera.
the|el, la, los, las|ðə|The door is open.|La puerta está abierta.
this|este, esta, esto|ðɪs|This is my friend.|Este es mi amigo.
zebra|cebra|ˈzebrə|A zebra is black and white.|La cebra es blanca y negra.
zero|cero|ˈzɪərəʊ|It's zero degrees.|Hay cero grados.
easy|fácil|ˈiːzi|This exercise is easy.|Este ejercicio es fácil.
bags|bolsos, bolsas|bæɡz|Where are your bags?|¿Dónde están tus bolsos?
television|televisión|ˈtelɪvɪʒn|I watch television at night.|Miro televisión de noche.
revision|repaso|rɪˈvɪʒn|I do revision before exams.|Repaso antes de los exámenes.
jazz|jazz|dʒæz|I love jazz music.|Me encanta el jazz.
japan|Japón|dʒəˈpæn|Tokyo is in Japan.|Tokio está en Japón.
orange|naranja|ˈɒrɪndʒ|I want an orange.|Quiero una naranja.
nose|nariz|nəʊz|He has a big nose.|Tiene una nariz grande.
nine|nueve|naɪn|She's nine years old.|Tiene nueve años.
thing|cosa|θɪŋ|What's that thing?|¿Qué es esa cosa?
going|yendo|ˈɡəʊɪŋ|I'm going home.|Me voy a casa.
leg|pierna|leɡ|My leg hurts.|Me duele la pierna.
table|mesa|ˈteɪbl|The keys are on the table.|Las llaves están en la mesa.
terrible|terrible, malísimo|ˈterəbl|The weather is terrible.|El clima está terrible.
witch|bruja|wɪtʃ|The witch has a black cat.|La bruja tiene un gato negro.
we|nosotros|wiː|We live here.|Vivimos acá.
white|blanco|waɪt|I have a white shirt.|Tengo una camisa blanca.
yacht|yate|jɒt|They have a big yacht.|Tienen un yate grande.
yes|sí|jes|Yes, I do.|Sí.
you|vos, usted, ustedes|juː|You are my friend.|Sos mi amigo.
student|estudiante|ˈstjuːdnt|I'm a student.|Soy estudiante.
parrot|loro|ˈpærət|The parrot can talk.|El loro sabe hablar.
paper|papel|ˈpeɪpə|I need a piece of paper.|Necesito una hoja de papel.
tie|corbata|taɪ|He's wearing a tie.|Tiene puesta una corbata.
time|tiempo, hora|taɪm|What time is it?|¿Qué hora es?
liked|gustó (pasado de like)|laɪkt|I liked the film.|Me gustó la película.
back|espalda, de vuelta|bæk|I'll be back soon.|Vuelvo pronto.
flower|flor|ˈflaʊə|This flower is beautiful.|Esta flor es hermosa.
friday|viernes|ˈfraɪdeɪ|I go out on Friday.|Salgo el viernes.
office|oficina|ˈɒfɪs|I work in an office.|Trabajo en una oficina.
thumb|pulgar|θʌm|I cut my thumb.|Me corté el pulgar.
three|tres|θriː|I have three sisters.|Tengo tres hermanas.
snake|serpiente, víbora|sneɪk|There's a snake in the grass.|Hay una víbora en el pasto.
shower|ducha|ˈʃaʊə|I have a shower every day.|Me ducho todos los días.
she|ella|ʃiː|She is my mother.|Ella es mi madre.
spanish|español|ˈspænɪʃ|I speak Spanish.|Hablo español.
chess|ajedrez|tʃes|We play chess at the weekend.|Jugamos ajedrez el finde.
lunch|almuerzo|lʌntʃ|We have lunch at one.|Almorzamos a la una.
how|cómo|haʊ|How are you?|¿Cómo estás?
he|él|hiː|He is my brother.|Él es mi hermano.
i|yo|aɪ|I am a student.|Soy estudiante.
they|ellos, ellas|ðeɪ|They are at home.|Están en casa.
a|un, una|ə|I have a dog.|Tengo un perro.
an|un, una (antes de vocal)|ən|It's an apple.|Es una manzana.
and|y|ænd|Tea and coffee.|Té y café.
but|pero|bʌt|I'm tired, but happy.|Estoy cansado, pero contento.
or|o|ɔː|Tea or coffee?|¿Té o café?
in|en, dentro de|ɪn|The keys are in my bag.|Las llaves están en mi bolso.
on|sobre, en|ɒn|The book is on the table.|El libro está sobre la mesa.
at|en, a|æt|I'm at home.|Estoy en casa.
to|a, hacia, para|tuː|I go to school.|Voy a la escuela.
of|de|ɒv|A cup of tea.|Una taza de té.
for|para, por|fɔː|This is for you.|Esto es para vos.
with|con|wɪð|I live with my family.|Vivo con mi familia.
is|es, está (verbo to be)|ɪz|She is happy.|Está contenta.
am|soy, estoy (verbo to be)|æm|I am here.|Estoy acá.
do|hacer|duː|What do you do?|¿A qué te dedicás?
have|tener|hæv|I have a car.|Tengo un auto.
can|poder, saber|kæn|I can swim.|Sé nadar.`

export const coreWords: Word[] = RAW.split('\n').map((r) => {
  const [w = '', es = '', ipa, en, esx] = r.split('|')
  return { w, es, ipa, ex: en && esx ? `${en}|${esx}` : en }
})
