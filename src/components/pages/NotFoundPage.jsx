import SiteFooter from '../SiteFooter.jsx'
import SiteHeader from '../SiteHeader.jsx'
import SubpageHeading from '../SubpageHeading.jsx'
import { sitePath } from '../../hotelAsset.js'

export default function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main className="contenedor-formulario">
        <section className="formulario-seccion" aria-labelledby="not-found-title">
          <SubpageHeading id="not-found-title" tagline="ERROR 404" title="Página no encontrada" description="La dirección que buscas no existe o fue movida." />
          <a className="btn btn--primario" href={sitePath('/')}>Volver al inicio</a>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}