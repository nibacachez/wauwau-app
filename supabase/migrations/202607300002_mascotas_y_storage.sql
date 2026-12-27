-- Normaliza la propiedad de mascotas y configura imágenes de perfiles/mascotas.
-- owner_id se conserva temporalmente como respaldo de compatibilidad.

begin;

update public.mascotas
set id_dueno = owner_id
where id_dueno is null
  and owner_id is not null;

alter table public.mascotas enable row level security;

drop policy if exists "Dueños manejan sus propias mascotas"
  on public.mascotas;
drop policy if exists "Dueños ven sus propias mascotas"
  on public.mascotas;

create policy "Dueño puede ver sus mascotas"
  on public.mascotas
  for select
  to authenticated
  using ((select auth.uid()) = id_dueno);

create policy "Dueño puede registrar mascotas"
  on public.mascotas
  for insert
  to authenticated
  with check ((select auth.uid()) = id_dueno);

create policy "Dueño puede actualizar sus mascotas"
  on public.mascotas
  for update
  to authenticated
  using ((select auth.uid()) = id_dueno)
  with check ((select auth.uid()) = id_dueno);

create policy "Dueño puede eliminar sus mascotas"
  on public.mascotas
  for delete
  to authenticated
  using ((select auth.uid()) = id_dueno);

revoke all on table public.mascotas from anon;
grant select, insert, update, delete on table public.mascotas to authenticated;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values
  (
    'avatares',
    'avatares',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'mascotas',
    'mascotas',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Imágenes CanVia son públicas" on storage.objects;
drop policy if exists "Usuario sube sus imágenes CanVia" on storage.objects;
drop policy if exists "Usuario actualiza sus imágenes CanVia" on storage.objects;
drop policy if exists "Usuario elimina sus imágenes CanVia" on storage.objects;

create policy "Imágenes CanVia son públicas"
  on storage.objects
  for select
  to public
  using (bucket_id in ('avatares', 'mascotas'));

create policy "Usuario sube sus imágenes CanVia"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('avatares', 'mascotas')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Usuario actualiza sus imágenes CanVia"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id in ('avatares', 'mascotas')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('avatares', 'mascotas')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Usuario elimina sus imágenes CanVia"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('avatares', 'mascotas')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

commit;
