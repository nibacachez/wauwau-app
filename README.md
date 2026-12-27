# CanVia

Aplicación web para conectar a dueños de mascotas con paseadores de perros en Chile. Está en desarrollo.

## Estado del proyecto

**En esta rama (`master`)** está la primera versión: la pantalla de registro e inicio de sesión con Supabase Auth, con validación de los datos y mensajes de error.

**En la rama [`agent/reinicio-canvia`](https://github.com/nibacachez/wauwau-app/tree/agent/reinicio-canvia)** está la versión más nueva, que agrega:

- Sesión con cookies y panel solo para usuarios autenticados.
- Recuperación de contraseña.
- Perfil con fotografía.
- Registro de mascotas.
- Migraciones SQL de la base de datos y del almacenamiento de imágenes.

## Tecnologías

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 y Supabase.

## Cómo ejecutarlo

Necesitas Node.js 20.9 o superior y un proyecto en Supabase.

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/nibacachez/wauwau-app.git
   cd wauwau-app
   npm install
   ```

2. Crea un archivo `.env.local` con los datos de tu proyecto de Supabase:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-publica
   ```

3. Inicia la aplicación y abre http://localhost:3000:

   ```bash
   npm run dev
   ```

La rama nueva usa otra variable para la clave. Sus instrucciones están en el README de esa rama.

## Seguridad

- `.env.local` no se sube al repositorio.
- En las variables `NEXT_PUBLIC_` va solo la clave pública de Supabase, nunca la `service_role`.
