/* Tabla de verbos. Formas británicas; cuando existe variante se muestra con "/". */

export interface Irregular {
  base: string
  past: string
  pp: string
  es: string
  /** aparece en English File Beginner */
  book?: boolean
  /** nivel aproximado en que suele aparecer */
  lvl: 'A1' | 'A2' | 'B1' | 'B2'
}

const RAW = `
arise|arose|arisen|surgir|B2
awake|awoke|awoken|despertar(se)|B1
be|was / were|been|ser, estar|A1*
bear|bore|borne|soportar, aguantar|B2
beat|beat|beaten|vencer, golpear|B1
become|became|become|convertirse en, llegar a ser|A2
begin|began|begun|empezar|A2
bend|bent|bent|doblar(se)|B1
bet|bet|bet|apostar|B1
bid|bid|bid|ofertar, pujar|B2
bind|bound|bound|atar, encuadernar|B2
bite|bit|bitten|morder|A2
bleed|bled|bled|sangrar|B1
blow|blew|blown|soplar|A2
break|broke|broken|romper|A2
breed|bred|bred|criar|B2
bring|brought|brought|traer|A2
broadcast|broadcast|broadcast|transmitir|B2
build|built|built|construir|A2
burn|burnt / burned|burnt / burned|quemar(se)|A2
burst|burst|burst|reventar, estallar|B1
buy|bought|bought|comprar|A1*
cast|cast|cast|lanzar, elegir el reparto|B2
catch|caught|caught|atrapar, tomar (un colectivo)|A2
choose|chose|chosen|elegir|A2
cling|clung|clung|aferrarse|B2
come|came|come|venir|A1*
cost|cost|cost|costar|A2
creep|crept|crept|arrastrarse, deslizarse|B2
cut|cut|cut|cortar|A2
deal|dealt|dealt|tratar, repartir|B1
dig|dug|dug|cavar|B1
do|did|done|hacer|A1*
draw|drew|drawn|dibujar|A2
dream|dreamt / dreamed|dreamt / dreamed|soñar|A2
drink|drank|drunk|beber, tomar|A1*
drive|drove|driven|manejar|A1*
dwell|dwelt|dwelt|morar, habitar|B2
eat|ate|eaten|comer|A1*
fall|fell|fallen|caer(se)|A2
feed|fed|fed|alimentar, dar de comer|A2
feel|felt|felt|sentir(se)|A1*
fight|fought|fought|pelear, luchar|A2
find|found|found|encontrar|A1*
flee|fled|fled|huir|B2
fling|flung|flung|arrojar|B2
fly|flew|flown|volar|A2
forbid|forbade|forbidden|prohibir|B1
forecast|forecast|forecast|pronosticar|B1
forget|forgot|forgotten|olvidar|A2
forgive|forgave|forgiven|perdonar|A2
freeze|froze|frozen|congelar(se)|B1
get|got|got|conseguir, recibir, llegar|A1*
give|gave|given|dar|A1*
go|went|gone / been|ir|A1*
grind|ground|ground|moler|B2
grow|grew|grown|crecer, cultivar|A2
hang|hung|hung|colgar|B1
have|had|had|tener, tomar|A1*
hear|heard|heard|oír, escuchar|A1*
hide|hid|hidden|esconder(se)|A2
hit|hit|hit|golpear, chocar|A2
hold|held|held|sostener, agarrar|A2
hurt|hurt|hurt|lastimar, doler|A2
keep|kept|kept|guardar, mantener|A2
kneel|knelt|knelt|arrodillarse|B2
know|knew|known|saber, conocer|A1*
lay|laid|laid|poner, tender (la mesa)|B1
lead|led|led|guiar, liderar|B1
lean|leant / leaned|leant / leaned|apoyarse, inclinarse|B1
leap|leapt / leaped|leapt / leaped|saltar|B2
learn|learnt / learned|learnt / learned|aprender|A1
leave|left|left|irse, dejar|A1*
lend|lent|lent|prestar|A2
let|let|let|dejar, permitir|A2
lie|lay|lain|acostarse, yacer|B1
light|lit|lit|encender, iluminar|A2
lose|lost|lost|perder|A2
make|made|made|hacer, fabricar|A1*
mean|meant|meant|significar|A2
meet|met|met|encontrarse con, conocer|A1*
mistake|mistook|mistaken|confundir|B1
misunderstand|misunderstood|misunderstood|entender mal|B1
overcome|overcame|overcome|superar|B2
oversleep|overslept|overslept|quedarse dormido|B1
overtake|overtook|overtaken|adelantar, sobrepasar|B2
pay|paid|paid|pagar|A1*
prove|proved|proved / proven|demostrar|B1
put|put|put|poner|A2
quit|quit|quit|dejar, renunciar|B1
read|read /red/|read /red/|leer|A1*
rebuild|rebuilt|rebuilt|reconstruir|B2
rethink|rethought|rethought|replantear|B2
rewrite|rewrote|rewritten|reescribir|B1
ride|rode|ridden|andar (en bici, a caballo)|A2
ring|rang|rung|sonar, llamar|A2
rise|rose|risen|subir, elevarse|B1
run|ran|run|correr|A1*
saw|sawed|sawn / sawed|serruchar|B2
say|said|said|decir|A1*
see|saw|seen|ver|A1*
seek|sought|sought|buscar|B2
sell|sold|sold|vender|A2
send|sent|sent|enviar|A1*
set|set|set|fijar, poner, ambientar|B1
sew|sewed|sewn / sewed|coser|B1
shake|shook|shaken|sacudir, temblar|B1
shed|shed|shed|derramar, mudar|B2
shine|shone|shone|brillar|A2
shoot|shot|shot|disparar|B1
show|showed|shown|mostrar|A2
shrink|shrank|shrunk|encoger(se)|B2
shut|shut|shut|cerrar|A2
sing|sang|sung|cantar|A2
sink|sank|sunk|hundir(se)|B1
sit|sat|sat|sentarse|A1*
sleep|slept|slept|dormir|A1*
slide|slid|slid|deslizar(se)|B1
smell|smelt / smelled|smelt / smelled|oler|A2
sow|sowed|sown / sowed|sembrar|B2
speak|spoke|spoken|hablar|A1*
speed|sped|sped|ir a toda velocidad|B2
spell|spelt / spelled|spelt / spelled|deletrear|A1
spend|spent|spent|gastar, pasar (tiempo)|A2
spill|spilt / spilled|spilt / spilled|derramar|B1
spin|spun|spun|girar|B2
spit|spat|spat|escupir|B2
split|split|split|dividir(se)|B1
spoil|spoilt / spoiled|spoilt / spoiled|arruinar, malcriar|B1
spread|spread|spread|extender, untar|B1
spring|sprang|sprung|saltar, brotar|B2
stand|stood|stood|estar de pie, pararse|A2
steal|stole|stolen|robar|A2
stick|stuck|stuck|pegar(se), atascar|B1
sting|stung|stung|picar (insecto)|B1
stink|stank|stunk|apestar|B2
strike|struck|struck|golpear, hacer huelga|B2
string|strung|strung|encordar|B2
strive|strove|striven|esforzarse|B2
swear|swore|sworn|jurar, insultar|B1
sweep|swept|swept|barrer|B1
swell|swelled|swollen|hincharse|B2
swim|swam|swum|nadar|A1*
swing|swung|swung|hamacar(se)|B1
take|took|taken|tomar, llevar|A1*
teach|taught|taught|enseñar|A1*
tear|tore|torn|romper, rasgar|B1
tell|told|told|contar, decir|A1*
think|thought|thought|pensar, creer|A1*
throw|threw|thrown|tirar, lanzar|A2
thrust|thrust|thrust|empujar|B2
tread|trod|trodden|pisar|B2
understand|understood|understood|entender|A1*
undertake|undertook|undertaken|emprender|B2
undo|undid|undone|deshacer|B1
upset|upset|upset|disgustar|B1
wake|woke|woken|despertar(se)|A2
wear|wore|worn|llevar puesto, usar|A1*
weave|wove|woven|tejer|B2
weep|wept|wept|llorar|B2
wet|wet|wet|mojar|B2
win|won|won|ganar|A2
wind|wound|wound|enrollar, dar cuerda|B2
withdraw|withdrew|withdrawn|retirar(se), sacar|B2
wring|wrung|wrung|escurrir|B2
write|wrote|written|escribir|A1*
babysit|babysat|babysat|cuidar niños|A2
dive|dived|dived|zambullirse, bucear|B1
foresee|foresaw|foreseen|prever|B2
foretell|foretold|foretold|predecir|B2
forsake|forsook|forsaken|abandonar|B2
input|input|input|ingresar (datos)|B2
mislead|misled|misled|engañar, confundir|B2
misspell|misspelt / misspelled|misspelt / misspelled|escribir mal|B1
mow|mowed|mown / mowed|cortar (el pasto)|B1
overdo|overdid|overdone|exagerar, pasarse|B2
overhear|overheard|overheard|oír sin querer|B1
oversee|oversaw|overseen|supervisar|B2
redo|redid|redone|rehacer|B1
repay|repaid|repaid|devolver (dinero)|B1
retell|retold|retold|volver a contar|B1
rid|rid|rid|librar(se)|B2
shear|sheared|shorn / sheared|esquilar|B2
slit|slit|slit|rajar|B2
stride|strode|stridden|dar zancadas|B2
undergo|underwent|undergone|someterse a|B2
unwind|unwound|unwound|relajarse, desenrollar|B2
uphold|upheld|upheld|sostener, defender|B2
wed|wed / wedded|wed / wedded|casarse|B2
withhold|withheld|withheld|retener|B2
withstand|withstood|withstood|resistir|B2
write off|wrote off|written off|dar por perdido|B2
`

