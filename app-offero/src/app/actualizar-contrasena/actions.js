"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { usuarioConPermiso } from "@/services/auth";
import { sesionDesdeElCorreo } from "@/lib/recuperacion";

// Server Action de /actualizar-contrasena (D-15, OFF-063).
// Pone la contraseña nueva SIN pedir la actual, porque la persona demostró que es dueña
// del correo al abrir el enlace. Por eso exige que la sesión venga de ese enlace y sea
// reciente: una sesión abierta ajena no puede usar esta acción (para eso está
// /perfil/contrasena, que sí pide la actual).
// Devuelve { errores } por campo o { error } general; si sale bien, redirige a /perfil.
export async function guardarContrasenaNueva(estadoAnterior, formData) {
  const usuario = await usuarioConPermiso();
  const supabase = await createClient();
  if (!usuario || !(await sesionDesdeElCorreo(supabase))) {
    return { error: "Este enlace ya venció. Pide uno nuevo en «Recuperar contraseña»." };
  }

  const nueva = String(formData.get("nueva") ?? "");
  const confirmacion = String(formData.get("confirmacion") ?? "");

  const errores = {};
  // 8 como en el registro; 72 es el máximo que guarda bcrypt (lo usa Supabase).
  if (nueva.length < 8 || nueva.length > 72) {
    errores.nueva = "La contraseña debe tener entre 8 y 72 caracteres.";
  }
  if (confirmacion !== nueva) errores.confirmacion = "Las dos contraseñas no coinciden.";
  if (Object.keys(errores).length > 0) return { errores };

  const { error } = await supabase.auth.updateUser({ password: nueva });
  if (error) {
    console.error("guardarContrasenaNueva:", error.code, error.message);
    if (error.code === "weak_password") {
      return { errores: { nueva: "Esa contraseña es muy fácil de adivinar. Elige otra." } };
    }
    if (error.code === "same_password") {
      return { errores: { nueva: "Elige una contraseña distinta de la anterior." } };
    }
    return { error: "No pudimos guardar tu contraseña. Inténtalo de nuevo." };
  }

  revalidatePath("/", "layout");
  redirect("/perfil?contrasena=nueva");
}
