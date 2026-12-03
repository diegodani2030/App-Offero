---
tags: [decision]
id: D-15
estado: Tomada
fecha: 2026-12-03
---
# D-15 · Recuperar la contraseña por correo con Gmail

- **Estado:** Tomada (3 dic 2026) · OFF-063 (#175) · Reemplaza a [[D-14 Recuperar contraseñas a mano durante el piloto|D-14]]
- **Decide:** Diego (PO)
- **Contexto:** D-14 resolvía el olvido de contraseña a mano: alguien del equipo restablecía la contraseña en offero-prod y la entregaba por un canal privado. Funciona, pero depende de que el equipo responda y alguien maneja contraseñas temporales. El correo incluido en Supabase no sirve para usuarios reales (2 por hora y solo a miembros de la organización, [[D-09 Correos de confirmación|D-09]]). El dominio propio se compra después del MVP.
- **Decisión:** Recuperar la contraseña con un **enlace por correo**. Supabase envía los correos por el **SMTP de Gmail** de una cuenta del proyecto (no personal), con una contraseña de aplicación. El flujo es `/login` → `/recuperar` → correo → `/auth/confirm` → `/actualizar-contrasena`. La configuración está en [[Correo de Offero (SMTP)]].
- **Alternativas:**
  - Seguir con D-14 (a mano): sin configuración, pero lento y con contraseñas temporales de por medio.
  - Brevo con un remitente de Gmail: funciona, pero el correo dice venir de Gmail sin salir de Gmail, y cae más fácil en spam.
  - Resend con dominio propio: lo más profesional, pero todavía no hay dominio.
- **Motivo:** Es lo que espera cualquier usuario, nadie del equipo ve ni entrega contraseñas, y no hace falta otro servicio. Cuando haya dominio, **solo se cambian los datos SMTP en Supabase**: el código no cambia.
- **Consecuencias:**
  - `/actualizar-contrasena` no pide la contraseña actual, así que solo funciona si la sesión se abrió con el enlace del correo hace menos de 15 minutos. Se comprueba con el token firmado de Supabase (claim `amr`), que nadie puede falsificar: una sesión abierta ajena dice «password» y no sirve. Quien recuerda su contraseña la cambia en `/perfil/contrasena`, que sí pide la actual.
  - El enlace del correo se arma con la dirección fija de cada entorno (producción, el preview o localhost), nunca con los encabezados de la petición, para que nadie pueda desviarlo a otro sitio.
  - `/recuperar` responde lo mismo exista o no el correo: nadie puede averiguar qué cuentas hay.
  - Gmail permite unos 500 correos al día; Supabase limita los envíos por hora (ver la nota de configuración).
  - Puede caer en spam: en el piloto, avisar a los usuarios que revisen esa carpeta.
  - El procedimiento manual de D-14 queda como **plan B** si el correo falla: [[Recuperar el acceso a una cuenta]].
  - Con el SMTP propio, D-09 («Confirm email» desactivado) se puede revisar después; esta decisión no lo cambia.
  - **Cuando se compre el dominio:** pasar el SMTP a un remitente del dominio (por ejemplo `no-responder@offero.co`) y actualizar esta nota.

Volver a [[Registro de decisiones]]
