import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const values = Object.fromEntries((await fs.readFile('.env.local','utf8')).split(/\r?\n/).filter(s=>s.includes('=')).map(s=>[s.slice(0,s.indexOf('=')),s.slice(s.indexOf('=')+1)]))
const url=values.VITE_SUPABASE_URL, key=values.VITE_SUPABASE_PUBLISHABLE_KEY
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}
const root=createClient(url,process.env.SUPABASE_TEST_SERVICE_KEY,options)
const anon=createClient(url,key,options)
const marker=randomUUID(), users=[], requests=[], services=[]
const lines=[]
function ok(value,label){assert.ok(value,label);lines.push(`OK ${lines.length+1}: ${label}`);console.log(lines.at(-1))}
async function good(query){const {data,error}=await query;if(error)throw new Error(`${error.code}: ${error.message}`);return data}
try {
 const catalog=await good(anon.from('servicio').select('*'));ok(catalog.length===4,'catálogo remoto público: cuatro servicios')
 const s=catalog.find(x=>x.clave==='restaurante')
 const args={p_servicio_id:s.servicio_id,p_nombre:'Prueba ficticia '+marker,p_telefono:'+591 70000000',p_correo:'prueba@example.invalid',p_personas:s.personas_opciones[0],p_horario:s.horario_opciones[0],p_fecha:'2099-01-01'}
 const id=await good(anon.rpc('crear_solicitud',args));requests.push(id);ok(!!id,'alta pública remota devuelve referencia')
 ok(!!(await anon.from('solicitud_servicio').select('*')).error,'anónimo no lista solicitudes')
 ok(!!(await anon.from('solicitud_servicio').select('*').eq('solicitud_id',id)).error,'UUID no permite lectura anónima')
 ok(!!(await anon.rpc('crear_solicitud',{...args,p_personas:'opción inválida'})).error,'servidor remoto rechaza opciones inválidas')
 ok(!!(await anon.rpc('crear_solicitud',{...args,p_fecha:'2000-01-01'})).error,'servidor remoto rechaza fecha pasada')
 const roles=await good(root.from('rol').select('*'))
 const clients={}
 for(const role of ['recepcion','administrador','sin_rol']){
  const email=`integration-${role}-${marker}@example.com`, password=randomUUID()+randomUUID()
  const created=await good(root.auth.admin.createUser({email,password,email_confirm:true}))
  users.push(created.user.id)
  if(role!=='sin_rol') await good(root.from('cuenta').insert({cuenta_id:created.user.id,rol_id:roles.find(r=>r.nombre===role).rol_id}))
  const client=createClient(url,key,options)
  await good(client.auth.signInWithPassword({email,password}));clients[role]=client
 }
 ok(Object.keys(clients).length===3,'tres sesiones Auth reales creadas con datos ficticios')
 const read=async(client)=>good(client.from('solicitud_servicio').select('*').eq('solicitud_id',id))
 ok((await read(clients.sin_rol)).length===0,'cuenta sin rol no lee solicitud por UUID')
 ok(!!(await clients.sin_rol.from('cuenta').insert({cuenta_id:users[2],rol_id:roles[1].rol_id})).error,'cuenta sin rol no se asigna privilegios')
 let row=(await read(clients.recepcion))[0];ok(row?.estado==='pendiente','recepción lee alta pública con estado pendiente')
 await good(clients.recepcion.from('solicitud_servicio').update({nombre:'Contacto corregido ficticio',estado:'cancelada'}).eq('solicitud_id',id).eq('modificado_en',row.modificado_en).select().single())
 ok((await read(clients.recepcion))[0].estado==='cancelada','recepción modifica y vuelve a consultar cancelación')
 const stale=await good(clients.recepcion.from('solicitud_servicio').update({estado:'confirmada'}).eq('solicitud_id',id).eq('modificado_en',row.modificado_en).select())
 ok(stale.length===0,'edición con versión antigua no modifica filas')
 ok(!!(await clients.recepcion.from('solicitud_servicio').update({activo:false}).eq('solicitud_id',id)).error,'recepción no desactiva en API remota')
 ok(!!(await clients.recepcion.from('solicitud_servicio').update({solicitud_id:randomUUID()}).eq('solicitud_id',id)).error,'personal no modifica identificador')
 await good(clients.administrador.from('solicitud_servicio').update({activo:false}).eq('solicitud_id',id).select().single())
 ok((await read(clients.administrador))[0].activo===false,'administración desactiva y consulta historial')
 await good(clients.administrador.from('solicitud_servicio').update({activo:true}).eq('solicitud_id',id).select().single())
 ok((await read(clients.administrador))[0].activo===true,'administración reactiva solicitud')
 const serviceValues={clave:'prueba_'+marker.replaceAll('-','').slice(0,20),nombre:'Servicio ficticio',personas_opciones:['1 persona'],horario_opciones:['Turno ficticio']}
 ok(!!(await clients.recepcion.from('servicio').insert(serviceValues)).error,'recepción no crea servicios')
 const created=await good(clients.administrador.from('servicio').insert(serviceValues).select().single());services.push(created.servicio_id)
 ok(!!created.servicio_id,'administración crea servicio remoto')
 await good(clients.administrador.from('servicio').update({nombre:'Servicio ficticio editado',activo:false}).eq('servicio_id',created.servicio_id).select().single())
 ok((await good(anon.from('servicio').select('*').eq('servicio_id',created.servicio_id))).length===0,'servicio desactivado deja de aparecer al público')
 await good(clients.administrador.from('servicio').update({activo:true}).eq('servicio_id',created.servicio_id).select().single())
 ok((await good(anon.from('servicio').select('*').eq('servicio_id',created.servicio_id)))[0].nombre==='Servicio ficticio editado','catálogo persiste edición y reactivación')
 ok(!!(await clients.administrador.from('solicitud_servicio').delete().eq('solicitud_id',id)).error,'administración no elimina físicamente desde API')
 const fresh=createClient(url,key,options)
 ok((await good(fresh.from('servicio').select('*').eq('servicio_id',created.servicio_id))).length===1,'cliente nuevo vuelve a consultar persistencia remota')
} finally {
 for(const id of requests)await good(root.from('solicitud_servicio').delete().eq('solicitud_id',id))
 for(const id of services)await good(root.from('servicio').delete().eq('servicio_id',id))
 for(const id of users)await good(root.auth.admin.deleteUser(id))
 console.log('Limpieza completada: exclusivamente IDs ficticios creados por esta ejecución.')
 await fs.writeFile('.docs/supabase-integration/VERIFICACION_REMOTA.txt',lines.join('\n')+'\nLimpieza de registros y usuarios ficticios completada.\n')
}
