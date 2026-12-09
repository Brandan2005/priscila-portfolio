/* Recordatorios del teléfono: los activa cada persona, uno por día como máximo.
   Menores de 13: no se ofrecen. */
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'

const native = Capacitor.isNativePlatform()
const DAYS = 7

const MESSAGES = (streak: number): { title: string; body: string }[] => [
  { title: streak > 1 ? `Llevás ${streak} días seguidos` : 'Tu inglés te espera', body: 'Con cinco minutos hoy mantenés el ritmo.' },
  { title: 'Pimbi quiere charlar', body: 'How was your day? Contámelo en inglés.' },
  { title: 'Una palabra por día', body: 'Tenés palabras para repasar antes de que se te olviden.' },
  { title: '¿Alguna duda con el inglés?', body: 'Preguntale a Pimbi o buscá la palabra en el diccionario.' },
  { title: 'Hay una escena nueva para vos', body: 'Mirala y contá qué pasó.' },
  { title: 'Un paso más en tu camino', body: 'Tu próximo círculo está listo.' },
  { title: 'Reto rápido', body: '¿Cuántas rondas hacés en el modo sin fin?' },
]

export const remindersAvailable = () => native

/** Vuelve a programar la semana. Se llama al abrir la app, para no molestar a quien ya estudió. */
export async function scheduleReminders(hour: number, streak: number, studiedToday: boolean): Promise<boolean> {
  if (!native) return false
  const perm = await LocalNotifications.requestPermissions()
  if (perm.display !== 'granted') return false
  await cancelReminders()
  const list = MESSAGES(streak)
  const now = new Date()
  const notifications = Array.from({ length: DAYS }, (_, i) => {
    const at = new Date(now)
    at.setDate(now.getDate() + i + (studiedToday ? 1 : 0))
    at.setHours(hour, 0, 0, 0)
    return { id: 100 + i, ...list[(now.getDate() + i) % list.length]!, schedule: { at, allowWhileIdle: false } }
  }).filter((n) => n.schedule.at > now)
  await LocalNotifications.schedule({ notifications })
  return true
}

export async function cancelReminders() {
  if (!native) return
  await LocalNotifications.cancel({ notifications: Array.from({ length: DAYS + 1 }, (_, i) => ({ id: 100 + i })) })
}
