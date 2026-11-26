"use client";
// Dashboards de estadísticas (profesor y jugador) y sus renderers compartidos:
// renderPartidosList, renderTablaPosiciones y renderRankingJugadores de funcionees.html.
import { useEffect, useState } from "react";
import { GrupoOpciones } from "./ui";
import {
  obtenerPartidosDashboard,
  obtenerRankingJugadores,
  obtenerTablaPosiciones,
  type FilaRanking,
  type FilaTabla,
  type PartidoDashboard,
} from "@/lib/data/estadisticas";
import { useSesion } from "@/lib/sesion";
import { CATEGORIAS, type Categoria, type DeporteId, type EstadoPartido } from "@/lib/types";

type Pestania = "partidos" | "tabla" | "jugadores";

type Contenido =
  | { tipo: "partidos"; datos: PartidoDashboard[]; estado: EstadoPartido }
  | { tipo: "tabla"; datos: FilaTabla[] }
  | { tipo: "jugadores"; datos: FilaRanking[] };

/** Pestañas Partidos | Tabla (| Jugadores, solo profesor), filtro Disputados/Pendientes y categoría. */
export function DashboardEstadisticas({ deporte, conRanking }: { deporte: DeporteId; conRanking: boolean }) {
  const { conCarga } = useSesion();
  const [pestania, setPestania] = useState<Pestania>("partidos");
  const [estado, setEstado] = useState<EstadoPartido>("Finalizado");
  const [categoria, setCategoria] = useState<Categoria>("Cadetes");
  const [contenido, setContenido] = useState<Contenido | null>(null);

  useEffect(() => {
    setContenido(null);
    let vigente = true;
    const cargar = async (): Promise<Contenido> => {
      if (pestania === "partidos") return { tipo: "partidos", datos: await obtenerPartidosDashboard(deporte, categoria, estado), estado };
      if (pestania === "tabla") return { tipo: "tabla", datos: await obtenerTablaPosiciones(deporte, categoria) };
      return { tipo: "jugadores", datos: await obtenerRankingJugadores(deporte, categoria) };
    };
    conCarga(cargar()).then((c) => vigente && setContenido(c));
    return () => {
      vigente = false;
    };
  }, [pestania, estado, categoria, deporte, conCarga]);

  const pestanias: { valor: Pestania; texto: string }[] = [
    { valor: "partidos", texto: "Partidos" },
    { valor: "tabla", texto: "Tabla" },
  ];
  if (conRanking) pestanias.push({ valor: "jugadores", texto: "Jugadores" });

  return (
    <>
      <GrupoOpciones opciones={pestanias} valor={pestania} onChange={setPestania} style={{ marginBottom: 16 }} />
      {pestania === "partidos" && (
        <GrupoOpciones
          opciones={[
            { valor: "Finalizado", texto: "Disputados" },
            { valor: "Pendiente", texto: "Pendientes" },
          ]}
          valor={estado}
          onChange={setEstado}
          style={{ marginBottom: 16 }}
        />
      )}
      <div className="input-group" style={{ marginBottom: 16 }}>
        <label>Categoría:</label>
        <select className="selector" value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)}>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        {!contenido && <p style={{ color: "#aaa", textAlign: "center", margin: "20px 0" }}>Cargando...</p>}
        {contenido?.tipo === "partidos" && <ListaPartidos partidos={contenido.datos} estado={contenido.estado} />}
        {contenido?.tipo === "tabla" && <TablaPosiciones tabla={contenido.datos} />}
        {contenido?.tipo === "jugadores" && <RankingJugadores ranking={contenido.datos} />}
      </div>
    </>
  );
}

const vacio = (texto: string) => <p style={{ textAlign: "center", color: "#aaa", padding: 20 }}>{texto}</p>;

export function ListaPartidos({ partidos, estado }: { partidos: PartidoDashboard[]; estado: EstadoPartido }) {
  if (partidos.length === 0) return vacio(`No hay partidos ${estado === "Finalizado" ? "disputados" : "pendientes"}.`);
  return (
    <>
      {partidos.map((p) => (
        <div key={p.idp} className="action-card" style={{ marginBottom: 12, cursor: "default", padding: 16 }}>
          <p
            style={{
              textAlign: "center",
              fontSize: 12,
              fontWeight: 700,
              color: "var(--text-muted)",
              marginBottom: 10,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {p.label || p.categoria}
          </p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 8 }}>
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  background: "var(--success)",
                  borderRadius: "8px 8px 20px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  fontWeight: 900,
                  color: "#C9A84C",
                  margin: "0 auto 4px",
                }}
              >
                G
              </div>
              <span style={{ fontSize: 11, color: "#aaa" }}>Goethe</span>
            </div>
            {estado === "Finalizado" ? (
              <span style={{ fontSize: 28, fontWeight: 900, color: "var(--text)" }}>
                {p.golesLocal} - {p.golesVisita}
              </span>
            ) : (
              <span style={{ fontSize: 22, fontWeight: 700, color: "#888" }}>vs</span>
            )}
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  background: "#333",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#fff",
                  margin: "0 auto 4px",
                  padding: 4,
                  textAlign: "center",
                }}
              >
                {p.visitante.substring(0, 4).toUpperCase()}
              </div>
              <span style={{ fontSize: 11, color: "#aaa" }}>{p.visitante}</span>
            </div>
          </div>
          <p style={{ textAlign: "center", fontSize: 12, color: "#aaa", marginTop: 4 }}>
            {p.fecha} {p.hora ? `· ${p.hora}` : ""}
          </p>
        </div>
      ))}
    </>
  );
}

