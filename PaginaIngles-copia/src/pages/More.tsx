import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

/** En el teléfono, todas las secciones que no entran en la barra. */
export function MorePage({ items }: { items: { to: string; label: string; icon: LucideIcon; hint?: string }[] }) {
  return (
    <div className="page">
      <h1>Más</h1>
      <div className="more-grid">
        {items.map((m) => (
          <Link key={m.to} to={m.to} className="more-tile">
            <span className="more-ico"><m.icon size={24} /></span>
            <b>{m.label}</b>
          </Link>
        ))}
      </div>
    </div>
  )
}
