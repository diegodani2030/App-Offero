---
tags: [proyecto, procedimiento, seguridad]
responsable: Diego
---
# Correo de Offero (SMTP)

Cómo se configura el correo con el que Supabase envía el enlace para recuperar la contraseña. Decisión: [[D-15 Recuperar la contraseña por correo con Gmail|D-15]] (OFF-063, #175).

> **Las claves nunca van al repositorio** ni a Discord, GitHub o un documento compartido. La contraseña de aplicación de Gmail solo se escribe en el panel de Supabase.

## Cómo funciona
1. En `/login`, «¿Olvidaste tu contraseña?» lleva a `/recuperar`.
2. La persona escribe su correo. La app le pide a Supabase `resetPasswordForEmail` y siempre muestra el mismo mensaje, exista o no la cuenta.
3. Supabase envía el correo por el SMTP de Gmail, usando la plantilla «Reset password».
4. El enlace del correo abre `/auth/confirm?token_hash=…&type=recovery`. Ahí Supabase valida el token, que es de un solo uso y vence en una hora, y deja a la persona con sesión.
5. `/auth/confirm` manda a `/actualizar-contrasena`, donde se escribe la contraseña nueva. Esa página solo funciona durante 15 minutos y solo con una sesión que vino del enlace del correo: lo revisa en el token firmado de Supabase (claim `amr`).

El correo no lo envía nuestro código: lo envía Supabase. Por eso, **cuando haya dominio propio solo se cambian los datos SMTP** del paso 2 de abajo.

## 1. La cuenta de Gmail del proyecto (una sola vez)
1. Crear un Gmail **del proyecto**, no personal (por ejemplo `offero.app@gmail.com`). Lo administra Diego.
2. Activar la **verificación en 2 pasos**: Cuenta de Google → Seguridad.
3. Crear una **contraseña de aplicación**: Cuenta de Google → Seguridad → Contraseñas de aplicaciones → nombre «Supabase Offero». Google muestra 16 letras **una sola vez**: cópialas directo al panel de Supabase (paso 2) y no las guardes en otro lado.

## 2. SMTP en Supabase (en offero-dev y en offero-prod)
**Authentication → Emails → SMTP Settings → Enable custom SMTP**:

| Campo | Valor |
|---|---|
| Sender email | el Gmail del proyecto |
| Sender name | `Offero` |
| Host | `smtp.gmail.com` |
| Port | `465` |
| Username | el Gmail del proyecto (completo) |
| Password | la contraseña de aplicación de 16 letras |
| Minimum interval between emails | `60` segundos (valor por defecto) |

Después, en **Authentication → Rate Limits**, deja «Rate limit for sending emails» en un número bajo, por ejemplo `30` por hora. Gmail permite unos 500 al día.

## 3. URL permitidas (en cada proyecto)
**Authentication → URL Configuration**. Sin esto, el enlace del correo no vuelve a la app.

| | offero-dev | offero-prod |
|---|---|---|
| Site URL | `http://localhost:3000` | `https://app-offero.vercel.app` |
| Redirect URLs | `http://localhost:3000/**` y `https://app-offero-*-diegos-projects-30eaebcb.vercel.app/**` (los previews usan dev) | `https://app-offero.vercel.app/**` |

## 4. Plantilla del correo (en cada proyecto)
**Authentication → Emails → Templates → Reset password**.

**Subject:**

```
Crea tu contraseña nueva de Offero
```

**Message body:**

```html
<h2>Recupera tu cuenta de Offero</h2>
<p>Alguien pidió cambiar la contraseña de esta cuenta. Si fuiste tú, toca el botón:</p>
<p>
  <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery"
     style="display:inline-block;padding:10px 18px;background:#2563eb;color:#ffffff;border-radius:6px;text-decoration:none;font-weight:600">
    Crear contraseña nueva
  </a>
</p>
<p>El enlace sirve una sola vez y vence en una hora.</p>
<p>Si no fuiste tú, ignora este correo: tu contraseña no cambia.</p>
<p>— Equipo de Offero</p>
```

- `{{ .RedirectTo }}` es la dirección `/auth/confirm` del sitio donde se pidió el enlace (localhost, un preview o producción). Por eso las URL del paso 3 tienen que estar bien: si la dirección no está permitida, Supabase la cambia por la Site URL y el enlace no funciona.
- **No uses `{{ .ConfirmationURL }}`**: ese enlace solo funciona en el mismo navegador donde se pidió y falla si la persona abre el correo en el celular.

## 5. Probarlo
En offero-dev, con `npm run dev` y una cuenta de prueba **con un correo real tuyo**:
1. `/login` → «¿Olvidaste tu contraseña?» → escribe el correo.
2. Llega el correo desde el Gmail del proyecto (revisa spam).
3. El botón abre `/actualizar-contrasena`; escribe una contraseña nueva → termina en `/perfil` con «Listo, tu contraseña nueva quedó guardada».
4. Cierra sesión: la contraseña vieja ya no entra y la nueva sí.
5. Abre otra vez el mismo enlace: debe volver a `/recuperar` con «Ese enlace ya no sirve».
6. Con sesión normal (sin enlace), entra a `/actualizar-contrasena`: debe decir que solo funciona desde el enlace.

## Si el correo no llega
1. Revisa spam y espera un minuto.
2. En Supabase, **Logs → Auth**: busca el error del envío (contraseña de aplicación mal copiada, puerto, límite por hora).
3. Mientras se arregla, usa el plan B manual: [[Recuperar el acceso a una cuenta]].

## Cuando haya dominio propio
Cambia solo el paso 2 (Sender email, Host, Port, Username y Password del nuevo proveedor) en los dos proyectos, y actualiza [[D-15 Recuperar la contraseña por correo con Gmail|D-15]].

Volver a [[00 Inicio]]