const th = (texto: string, title?: string, izquierda = false): React.ReactNode => (
  <th title={title} style={{ padding: izquierda ? "10px 8px" : "10px 4px", textAlign: izquierda ? "left" : "center", fontWeight: 600 }}>
    {texto}
  </th>
);
const td: React.CSSProperties = { padding: "10px 4px", textAlign: "center", color: "#ccc" };
const marco: React.CSSProperties = { overflowX: "auto", borderRadius: 10, border: "1px solid #333" };
const pie: React.CSSProperties = { fontSize: 11, color: "#555", textAlign: "center", marginTop: 8 };

export function TablaPosiciones({ tabla }: { tabla: FilaTabla[] }) {
  if (tabla.length === 0) return vacio("No hay datos para la tabla de posiciones.");
  return (
    <>
      <div style={marco}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#1e1e1e", color: "#aaa" }}>
              {th("#", undefined, true)}
              {th("Equipo", undefined, true)}
              {th("PJ", "Partidos Jugados")}
              {th("G", "Ganados")}
              {th("E", "Empatados")}
              {th("P", "Perdidos")}
              {th("GF", "Goles a Favor")}
              {th("GC", "Goles en Contra")}
              <th style={{ padding: "10px 8px", textAlign: "center", fontWeight: 700, color: "var(--primary)" }}>Pts</th>
            </tr>
          </thead>
          <tbody>
            {tabla.map((eq, i) => {
              const esGoethe = eq.equipo.toLowerCase().includes("goethe");
              return (
                <tr key={eq.equipo} style={{ borderTop: "1px solid #333", background: esGoethe ? "#1a2e1a" : i % 2 === 0 ? "#1e1e1e" : "#242424" }}>
                  <td style={{ padding: "10px 8px", color: "#aaa" }}>{i + 1}</td>
                  <td style={{ padding: "10px 8px", fontWeight: esGoethe ? 700 : 400, color: esGoethe ? "var(--success)" : "#fff" }}>{eq.equipo}</td>
                  <td style={td}>{eq.pj}</td>
                  <td style={td}>{eq.pg}</td>
                  <td style={td}>{eq.pe}</td>
                  <td style={td}>{eq.pp}</td>
                  <td style={td}>{eq.gf}</td>
                  <td style={td}>{eq.gc}</td>
                  <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: 700, fontSize: 15, color: "#fff" }}>{eq.pts}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={pie}>PJ=Jugados · G=Ganados · E=Empates · P=Perdidos · GF=Goles Favor · GC=Goles Contra · Pts=Puntos</p>
    </>
  );
}

export function RankingJugadores({ ranking }: { ranking: FilaRanking[] }) {
  if (ranking.length === 0) return vacio("No hay jugadores con estadísticas en esta categoría.");
  return (
    <>
      <div style={marco}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#1e1e1e", color: "#aaa" }}>
              {th("#", undefined, true)}
              {th("Jugador", undefined, true)}
              {th("PJ", "Partidos Jugados")}
              {th("⚽ Goles")}
              {th("🅰 Asist.")}
            </tr>
          </thead>
          <tbody>
            {ranking.map((j, i) => (
              <tr key={j.nombre + i} style={{ borderTop: "1px solid #333", background: i % 2 === 0 ? "#1e1e1e" : "#242424" }}>
                <td style={{ padding: "10px 8px", color: "#aaa", fontWeight: 700 }}>{i + 1}</td>
                <td style={{ padding: "10px 8px" }}>
                  <span style={{ color: "#fff", fontWeight: 500 }}>{j.nombre}</span>
                  {j.posicion && (
                    <>
                      <br />
                      <span style={{ fontSize: 11, color: "#888" }}>{j.posicion}</span>
                    </>
                  )}
                </td>
                <td style={td}>{j.pj || 0}</td>
                <td style={{ ...td, fontWeight: 700, color: "#f97316" }}>{j.goles || 0}</td>
                <td style={{ ...td, fontWeight: 700, color: "#3b82f6" }}>{j.asistencias || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={pie}>Ordenado por goles (mayor a menor). PJ = partidos en los que fue convocado.</p>
    </>
  );
}
