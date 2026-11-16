import CatalogCard from '../CatalogCard.jsx'
import SiteFooter from '../SiteFooter.jsx'
import SiteHeader from '../SiteHeader.jsx'
import SubpageHeading from '../SubpageHeading.jsx'

const activities = [
  { image: 'a piscina.png', alt: 'Piscina climatizada al aire libre con vista panorámica', badge: 'Relajación', title: 'Piscina Climatizada', description: 'Disfruta de nuestra piscina al aire libre con temperatura regulada, ideal para nadar y descansar con vistas panorámicas a la montaña.', action: 'Consultar Horarios' },
  { image: 'a jardin.png', alt: 'Jardines y áreas verdes rodeados de vegetación', badge: 'Naturaleza', title: 'Jardines & Senderos', description: 'Recorre nuestras amplias zonas verdes, diseñadas para caminatas matutinas, lectura relajante y desconexión total.', action: 'Más Información' },
  { image: 'Captura de pantalla 2025-06-05 082846.png', alt: 'Ambientes comunes y zonas lounge acogedoras', badge: 'Confort', title: 'Ambientes Exclusivos', description: 'Áreas lounge, miradores privados y salones de estar acogedores para tus momentos de tranquilidad en grupo o pareja.', action: 'Más Información' },
]

export default function ActivitiesPage() {
  return (
    <>
      <SiteHeader />
      <main className="contenedor-actividades">
        <section className="actividades-seccion" aria-labelledby="actividades-titulo">
          <SubpageHeading id="actividades-titulo" tagline="EXPERIENCIAS & RECREACIÓN" title="Nuestras Actividades" description="Descubre los mejores espacios de relajación, naturaleza y esparcimiento diseñados para enriquecer tu estadía." />
          <div className="actividades__grid" aria-label="Catálogo de actividades e instalaciones">
            {activities.map((activity) => <CatalogCard key={activity.title} prefix="tarjeta-actividad" {...activity} />)}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}