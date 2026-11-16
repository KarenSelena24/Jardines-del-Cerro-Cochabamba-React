export default function SubpageHeading({ id, tagline, title, description }) {
  return (
    <div className="subpage-heading">
      <p className="subpage-heading__tagline">{tagline}</p>
      <h1 id={id} className="subpage-heading__title">{title}</h1>
      <p className="subpage-heading__description">{description}</p>
    </div>
  )
}