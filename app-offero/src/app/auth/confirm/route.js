import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Aquí llega el enlace del correo de recuperación (D-15, OFF-063):
//   /auth/confirm?token_hash=...&type=recovery
// Supabase valida el token (un solo uso, vence en una hora) y, si sirve, deja al usuario
// con una sesión nueva marcada como «entró por el correo» (ver lib/recuperacion.js).
// Si el enlace no sirve, vuelve a /recuperar con un aviso.
// El enlace lo arma la plantilla «Reset password» de Supabase (ver docs, «Correo de Offero (SMTP)»).
// Las cookies de la sesión las guarda el cliente de lib/supabase/server con cookies(),
// y Next las incluye en la respuesta del redirect (patrón oficial de Supabase).
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type");

  // Por ahora solo se usa para recuperar la contraseña.
  if (!tokenHash || tipo !== "recovery") {
    redirect("/recuperar?error=enlace");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    type: "recovery",
    token_hash: tokenHash,
  });

  if (error) {
    console.error("auth/confirm:", error.code, error.message);
    redirect("/recuperar?error=enlace");
  }

  redirect("/actualizar-contrasena");
}
