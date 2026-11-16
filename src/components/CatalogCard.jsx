import { hotelAsset, sitePath } from '../hotelAsset.js'

export default function CatalogCard({ prefix, image, alt, badge, title, description, action, href = sitePath('/contacto') }) {
  return (
    <article className={prefix}>
      <div className={`${prefix}__media`}>
        <img src={hotelAsset(image)} alt={alt} className={`${prefix}__img`} loading="lazy" />
        <span className={`${prefix}__etiqueta`}>{badge}</span>
      </div>
      <div className={`${prefix}__cuerpo`}>
        <h2 className={`${prefix}__titulo`}>{title}</h2>
        <p className={`${prefix}__texto`}>{description}</p>
        <a href={href} className={`${prefix}__btn`}>{action}</a>
      </div>
    </article>
  )
}