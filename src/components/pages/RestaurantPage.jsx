import CatalogCard from '../CatalogCard.jsx'
import ExperienceFeature from '../ExperienceFeature.jsx'
import SiteFooter from '../SiteFooter.jsx'
import SiteHeader from '../SiteHeader.jsx'
import SubpageHeading from '../SubpageHeading.jsx'
import TabbedPanel from '../TabbedPanel.jsx'

const restaurantDishes = [
	{ image: 'comida uno.png', alt: 'Plato especial gourmet elaborado con ingredientes orgánicos', badge: 'Especialidad', title: 'Platos Gourmet', description: 'Preparaciones exclusivas del chef con carnes seleccionadas e ingredientes frescos de la región.', action: 'Reservar Mesa' },
	{ image: 'foto pizza.png', alt: 'Pizza artesanal recién horneada a la leña', badge: 'Artesanal', title: 'Pizzas a la Leña', description: 'Masas de fermentación lenta, queso fundido de primera calidad e ingredientes tradicionales.', action: 'Reservar Mesa' },
	{ image: 'foto helado.png', alt: 'Helados y postres artesanales de la casa', badge: 'Postres', title: 'Helados & Dulces', description: 'Postres de autor y helados elaborados en casa para cerrar tu cena con el toque dulce perfecto.', action: 'Reservar Mesa' },
]

export default function RestaurantPage() {
	const tabs = [
		{ id: 'restaurante', label: 'Restaurante', content: <div className="restaurante__grid">{restaurantDishes.map((dish) => <CatalogCard key={dish.title} prefix="tarjeta-platillo" {...dish} />)}</div> },
		{ id: 'bar', label: 'Bar', content: <ExperienceFeature image="comida tres.png" alt="Cócteles de autor en la terraza bar" badge="Terraza Bar" title="Cócteles de autor" description="Por las tardes, relájate en nuestro bar y disfruta de bebidas y cócteles en la terraza del hotel." /> },
		{ id: 'parrilla', label: 'Parrilla', content: <ExperienceFeature image="foto cena.png" alt="Cena y parrilla en la terraza del hotel" badge="BBQ" title="Parrilla al aire libre" description="Disfruta de la zona de parrillas al aire libre, junto a nuestra terraza y espacios para compartir." /> },
		{ id: 'piscina', label: 'Piscina', content: <ExperienceFeature image="a piscina.png" alt="Piscina al aire libre en Jardines del Cerro" badge="Bienestar" title="Piscina al aire libre" description="Renueva energías en la piscina exterior y consulta los horarios de uso para huéspedes y visitantes." action="Consultar horarios" /> },
	]

	return (
		<>
			<SiteHeader />
			<main className="contenedor-restaurante">
				<section className="restaurante-seccion" aria-labelledby="restaurante-titulo">
					<SubpageHeading id="restaurante-titulo" tagline="GASTRONOMÍA & SABORES" title="Nuestro Restaurante" description="Una experiencia culinaria única que combina ingredientes locales, sazón artesanal y una vista inolvidable." />
					<TabbedPanel tabs={tabs} label="Restaurante, bar, parrilla y piscina" />
				</section>
			</main>
			<SiteFooter />
		</>
	)
}