export const irregulars: Irregular[] = RAW.trim()
  .split('\n')
  .map((l) => {
    const [base = '', past = '', pp = '', es = '', lv = 'B1'] = l.split('|')
    const book = lv.endsWith('*')
    return { base, past, pp, es, book, lvl: lv.replace('*', '') as Irregular['lvl'] }
  })

const REG = `
accept|aceptar
add|agregar
agree|estar de acuerdo
allow|permitir
answer|responder*
appear|aparecer
apply|postularse, aplicar
arrange|organizar
arrive|llegar*
ask|preguntar, pedir*
attend|asistir
avoid|evitar
bake|hornear
believe|creer
belong|pertenecer
book|reservar*
borrow|pedir prestado
brush|cepillar
call|llamar
carry|llevar, cargar*
celebrate|celebrar
change|cambiar*
chat|charlar
check|revisar
check in|registrarse*
clean|limpiar*
climb|escalar, trepar
close|cerrar*
collect|juntar, coleccionar
compare|comparar
complete|completar
concentrate|concentrarse
contact|contactar
continue|continuar
cook|cocinar*
copy|copiar
correct|corregir
count|contar (números)
cover|cubrir
cross|cruzar
cry|llorar*
cycle|andar en bici
dance|bailar
decide|decidir*
describe|describir
design|diseñar
die|morir
disagree|no estar de acuerdo
discover|descubrir
discuss|debatir
download|descargar
dress|vestir(se)
drop|dejar caer
dry|secar
earn|ganar (dinero)
email|mandar un mail
employ|emplear
end|terminar
enjoy|disfrutar
enter|entrar
escape|escapar
exchange|intercambiar*
exercise|hacer ejercicio
expect|esperar, suponer
explain|explicar
fail|desaprobar, fallar
fill|llenar
film|filmar
finish|terminar*
fit|quedar bien (ropa)
fix|arreglar
follow|seguir
guess|adivinar
happen|pasar, suceder
hate|odiar*
help|ayudar*
hope|esperar (desear)
hug|abrazar
hurry|apurarse
imagine|imaginar
improve|mejorar
include|incluir
introduce|presentar
invent|inventar
investigate|investigar
invite|invitar*
join|unirse
joke|bromear
jump|saltar
kick|patear
kill|matar
kiss|besar
knock|golpear (la puerta)
laugh|reírse
learn|aprender*
like|gustar*
list|hacer una lista
listen|escuchar*
live|vivir*
lock|cerrar con llave
look|mirar*
love|amar, encantar*
mark|marcar, corregir
marry|casarse con
match|combinar
measure|medir
mention|mencionar
miss|extrañar, perder*
mix|mezclar
move|mover(se), mudarse*
need|necesitar*
notice|notar
offer|ofrecer*
open|abrir*
order|pedir, ordenar
organize|organizar
pack|empacar*
paint|pintar*
park|estacionar*
pass|aprobar, pasar*
phone|llamar por teléfono*
pick|elegir, recoger
plan|planear
plant|plantar
play|jugar, tocar*
post|publicar, enviar
practise|practicar
prefer|preferir
prepare|preparar
press|apretar
print|imprimir
promise|prometer
protect|proteger
pull|tirar de
push|empujar
rain|llover*
reach|alcanzar
receive|recibir
recognize|reconocer
recommend|recomendar
record|grabar
reduce|reducir
refuse|negarse
relax|relajarse*
remember|recordar
remove|quitar
rent|alquilar*
repair|reparar
repeat|repetir
reply|contestar
report|informar
rescue|rescatar
reserve|reservar
rest|descansar
return|volver, devolver
review|repasar
save|ahorrar, salvar
scream|gritar
search|buscar
share|compartir
shave|afeitarse
shop|comprar
shout|gritar
skate|patinar
ski|esquiar
smile|sonreír
smoke|fumar
snow|nevar*
solve|resolver
sound|sonar
start|empezar*
stay|quedarse*
stop|parar*
study|estudiar*
succeed|tener éxito
suggest|sugerir
support|apoyar
suppose|suponer
surf|surfear, navegar
surprise|sorprender
talk|hablar*
taste|probar, saber a
text|mandar un mensaje
thank|agradecer
tick|tildar
tidy|ordenar
touch|tocar
train|entrenar
translate|traducir
travel|viajar*
trip|tropezar
try|intentar, probar
turn|girar, doblar*
type|tipear
use|usar*
visit|visitar
vote|votar
wait|esperar*
walk|caminar*
want|querer*
warn|advertir
wash|lavar*
waste|desperdiciar
watch|mirar*
water|regar
wave|saludar con la mano
welcome|dar la bienvenida
whisper|susurrar
wish|desear
wonder|preguntarse
work|trabajar*
worry|preocuparse
yawn|bostezar
`

