# Plantilla de recuperación de contraseña

En Supabase abre **Authentication → Emails → Templates → Reset password**
y reemplaza el contenido por:

```html
<h2>Recupera tu cuenta CanVia</h2>

<p>Recibimos una solicitud para cambiar la contraseña de tu cuenta.</p>

<p>Tu código temporal de seguridad es:</p>

<h1 style="font-size: 32px; letter-spacing: 8px;">{{ .Token }}</h1>

<p>
  Escríbelo en la pantalla de recuperación de CanVia. El código es de un solo
  uso y tiene una vigencia limitada.
</p>

<p>
  Si no solicitaste este cambio, ignora el mensaje y no compartas el código.
</p>
```

## Seguridad recomendada en Supabase

En **Authentication → Sign In / Providers → Email**:

- Longitud mínima de contraseña: `8`.
- Exigir minúsculas, mayúsculas, números y símbolos.
- Mantener el vencimiento del OTP en una hora o menos.
- Activar la confirmación de correo antes de publicar CanVia.

La protección contra contraseñas filtradas es opcional y Supabase la reserva
para planes de pago. Las reglas anteriores funcionan en el plan gratuito.
