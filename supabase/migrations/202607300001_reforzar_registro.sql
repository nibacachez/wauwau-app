-- Registra teléfono y tipo de usuario desde los metadatos de Supabase Auth.
-- Mantiene "dueño" como valor seguro cuando el cliente no envía un rol válido.

begin;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  tipo_solicitado text;
begin
  tipo_solicitado := new.raw_user_meta_data ->> 'tipo_usuario';

  insert into public.perfiles (
    id,
    nombre_completo,
    tipo_usuario,
    telefono,
    avatar_url
  )
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(new.email, '@', 1), ''),
      'Usuario CanVia'
    ),
    case
      when tipo_solicitado in ('dueño', 'paseador') then tipo_solicitado
      else 'dueño'
    end,
    nullif(btrim(new.raw_user_meta_data ->> 'telefono'), ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

commit;

-- Verificación: los usuarios nuevos deben mostrar teléfono y rol en perfiles.
select
  id,
  nombre_completo,
  tipo_usuario,
  telefono,
  created_at
from public.perfiles
order by created_at desc
limit 5;
