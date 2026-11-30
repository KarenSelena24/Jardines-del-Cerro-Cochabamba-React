import CatalogCard from './CatalogCard.jsx'
import { sitePath } from '../hotelAsset.js'

export default function RoomCard({ room }) {
  const query = new URLSearchParams({ habitacion: room.title })
  return <CatalogCard prefix="tarjeta-habitacion" {...room} href={sitePath(`/contacto?${query}`)} />
}
