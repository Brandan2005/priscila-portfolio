import { useState, useEffect } from 'react'
import { Menu, X, Flame } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Contacto', href: '#contacto' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (href) => {
    setMenuOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300 ${
        scrolled ? 'shadow-md' : 'shadow-sm border-b border-gray-100'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between py-4">
        {/* Logo */}
        <a
          href="#inicio"
          onClick={(e) => { e.preventDefault(); handleNavClick('#inicio') }}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center
                          group-hover:bg-blue-700 transition-colors duration-200">
            <Flame size={17} className="text-white" />
          </div>
          <span className="font-bold text-lg text-slate-800 font-display">
            PMB <span className="text-blue-600">Servicios</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              onClick={() => handleNavClick(link.href)}
              className="px-4 py-2 rounded-lg text-slate-600 hover:text-blue-600 
                         hover:bg-blue-50 font-medium text-sm transition-all duration-200"
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => handleNavClick('#contacto')}
            className="ml-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold 
                       px-5 py-2.5 rounded-xl text-sm transition-all duration-200 shadow-sm"
          >
            Solicitar Turno
          </button>
        </nav>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-gray-100 
                     hover:text-slate-800 transition-colors"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg 
                        px-4 py-3 flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              onClick={() => handleNavClick(link.href)}
              className="text-left px-4 py-3 rounded-xl text-slate-700 font-medium
                         hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => handleNavClick('#contacto')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold 
                       px-5 py-3 rounded-xl mt-1 transition-colors"
          >
            Solicitar Turno
          </button>
        </div>
      )}
    </header>
  )
}
