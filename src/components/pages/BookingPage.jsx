import BookingWidget from '../BookingWidget.jsx'
import SiteFooter from '../SiteFooter.jsx'
import SiteHeader from '../SiteHeader.jsx'
import SubpageHeading from '../SubpageHeading.jsx'

export default function BookingPage() {
  return (
    <>
      <SiteHeader />
      <main className="contenedor-formulario">
        <section className="formulario-seccion" aria-labelledby="formulario-titulo">
          <SubpageHeading id="formulario-titulo" tagline="RESERVAS & CONSULTAS" title="Solicitud de Servicio" description="Envía una solicitud. Recepción revisará la disponibilidad antes de confirmar tu reserva." />
          <BookingWidget />
        </section>
      </main>
      <SiteFooter />
    </>
  )
}