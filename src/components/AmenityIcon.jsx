export default function AmenityIcon({ icon, children }) {
  return (
    <span className="amenity-icon">
      <i className={icon} aria-hidden="true" />
      {children}
    </span>
  )
}