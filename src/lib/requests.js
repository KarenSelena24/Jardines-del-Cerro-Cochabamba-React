import { getSupabaseClient } from './supabase.js'

export async function listServices() {
  const { data, error } = await getSupabaseClient().from('servicio').select('*').order('nombre')
  if (error) throw new Error('No se pudieron cargar los servicios. Intenta nuevamente.')
  return data
}

export async function createRequest(form) {
  const { data, error } = await getSupabaseClient().rpc(form.salida ? 'crear_solicitud_hospedaje' : 'crear_solicitud', {
    p_servicio_id: form.servicio, p_nombre: form.nombre.trim(),
    p_telefono: form.celular.trim(), p_correo: form.email.trim(),
    p_personas: form.personas, p_horario: form.horario, p_fecha: form.fecha,
    ...(form.salida && { p_fecha_salida: form.salida, p_habitacion: form.habitacion || null }),
  })
  if (error?.code === '23514') {
    if (error.message === 'Fecha pasada') throw new Error('Elige la fecha de hoy o una posterior, según la hora de Bolivia.')
    if (error.message === 'Servicio u opciones incompatibles' || error.message === 'Servicio inactivo') {
      throw new Error('Cambió la disponibilidad del servicio. Recarga la página y vuelve a elegir las opciones.')
    }
    if (error.message.includes('solicitud_servicio_telefono_check')) throw new Error('Revisa el teléfono. Usa entre 7 y 32 caracteres: números, espacios, +, paréntesis o guiones.')
    if (error.message.includes('solicitud_servicio_correo_check')) throw new Error('Ingresa un correo electrónico válido, como nombre@dominio.com.')
    if (error.message.includes('solicitud_servicio_nombre_check')) throw new Error('Ingresa un nombre de al menos dos caracteres.')
  }
  if (error?.code === '23503') throw new Error('El servicio ya no está disponible. Recarga la página y elige otro.')
  if (error || !data) throw new Error('No se pudo comprobar el registro. Si el problema continúa, consulta con recepción antes de reenviar.')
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
