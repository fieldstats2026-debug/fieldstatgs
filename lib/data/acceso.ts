// MODULO USUARIOS de Code.gs: login, activación de jugador, registro y confirmación de externos.
// Copia 1:1, incluidas las fallas de seguridad conocidas (se corrigen en una etapa posterior).
import type { Rol } from "../types";
import { hashPassword } from "../formato";
import { demora, guardarDb, obtenerDb } from "./almacen";
import { error, mensajeError, ok, type Resultado } from "./resultado";

const TOKEN_JUGADOR = "JUGADOR2026";

export type ResultadoLogin = { success: true; role: Rol; dni?: string } | { success: false; msg: string };

export async function verificarLogin(usuario: string, password: string): Promise<ResultadoLogin> {
  try {
    const db = obtenerDb();
    const passHash = await hashPassword(password);
    for (const u of db.usuarios) {
      if ((u.id === usuario || u.email === usuario) && u.passwordHash === passHash) {
        if (!u.confirmado) return demora({ success: false, msg: "Cuenta no confirmada." });
        if (!u.activado) return demora({ success: false, msg: "Cuenta no activada." });
        return demora({ success: true, role: u.rol, dni: u.id });
      }
    }
    // Acceso fijo del original.
    if (usuario === "hernan" && password === "profe123") return demora({ success: true, role: "profesor" });
    return demora({ success: false, msg: "Usuario o contraseña incorrectos" });
  } catch {
    return demora({ success: false, msg: "Error de conexión." });
  }
}

export async function registrarCuentaJugador(dni: string, token: string, password: string): Promise<Resultado> {
  try {
    if (token !== TOKEN_JUGADOR) return demora(error("Token inválido."));
    const db = obtenerDb();
    const usuario = db.usuarios.find((u) => u.id === dni && u.rol === "jugador");
    if (!usuario) return demora(error("DNI no registrado por un profesor."));
    if (usuario.activado) return demora(error("Cuenta ya activada."));
    usuario.passwordHash = await hashPassword(password);
    usuario.activado = true;
    guardarDb();
    return demora(ok());
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}

/**
 * Registro de externos (padres). El original enviaba por Gmail un enlace `?confirmar=<email>`.
 * En la etapa 1 no se envían correos: el enlace se devuelve y aparece en /dev.
 */
export async function registrarExterno(email: string, password: string): Promise<Resultado & { enlace?: string }> {
  try {
    const db = obtenerDb();
    if (db.usuarios.some((u) => u.id === email)) return demora(error("Email ya registrado."));
    db.usuarios.push({
      id: email,
      passwordHash: await hashPassword(password),
      rol: "externo",
      confirmado: false,
      activado: true,
      email,
    });
    guardarDb();
    return demora({ success: true, enlace: enlaceConfirmacion(email) });
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}

export const enlaceConfirmacion = (email: string) => `/confirmar?email=${encodeURIComponent(email)}`;

/** Equivalente a doGet(e) con el parámetro `confirmar`. */
export async function confirmarCorreo(email: string): Promise<Resultado> {
  try {
    const usuario = obtenerDb().usuarios.find((u) => u.id === email);
    if (!usuario) return demora(error("Usuario no encontrado."));
    usuario.confirmado = true;
    guardarDb();
    return demora(ok());
  } catch {
    return demora(error("Error confirmando correo."));
  }
}
