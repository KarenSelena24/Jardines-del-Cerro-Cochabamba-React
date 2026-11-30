begin;

alter table public.solicitud_servicio
 add column fecha_salida date check (fecha_salida > fecha),
 add column habitacion text check (length(trim(habitacion)) between 1 and 160);

create function public.crear_solicitud_hospedaje(
 p_servicio_id uuid, p_nombre text, p_telefono text, p_correo text,
 p_personas text, p_horario text, p_fecha date, p_fecha_salida date, p_habitacion text
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
 if p_fecha_salida is null or p_fecha_salida <= p_fecha then
   raise exception 'La salida debe ser posterior a la entrada' using errcode = '23514';
 end if;
 if not exists (
   select 1 from public.servicio where servicio_id = p_servicio_id and clave = 'hospedaje'
 ) then
   raise exception 'Servicio distinto de hospedaje' using errcode = '23514';
 end if;
 insert into public.solicitud_servicio (
   servicio_id, nombre, telefono, correo, personas, horario, fecha, fecha_salida, habitacion
 ) values (
   p_servicio_id, trim(p_nombre), trim(p_telefono), trim(p_correo),
   p_personas, p_horario, p_fecha, p_fecha_salida, nullif(trim(p_habitacion), '')
 )
 returning solicitud_id into result;
 return result;
end;
$$;

revoke all on function public.crear_solicitud_hospedaje(uuid,text,text,text,text,text,date,date,text) from public;
grant execute on function public.crear_solicitud_hospedaje(uuid,text,text,text,text,text,date,date,text) to anon, authenticated;

commit;
