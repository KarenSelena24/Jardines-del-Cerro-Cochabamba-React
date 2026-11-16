import { useEffect, useRef, useState } from 'react'
import { HOTEL_CONTACT_EMAIL } from '../data/contact.js'
import { hotelAsset, sitePath } from '../hotelAsset.js'

const navigationItems = [
  { href: sitePath('/personal'), label: 'Acceso del personal' },
  { href: sitePath('/habitaciones'), label: 'Habitaciones & Suites' },
  { href: sitePath('/restaurante'), label: 'Restaurante & Bar' },
  { href: sitePath('/actividades'), label: 'Piscina, Sauna & Tours' },
  { href: sitePath('/contacto'), label: 'Contacto & Ubicación' },
]

export default function SiteHeader({ home = false, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  return (
    <header className={home ? 'header-container' : 'header-simple'}>
      <nav className="nav" aria-label="Navegación principal">
        <div className="nav__logo">
          <a href={sitePath('/')} aria-label="Ir a la página de inicio de Jardines del Cerro">
            <img src={hotelAsset('Artboard 1.png')} alt="Logotipo oficial de Hotel Jardines del Cerro" width="80" height="80" />
          </a>
        </div>
        <div className="nav__acciones">
          <details className="nav__menu" ref={menuRef} open={menuOpen}>
            <summary
              className="nav__boton---mov1"
              aria-haspopup="true"
              aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              onClick={(event) => {
                event.preventDefault()
                setMenuOpen((open) => !open)
              }}
            >
              Menú
            </summary>
            <div className="nav__dialogo--contenedor" role="region" aria-label="Opciones del menú">
              <ul className="nav__dialogo--lista">
                {navigationItems.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </details>
          <a
            href={`mailto:${HOTEL_CONTACT_EMAIL}?subject=${encodeURIComponent('Consulta de disponibilidad')}`}
            className="btn--whatsapp-header"
            aria-label="Consultar disponibilidad por correo"
          >
            <i className="fa-solid fa-envelope" aria-hidden="true" /> Correo
          </a>
          <a href={sitePath('/contacto')} className="nav__boton---mov2" aria-label="Ir al formulario de reserva">Reservar</a>
        </div>
      </nav>
      {children}
    </header>
  )
}
