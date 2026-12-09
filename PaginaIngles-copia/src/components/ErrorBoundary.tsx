import { Component, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Mascot } from './Mascot'

const FLAG = 'pap-reloaded'
const isLoadError = (e: unknown) => /dynamically imported|Importing a module|Failed to fetch|Loading chunk|error loading/i.test(String(e))

/** Nunca una pantalla vacía: si una sección falla, se avisa y se puede seguir. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    // Una versión nueva cambia los archivos: recargar una vez lo resuelve solo.
    if (isLoadError(error) && !sessionStorage.getItem(FLAG)) {
      sessionStorage.setItem(FLAG, '1')
      location.reload()
    }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="page center stack" style={{ alignItems: 'center', paddingTop: 40 }}>
        <Mascot mood="think" size={96} />
        <h1>Esto no cargó bien</h1>
        <p className="muted">Puede ser la conexión. Tu progreso está a salvo.</p>
        <button className="btn" onClick={() => { sessionStorage.removeItem(FLAG); location.reload() }}>Reintentar</button>
        <Link className="btn alt" to="/" onClick={() => this.setState({ failed: false })}>Ir al inicio</Link>
        <Link className="small" to="/soporte" onClick={() => this.setState({ failed: false })}>Avisar del problema</Link>
      </div>
    )
  }
}
