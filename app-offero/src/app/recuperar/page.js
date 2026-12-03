import Link from "next/link";
import FormularioRecuperar from "./FormularioRecuperar";

export const metadata = {
  title: "Recuperar contraseña · Offero",
};

// Mensajes cuando /auth/confirm devuelve aquí a alguien con un enlace que no sirvió.
const ERRORES = {
  enlace: "Ese enlace ya no sirve: venció o ya se usó. Pide uno nuevo.",
};

export default async function PaginaRecuperar({ searchParams }) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Recuperar contraseña</h1>
      <p className="mt-2 text-gray-500">
        Escribe el correo con el que te registraste y te enviaremos un enlace para crear una
        contraseña nueva.
      </p>
      {ERRORES[error] && (
        <p role="alert" className="mt-6 rounded-md border border-amber-700 bg-amber-950 p-3 text-sm text-amber-200">
          {ERRORES[error]}
        </p>
      )}
      <FormularioRecuperar />
      <p className="mt-6 text-sm text-gray-500">
        ¿Ya la recordaste?{" "}
        <Link href="/login" className="font-semibold text-blue-400 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </main>
  );
}
