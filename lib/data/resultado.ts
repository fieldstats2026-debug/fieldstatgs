// Forma de respuesta de las funciones de Code.gs que escriben datos.
export interface Resultado {
  success: boolean;
  msg?: string;
}

export const ok = (msg?: string): Resultado => (msg ? { success: true, msg } : { success: true });
export const error = (msg: string): Resultado => ({ success: false, msg });

/** Mensaje de un error inesperado, como el e.toString() del original. */
export const mensajeError = (e: unknown): string => (e instanceof Error ? `Error: ${e.message}` : String(e));