const VOWELS = 'aeiou'

/** Sílaba final tónica que duplica consonante en verbos de dos sílabas. */
const DOUBLE_EXTRA = new Set(['begin', 'forget', 'forbid', 'upset', 'prefer', 'travel', 'refer', 'occur', 'regret', 'control', 'admit', 'permit', 'equip', 'cancel', 'label'])
const NO_DOUBLE = new Set(['open', 'visit', 'listen', 'happen', 'offer', 'answer', 'enter', 'remember', 'discover', 'order', 'water', 'cover', 'wonder', 'whisper', 'edit', 'limit', 'develop', 'rain'])

function shouldDouble(v: string): boolean {
  if (DOUBLE_EXTRA.has(v)) return true
  if (NO_DOUBLE.has(v)) return false
  const m = v.match(/[^aeiou]*[aeiou]+[^aeiou]+$/)
  if (!m) return false
  const c3 = v.slice(-3)
  const syllables = (v.match(/[aeiouy]+/g) ?? []).length
  if (syllables > 1) return false
  return (
    !VOWELS.includes(c3[0]!) &&
    VOWELS.includes(c3[1]!) &&
    !VOWELS.includes(c3[2]!) &&
    !'wxy'.includes(c3[2]!)
  )
}

export function pastOf(v: string): string {
  const [head = v, ...rest] = v.split(' ')
  const tail = rest.length ? ` ${rest.join(' ')}` : ''
  if (head.endsWith('e')) return `${head}d${tail}`
  if (/[^aeiou]y$/.test(head)) return `${head.slice(0, -1)}ied${tail}`
  if (shouldDouble(head)) return `${head}${head.at(-1)}ed${tail}`
  return `${head}ed${tail}`
}

