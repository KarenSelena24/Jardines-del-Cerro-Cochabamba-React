import { useEffect, useState } from 'react'
import { getSupabaseClient } from '../../lib/supabase.js'
import { listRequests, listServices, saveRequest } from '../../lib/requests.js'
import SiteHeader from '../SiteHeader.jsx'
import SiteFooter from '../SiteFooter.jsx'

function RequestEditor({ item, services, admin, onSave, busy }) {
  const [draft, setDraft] = useState(item)
  const service = services.find((s) => s.servicio_id === draft.servicio_id)
  const change = ({ target: { name, value, checked, type } }) => setDraft((old) => ({ ...old, [name]: type === 'checkbox' ? checked : value }))
  return <form className="formulario__card" onSubmit={(e) => { e.preventDefault(); onSave(item, Object.fromEntries(['nombre','telefono','correo','servicio_id','personas','horario','fecha','estado', ...(admin ? ['activo'] : [])].map((k) => [k,draft[k]]))) }}>
    <h2>{item.nombre}</h2><p>Referencia: {item.solicitud_id} · {item.activo ? 'Activa' : 'Desactivada'}</p>
    {item.habitacion && <p>Habitación solicitada <strong>{item.habitacion}</strong></p>}
    {item.fecha_salida && <p>Fecha de salida <strong>{item.fecha_salida}</strong></p>}
    <fieldset disabled={busy}><legend>Editar solicitud</legend><div className="formulario__grid">
      {['nombre','telefono','correo','fecha'].map((name) => <label key={name}>{name}<input className="campo__input" name={name} type={name === 'fecha' ? 'date' : name === 'correo' ? 'email' : 'text'} value={draft[name]} onChange={change} required maxLength={name === 'nombre' ? 160 : name === 'telefono' ? 32 : 254} /></label>)}
      <label>Servicio<select className="campo__input" value={draft.servicio_id} onChange={(e) => setDraft((old) => ({ ...old, servicio_id: e.target.value, personas: '', horario: '' }))}>{services.map((s) => <option key={s.servicio_id} value={s.servicio_id}>{s.nombre}{!s.activo && ' (inactivo)'}</option>)}</select></label>
      {['personas','horario'].map((name) => <label key={name}>{name}<select className="campo__input" name={name} value={draft[name]} onChange={change} required><option value="">Selecciona…</option>{[...new Set([...(service?.[`${name === 'personas' ? 'personas' : 'horario'}_opciones`] ?? []), draft[name]].filter(Boolean))].map((value) => <option key={value}>{value}</option>)}</select></label>)}
      <label>Estado<select className="campo__input" name="estado" value={draft.estado} onChange={change}>{['pendiente','confirmada','cancelada'].map((s) => <option key={s}>{s}</option>)}</select></label>
      {admin && <label><input type="checkbox" name="activo" checked={draft.activo} onChange={change} /> Activa (desmarcar para desactivar)</label>}
    </div><button className="btn btn--primario">Guardar cambios</button></fieldset>
  </form>
}

function ServiceEditor({ item, onSave, busy }) {
  const [draft, setDraft] = useState(item ?? { clave: '', nombre: '', activo: true, personas_opciones: [], horario_opciones: [] })
  return <form className="formulario__card" onSubmit={(e) => { e.preventDefault(); onSave(item?.servicio_id, draft) }}><h3>{item ? item.nombre : 'Nuevo servicio'}</h3><fieldset disabled={busy}><legend>Catálogo</legend>
    {['clave','nombre'].map((k) => <label key={k}>{k}<input className="campo__input" value={draft[k]} required maxLength={k === 'clave' ? 40 : 160} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /></label>)}
    {['personas_opciones','horario_opciones'].map((k) => <label key={k}>{k === 'personas_opciones' ? 'Personas' : 'Horarios'} (una opción por línea)<textarea className="campo__input" required value={draft[k].join('\n')} onChange={(e) => setDraft({ ...draft, [k]: e.target.value.split('\n') })} /></label>)}
    <label><input type="checkbox" checked={draft.activo} onChange={(e) => setDraft({ ...draft, activo: e.target.checked })} /> Activo</label><button className="btn btn--primario">Guardar servicio</button>
  </fieldset></form>
}

