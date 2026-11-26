// Funciones del jugador en Code.gs: mis convocatorias, respuesta y estadísticas personales.
import type { Categoria, Confirmacion, DeporteId } from "../types";
import { DEPORTES } from "../types";
import { formatearFecha, formatearHora } from "../formato";
import { demora, guardarDb, obtenerDb } from "./almacen";
import { error, mensajeError, ok, type Resultado } from "./resultado";

export interface MiConvocatoria {
  idp: string;
  label: string;
  deporte: DeporteId;
  titular: boolean;
  confirmado: Confirmacion;
}

/** Convocatorias del jugador a partidos pendientes. */
export function obtenerMisConvocatorias(dni: string): Promise<MiConvocatoria[]> {
  const db = obtenerDb();
  const pendientes = new Map<string, { label: string; deporte: DeporteId }>();
  for (const p of db.partidos) {
    if (p.estado.toUpperCase() !== "PENDIENTE") continue;
    const hora = formatearHora(p.hora);
    pendientes.set(p.idp, {
      label: `${p.local} vs ${p.visitante} - ${formatearFecha(p.fecha)}${hora ? ` - ${hora}` : ""}`,
      deporte: p.deporte,
    });
  }
  const lista: MiConvocatoria[] = [];
  for (const c of db.convocatorias) {
    const partido = pendientes.get(c.idp);
    if (c.dni === dni && c.convocado && partido) {
      lista.push({ idp: c.idp, label: partido.label, deporte: partido.deporte, titular: c.titular, confirmado: c.confirmado });
    }
  }
  return demora(lista);
}

export async function responderConvocatoria(idp: string, dni: string, asiste: boolean): Promise<Resultado> {
  try {
    const fila = obtenerDb().convocatorias.find((c) => c.idp === idp && c.dni === dni);
    if (!fila) return demora(error("No estás convocado a este partido."));
    fila.confirmado = asiste ? "Si" : "No";
    guardarDb();
    return demora(ok());
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}

export interface EstadisticasDeporte {
  deporteLabel: string;
  categoria: Categoria | "General";
  partidosJugados: number;
  goles: number;
  asistencias: number;
  promedioGoles: string;
  promedioAsistencias: string;
  convocatoriasPorcentaje: number;
  asistenciaClasesPorcentaje: number;
}

export type ResultadoEstadisticas =
  | { success: true; data: { sports: DeporteId[]; stats: Partial<Record<DeporteId, EstadisticasDeporte>> } }
  | { success: false; msg: string };

const sumar = <K extends string>(m: Partial<Record<K, number>>, k: K) => {
  m[k] = (m[k] ?? 0) + 1;
};

/** obtenerEstadisticasJugadorCompleto(dni) del original, con las mismas fórmulas. */
export function obtenerEstadisticasJugadorCompleto(dni: string): Promise<ResultadoEstadisticas> {
  try {
    const db = obtenerDb();
    const dniStr = dni.trim();

    const sports: DeporteId[] = [];
    const categoriaPorDeporte: Partial<Record<DeporteId, Categoria>> = {};
    for (const f of db.jugadoresDeportes) {
      if (f.dni.trim() === dniStr) {
        sports.push(f.deporte);
        categoriaPorDeporte[f.deporte] = f.categoria;
      }
    }
    if (sports.length === 0) return demora({ success: false, msg: "No se encontraron deportes registrados para este alumno." });

    // Partidos finalizados por deporte y categoría.
    const finalizados = new Map<string, { deporte: DeporteId; categoria: Categoria }>();
    const totalPorDepCat: Record<string, number> = {};
    for (const p of db.partidos) {
      if (p.estado.toUpperCase() !== "FINALIZADO") continue;
      finalizados.set(p.idp, { deporte: p.deporte, categoria: p.categoria });
      sumar(totalPorDepCat, `${p.deporte}_${p.categoria}`);
    }

    // Convocatorias a partidos finalizados.
    const convocadoPorDep: Partial<Record<DeporteId, number>> = {};
    const convocadoPorDepCat: Record<string, number> = {};
    for (const c of db.convocatorias) {
      const partido = finalizados.get(c.idp.trim());
      if (c.dni.trim() !== dniStr || !partido || !c.convocado) continue;
      sumar(convocadoPorDep, partido.deporte);
      sumar(convocadoPorDepCat, `${partido.deporte}_${partido.categoria}`);
    }

    // Goles y asistencias en partidos finalizados.
    const goles: Partial<Record<DeporteId, number>> = {};
    const asistencias: Partial<Record<DeporteId, number>> = {};
    for (const e of db.estadisticasPartidos) {
      const partido = finalizados.get(e.idp.trim());
      if (!partido) continue;
      if (e.idGoleador.trim() === dniStr) sumar(goles, partido.deporte);
      if (e.idAsistidor.trim() === dniStr) sumar(asistencias, partido.deporte);
    }

    // Asistencia a entrenamientos.
    const clases: Partial<Record<DeporteId, number>> = {};
    const presentes: Partial<Record<DeporteId, number>> = {};
    for (const a of db.asistencia) {
      if (a.dni.trim() !== dniStr) continue;
      sumar(clases, a.deporte);
      if (a.asistio) sumar(presentes, a.deporte);
    }

    const stats: Partial<Record<DeporteId, EstadisticasDeporte>> = {};
    for (const dep of sports) {
      const categoria = categoriaPorDeporte[dep] ?? "General";
      const pj = convocadoPorDep[dep] ?? 0;
      const g = goles[dep] ?? 0;
      const a = asistencias[dep] ?? 0;
      const clave = `${dep}_${categoria}`;
      const totalCat = totalPorDepCat[clave] ?? 0;
      const totalClases = clases[dep] ?? 0;
      stats[dep] = {
        deporteLabel: DEPORTES[dep] ?? dep,
        categoria,
        partidosJugados: pj,
        goles: g,
        asistencias: a,
        promedioGoles: pj > 0 ? (g / pj).toFixed(2) : "0.00",
        promedioAsistencias: pj > 0 ? (a / pj).toFixed(2) : "0.00",
        convocatoriasPorcentaje: totalCat > 0 ? Math.round(((convocadoPorDepCat[clave] ?? 0) / totalCat) * 100) : 100,
        asistenciaClasesPorcentaje: totalClases > 0 ? Math.round(((presentes[dep] ?? 0) / totalClases) * 100) : 100,
      };
    }
    return demora({ success: true, data: { sports, stats } });
  } catch (e) {
    return demora({ success: false, msg: `Error al obtener estadísticas: ${mensajeError(e)}` });
  }
}
