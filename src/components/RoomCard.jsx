import CatalogCard from './CatalogCard.jsx'

export default function RoomCard({ room }) {
  return <CatalogCard prefix="tarjeta-habitacion" {...room} />
}