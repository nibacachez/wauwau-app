# CanVia

Aplicación web para organizar el cuidado de mascotas y conectar a sus tutores
con paseadores. Está desarrollada con Next.js, TypeScript, Tailwind CSS y
Supabase.

## Estado actual

- Registro e inicio de sesión con correo y contraseña.
- Confirmación de correo compatible con Supabase Auth.
- Sesión mediante cookies y renovación desde `proxy.ts`.
- Panel inicial protegido para usuarios autenticados.
- Migración inicial para unificar los usuarios en `public.perfiles`.

## Requisitos

- Node.js 20.9 o superior.
- Un proyecto activo en Supabase.

## Configuración local

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Copia `.env.example` como `.env.local`.

3. En Supabase abre **Connect** y copia solamente:

   - Project URL.
   - Publishable key (`sb_publishable_...`).

4. Completa `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_reemplazar
   ```

5. Inicia el proyecto:

   ```bash
   npm run dev
   ```

6. Abre [http://localhost:3000](http://localhost:3000).

## Migraciones de base de datos

Las migraciones versionadas están en `supabase/migrations`.

La primera migración corrige la duplicación entre `profiles` y `perfiles`:

```text
supabase/migrations/202607280001_unificar_perfiles_dueno.sql
```

Antes de ejecutarla, descarga el respaldo de la base de datos y de los objetos
de Storage desde el panel de Supabase. La migración conserva `profiles` como
respaldo temporal y no elimina datos.

## Seguridad

- No subas `.env.local` a GitHub.
- No uses una Secret key ni `service_role` en variables `NEXT_PUBLIC_`.
- Toda tabla accesible desde la aplicación debe tener Row Level Security (RLS)
  y políticas revisadas.

## Comandos

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```
