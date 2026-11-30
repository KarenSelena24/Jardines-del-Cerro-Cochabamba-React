import { useState } from 'react'
import serviceOptions from '../data/serviceOptions.js'
import FormSelect from './FormSelect.jsx'
import { HOTEL_CONTACT_EMAIL } from '../data/contact.js'

const initialForm = { nombre: '', celular: '', email: '', servicio: '', personas: '', horario: '', fecha: '' }
const serviceLabels = {
  hospedaje: 'Hospedaje y Habitaciones',
  restaurante: 'Restaurante y Gastronomía',
  piscina: 'Uso de Piscina y Jardines',
  eventos: 'Eventos Privados',
}
const services = Object.entries(serviceLabels).map(([value, label]) => ({ value, label }))
const boliviaDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit',
})

export default function BookingWidget() {
  const [form, setForm] = useState(initialForm)
  const [emailHref, setEmailHref] = useState('')
  const [error, setError] = useState('')
  const service = serviceOptions[form.servicio]

  const updateField = ({ target: { name, value } }) => {
    setEmailHref('')
    setError('')
    setForm((current) => name === 'servicio'
      ? { ...current, servicio: value, personas: '', horario: '' }
      : { ...current, [name]: value })
  }
  const submitForm = (event) => {
    event.preventDefault()
    if (form.fecha < boliviaDate.format()) {
      setError('Elige la fecha de hoy o una posterior, según la hora de Bolivia.')
      return
    }
    if (!service?.people.includes(form.personas) || !service.schedules.includes(form.horario)) {
      setError('Selecciona opciones válidas para el servicio.')
      return
    }

    const subject = 'Solicitud de ' + serviceLabels[form.servicio]
    const body = [
      'Nombre: ' + form.nombre.trim(),
      'Teléfono: ' + form.celular.trim(),
      'Correo: ' + form.email.trim(),
      'Servicio: ' + serviceLabels[form.servicio],
      'Fecha solicitada: ' + form.fecha,
      'Personas: ' + form.personas,
      'Horario: ' + form.horario,
    ].join('\n')
    setError('')
    setEmailHref('mailto:' + HOTEL_CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body))
  }

  const resetForm = (event) => {
    event.preventDefault()
    setForm(initialForm)
    setError('')
    setEmailHref('')
  }

  return (
    <form className="formulario__card" onSubmit={submitForm} onReset={resetForm}>
      {error && <p role="alert">{error}</p>}
      <fieldset className="formulario__grupo">
        <legend className="formulario__leyenda">Datos de Contacto</legend>
        <div className="formulario__grid">
          <div className="campo"><label htmlFor="nombre" className="campo__label">Nombre completo *</label><input className="campo__input" id="nombre" name="nombre" value={form.nombre} onChange={updateField} minLength={2} maxLength={160} required autoComplete="name" /></div>
          <div className="campo"><label htmlFor="celular" className="campo__label">Teléfono / celular *</label><input className="campo__input" id="celular" name="celular" type="tel" value={form.celular} onChange={updateField} pattern="[+0-9 \(\)\-]{7,32}" maxLength={32} required autoComplete="tel" /></div>
          <div className="campo"><label htmlFor="email" className="campo__label">Correo electrónico *</label><input className="campo__input" id="email" name="email" type="email" value={form.email} onChange={updateField} maxLength={254} required autoComplete="email" /></div>
          <FormSelect id="servicio" name="servicio" label="Tipo de servicio *" value={form.servicio} placeholder="Selecciona un servicio…" options={services} onChange={updateField} />
          <div className="campo"><label htmlFor="fecha" className="campo__label">Fecha solicitada *</label><input className="campo__input" id="fecha" name="fecha" type="date" min={boliviaDate.format()} value={form.fecha} onChange={updateField} required /></div>
          {service && <>
            <FormSelect id="personas" name="personas" label={service.peopleLabel} value={form.personas} placeholder="Selecciona cantidad…" options={service.people} onChange={updateField} />
            <FormSelect id="horario" name="horario" label={service.scheduleLabel} value={form.horario} placeholder="Selecciona horario…" options={service.schedules} onChange={updateField} />
          </>}
        </div>
        <div className="formulario__acciones"><button type="reset" className="btn btn--secundario">Limpiar</button><button type="submit" className="btn btn--primario">Preparar solicitud</button></div>
      </fieldset>
      {emailHref && (
        <div className="formulario__acciones">
          <p role="status">Solicitud preparada. Revísala y envíala desde tu aplicación de correo.</p>
          <a className="btn btn--primario" href={emailHref}>Abrir aplicación de correo</a>
        </div>
      )}
    </form>
  )
}
