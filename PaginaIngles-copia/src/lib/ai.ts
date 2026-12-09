/* IA descargable: mejora opcional del tutor. La app nunca depende de ella:
   sin modelo, responde el tutor propio (lib/tutorBot.ts). */
import { create } from 'zustand'

export interface ChatTurn {
  role: 'user' | 'model'
  text: string
}

export type AiState = 'idle' | 'loading' | 'ready' | 'unsupported' | 'failed'

interface AiStore {
  state: AiState
  pct: number
}

export const useAi = create<AiStore>(() => ({ state: 'idle', pct: 0 }))

const MOBILE = /Android|iPhone|iPad|iPod/i.test(typeof navigator === 'undefined' ? '' : navigator.userAgent)
const MEMORY = (typeof navigator === 'undefined' ? undefined : (navigator as { deviceMemory?: number }).deviceMemory) ?? (MOBILE ? 4 : 8)
/** Qwen 3.5 (abierto, Apache 2.0). Se elige según la memoria: en el teléfono va el liviano. */
export const MODEL = MOBILE ? 'Qwen3.5-0.8B-q4f16_1-MLC' : MEMORY >= 8 ? 'Qwen3.5-4B-q4f16_1-MLC' : 'Qwen3.5-2B-q4f16_1-MLC'
export const MODEL_SIZE = MOBILE ? '600 MB' : MEMORY >= 8 ? '2,5 GB' : '1,3 GB'
export const isMobile = MOBILE

export const hasAI = () => useAi.getState().state === 'ready'

/** Descarga (una sola vez) y prepara el modelo. No falla hacia afuera. */
export async function startAI(): Promise<void> {
  const { state } = useAi.getState()
  if (state === 'loading' || state === 'ready') return
  const m = await import('./localai')
  if (!(await m.webgpuReady())) {
    useAi.setState({ state: 'unsupported' })
    return
  }
  useAi.setState({ state: 'loading', pct: 0 })
  try {
    await m.loadModel(MODEL, (pct) => useAi.setState({ pct }))
    useAi.setState({ state: 'ready', pct: 1 })
  } catch {
    useAi.setState({ state: 'failed' })
  }
}

export async function chat(turns: ChatTurn[], system: string, maxTokens = 160): Promise<string> {
  const m = await import('./localai')
  return tidy(await m.localChat(MODEL, turns, system, 0.6, maxTokens))
}

/** Limpia lo que devuelve el modelo: sin razonamiento interno, sin formato y sin emojis. */
export function tidy(s: string): string {
  return s.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/[*_#`>]/g, '').replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim()
}

export const ask = (prompt: string, system = 'You are a helpful English teacher.') =>
  chat([{ role: 'user', text: prompt }], system, 300)
