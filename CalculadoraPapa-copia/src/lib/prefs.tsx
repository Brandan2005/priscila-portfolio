import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Modo = 'simple' | 'completo'
export type Tema = 'light' | 'dark'

const leer = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const escribir = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* sin almacenamiento: queda en memoria */
  }
}

interface Prefs {
  modo: Modo
  setModo: (m: Modo) => void
  tema: Tema
  setTema: (t: Tema) => void
}
const Ctx = createContext<Prefs | null>(null)

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [modo, setModoS] = useState<Modo>(() => (leer('modo') as Modo) || 'completo')
  const [tema, setTemaS] = useState<Tema>(() => {
    const t = leer('tema') as Tema | null
    if (t) return t
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = tema
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', tema === 'dark' ? '#15130F' : '#F7F4EE')
  }, [tema])
  return (
    <Ctx.Provider
      value={{
        modo,
        setModo: (m) => (setModoS(m), escribir('modo', m)),
        tema,
        setTema: (t) => (setTemaS(t), escribir('tema', t)),
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function usePrefs() {
  const c = useContext(Ctx)
  if (!c) throw new Error('usePrefs fuera de PrefsProvider')
  return c
}
