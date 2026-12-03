"use server";

import { createClient } from "@/lib/supabase/server";
import { origenDelSitio } from "@/lib/recuperacion";

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mensaje igual exista o no la cuenta: así nadie averigua qué correos están registrados.
const MENSAJE_ENVIADO =
  "Si ese correo está registrado en Offero, te enviamos un enlace para crear una contraseña nueva. Revisa también la carpeta de spam. El enlace vence en una hora.";

// Server Action de /recuperar (D-15, OFF-063).
// Pide a Supabase que envíe el correo de recuperación. El correo lo manda Supabase por el
// SMTP de Gmail del proyecto (ver docs, «Correo de Offero (SMTP)»).
// Devuelve { error, correo } si el correo no es válido, o { enviado } siempre que sí lo es.
export async function pedirEnlace(estadoAnterior, formData) {
  const correo = String(formData.get("correo") ?? "").trim().toLowerCase();

  if (!CORREO_VALIDO.test(correo) || correo.length > 254) {
    return { error: "Escribe un correo válido.", correo };
  }

  // El enlace del correo vuelve a este mismo despliegue (localhost, un preview o producción).
  // La dirección sale de la configuración del servidor, no de la petición.
  // Además, Supabase solo acepta las direcciones de su lista «Redirect URLs».
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(correo, {
    redirectTo: `${origenDelSitio()}/auth/confirm`,
  });

  if (error) {
    // El detalle queda en la terminal; al usuario no se le dice si el correo existe.
    console.error("pedirEnlace:", error.code, error.message);
    // Supabase limita cuántos correos se envían por hora: en ese caso sí avisamos,
    // porque no revela nada sobre la cuenta.
    if (error.code === "over_email_send_rate_limit" || error.status === 429) {
      return {
        error: "Pediste muchos enlaces seguidos. Espera unos minutos e inténtalo de nuevo.",
        correo,
      };
    }
  }

  return { enviado: MENSAJE_ENVIADO };
}