export function ingOf(v: string): string {
  const [head = v, ...rest] = v.split(' ')
  const tail = rest.length ? ` ${rest.join(' ')}` : ''
  if (head.endsWith('ie')) return `${head.slice(0, -2)}ying${tail}`
  if (/[^e]e$/.test(head) && head !== 'be') return `${head.slice(0, -1)}ing${tail}`
  if (shouldDouble(head)) return `${head}${head.at(-1)}ing${tail}`
  return `${head}ing${tail}`
}

export function thirdOf(v: string): string {
  const [head = v, ...rest] = v.split(' ')
  const tail = rest.length ? ` ${rest.join(' ')}` : ''
  if (head === 'have') return `has${tail}`
  if (head === 'be') return `is${tail}`
  if (head === 'do' || head === 'go') return `${head}es${tail}`
  if (/(ch|sh|s|ss|x|z|o)$/.test(head)) return `${head}es${tail}`
  if (/[^aeiou]y$/.test(head)) return `${head.slice(0, -1)}ies${tail}`
  return `${head}s${tail}`
}

/** Pronunciación de la terminación -ed. */
export function edSound(v: string): '/t/' | '/d/' | '/ɪd/' {
  const b = v.split(' ')[0] ?? v
  if (/(t|d|te|de)$/.test(b)) return '/ɪd/'
  if (/(p|k|f|s|ss|sh|ch|x|ce|se|ke|pe|gh)$/.test(b) && !/(ise|ose|use|ease|aise|ize|ange|se$)/.test(b)) return '/t/'
  if (['close', 'use', 'practise', 'surprise', 'raise', 'please', 'refuse', 'advise', 'exercise', 'promise'].includes(b)) {
    return b === 'practise' || b === 'promise' ? '/t/' : '/d/'
  }
  if (/(ss|sh|ch|x|ce)$/.test(b)) return '/t/'
  if (['laugh', 'cough', 'mix', 'fix', 'dance', 'notice', 'introduce', 'reduce', 'kiss', 'miss', 'pass', 'press', 'cross', 'guess', 'dress'].includes(b)) return '/t/'
  return '/d/'
}

