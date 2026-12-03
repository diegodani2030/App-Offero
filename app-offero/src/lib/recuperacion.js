import "server-only";

// Ayudas del flujo «olvidé mi contraseña» por correo (D-15, OFF-063).

// 15 minutos desde que se abrió el enlace del correo para escribir la contraseña nueva.
const VENTANA_SEGUNDOS = 15 * 60;

// Métodos con los que Supabase marca una sesión que vino de un enlace de correo.
// Abrir el enlace de recuperación (verifyOtp) deja uno de estos en el token.
const METODOS_DEL_CORREO = ["otp", "recovery", "magiclink"];

// true si la sesión actual se abrió con el enlace del correo hace menos de 15 minutos.
// Se lee del token de la sesión (claim «amr»), que Supabase firma: nadie lo puede falsificar.
// Así /actualizar-contrasena, que no pide la contraseña actual, no le sirve a quien
// solo tiene una sesión abierta ajena (esa sesión dice «password», no «otp»).
export async function sesionDesdeElCorreo(supabase) {
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return false;

  const ahora = Math.floor(Date.now() / 1000);
  const metodos = Array.isArray(data.claims.amr) ? data.claims.amr : [];

  return metodos.some(
    (entrada) =>
      METODOS_DEL_CORREO.includes(entrada?.method) &&
      typeof entrada.timestamp === "number" &&
      ahora - entrada.timestamp <= VENTANA_SEGUNDOS,
  );
}

// Dirección base de este despliegue para el enlace del correo.
// Sale de la configuración del servidor, nunca de los encabezados de la petición,
// para que nadie pueda hacer que el enlace apunte a otro sitio.
// Vercel pone VERCEL_ENV y VERCEL_URL en producción y en los previews.
export function origenDelSitio() {
  if (process.env.VERCEL_ENV === "production") return "https://app-offero.vercel.app";
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
