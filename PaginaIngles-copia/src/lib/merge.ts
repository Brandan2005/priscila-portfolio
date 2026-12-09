/* Une el progreso del dispositivo con el de la cuenta sin perder avances. */
import type { Card } from './srs'

export interface Snapshot {
  xp?: number
  endless?: number
  myBooks?: Record<string, { title: string; file: string; number: number; kind: 'course' | 'story'; at: number }>
  streak?: number
  lastActive?: string
  days?: Record<string, number>
  activeCourse?: string
  progress?: Record<string, { steps: Record<string, number | undefined>; best?: number }>
  skipped?: Record<string, string[]>
  cards?: Record<string, Card>
  mistakes?: Record<string, { id: string; times: number; last: number }>
  writings?: { id: string; at: number }[]
  exams?: { id: string; at: number }[]
  levels?: { at: number }[]
  saved?: { w: string }[]
  profile?: { done?: boolean }
  settings?: object
  onboarded?: boolean
}

const unionBy = <T,>(a: T[] = [], b: T[] = [], key: (x: T) => string | number): T[] => {
  const m = new Map<string | number, T>()
  for (const x of [...b, ...a]) m.set(key(x), x)
  return [...m.values()]
}

const maxMap = (a: Record<string, number> = {}, b: Record<string, number> = {}) => {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v)
  return out
}

export function mergeSnapshots(local: Snapshot, remote: Snapshot): Snapshot {
  const progress = { ...local.progress }
  for (const [id, r] of Object.entries(remote.progress ?? {})) {
    const l = progress[id]
    progress[id] = l ? { ...r, ...l, steps: maxMap(l.steps as Record<string, number>, r.steps as Record<string, number>) } : r
  }
  const cards = { ...remote.cards }
  // La tarjeta repasada más veces es la que tiene la información más nueva.
  for (const [id, c] of Object.entries(local.cards ?? {})) {
    const r = cards[id]
    if (!r || c.reps + c.lapses >= r.reps + r.lapses) cards[id] = c
  }
  const byNew = (x: { at: number }, y: { at: number }) => y.at - x.at
  // Lo elegido en este dispositivo manda; lo de la cuenta completa un dispositivo nuevo.
  const useRemoteProfile = !!remote.profile?.done && !local.profile?.done
  return {
    ...local,
    xp: Math.max(local.xp ?? 0, remote.xp ?? 0),
    endless: Math.max(local.endless ?? 0, remote.endless ?? 0),
    myBooks: { ...remote.myBooks, ...local.myBooks },
    streak: Math.max(local.streak ?? 0, remote.streak ?? 0),
    lastActive: [local.lastActive, remote.lastActive].filter(Boolean).sort().at(-1),
    days: maxMap(local.days, remote.days),
    progress,
    cards,
    mistakes: { ...remote.mistakes, ...local.mistakes },
    writings: unionBy(local.writings, remote.writings, (w) => w.id).sort(byNew),
    exams: unionBy(local.exams, remote.exams, (e) => e.id).sort(byNew),
    levels: unionBy(local.levels, remote.levels, (l) => l.at).sort(byNew),
    saved: unionBy(local.saved, remote.saved, (s) => s.w),
    skipped: { ...local.skipped, ...remote.skipped },
    profile: useRemoteProfile ? remote.profile : local.profile,
    activeCourse: useRemoteProfile ? remote.activeCourse ?? local.activeCourse : local.activeCourse,
    settings: useRemoteProfile && remote.settings ? { ...local.settings, ...remote.settings } : local.settings,
    onboarded: local.onboarded || remote.onboarded,
  }
}
