import { onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth'
import { useEffect, useState, type ReactNode } from 'react'
import { auth } from '../data/firebase'

/**
 * Sin pantalla de inicio de sesión: quien abre el link entra directo.
 * Por detrás se usa "inicio de sesión anónimo" de Firebase, así las reglas de Firestore
 * pueden exigir request.auth != null y la base no queda abierta a cualquier script de internet.
 * Si más adelante se quiere usuario y contraseña, se reemplaza este componente.
 */
export default function AuthGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [error, setError] = useState(false)

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        if (u) return setUser(u)
        setUser(null)
        signInAnonymously(auth).catch((e) => {
          console.error(e)
          setError(true)
        })
      }),
    [],
  )

  if (user) return <>{children}</>
  return (
    <div className="grid min-h-dvh place-items-center bg-paper px-6 text-center">
      {error ? (
        <div className="max-w-sm">
          <p className="display text-lg font-semibold">No se pudo conectar con la base de datos.</p>
          <p className="mt-1 text-sm text-ink-2">Revisá la conexión a internet y volvé a cargar la página.</p>
          <button className="btn btn-primary mt-4" onClick={() => location.reload()}>
            Reintentar
          </button>
        </div>
      ) : (
        <div className="size-8 animate-spin rounded-full border-[3px] border-line border-t-copper" aria-label="Conectando" />
      )}
    </div>
  )
}
