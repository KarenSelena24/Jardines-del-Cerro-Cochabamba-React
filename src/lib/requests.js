import { getSupabaseClient } from './supabase.js'

export async function listServices() {
  const { data, error } = await getSupabaseClient().from('servicio').select('*').order('nombre')
  if (error) throw new Error('No se pudieron cargar los servicios. Intenta nuevamente.')
  return data
}

export async function createRequest(form) {
  const { data, error } = await getSupabaseClient().rpc('crear_solicitud', {
    p_servicio_id: form.servicio, p_nombre: form.nombre.trim(),
    p_telefono: form.celular.trim(), p_correo: form.email.trim(),
    p_personas: form.personas, p_horario: form.horario, p_fecha: form.fecha,
  })
  if (error || !data) throw new Error('No se confirmó el registro. Revisa los datos y la conexión antes de volver a enviar.')
  return data
}

export async function listRequests() {
  const { data, error } = await getSupabaseClient().from('solicitud_servicio')
    .select('*, servicio(nombre)').order('creado_en', { ascending: false }).limit(200)
  if (error) throw new Error('No se pudieron consultar las solicitudes.')
  return data
}

export async function saveRequest(id, changes, modifiedAt) {
  const client = getSupabaseClient()
  const { data, error } = await client.from('solicitud_servicio').update(changes)
    .eq('solicitud_id', id).eq('modificado_en', modifiedAt).select('solicitud_id').single()
  if (error || !data) throw new Error('No se guardó: verifica tus permisos o recarga por cambios de otro usuario.')
  const { data: saved, error: readError } = await client.from('solicitud_servicio')
    .select('*').eq('solicitud_id', id).single()
  if (readError || !saved) throw new Error('No se pudo verificar el registro guardado. Recarga antes de continuar.')
  return saved
}
