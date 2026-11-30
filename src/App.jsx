import { useEffect, useLayoutEffect, useState } from 'react'
import './styles/site/index.css'
import './styles/site/A.habitaciones.css'
import './styles/site/B-restaurante.css'
import './styles/site/C-actividades.css'
import './styles/site/D-formulario.css'
import './App.css'
import StaffPage from './components/pages/StaffPage.jsx'
import {
  ActivitiesPage,
  BookingPage,
  HomePage,
  NotFoundPage,
  RestaurantPage,
  RoomsPage,
} from './pages.jsx'

const routes = {
  '/personal': { component: StaffPage, title: 'Atención de solicitudes | Jardines del Cerro' },
  '/': { component: HomePage, title: 'Jardines del Cerro Hotel Boutique & Spa' },
  '/index.html': { component: HomePage, title: 'Jardines del Cerro Hotel Boutique & Spa' },
  '/habitaciones': { component: RoomsPage, title: 'Habitaciones & Suites | Jardines del Cerro' },
  '/paginas/a-habitaciones.html': { component: RoomsPage, title: 'Habitaciones & Suites | Jardines del Cerro' },
  '/restaurante': { component: RestaurantPage, title: 'Restaurante & Bar | Jardines del Cerro' },
  '/paginas/b-restaurante.html': { component: RestaurantPage, title: 'Restaurante & Bar | Jardines del Cerro' },
  '/actividades': { component: ActivitiesPage, title: 'Actividades | Jardines del Cerro' },
  '/paginas/c-actividades.html': { component: ActivitiesPage, title: 'Actividades | Jardines del Cerro' },
  '/contacto': { component: BookingPage, title: 'Contacto & Reservas | Jardines del Cerro' },
  '/paginas/d-formulario.html': { component: BookingPage, title: 'Contacto & Reservas | Jardines del Cerro' },
}

function getCurrentPath() {
  const baseUrl = import.meta.env.BASE_URL
  const hashPath = window.location.hash.startsWith('#/') ? window.location.hash.slice(1).split('?')[0] : ''
  const pathname = window.location.pathname.startsWith(baseUrl)
    ? `/${window.location.pathname.slice(baseUrl.length)}`
    : window.location.pathname

  return (hashPath || pathname).replace(/\/+$/, '').toLowerCase() || '/'
}

function App() {
  const [path, setPath] = useState(getCurrentPath)
  const route = routes[path]
  const Page = route?.component ?? NotFoundPage
  const title = route?.title ?? 'Página no encontrada | Jardines del Cerro'

  useEffect(() => {
    document.title = title
  }, [title])

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [path])

  useEffect(() => {
    const updatePath = () => setPath(getCurrentPath())
    const navigateInternally = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin || !['http:', 'https:'].includes(url.protocol)) return
      if (url.hash && !url.hash.startsWith('#/')) return

      const targetPath = url.hash.startsWith('#/')
        ? url.hash.slice(1).split('?')[0]
        : url.pathname.startsWith(import.meta.env.BASE_URL)
          ? `/${url.pathname.slice(import.meta.env.BASE_URL.length)}`
          : url.pathname
      const normalizedTarget = targetPath.replace(/\/+$/, '').toLowerCase() || '/'
      if (!url.hash.startsWith('#/') && !Object.hasOwn(routes, normalizedTarget)) return

      event.preventDefault()
      window.history.pushState(null, '', url.href)
      updatePath()
    }

    window.addEventListener('hashchange', updatePath)
    window.addEventListener('popstate', updatePath)
    document.addEventListener('click', navigateInternally)
    return () => {
      window.removeEventListener('hashchange', updatePath)
      window.removeEventListener('popstate', updatePath)
      document.removeEventListener('click', navigateInternally)
    }
  }, [])

  return <Page />
}

export default App