export interface Regular {
  base: string
  past: string
  es: string
  book: boolean
  sound: string
}

const OVERRIDE: Record<string, string> = { 'check in': 'checked in' }

export const regulars: Regular[] = REG.trim()
  .split('\n')
  .map((l) => {
    const [base = '', esRaw = ''] = l.split('|')
    const book = esRaw.endsWith('*')
    return {
      base,
      past: OVERRIDE[base] ?? pastOf(base),
      es: esRaw.replace('*', ''),
      book,
      sound: edSound(base),
    }
  })

export const irregularMap = new Map(irregulars.map((v) => [v.base, v]))

/** Conjuga cualquier verbo: usa la tabla si es irregular y las reglas si no. */
export function conjugate(raw: string) {
  const v = raw.trim().toLowerCase().replace(/^to\s+/, '')
  const irr = irregularMap.get(v)
  const reg = regulars.find((r) => r.base === v)
  return {
    base: v,
    irregular: !!irr,
    known: !!irr || !!reg,
    es: irr?.es ?? reg?.es,
    third: thirdOf(v),
    ing: ingOf(v),
    past: irr?.past ?? reg?.past ?? pastOf(v),
    pp: irr?.pp ?? reg?.past ?? pastOf(v),
    sound: irr ? undefined : edSound(v),
  }
}
