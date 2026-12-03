---
tags: [proyecto, procedimiento, seguridad]
responsable: Diego
---
# Recuperar el acceso a una cuenta (plan B manual)

> **Desde el 3 dic 2026 la forma normal es el enlace por correo** ([[D-15 Recuperar la contraseña por correo con Gmail|D-15]]): en `/login`, «¿Olvidaste tu contraseña?». Configuración en [[Correo de Offero (SMTP)]]. Este procedimiento manual queda como **plan B**, para cuando el correo no llegue (falla del SMTP, límite de envíos o un correo que la persona ya no puede abrir).

Procedimiento para cuando un usuario del piloto olvida su contraseña y el correo no le sirve. Lo puede hacer **cualquier integrante con acceso al panel de offero-prod**, sin preguntarle a nadie. Decisión original: [[D-14 Recuperar contraseñas a mano durante el piloto|D-14]] (OFF-063, #175).

**Objetivo:** que el usuario vuelva a entrar **el mismo día** (máximo en menos de un día).

## 1. El usuario escribe
Le escribe al equipo por el mismo canal por el que lo invitaron al piloto. El mensaje llega a quien lleva el contacto con su empresa.

## 2. Confirma que es esa persona (no te lo saltes)
Restablecer la contraseña de alguien sin confirmar quién es le entrega la cuenta a cualquiera que la pida.
1. Pide el **correo** con el que se registró y revisa que exista en offero-prod (Authentication → Users).
2. Confírmalo por **un segundo canal que ya conocías antes**: una llamada o un WhatsApp al número que dio su empresa al entrar al piloto, o con la persona de contacto de la empresa. Un mensaje nuevo de un número desconocido **no** basta.
3. Si no puedes confirmarlo, no restablezcas nada y avísale al equipo en Discord.

## 3. Crea una contraseña temporal
- Aleatoria, de **12 caracteres o más** (usa un generador de contraseñas). Una distinta cada vez.
- No uses datos de la persona ni una contraseña que ya hayas usado.

## 4. Restablécela en offero-prod
En el **SQL Editor de offero-prod** (revisa arriba que diga *Offero-prod*), cambia el correo y la contraseña temporal y ejecuta:

```sql
update auth.users
set encrypted_password = extensions.crypt('CONTRASEÑA_TEMPORAL', extensions.gen_salt('bf')),
    updated_at = now()
where email = 'correo@del-usuario.com'
returning email, updated_at;
```

- Debe devolver **una fila** con ese correo. Si devuelve cero, el correo está mal escrito: no ejecutes nada más.
- `crypt` + `gen_salt('bf')` guardan la contraseña con bcrypt, igual que Supabase. **Nunca** escribas la contraseña tal cual en `encrypted_password`.
- No guardes esta consulta con la contraseña en el editor: bórrala después de ejecutarla.

## 5. Entrégale la temporal por un canal privado
- Por mensaje directo o llamada, **nunca** en un grupo, canal público, comentario de GitHub ni documento compartido.
- Dile que entre y la cambie de inmediato.

## 6. El usuario la cambia
1. Entra en `/login` con su correo y la contraseña temporal.
2. Va a **Mi perfil → Cambiar contraseña** (`/perfil/contrasena`).
3. Escribe la temporal como «Contraseña actual» y elige una nueva (8 a 72 caracteres).
4. Desde ese momento la temporal ya no sirve.

## 7. Deja constancia
En Discord, en el canal del equipo: fecha, cuenta (correo) y quién lo hizo. **Nunca la contraseña.**

## Probado
- **24 nov 2026, offero-dev**, con la cuenta de prueba `cliente.e@prueba.com`: después del paso 4 la contraseña vieja dejó de servir y la temporal sí entró; en `/perfil/contrasena` una actual incorrecta y una confirmación distinta se rechazaron; el cambio funcionó, la temporal dejó de servir y la nueva entró.

Volver a [[00 Inicio]]
