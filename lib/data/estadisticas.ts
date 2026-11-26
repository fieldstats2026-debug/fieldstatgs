// NUEVOS MODULOS ESTADISTICOS DASHBOARDS de Code.gs: fixture, tabla de posiciones y ranking.
import type { Categoria, DeporteId, EstadoPartido } from "../types";
import { formatearFecha, formatearHora } from "../formato";
import { demora, obtenerDb } from "./almacen";

const filtra = (dep: string, cat: string, depTarget: DeporteId, catTarget: Categoria) =>
  dep.trim().toUpperCase() === depTarget.toUpperCase() && cat.trim().toLowerCase() === catTarget.toLowerCase();

export interface PartidoDashboard {
  idp: string;
  local: string;
  visitante: string;
  deporte: DeporteId;
  categoria: Categoria;
  fecha: string; // DD/MM/AAAA
  hora: string;
  golesLocal: number;
  golesVisita: number;
  estado: EstadoPartido;
  label: string;
  fechaIso: string;
}

export function obtenerPartidosDashboard(deporte: DeporteId, categoria: Categoria, estado: EstadoPartido): Promise<PartidoDashboard[]> {
  const lista = obtenerDb()
    .partidos.filter((p) => filtra(p.deporte, p.categoria, deporte, categoria) && p.estado.toUpperCase() === estado.toUpperCase())
    .map((p) => ({
      idp: p.idp.trim(),
      local: p.local.trim(),
      visitante: p.visitante.trim(),
      deporte: p.deporte,
      categoria: p.categoria,
      fecha: formatearFecha(p.fecha),
      hora: formatearHora(p.hora),
      golesLocal: p.golesLocal,
      golesVisita: p.golesVisitante,
      estado: p.estado,
      label: `${p.categoria} · ${formatearFecha(p.fecha)}`,
      fechaIso: p.fecha,
    }));
  // Disputados: más recientes primero. Pendientes: próximos primero.
  lista.sort((a, b) => (estado === "Finalizado" ? b.fechaIso.localeCompare(a.fechaIso) : a.fechaIso.localeCompare(b.fechaIso)));
  return demora(lista);
}

export interface FilaTabla {
  equipo: string;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  gf: number;
  gc: number;
  pts: number;
}

/** Tabla de posiciones con los partidos finalizados (3 puntos por victoria, 1 por empate). */
export function obtenerTablaPosiciones(deporte: DeporteId, categoria: Categoria): Promise<FilaTabla[]> {
  const tabla = new Map<string, FilaTabla>();
  const fila = (equipo: string) => {
    if (!tabla.has(equipo)) tabla.set(equipo, { equipo, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 });
    return tabla.get(equipo)!;
  };
  for (const p of obtenerDb().partidos) {
    if (!filtra(p.deporte, p.categoria, deporte, categoria) || p.estado.toUpperCase() !== "FINALIZADO") continue;
    const local = fila(p.local.trim());
    const visita = fila(p.visitante.trim());
    const gl = Number(p.golesLocal) || 0;
    const gv = Number(p.golesVisitante) || 0;
    local.pj++;
    local.gf += gl;
    local.gc += gv;
    visita.pj++;
    visita.gf += gv;
    visita.gc += gl;
    if (gl > gv) {
      local.pg++;
      local.pts += 3;
      visita.pp++;
    } else if (gl < gv) {
      visita.pg++;
      visita.pts += 3;
      local.pp++;
    } else {
      local.pe++;
      local.pts += 1;
      visita.pe++;
      visita.pts += 1;
    }
  }
  const lista = [...tabla.values()].sort((a, b) => b.pts - a.pts || b.gf - b.gc - (a.gf - a.gc));
  return demora(lista);
}

export interface FilaRanking {
  nombre: string;
  posicion: string;
  pj: number;
  goles: number;
  asistencias: number;
}

/** Ranking de jugadores por goles, luego asistencias, luego nombre. */
export function obtenerRankingJugadores(deporte: DeporteId, categoria: Categoria): Promise<FilaRanking[]> {
  const db = obtenerDb();
  const idps = new Set(
    db.partidos.filter((p) => filtra(p.deporte, p.categoria, deporte, categoria) && p.estado.toUpperCase() === "FINALIZADO").map((p) => p.idp.trim()),
  );
  const nombres = new Map(db.jugadoresGeneral.map((j) => [j.dni.trim(), `${j.nombre} ${j.apellido}`]));

  const pj = new Map<string, number>();
  for (const c of db.convocatorias) {
    if (idps.has(c.idp.trim()) && c.convocado) pj.set(c.dni.trim(), (pj.get(c.dni.trim()) ?? 0) + 1);
  }

  const stats = new Map<string, { goles: number; asistencias: number }>();
  const de = (id: string) => {
    if (!stats.has(id)) stats.set(id, { goles: 0, asistencias: 0 });
    return stats.get(id)!;
  };
  for (const e of db.estadisticasPartidos) {
    if (!idps.has(e.idp.trim())) continue;
    if (e.idGoleador.trim()) de(e.idGoleador.trim()).goles++;
    if (e.idAsistidor.trim()) de(e.idAsistidor.trim()).asistencias++;
  }

  const ids = new Set([...pj.keys(), ...stats.keys()]);
  const ranking: FilaRanking[] = [...ids].map((id) => {
    const s = stats.get(id) ?? { goles: 0, asistencias: 0 };
    return { nombre: nombres.get(id) ?? id, posicion: "", pj: pj.get(id) ?? 0, goles: s.goles, asistencias: s.asistencias };
  });
  ranking.sort((a, b) => b.goles - a.goles || b.asistencias - a.asistencias || a.nombre.localeCompare(b.nombre));
  return demora(ranking);
}
