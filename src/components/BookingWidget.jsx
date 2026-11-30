import { useEffect, useState } from 'react'
import { createRequest, listServices } from '../lib/requests.js'
import FormSelect from './FormSelect.jsx'

const initialForm = { nombre: '', celular: '', email: '', servicio: null, personas: '', horario: '', fecha: '', salida: '' }
const boliviaDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit',
})

export default function BookingWidget() {
  const [form, setForm] = useState(initialForm)
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [room] = useState(() => {
    const query = window.location.hash.split('?')[1] ?? window.location.search
    return new URLSearchParams(query).get('habitacion')?.trim().slice(0, 160) || ''
  })
  const selectedService = form.servicio ?? (room ? services.find((item) => item.clave === 'hospedaje')?.servicio_id : '') ?? ''
  const service = services.find((item) => item.servicio_id === selectedService)
  const lodging = service?.clave === 'hospedaje'
  const today = boliviaDate.format()
  const invalidCheckout = Boolean(lodging && form.fecha && form.salida && form.salida <= form.fecha)

  useEffect(() => {
    let active = true
    listServices().then((data) => { if (active) { setServices(data.filter((s) => s.activo)); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])

  const updateField = ({ target: { name, value } }) => {
    setReceipt('')
    setForm((current) => name === 'servicio'
      ? { ...current, servicio: value, personas: '', horario: '', salida: '' }
      : { ...current, [name]: value })
  }
  const submitForm = async (event) => {
    event.preventDefault()
    if (busy) return
    if (invalidCheckout) {
      event.currentTarget.elements.namedItem('salida')?.focus()
      return
    }
    setBusy(true); setError(''); setReceipt('')
    try {
      if (!form.fecha || form.fecha < boliviaDate.format()) {
        throw new Error('Elige la fecha de hoy o una posterior, según la hora de Bolivia.')
      }
      if (lodging && !form.salida) {
        throw new Error('La fecha de salida debe ser posterior a la fecha de entrada.')
      }
      if (!service?.personas_opciones.includes(form.personas) || !service?.horario_opciones.includes(form.horario)) {
        throw new Error('Selecciona opciones válidas para el servicio.')
      }
      const id = await createRequest({
        ...form,
        servicio: selectedService,
        salida: lodging ? form.salida : '',
        habitacion: lodging ? room : '',
      })
      setReceipt(id); setForm(initialForm)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  return (
    <form className="formulario__card" onSubmit={submitForm} onReset={(event) => { event.preventDefault(); setForm(initialForm); setReceipt('') }}>
      {loading && <p role="status">Cargando servicios…</p>}
      {error && <div role="alert"><p>{error}</p>{!services.length && <button type="button" className="btn btn--secundario" onClick={() => { setLoading(true); setAttempt((n) => n + 1) }}>Reintentar carga</button>}</div>}
      {!loading && !error && !services.length && <p>No hay servicios disponibles.</p>}
      {room && (lodging || form.servicio === null) && <p>Habitación elegida <strong>{room}</strong></p>}
      {receipt && <p role="status">Recibimos tu solicitud. Tu referencia es <strong>{receipt}</strong>. Recepción revisará la disponibilidad y te avisará si puede confirmar tu reserva.</p>}
      <fieldset className="formulario__grupo" disabled={loading || busy || !services.length}>
        <legend className="formulario__leyenda">Datos de Contacto</legend>
        <div className="formulario__grid">
          <div className="campo"><label htmlFor="nombre" className="campo__label">Nombre completo *</label><input className="campo__input" id="nombre" name="nombre" value={form.nombre} onChange={updateField} minLength={2} maxLength={160} required autoComplete="name" /></div>
          <div className="campo"><label htmlFor="celular" className="campo__label">Teléfono / celular *</label><input className="campo__input" id="celular" name="celular" type="tel" value={form.celular} onChange={updateField} pattern="[+0-9 \(\)\-]{7,32}" maxLength={32} required autoComplete="tel" /></div>
          <div className="campo"><label htmlFor="email" className="campo__label">Correo electrónico *</label><input className="campo__input" id="email" name="email" type="email" value={form.email} onChange={updateField} maxLength={254} required autoComplete="email" /></div>
          <FormSelect id="servicio" name="servicio" label="Tipo de servicio *" value={selectedService} placeholder="Selecciona un servicio…" options={services.map((s) => ({ value: s.servicio_id, label: s.nombre }))} onChange={updateField} />
          <div className="campo"><label htmlFor="fecha" className="campo__label">{lodging ? 'Fecha de entrada *' : 'Fecha solicitada *'}</label><input className="campo__input" id="fecha" name="fecha" type="date" min={today} value={form.fecha} onChange={updateField} required /></div>
          {lodging && (
            <div className="campo">
              <label htmlFor="salida" className="campo__label">Fecha de salida *</label>
              <input
                className="campo__input"
                id="salida"
                name="salida"
                type="date"
                min={form.fecha || today}
                value={form.salida}
                onChange={updateField}
                aria-invalid={invalidCheckout || undefined}
                aria-describedby={invalidCheckout ? 'salida-error' : undefined}
                required
              />
              <div aria-live="polite">
                {invalidCheckout && (
                  <p className="campo__error" id="salida-error">
                    Elige una fecha de salida posterior a la fecha de entrada.
                  </p>
                )}
              </div>
            </div>
          )}
          {service && <>
            <FormSelect id="personas" name="personas" label="Cantidad de personas *" value={form.personas} placeholder="Selecciona cantidad…" options={service.personas_opciones} onChange={updateField} />
            <FormSelect id="horario" name="horario" label="Horario *" value={form.horario} placeholder="Selecciona horario…" options={service.horario_opciones} onChange={updateField} />
          </>}
        </div>
        <div className="formulario__acciones"><button type="reset" className="btn btn--secundario">Limpiar</button><button type="submit" className="btn btn--primario">{busy ? 'Registrando…' : 'Enviar solicitud'}</button></div>
      </fieldset>
    </form>
  )
}
