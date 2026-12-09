/* Voz: síntesis del navegador + reconocimiento cuando está disponible.
   Funciona sin claves y sin conexión con las voces del sistema.
   En la app nativa usa los plugins, porque el WebView de Android no trae voz. */
import { Capacitor } from '@capacitor/core'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { SpeechRecognition } from '@capacitor-community/speech-recognition'

const native = Capacitor.isNativePlatform()

/** Una voz, venga del navegador o del sistema del teléfono. */
export interface VoiceInfo {
  id: string
  name: string
  lang: string
  /** Posición en la lista del sistema: el plugin nativo elige por índice. */
  index?: number
  web?: SpeechSynthesisVoice
}

let voices: VoiceInfo[] = []
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())
const isEnglish = (lang: string) => lang.toLowerCase().startsWith('en')

function loadWeb() {
  voices = window.speechSynthesis.getVoices().filter((v) => isEnglish(v.lang)).map((v) => ({ id: v.voiceURI, name: v.name, lang: v.lang, web: v }))
  notify()
}

/** La lista sale de la misma fuente que después habla: si no, elegir una voz no tiene efecto. */
export async function refreshVoices() {
  if (!native) return
  const { voices: all } = await TextToSpeech.getSupportedVoices().catch(() => ({ voices: [] }))
  voices = all.flatMap((v, index) => (isEnglish(v.lang) ? [{ id: v.voiceURI, name: v.name, lang: v.lang, index }] : []))
  notify()
}

if (native) void refreshVoices()
else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadWeb()
  window.speechSynthesis.addEventListener('voiceschanged', loadWeb)
}

export const speechSupported = () => native || (typeof window !== 'undefined' && 'speechSynthesis' in window)
export const getVoices = () => voices
export const onVoices = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export type VoiceChoice = 'female' | 'male'

const norm = (lang: string) => lang.toLowerCase().replace('_', '-')
const FEMALE = /\bfemale\b|samantha|karen|moira|tessa|kate|serena|stephanie|martha|catherine|ava|allison|susan|zoe|sonia|libby|fiona/i
const MALE = /\bmale\b|daniel|oliver|arthur|aaron|rishi|evan|nathan|ryan|tom\b/i
// Android nombra sus voces de Google con códigos.
const ANDROID_F = /x-(gba|gbc|gbg|sfg|tpc|tpf|iob|iog)-/i
const ANDROID_M = /x-(gbb|gbd|rjs|tpd|iol|iom)-/i
const ROBOTIC = /fred|junior|kathy|ralph|albert|whisper|zarvox|bells|bahh|trinoids|cellos|jester|organ|superstar|news|boing|bubbles|wobble|deranged|hysterical|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i

const isGoogle = (v: VoiceInfo) => /google/i.test(v.name) || /^[a-z]{2}[-_][a-z]{2}-x-/i.test(`${v.name}`) || /-x-/.test(v.id)
const genderOf = (v: VoiceInfo): VoiceChoice | undefined => {
  const t = `${v.name} ${v.id}`
  if (ANDROID_F.test(t) || FEMALE.test(t)) return 'female'
  if (ANDROID_M.test(t) || MALE.test(t)) return 'male'
  // La de Google de Estados Unidos en Chrome es de mujer, aunque no lo diga.
  return /google us english/i.test(t) ? 'female' : undefined
}

/** Elige la voz: primero la de Google de ese género y, si no existe, la más clara disponible. */
export function chooseVoice(list: VoiceInfo[], want: VoiceChoice): VoiceInfo | undefined {
  const rate = (v: VoiceInfo) => (norm(v.lang) === 'en-gb' ? 2 : 0) + (/-network/i.test(v.id) ? 1 : 0) + (/premium/i.test(`${v.name} ${v.id}`) ? 3 : /enhanced/i.test(`${v.name} ${v.id}`) ? 2 : 0)
  const best = (a: VoiceInfo[]) => [...a].sort((x, y) => rate(y) - rate(x))[0]
  const clear = list.filter((v) => !ROBOTIC.test(v.name))
  return best(clear.filter((v) => isGoogle(v) && genderOf(v) === want))
    ?? best(clear.filter((v) => genderOf(v) === want))
    ?? best(clear.filter(isGoogle))
    ?? best(clear)
    ?? list[0]
}

/** Este dispositivo tiene las voces de Google. */
export const hasGoogleVoice = () => voices.some(isGoogle)

/** Los nombres en español leídos por una voz inglesa no se entienden: se escriben como suenan.
   Solo cambia lo que se escucha, nunca lo que se lee. */
