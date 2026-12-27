-- Unifica la creación de usuarios en public.perfiles.
-- Versión corregida: el rol inicial permitido es "dueño".
-- Esta migración no elimina public.profiles; se conserva temporalmente
-- hasta verificar el funcionamiento completo de la aplicación.

begin;

alter table public.perfiles
  add column if not exists esta_online boolean not null default false;

alter table public.perfiles
  alter column tipo_usuario set default 'dueño';

update public.perfiles
set tipo_usuario = 'dueño'
where tipo_usuario is null
   or btrim(tipo_usuario) = '';

alter table public.perfiles
  alter column tipo_usuario set not null;

-- Migra todos los usuarios de Auth que aún no tengan una fila en perfiles.
insert into public.perfiles (
  id,
  nombre_completo,
  tipo_usuario,
  avatar_url,
  created_at,
  verificado,
  calificacion_promedio,
  esta_online
)
select
  u.id,
  coalesce(
    nullif(btrim(p.full_name), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(u.email, '@', 1), ''),
    'Usuario CanVia'
  ),
  'dueño',
  p.avatar_url,
  coalesce(p.created_at, u.created_at, now()),
  coalesce(p.is_verified, false),
  0.0,
  coalesce(p.esta_online, p.is_online, false)
from auth.users as u
left join public.profiles as p
  on p.id = u.id
on conflict (id) do nothing;

-- Desde ahora, cada alta en Supabase Auth crea el perfil en la tabla
-- que utilizan mascotas, paseos y registro_terminos.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (
    id,
    nombre_completo,
    tipo_usuario,
    avatar_url
  )
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(new.email, '@', 1), ''),
      'Usuario CanVia'
    ),
    'dueño',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Reemplaza las políticas duplicadas por permisos mínimos:
-- lectura y actualización solo del perfil propio.
alter table public.perfiles enable row level security;

drop policy if exists "Usuario crea su propio perfil"
  on public.perfiles;
drop policy if exists "Usuario elimina su propio perfil"
  on public.perfiles;
drop policy if exists "Usuarios pueden actualizar su propio perfil"
  on public.perfiles;
drop policy if exists "Usuarios pueden ver su propio perfil"
  on public.perfiles;

create policy "Usuario puede ver su propio perfil"
  on public.perfiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Usuario puede actualizar su propio perfil"
  on public.perfiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- RLS limita las filas y los privilegios de columna evitan que una persona
-- se asigne roles, se verifique o altere su propia calificación.
revoke all on table public.perfiles from anon;
revoke insert, update, delete on table public.perfiles from authenticated;

grant select on table public.perfiles to authenticated;
grant update (
  nombre_completo,
  telefono,
  biografia,
  avatar_url
) on table public.perfiles to authenticated;

commit;

-- Verificación esperada después de ejecutar la migración:
-- usuarios_auth = perfiles_vinculados y perfiles_sin_auth = 0.
select
  (select count(*) from auth.users) as usuarios_auth,
  (select count(*) from public.perfiles) as registros_perfiles,
  (
    select count(*)
    from public.perfiles as p
    join auth.users as u
      on u.id = p.id
  ) as perfiles_vinculados,
  (
    select count(*)
    from public.perfiles as p
    left join auth.users as u
      on u.id = p.id
    where u.id is null
  ) as perfiles_sin_auth;
