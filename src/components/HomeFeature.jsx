import AmenityIcon from './AmenityIcon.jsx'
import { hotelAsset } from '../hotelAsset.js'

export default function HomeFeature({ section }) {
  return (
    <section className={`seccion__grid${section.inverse ? ' seccion__grid--inverso' : ''}`} aria-labelledby={section.id}>
      <div className="seccion__gridfotos">
        {section.photos.map(([image, alt]) => (
          <img key={image} className="seccion__gridfotos--imagen" src={hotelAsset(image)} alt={alt} loading="lazy" />
        ))}
      </div>
      <div className="seccion__gridparrafo">
        <span className="badge-seccion">{section.badge}</span>
        <h2 id={section.id} className="seccion__gridparrafo--titulo">{section.title}</h2>
        <p className="seccion__gridparrafo--texto">{section.description}</p>
        <ul className="lista-caracteristicas">
          {section.features.map((feature) => (
            <li key={feature}><AmenityIcon icon="fa-solid fa-check">{feature}</AmenityIcon></li>
          ))}
        </ul>
        <a className="seccion__gridparrafo--enlace" href={section.href}>
          {section.link} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}