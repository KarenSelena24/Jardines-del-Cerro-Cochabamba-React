-- Modelo PDF páginas 1, 3 y 12-16. Sin borrado físico ni retención automática.
begin;
create table public.rol (
 rol_id uuid primary key default gen_random_uuid(),
 nombre text not null unique check (nombre in ('recepcion','administrador'))
);
create table public.cuenta (
 cuenta_id uuid primary key references auth.users(id) on delete cascade,
 rol_id uuid not null references public.rol(rol_id) on delete restrict
);
create table public.servicio (
 servicio_id uuid primary key default gen_random_uuid(),
 clave text not null unique check (clave ~ '^[a-z][a-z0-9_]{1,39}$'),
 nombre text not null check (length(trim(nombre)) between 2 and 160),
 activo boolean not null default true,
 personas_opciones text[] not null check (cardinality(personas_opciones) > 0 and array_position(personas_opciones,null) is null and not ('' = any(personas_opciones))),
 horario_opciones text[] not null check (cardinality(horario_opciones) > 0 and array_position(horario_opciones,null) is null and not ('' = any(horario_opciones)))
);
create table public.solicitud_servicio (
 solicitud_id uuid primary key default gen_random_uuid(),
 servicio_id uuid not null references public.servicio(servicio_id) on delete restrict,
 nombre text not null check (length(trim(nombre)) between 2 and 160),
 telefono text not null check (telefono ~ '^[+0-9 ()-]{7,32}$'),
 correo text not null check (length(correo) <= 254 and correo ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
 personas text not null,
 horario text not null,
 fecha date not null,
 estado text not null default 'pendiente' check (estado in ('pendiente','confirmada','cancelada')),
 activo boolean not null default true,
 creado_en timestamptz not null default now(),
 modificado_en timestamptz not null default now()
);
create index on public.cuenta(rol_id);
create index on public.solicitud_servicio(servicio_id);
create index on public.solicitud_servicio(creado_en desc);

-- Sin permisos de escritura de roles/cuentas para clientes, ni siquiera administradores.
create function public.rol_actual() returns text language sql stable security definer
set search_path = '' as $$
 select r.nombre from public.cuenta c join public.rol r using (rol_id)
 where c.cuenta_id = (select auth.uid());
$$;
revoke all on function public.rol_actual() from public, anon;
grant execute on function public.rol_actual() to authenticated;

alter table public.rol enable row level security;
alter table public.cuenta enable row level security;
alter table public.servicio enable row level security;
alter table public.solicitud_servicio enable row level security;
revoke all on public.rol, public.cuenta, public.servicio, public.solicitud_servicio from anon, authenticated;
grant select on public.servicio to anon, authenticated;
grant insert, update on public.servicio to authenticated;
grant select on public.solicitud_servicio to authenticated;
grant update (servicio_id,nombre,telefono,correo,personas,horario,fecha,estado,activo)
 on public.solicitud_servicio to authenticated;
grant select on public.cuenta, public.rol to authenticated;
create policy cuenta_propia on public.cuenta for select to authenticated using (cuenta_id = (select auth.uid()));
create policy rol_lectura on public.rol for select to authenticated using (true);
create policy servicio_publico on public.servicio for select to anon using (activo);
create policy servicio_personal on public.servicio for select to authenticated
 using (activo or (select public.rol_actual()) in ('recepcion','administrador'));
create policy servicio_crear on public.servicio for insert to authenticated
 with check ((select public.rol_actual()) = 'administrador');
create policy servicio_editar on public.servicio for update to authenticated
 using ((select public.rol_actual()) = 'administrador')
 with check ((select public.rol_actual()) = 'administrador');
create policy solicitud_lectura on public.solicitud_servicio for select to authenticated
 using ((select public.rol_actual()) in ('recepcion','administrador'));
create policy solicitud_editar on public.solicitud_servicio for update to authenticated
 using ((select public.rol_actual()) in ('recepcion','administrador'))
 with check ((select public.rol_actual()) in ('recepcion','administrador'));

create function public.validar_solicitud() returns trigger language plpgsql
set search_path = '' as $$
declare s public.servicio;
begin
 select * into s from public.servicio where servicio_id = new.servicio_id;
 if not found then
   raise exception 'Servicio inexistente' using errcode = '23503';
 end if;
 if (tg_op = 'INSERT' or new.servicio_id <> old.servicio_id or new.personas <> old.personas or new.horario <> old.horario)
   and (not (new.personas = any(s.personas_opciones)) or not (new.horario = any(s.horario_opciones))) then
   raise exception 'Servicio u opciones incompatibles' using errcode = '23514';
 end if;
 if (tg_op = 'INSERT' or new.servicio_id <> old.servicio_id) and not s.activo then
   raise exception 'Servicio inactivo' using errcode = '23514';
 end if;
 if tg_op = 'INSERT' and new.fecha < (now() at time zone 'America/La_Paz')::date then
   raise exception 'Fecha pasada' using errcode = '23514';
 end if;
 if tg_op = 'UPDATE' then
   if new.activo is distinct from old.activo and public.rol_actual() is distinct from 'administrador' then
     raise exception 'Solo administración puede desactivar' using errcode = '42501';
   end if;
   if new.fecha <> old.fecha and new.fecha < (now() at time zone 'America/La_Paz')::date then
     raise exception 'Fecha pasada' using errcode = '23514';
   end if;
   new.modificado_en := clock_timestamp();
 end if;
 return new;
end;
$$;
create trigger validar_solicitud before insert or update on public.solicitud_servicio
 for each row execute function public.validar_solicitud();

-- Alta pública acotada: inserta atómicamente y devuelve solo el ID recién creado.
create function public.crear_solicitud(p_servicio_id uuid, p_nombre text, p_telefono text,
 p_correo text, p_personas text, p_horario text, p_fecha date)
returns uuid language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
 insert into public.solicitud_servicio(servicio_id,nombre,telefono,correo,personas,horario,fecha)
 values(p_servicio_id,trim(p_nombre),trim(p_telefono),trim(p_correo),p_personas,p_horario,p_fecha)
 returning solicitud_id into result;
 return result;
end;
$$;
revoke all on function public.crear_solicitud(uuid,text,text,text,text,text,date) from public;
grant execute on function public.crear_solicitud(uuid,text,text,text,text,text,date) to anon, authenticated;
revoke all on function public.validar_solicitud() from public, anon, authenticated;
insert into public.rol(nombre) values ('recepcion'),('administrador');

-- Catálogo inicial existente en React; sin datos personales.
insert into public.servicio(clave,nombre,personas_opciones,horario_opciones) values ('hospedaje','Hospedaje y Habitaciones',ARRAY['1 Persona (Individual)','2 Personas (Pareja / Doble)','3 Personas (Familiar Corta)','4 Personas (Familiar Suite)','5+ Personas (Grupo)'],ARRAY['Mañana (10:00 AM - 12:00 PM)','Tarde (14:00 PM - 18:00 PM)','Noche (19:00 PM - 22:00 PM)']) on conflict (clave) do nothing;
insert into public.servicio(clave,nombre,personas_opciones,horario_opciones) values ('restaurante','Restaurante y Gastronomía',ARRAY['Mesa para 1 - 2 personas','Mesa para 3 - 4 personas','Mesa para 5 - 8 personas','Mesa para más de 8 personas'],ARRAY['Almuerzo Turno 1 (12:00 PM - 13:30 PM)','Almuerzo Turno 2 (13:30 PM - 15:00 PM)','Cena Turno 1 (19:00 PM - 20:30 PM)','Cena Turno 2 (20:30 PM - 22:00 PM)']) on conflict (clave) do nothing;
insert into public.servicio(clave,nombre,personas_opciones,horario_opciones) values ('piscina','Uso de Piscina y Jardines',ARRAY['Pase individual (1 Persona)','Pase para 2 Personas','Pase Familiar (3 a 5 Personas)','Pase Grupal (Más de 5 Personas)'],ARRAY['Turno Mañana (09:00 AM - 13:00 PM)','Turno Tarde (14:00 PM - 18:00 PM)','Día Completo (09:00 AM - 18:00 PM)']) on conflict (clave) do nothing;
insert into public.servicio(clave,nombre,personas_opciones,horario_opciones) values ('eventos','Eventos Privados',ARRAY['Evento Íntimo (10 - 25 Personas)','Evento Mediano (25 - 50 Personas)','Gran Evento (50 - 100 Personas)','Más de 100 Personas'],ARRAY['Jornada Diurna (09:00 AM - 16:00 PM)','Jornada Nocturna (17:00 PM - 00:00 AM)','Jornada Completa (Todo el Día)']) on conflict (clave) do nothing;

commit;
