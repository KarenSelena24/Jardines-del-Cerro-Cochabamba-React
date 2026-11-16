import { hotelAsset, sitePath } from '../hotelAsset.js'

export default function ExperienceFeature({ image, alt, badge, title, description, action = 'Consultar disponibilidad' }) {
  return (
    <article className="experience-feature">
      <img src={hotelAsset(image)} alt={alt} loading="lazy" />
      <div>
        <span className="tarjeta-platillo__etiqueta">{badge}</span>
        <h2>{title}</h2>
        <p>{description}</p>
        <a href={sitePath('/contacto')} className="seccion__gridparrafo--enlace">
          {action} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}