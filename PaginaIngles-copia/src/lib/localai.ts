/* IA local: un modelo abierto corre dentro del navegador con WebGPU.
   Sin claves, sin costo y sin enviar nada a ninguna empresa. */
import type { MLCEngineInterface } from '@mlc-ai/web-llm'
import type { ChatTurn } from './ai'


let engine: MLCEngineInterface | undefined
let loaded: string | undefined

export async function webgpuReady(): Promise<boolean> {
  const gpu = (navigator as unknown as { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu
  if (!gpu) return false
  try {
    return !!(await gpu.requestAdapter())
  } catch {
    return false
  }
}

export const isLoaded = (id: string) => loaded === id

export async function loadModel(id: string, onProgress?: (pct: number, text: string) => void) {
  if (loaded === id && engine) return
  if (!(await webgpuReady())) throw new Error('Este dispositivo no tiene WebGPU, necesario para la IA local.')
  const { CreateMLCEngine } = await import('@mlc-ai/web-llm')
  engine = await CreateMLCEngine(id, { initProgressCallback: (r) => onProgress?.(r.progress, r.text) })
  loaded = id
}

export async function localChat(id: string, turns: ChatTurn[], system?: string, temperature = 0.6, maxTokens = 400): Promise<string> {
  await loadModel(id)
  const msgs = turns.map((t) => ({ role: t.role === 'model' ? ('assistant' as const) : ('user' as const), content: t.text }))
  const r = await engine!.chat.completions.create({
    messages: [...(system ? [{ role: 'system' as const, content: system }] : []), ...msgs],
    temperature,
    max_tokens: Math.min(maxTokens, 700),
    // Qwen 3.5 razona antes de contestar si no se lo apaga: para charlar no hace falta.
    extra_body: { enable_thinking: false },
  })
  return r.choices[0]?.message.content ?? ''
}
