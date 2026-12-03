"use client";

import { useActionState } from "react";

// Formulario de /actualizar-contrasena (D-15): contraseña nueva y su confirmación,
// sin la actual. La Server Action llega por props (accion) y devuelve { errores } o { error };
// si sale bien, redirige a /perfil.

const ESTILO_CAMPO =
  "rounded-md border border-[#263049] bg-[#0d111a] px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none";

function CampoContrasena({ id, etiqueta, ayuda, error }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {etiqueta}
      </label>
      <input
        id={id}
        name={id}
        type="password"
        required
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        aria-describedby={`${id}-error`}
        className={ESTILO_CAMPO}
      />
      {ayuda && <p className="text-xs text-slate-400">{ayuda}</p>}
      <p id={`${id}-error`} role="alert" className="min-h-5 text-sm text-red-400">
        {error}
      </p>
    </div>
  );
}

export default function FormularioContrasenaNueva({ accion }) {
  const [estado, enviar, pendiente] = useActionState(accion, {});
  const errores = estado.errores ?? {};

  return (
    <form action={enviar} noValidate className="mt-8 flex flex-col gap-2">
      <CampoContrasena
        id="nueva"
        etiqueta="Contraseña nueva"
        ayuda="Entre 8 y 72 caracteres."
        error={errores.nueva}
      />
      <CampoContrasena id="confirmacion" etiqueta="Repite la contraseña nueva" error={errores.confirmacion} />
      <button
        type="submit"
        disabled={pendiente}
        className="mt-2 rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {pendiente ? "Guardando…" : "Guardar contraseña"}
      </button>
      {estado.error && (
        <p role="alert" className="text-center text-sm text-red-400">
          {estado.error}
        </p>
      )}
    </form>
  );
}
