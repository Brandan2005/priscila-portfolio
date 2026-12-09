/* Cuenta y guardado en la nube. Cada persona tiene sus datos en users/{uid}/data/*.
   El dispositivo trabaja siempre con su copia local y sincroniza por detrás, así
   la app sigue andando sin internet y genera pocas escrituras. */
import { create } from 'zustand'
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, deleteUser, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, type User,
} from 'firebase/auth'
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore/lite'
import { getAuthClient, getDb } from './firebase'
import { mergeSnapshots, type Snapshot } from './merge'
import { useApp } from './store'

export interface Account {
  uid: string
  email: string
  name: string
}

export type SyncState = 'idle' | 'saving' | 'saved' | 'offline'

interface AccountStore {
  status: 'loading' | 'out' | 'in'
  user?: Account
  sync: SyncState
}

export const useAccount = create<AccountStore>(() => ({ status: 'loading', sync: 'idle' }))

/** Partes separadas: un documento de Firestore admite hasta 1 MiB. */
const PARTS = {
  main: ['xp', 'streak', 'endless', 'myBooks', 'lastActive', 'days', 'activeCourse', 'skipped', 'exams', 'levels', 'saved', 'profile', 'settings', 'onboarded'],
  progress: ['progress'],
  cards: ['cards'],
  mistakes: ['mistakes'],
  writings: ['writings'],
} as const
type Part = keyof typeof PARTS
const PART_NAMES = Object.keys(PARTS) as Part[]
const OWNER = 'pap-owner'

const stateOf = () => useApp.getState() as unknown as Record<string, unknown>
const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

function partData(p: Part): Record<string, unknown> {
  const s = stateOf()
  const out: Record<string, unknown> = {}
  for (const k of PARTS[p]) if (s[k] !== undefined) out[k] = s[k]
  // Límites para que ningún documento llegue al máximo.
  if (p === 'writings') out.writings = (out.writings as unknown[]).slice(0, 150)
  if (p === 'mistakes') out.mistakes = Object.fromEntries(Object.entries(out.mistakes as object).slice(-300))
  return clean(out)
}

const sent = new Map<Part, string>()
let timer: ReturnType<typeof setTimeout> | undefined

export async function saveNow(): Promise<void> {
  if (timer) clearTimeout(timer)
  timer = undefined
  const uid = useAccount.getState().user?.uid
  if (!uid) return
  const dirty = PART_NAMES.filter((p) => JSON.stringify(partData(p)) !== sent.get(p))
  if (!dirty.length) return
  useAccount.setState({ sync: 'saving' })
  try {
    await Promise.all(dirty.map(async (p) => {
      const data = partData(p)
      await setDoc(doc(getDb(), 'users', uid, 'data', p), data)
      sent.set(p, JSON.stringify(data))
    }))
    useAccount.setState({ sync: 'saved' })
  } catch {
    useAccount.setState({ sync: 'offline' })
  }
}

const schedule = () => {
  if (!useAccount.getState().user || timer) return
  timer = setTimeout(() => void saveNow(), 6000)
}

async function pull(uid: string): Promise<void> {
  const docs = await Promise.all(PART_NAMES.map((p) => getDoc(doc(getDb(), 'users', uid, 'data', p))))
  const remote = Object.assign({}, ...docs.map((d) => d.data() ?? {})) as Snapshot
  const local = stateOf() as Snapshot
  useApp.setState(mergeSnapshots(local, remote) as never)
}

/** En un dispositivo compartido, los datos de otra persona no se mezclan. */
function adopt(uid: string) {
  const owner = localStorage.getItem(OWNER)
  if (owner && owner !== uid) useApp.getState().resetAll()
  localStorage.setItem(OWNER, uid)
}

let watching = false

export function watchAccount() {
  if (watching) return
  watching = true
  useApp.subscribe(schedule)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void saveNow()
  })
  onAuthStateChanged(getAuthClient(), (u: User | null) => {
    if (!u) {
      useAccount.setState({ status: 'out', user: undefined, sync: 'idle' })
      return
    }
    adopt(u.uid)
    const user = { uid: u.uid, email: u.email ?? '', name: u.displayName ?? '' }
    const enter = () => useAccount.setState({ status: 'in', user })
    const sync = () => pull(u.uid).then(() => saveNow())
    // Con perfil local entra enseguida; en un dispositivo nuevo espera a traer la cuenta.
    if (useApp.getState().profile.done) {
      enter()
      sync().catch(() => useAccount.setState({ sync: 'offline' }))
    } else {
      useAccount.setState({ user })
      sync().catch(() => useAccount.setState({ sync: 'offline' })).finally(enter)
    }
  })
}

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'El email o la contraseña no coinciden.',
  'auth/wrong-password': 'El email o la contraseña no coinciden.',
  'auth/user-not-found': 'El email o la contraseña no coinciden.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email. Probá iniciar sesión.',
  'auth/invalid-email': 'Ese email no parece válido.',
  'auth/weak-password': 'Usá una contraseña de al menos 8 caracteres.',
  'auth/too-many-requests': 'Hubo muchos intentos. Esperá unos minutos.',
  'auth/network-request-failed': 'No hay conexión. Revisá internet y probá de nuevo.',
  'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
  'auth/requires-recent-login': 'Por seguridad, cerrá sesión, volvé a entrar y repetí esta acción.',
}

export const authError = (e: unknown) => MESSAGES[(e as { code?: string }).code ?? ''] ?? 'No se pudo completar. Probá de nuevo.'

export const logIn = (email: string, pass: string) => signInWithEmailAndPassword(getAuthClient(), email.trim(), pass)
export const signUp = (email: string, pass: string) => createUserWithEmailAndPassword(getAuthClient(), email.trim(), pass)
export const logInGoogle = () => signInWithPopup(getAuthClient(), new GoogleAuthProvider())
export const resetPassword = (email: string) => sendPasswordResetEmail(getAuthClient(), email.trim())

export async function logOut() {
  await saveNow()
  await signOut(getAuthClient())
  sent.clear()
  useApp.getState().resetAll()
  localStorage.removeItem(OWNER)
}

/** Borra la cuenta y todo su progreso. Las tiendas exigen ofrecer esta opción. */
export async function deleteAccount() {
  const u = getAuthClient().currentUser
  if (!u) return
  await Promise.all(PART_NAMES.map((p) => deleteDoc(doc(getDb(), 'users', u.uid, 'data', p))))
  await deleteUser(u)
  sent.clear()
  useApp.getState().resetAll()
  localStorage.removeItem(OWNER)
}
