"use client";

import { useActionState } from "react";
import { pedirEnlace } from "./actions";

export default function FormularioRecuperar() {
  const [estado, accion, pendiente] = useActionState(pedirEnlace, {});

  if (estado.enviado) {
    return (
      <p role="status" className="mt-8 rounded-md border border-green-700 bg-green-950 p-3 text-sm text-green-200">
        {estado.enviado}
      </p>
    );
  }

  return (
    <form action={accion} className="mt-8 flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Correo</span>
        <input
          type="email"
          name="correo"
          required
          maxLength={254}
          autoComplete="email"
          defaultValue={estado.correo}
          className="rounded-md border border-gray-300 px-3 py-2"
        />
      </label>

      {estado.error && (
        <p role="alert" className="text-sm text-red-600">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pendiente}
        className="rounded-md bg-foreground px-4 py-2 font-semibold text-background disabled:opacity-50"
      >
        {pendiente ? "Enviando…" : "Enviarme el enlace"}
      </button>
    </form>
  );
}
