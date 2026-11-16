// Ejecutar: node scripts/verify-database.mjs <ruta-al-modulo-pglite>
// PostgreSQL efímero: auth.uid simulado, sin conexión a Supabase ni datos reales.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const { PGlite } = await import(process.argv[2] ? pathToFileURL(process.argv[2]).href : '@electric-sql/pglite')
const db = new PGlite()
let checks = 0
const verify = (condition, label) => { assert.ok(condition, label); console.log(`OK ${++checks}: ${label}`) }
const denied = async (sql, label) => {
  await assert.rejects(db.exec(sql), undefined, label)
  console.log(`OK ${++checks}: ${label}`)
}
await db.exec(`create role anon; create role authenticated;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema public, auth to anon, authenticated;
 grant execute on function auth.uid() to anon, authenticated;`)
await db.exec(await fs.readFile('supabase/migrations/20261116000100_solicitudes.sql','utf8'))
const service = (await db.query("select * from servicio where clave='restaurante'")).rows[0]
const args = [service.servicio_id,'Persona Ficticia','+591 70000000','prueba@example.invalid',service.personas_opciones[0],service.horario_opciones[0],'2099-01-01']
const create = async () => (await db.query('select crear_solicitud($1,$2,$3,$4,$5,$6,$7) as id',args)).rows[0].id
await db.exec('set role anon')
verify((await db.query('select * from servicio')).rows.length === 4, 'anónimo consulta catálogo activo')
const id = await create()
verify(Boolean(id), 'alta pública devuelve ID')
await denied('select * from solicitud_servicio', 'anónimo no lista solicitudes')
await denied(`select * from solicitud_servicio where solicitud_id='${id}'`, 'conocer UUID no concede lectura anónima')
await denied(`update solicitud_servicio set estado='confirmada' where solicitud_id='${id}'`, 'anónimo no modifica estado')
await denied('insert into cuenta values (gen_random_uuid(),gen_random_uuid())', 'anónimo no asigna roles')
await assert.rejects(db.query('select crear_solicitud($1,$2,$3,$4,$5,$6,$7)', [...args.slice(0,4),'Mesa inexistente',args[5],args[6]])); checks++; console.log(`OK ${checks}: servidor rechaza opciones incompatibles`)
await assert.rejects(db.query('select crear_solicitud($1,$2,$3,$4,$5,$6,$7)', [...args.slice(0,6),'2000-01-01'])); checks++; console.log(`OK ${checks}: servidor rechaza fechas pasadas`)
await db.exec('reset role')
const reception='11111111-1111-4111-8111-111111111111', admin='22222222-2222-4222-8222-222222222222', outsider='33333333-3333-4333-8333-333333333333'
await db.exec(`insert into auth.users values ('${reception}'),('${admin}'),('${outsider}');
 insert into cuenta select '${reception}',rol_id from rol where nombre='recepcion';
 insert into cuenta select '${admin}',rol_id from rol where nombre='administrador';
 set role authenticated; set request.jwt.claim.sub='${outsider}';`)
verify((await db.query(`select * from solicitud_servicio where solicitud_id='${id}'`)).rows.length === 0, 'cuenta sin rol no lee por UUID')
verify((await db.query(`update solicitud_servicio set estado='confirmada' where solicitud_id='${id}' returning *`)).rows.length === 0, 'cuenta sin rol no actualiza')
await denied("update cuenta set rol_id=(select rol_id from rol where nombre='administrador')", 'usuario no se eleva a administrador')
await db.exec(`set request.jwt.claim.sub='${reception}'`)
verify((await db.query(`select * from solicitud_servicio where solicitud_id='${id}'`)).rows.length === 1, 'recepción autorizada lee solicitud creada')
await db.exec(`update solicitud_servicio set estado='cancelada' where solicitud_id='${id}'`)
verify((await db.query(`select estado from solicitud_servicio where solicitud_id='${id}'`)).rows[0].estado === 'cancelada', 'cancelar actualiza estado y conserva registro')
await denied(`update solicitud_servicio set activo=false where solicitud_id='${id}'`, 'recepción no desactiva')
await denied(`delete from solicitud_servicio where solicitud_id='${id}'`, 'recepción no borra físicamente')
await denied("insert into servicio(clave,nombre,personas_opciones,horario_opciones) values ('nuevo','Nuevo',array['1'],array['día'])", 'recepción no crea servicios')
await db.exec(`set request.jwt.claim.sub='${admin}'`)
await db.exec(`update solicitud_servicio set activo=false where solicitud_id='${id}'`)
verify((await db.query(`select activo from solicitud_servicio where solicitud_id='${id}'`)).rows[0].activo === false, 'administración desactiva y puede consultar historial')
await db.exec("insert into servicio(clave,nombre,personas_opciones,horario_opciones) values ('nuevo','Nuevo',array['1'],array['día']); update servicio set nombre='Nuevo editado',activo=false where clave='nuevo'")
verify((await db.query("select nombre from servicio where clave='nuevo'")).rows[0].nombre === 'Nuevo editado', 'administración crea, lee, edita y desactiva servicio')
await denied(`delete from solicitud_servicio where solicitud_id='${id}'`, 'administración tampoco borra físicamente')
await db.exec('set role anon; set request.jwt.claim.sub=\'\'')
verify((await db.query("select * from servicio where clave='nuevo'")).rows.length === 0, 'catálogo público excluye desactivados')
await db.exec('reset role')
verify((await db.query(`select count(*)::int as total from solicitud_servicio where solicitud_id='${id}'`)).rows[0].total === 1, 'solo una solicitud válida persistida durante la sesión')
await db.close()
console.log(`${checks} comprobaciones satisfactorias; no equivalen a pruebas del remoto o de Supabase Auth.`)