export default function StaffPage() {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState('')
  const [requests, setRequests] = useState([])
  const [services, setServices] = useState([])
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('')
  const [reload, setReload] = useState(0)
  useEffect(() => {
    let active = true
    let subscription
    try {
      const client = getSupabaseClient()
      subscription = client.auth.onAuthStateChange((_event, session) => { if (active) { setUser(session?.user ?? null); setRole(''); setRequests([]); setServices([]); setReload((n) => n + 1) } }).data.subscription
    } catch { setTimeout(() => { if (active) { setMessage('Configura Supabase para acceder al personal.'); setBusy(false) } }, 0) }
    return () => { active = false; subscription?.unsubscribe() }
  }, [])
  useEffect(() => {
    let active = true
    async function load() {
      if (!user) { if (active) setBusy(false); return }
      setBusy(true)
      try {
        const { data, error } = await getSupabaseClient().rpc('rol_actual')
        if (error || !['recepcion','administrador'].includes(data)) throw new Error('Tu cuenta no tiene un rol autorizado.')
        const [rows, catalog] = await Promise.all([listRequests(), listServices()])
        if (active) { setRole(data); setRequests(rows); setServices(catalog) }
      } catch (err) { if (active) setMessage(err.message) }
      finally { if (active) setBusy(false) }
    }
    load()
    return () => { active = false }
  }, [user, reload])
  const login = async (e) => {
    e.preventDefault(); setBusy(true); setMessage('')
    const fields = new FormData(e.currentTarget)
    try {
      const { error } = await getSupabaseClient().auth.signInWithPassword({ email: fields.get('email'), password: fields.get('password') })
      if (error) throw new Error('No se pudo iniciar sesión. Revisa tus credenciales.')
    } catch (err) { setMessage(err.message) }
    finally { setBusy(false) }
  }
  const save = async (item, changes) => {
    setBusy(true); setMessage('')
    try { await saveRequest(item.solicitud_id, changes, item.modificado_en); setMessage('Cambios guardados y registro consultado nuevamente.'); setReload((n) => n + 1) }
    catch (err) { setMessage(err.message) }
    finally { setBusy(false) }
  }
  const saveService = async (id, draft) => {
    setBusy(true); setMessage('')
    try {
      const values = Object.fromEntries(['clave','nombre','activo','personas_opciones','horario_opciones'].map((k) => [k, Array.isArray(draft[k]) ? draft[k].map((s) => s.trim()).filter(Boolean) : draft[k]]))
      const table = getSupabaseClient().from('servicio')
      const query = id ? table.update(values).eq('servicio_id', id) : table.insert(values)
      const { data, error } = await query.select('servicio_id').single()
      if (error || !data) throw new Error('No se guardó el servicio. Revisa los valores y permisos.')
      const verified = await listServices()
      if (!verified.some((s) => s.servicio_id === data.servicio_id)) throw new Error('No se pudo verificar el servicio guardado.')
      setMessage('Servicio guardado y verificado.'); setReload((n) => n + 1)
    } catch (err) { setMessage(err.message) }
    finally { setBusy(false) }
  }
  return <><SiteHeader /><main className="contenedor-formulario"><section className="formulario-seccion"><h1>Atención de solicitudes</h1>
    {message && <p role="status">{message}</p>}{busy && <p role="status">Procesando…</p>}
    {!user ? <form className="formulario__card" onSubmit={login}><label>Correo<input className="campo__input" name="email" type="email" required autoComplete="username" /></label><label>Contraseña<input className="campo__input" name="password" type="password" required autoComplete="current-password" /></label><button className="btn btn--primario" disabled={busy}>Iniciar sesión</button></form> : <>
      <button className="btn btn--secundario" disabled={busy} onClick={async () => { try { const { error } = await getSupabaseClient().auth.signOut(); if (error) throw error } catch { setMessage('No se pudo cerrar la sesión. Intenta nuevamente.') } }}>Cerrar sesión</button>
      <button className="btn btn--secundario" disabled={busy} onClick={() => setReload((n) => n + 1)}>Recargar</button>
      {role && <><p>Rol: {role}. Se muestran las 200 solicitudes más recientes, incluidas las desactivadas.</p>{!busy && !requests.length && <p>No hay solicitudes registradas.</p>}{requests.map((item) => <RequestEditor key={`${item.solicitud_id}-${item.modificado_en}`} item={item} services={services} admin={role === 'administrador'} busy={busy} onSave={save} />)}
      {role === 'administrador' && <><h2>Servicios</h2><ServiceEditor key={`new-${reload}`} busy={busy} onSave={saveService} />{services.map((item) => <ServiceEditor key={`${item.servicio_id}-${reload}`} item={item} busy={busy} onSave={saveService} />)}</>}</>}
    </>}
  </section></main><SiteFooter /></>
}
