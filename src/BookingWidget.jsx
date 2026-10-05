import { useEffect, useState } from 'react'
import { HOTEL_CONTACT_EMAIL } from './data/contact.js'

const serviceOptions = {
  hospedaje: {
    peopleLabel: 'Cantidad de Huéspedes *',
    people: [
      '1 Persona (Individual)',
      '2 Personas (Pareja / Doble)',
      '3 Personas (Familiar Corta)',
      '4 Personas (Familiar Suite)',
      '5+ Personas (Grupo)',
    ],
    scheduleLabel: 'Horario de Check-in Estimado *',
    schedules: ['Mañana (10:00 AM - 12:00 PM)', 'Tarde (14:00 PM - 18:00 PM)', 'Noche (19:00 PM - 22:00 PM)'],
  },
  restaurante: {
    peopleLabel: 'Cantidad de Comensales *',
    people: ['Mesa para 1 - 2 personas', 'Mesa para 3 - 4 personas', 'Mesa para 5 - 8 personas', 'Mesa para más de 8 personas'],
    scheduleLabel: 'Horario de Reserva *',
    schedules: ['Almuerzo Turno 1 (12:00 PM - 13:30 PM)', 'Almuerzo Turno 2 (13:30 PM - 15:00 PM)', 'Cena Turno 1 (19:00 PM - 20:30 PM)', 'Cena Turno 2 (20:30 PM - 22:00 PM)'],
  },
  piscina: {
    peopleLabel: 'Cantidad de Visitantes *',
    people: ['Pase individual (1 Persona)', 'Pase para 2 Personas', 'Pase Familiar (3 a 5 Personas)', 'Pase Grupal (Más de 5 Personas)'],
    scheduleLabel: 'Turno de Uso *',
    schedules: ['Turno Mañana (09:00 AM - 13:00 PM)', 'Turno Tarde (14:00 PM - 18:00 PM)', 'Día Completo (09:00 AM - 18:00 PM)'],
  },
  eventos: {
    peopleLabel: 'Estimación de Invitados *',
    people: ['Evento Íntimo (10 - 25 Personas)', 'Evento Mediano (25 - 50 Personas)', 'Gran Evento (50 - 100 Personas)', 'Más de 100 Personas'],
    scheduleLabel: 'Jornada del Evento *',
    schedules: ['Jornada Diurna (09:00 AM - 16:00 PM)', 'Jornada Nocturna (17:00 PM - 00:00 AM)', 'Jornada Completa (Todo el Día)'],
  },
}

const initialForm = {
  nombre: '',
  celular: '',
  email: '',
  servicio: '',
  personas: '',
  horario: '',
}

function SelectField({ id, name, label, value, options, placeholder, disabled = false, onChange }) {
  return (
    <div className="campo">
      <label htmlFor={id} className="campo__label">{label}</label>
      <select id={id} name={name} className="campo__input campo__select" value={value} required disabled={disabled} onChange={onChange}>
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value
          const label = typeof option === 'string' ? option : option.label
          return <option key={value} value={value}>{label}</option>
        })}
      </select>
    </div>
  )
}

export default function BookingWidget() {
  const [form, setForm] = useState(initialForm)
  const [submission, setSubmission] = useState('closed')
  const service = serviceOptions[form.servicio]
  const serviceLabels = {
    hospedaje: 'Hospedaje y Habitaciones',
    restaurante: 'Restaurante y Gastronomía',
    piscina: 'Uso de Piscina y Jardines',
    eventos: 'Eventos Privados',
  }
  const emailBody = [
    `Nombre: ${form.nombre}`,
    `Teléfono: ${form.celular}`,
    `Correo: ${form.email}`,
    `Servicio: ${serviceLabels[form.servicio] ?? ''}`,
    `Personas: ${form.personas}`,
    `Horario: ${form.horario}`,
  ].join('\n')
  const emailHref = `mailto:${HOTEL_CONTACT_EMAIL}?subject=${encodeURIComponent(`Solicitud de ${serviceLabels[form.servicio] ?? 'información'}`)}&body=${encodeURIComponent(emailBody)}`

  useEffect(() => {
    if (submission === 'closed') return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSubmission('closed')
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [submission])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const updateService = (event) => {
    setForm((current) => ({ ...current, servicio: event.target.value, personas: '', horario: '' }))
  }

  const resetForm = (event) => {
    event.preventDefault()
    setForm(initialForm)
  }

  const submitForm = (event) => {
    event.preventDefault()
    setSubmission('ready')
  }

  return (
    <>
      <form className="formulario__card" onSubmit={submitForm} onReset={resetForm}>
        <fieldset className="formulario__grupo">
          <legend className="formulario__leyenda">Datos de Contacto</legend>

          <div className="formulario__grid">
            <div className="campo">
              <label htmlFor="nombre" className="campo__label">Nombre Completo *</label>
              <input id="nombre" name="nombre" className="campo__input" type="text" placeholder="Ej. Carlos Mendoza" value={form.nombre} required onChange={updateField} />
            </div>
            <div className="campo">
              <label htmlFor="celular" className="campo__label">Número de Teléfono / Celular *</label>
              <input id="celular" name="celular" className="campo__input" type="tel" placeholder="+591 70000000" value={form.celular} required onChange={updateField} />
            </div>
            <div className="campo">
              <label htmlFor="email" className="campo__label">Correo Electrónico *</label>
              <input id="email" name="email" className="campo__input" type="email" placeholder="correo@ejemplo.com" value={form.email} required onChange={updateField} />
            </div>
            <SelectField
              id="servicio"
              name="servicio"
              label="Tipo de Servicio *"
              value={form.servicio}
              placeholder="Selecciona un servicio..."
              options={[
                ['hospedaje', 'Hospedaje y Habitaciones'],
                ['restaurante', 'Restaurante y Gastronomía'],
                ['piscina', 'Uso de Piscina y Jardines'],
                ['eventos', 'Eventos Privados'],
              ].map(([value, label]) => ({ value, label }))}
              onChange={updateService}
            />
          </div>

          {service && (
            <div className="formulario__grid formulario__grid--detalles">
              <SelectField
                id="personas"
                name="personas"
                label={service.peopleLabel}
                value={form.personas}
                placeholder="Selecciona cantidad..."
                options={service.people}
                onChange={updateField}
              />
              <SelectField
                id="horario"
                name="horario"
                label={service.scheduleLabel}
                value={form.horario}
                placeholder="Selecciona un horario..."
                options={service.schedules}
                onChange={updateField}
              />
            </div>
          )}

          <div className="formulario__acciones">
            <button type="reset" className="btn btn--secundario">Limpiar</button>
            <button type="submit" className="btn btn--primario">Preparar solicitud</button>
          </div>
        </fieldset>
      </form>

      {submission !== 'closed' && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="submission-title">
          <div className="modal-card">
            <div className="modal-estado" aria-live="polite">
              <div className="modal__icono-exito"><i className="fa-solid fa-envelope" aria-hidden="true" /></div>
              <h3 id="submission-title" className="modal__titulo">Solicitud lista para enviar</h3>
              <p className="modal__texto">Se abrirá tu aplicación de correo con los datos preparados. El mensaje solo se envía cuando lo confirmes allí.</p>
              <a className="btn btn--primario" href={emailHref}>Abrir aplicación de correo</a>
              <button type="button" className="btn btn--secundario" onClick={() => setSubmission('closed')}>Volver al formulario</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}