const SAY_AS: [RegExp, string][] = [
  [/\bMarcos\b/g, 'Markoss'], [/\bLucía\b/g, 'Loo see ah'], [/\bSofía\b/g, 'So fee ah'], [/\bMateo\b/g, 'Mah tay oh'],
  [/\bJuan\b/g, 'Hwan'], [/\bJavier\b/g, 'Havi air'], [/\bInés\b/g, 'Ee ness'], [/\bRaúl\b/g, 'Rah ool'],
  [/\bRamón\b/g, 'Rah moan'], [/\bHernán\b/g, 'Air nan'], [/\bElías\b/g, 'Eh lee ass'], [/\bPablo\b/g, 'Pah blo'],
  [/\bPedro\b/g, 'Peh dro'], [/\bCarlos\b/g, 'Karloss'], [/\bDiego\b/g, 'Dee ay go'], [/\bRosario\b/g, 'Ro sah ree oh'],
  [/\bCórdoba\b/g, 'Cor doh bah'], [/\bMendoza\b/g, 'Men doh sah'], [/\bSalta\b/g, 'Sal tah'],
]

export function forSpeech(text: string): string {
  let out = text
  for (const [re, to] of SAY_AS) out = out.replace(re, to)
  // Cualquier otra tilde hace trastabillar a una voz inglesa.
  return out.normalize('NFD').replace(/[̀-ͯ]/g, '')
}

export interface VoicePrefs {
  voice?: VoiceChoice
  rate: number
  accent: string
  pitch?: number
}

let prefs: VoicePrefs = { rate: 0.95, accent: 'en-GB' }
export const setVoicePrefs = (p: VoicePrefs) => {
  prefs = p
}

/** En un diálogo, la otra persona habla con la otra voz. */
function pickVoice(alt = 0): VoiceInfo | undefined {
  const main = prefs.voice ?? 'female'
  return chooseVoice(voices, alt % 2 ? (main === 'female' ? 'male' : 'female') : main)
}

export interface SayOpts {
  rate?: number
  alt?: number
  onEnd?: () => void
  onBoundary?: (charIndex: number) => void
}

export function stopSpeech() {
  if (native) void TextToSpeech.stop().catch(() => {})
  else if (speechSupported()) window.speechSynthesis.cancel()
}

export function say(raw: string, opts: SayOpts = {}): void {
  if (!speechSupported() || !raw.trim()) {
    opts.onEnd?.()
    return
  }
  const text = forSpeech(raw)
  const v = pickVoice(opts.alt ?? 0)
  if (native) {
    void TextToSpeech.speak({ text, lang: v?.lang.replace('_', '-') ?? prefs.accent, rate: opts.rate ?? prefs.rate, pitch: prefs.pitch ?? 1, category: 'playback', ...(v?.index !== undefined ? { voice: v.index } : {}) })
      .catch(() => {})
      .finally(() => opts.onEnd?.())
    return
  }
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  if (v?.web) {
    u.voice = v.web
    u.lang = v.lang
  } else {
    u.lang = prefs.accent
  }
  u.rate = opts.rate ?? prefs.rate
  u.pitch = prefs.pitch ?? 1
  let done = false
  const finish = () => {
    if (done) return
    done = true
    opts.onEnd?.()
  }
  u.onend = finish
  u.onerror = finish
  if (opts.onBoundary) u.onboundary = (e) => opts.onBoundary!(e.charIndex)
  synth.speak(u)
}

export const sayAsync = (text: string, opts: SayOpts = {}) =>
  new Promise<void>((res) => say(text, { ...opts, onEnd: res }))

/* ── Reconocimiento de voz ─────────────────────────────────────── */

interface SR {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

const SRClass = (): (new () => SR) | undefined => {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export const recognitionSupported = () => native || !!SRClass()

function listenNative(lang: string): { promise: Promise<string[]>; stop: () => void } {
  const stop = () => void SpeechRecognition.stop().catch(() => {})
  const promise = (async () => {
    const perm = await SpeechRecognition.requestPermissions()
    if (perm.speechRecognition !== 'granted') throw new Error('not-allowed')
    let last: string[] = []
    const sub = await SpeechRecognition.addListener('partialResults', (d) => {
      last = d.matches ?? last
    })
    const out = await Promise.race([
      SpeechRecognition.start({ language: lang, maxResults: 4, partialResults: true, popup: false }),
      new Promise<void>((res) => setTimeout(res, 7000)),
    ])
    stop()
    await sub.remove()
    return (out as { matches?: string[] } | undefined)?.matches ?? last
  })()
  return { promise, stop }
}

export function listenOnce(lang = 'en-GB'): { promise: Promise<string[]>; stop: () => void } {
  if (native) return listenNative(lang)
  const C = SRClass()
  if (!C) return { promise: Promise.reject(new Error('unsupported')), stop: () => {} }
  const r = new C()
  r.lang = lang
  r.interimResults = false
  r.maxAlternatives = 4
  r.continuous = false
  const promise = new Promise<string[]>((res, rej) => {
    let got = false
    r.onresult = (e) => {
      got = true
      const first = e.results[0]!
      res(Array.from({ length: first.length }, (_, i) => first[i]!.transcript))
    }
    r.onerror = (e) => rej(new Error(e.error))
    r.onend = () => {
      if (!got) res([])
    }
    r.start()
  })
  return { promise, stop: () => r.stop() }
}
