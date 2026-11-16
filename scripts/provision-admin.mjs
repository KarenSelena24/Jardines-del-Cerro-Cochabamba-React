import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs/promises'

// Operador local: la clave privada y la contraseña se reciben solo en el proceso.
const email = process.env.SUPABASE_ADMIN_EMAIL?.trim().toLowerCase()
const privateKey = process.env.SUPABASE_ADMIN_KEY
if (!email || !privateKey) throw new Error('Falta correo o credencial privada en el proceso local.')
const env = Object.fromEntries((await fs.readFile('.env.local','utf8')).split(/\r?\n/).filter(s=>s.includes('=')).map(s=>[s.slice(0,s.indexOf('=')),s.slice(s.indexOf('=')+1).trim()]))
const options = { auth: { persistSession:false, autoRefreshToken:false, detectSessionInUrl:false } }
const client = createClient(env.VITE_SUPABASE_URL, privateKey, options)
async function result(query) {
  const {data,error} = await query
  if(error) throw new Error(`Supabase rechazó la operación (${error.status ?? error.code ?? 'error'}).`)
  return data
}
let account
for(let page=1; ; page++) {
  const batch = await result(client.auth.admin.listUsers({page,perPage:100}))
  account = batch.users.find(u=>u.email?.toLowerCase()===email)
  if(account || batch.users.length<100) break
}
if(!account) {
  const created = await result(client.auth.admin.createUser({email,email_confirm:true}))
  account = created.user
  console.log('Identidad permanente creada, sin enviar mensajes de correo.')
} else console.log('Identidad existente reutilizada; no se creó un duplicado.')
const role = await result(client.from('rol').select('rol_id').eq('nombre','administrador').single())
await result(client.from('cuenta').upsert({cuenta_id:account.id,rol_id:role.rol_id},{onConflict:'cuenta_id'}))
const saved = await result(client.from('cuenta').select('cuenta_id,rol_id').eq('cuenta_id',account.id).single())
if(saved.rol_id!==role.rol_id) throw new Error('No se pudo verificar el rol guardado.')
console.log('Rol administrador asignado y verificado por reconsulta.')
if(process.env.SUPABASE_ADMIN_PASSWORD) {
  const password=process.env.SUPABASE_ADMIN_PASSWORD
  if(password.length<12) throw new Error('Usa una contraseña de al menos 12 caracteres.')
  await result(client.auth.admin.updateUserById(account.id,{password,email_confirm:true}))
  const session = createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY,options)
  await result(session.auth.signInWithPassword({email,password}))
  const actual = await result(session.rpc('rol_actual'))
  if(actual!=='administrador') throw new Error('La sesión no tiene rol administrador.')
  await result(session.auth.signOut())
  console.log('Contraseña establecida. Inicio de sesión y rol administrador comprobados; sesión de comprobación cerrada.')
} else console.log('Pendiente: establecer contraseña localmente para iniciar sesión.')
