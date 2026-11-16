import { HOTEL_CONTACT_EMAIL } from '../data/contact.js'
import { hotelAsset, sitePath } from '../hotelAsset.js'

export default function SiteFooter() {
  return (
    <footer className="nav3">
      <section className="nav3__contacto">
        <h3>Atención e Informes</h3>
        <p className="footer__direccion">
          <i className="fa-solid fa-location-dot" aria-hidden="true" /> <strong>Dirección:</strong> Urbanización Irlandés, Pasaje Jacaranda #30, Cochabamba, Bolivia.<br />
          <i className="fa-solid fa-clock" aria-hidden="true" /> <strong>Recepción:</strong> Atención las 24 horas.<br />
          <i className="fa-solid fa-envelope" aria-hidden="true" /> <strong>Email:</strong> <a href={`mailto:${HOTEL_CONTACT_EMAIL}`}>{HOTEL_CONTACT_EMAIL}</a>
        </p>
        <a href={sitePath('/contacto')} className="nav3__boton--reserva" aria-label="Ir al formulario para solicitar una reserva">Reservar Estancia</a>
      </section>
      <section className="nav3__redes">
        <img className="nav3__redes--img" src={hotelAsset('Artboard 1.png')} alt="Logotipo oficial de Jardines del Cerro Hotel Boutique" width="100" height="100" />
        <h2>Jardines del Cerro</h2>
        <p className="footer__subtitulo">Hotel Boutique & Spa · Cochabamba</p>
        <div className="nav3__social-icons">
          <a href={`mailto:${HOTEL_CONTACT_EMAIL}`} aria-label="Enviar correo al hotel"><i className="fa-solid fa-envelope" aria-hidden="true" /></a>
        </div>
        <p className="copyright">&copy; 2026 Jardines del Cerro Hotel Boutique. Todos los derechos reservados.</p>
      </section>
    </footer>
  )
}