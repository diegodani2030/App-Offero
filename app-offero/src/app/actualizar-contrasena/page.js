import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { exigirUsuario } from "@/services/auth";
import { sesionDesdeElCorreo } from "@/lib/recuperacion";
import FormularioContrasenaNueva from "@/components/perfil/FormularioContrasenaNueva";
import { guardarContrasenaNueva } from "./actions";

export const metadata = {
  title: "Contraseña nueva · Offero",
};

// Aquí llega quien abrió el enlace del correo de recuperación (D-15).
// /auth/confirm ya le dio una sesión marcada como «entró por el correo».
export default async function PaginaActualizarContrasena() {
  const usuario = await exigirUsuario();
  const valida = await sesionDesdeElCorreo(await createClient());

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Crea tu contraseña nueva</h1>
      {valida ? (
        <>
          <p className="mt-2 text-slate-400">
            Para la cuenta <span className="font-medium text-slate-200">{usuario.email}</span>. Elige
            una que no uses en otras páginas.
          </p>
          <FormularioContrasenaNueva accion={guardarContrasenaNueva} />
        </>
      ) : (
        <p role="alert" className="mt-6 rounded-md border border-amber-700 bg-amber-950 p-3 text-sm text-amber-200">
          Esta página solo funciona desde el enlace del correo, y ese enlace vence a los 15
          minutos de abrirlo.{" "}
          <Link href="/recuperar" className="font-semibold underline">
            Pide un enlace nuevo
          </Link>{" "}
          o, si recuerdas tu contraseña,{" "}
          <Link href="/perfil/contrasena" className="font-semibold underline">
            cámbiala desde tu perfil
          </Link>
          .
        </p>
      )}
    </main>
  );
}
