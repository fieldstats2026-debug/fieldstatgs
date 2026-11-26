"use client";
// screen-mis-estadisticas + iniciarMisEstadisticas() / renderEstadisticas().
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { GrupoOpciones } from "@/components/ui";
import { obtenerEstadisticasJugadorCompleto, type EstadisticasDeporte } from "@/lib/data/jugador";
import { useSesion } from "@/lib/sesion";
import type { DeporteId } from "@/lib/types";

const icono = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    {children}
  </svg>
);

const ICONOS = {
  partidos: icono(
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m12 2-3 4H7l-3 3v3l3 3h2l3 4 3-4h2l3-3v-3l-3-3h-2Z" />
    </>,
  ),
  goles: icono(<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />),
  asistencias: icono(
    <>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </>,
  ),
  promGoles: icono(
    <>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </>,
  ),
  promAsist: icono(
    <>
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </>,
  ),
  correr: icono(
    <>
      <circle cx="17" cy="5" r="1" />
      <path d="M12 11h2L11 6 8.5 9.5 9 12" />
    </>,
  ),
};

function BloquesProgreso({ porcentaje }: { porcentaje: number }) {
  const total = 18;
  const activos = Math.round((porcentaje / 100) * total);
  return (
    <div className="progress-blocks-container">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < activos ? "progress-block active" : "progress-block"} />
      ))}
    </div>
  );
}

const tituloChico: React.CSSProperties = { fontSize: 13, fontWeight: 600, color: "#a0aec0", margin: 0 };

function Tarjetas({ s }: { s: EstadisticasDeporte }) {
  const mini = (color: string, ic: ReactNode, titulo: string, valor: ReactNode, chico = false) => (
    <div className="stat-card-premium" style={{ marginBottom: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <div className={`stat-icon-wrapper ${color}`}>{ic}</div>
        <h4 style={chico ? { ...tituloChico, fontSize: 12, lineHeight: 1.2 } : tituloChico}>{titulo}</h4>
      </div>
      <div className="stat-card-value" style={chico ? { fontSize: 28 } : undefined}>
        {valor}
      </div>
    </div>
  );
  const barra = (titulo: string, valor: number) => (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
        <span style={{ color: "#cbd5e1" }}>{titulo}</span>
        <span style={{ color: "#3b82f6", fontWeight: 600 }}>{valor}%</span>
      </div>
      <BloquesProgreso porcentaje={valor} />
    </>
  );

  return (
    <>
      <div className="stat-card-premium">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div className="stat-icon-wrapper blue">{ICONOS.partidos}</div>
          <h4 style={{ fontSize: 14, fontWeight: 600, color: "#a0aec0", margin: 0 }}>Partidos Jugados</h4>
        </div>
        <div className="stat-card-value" style={{ fontSize: 36 }}>
          {s.partidosJugados} <span style={{ fontSize: 16, fontWeight: 500, color: "#718096", marginLeft: 4 }}>partidos</span>
        </div>
      </div>
      <div className="stats-grid-2col">
        {mini("orange", ICONOS.goles, "Goles", s.goles)}
        {mini("green", ICONOS.asistencias, "Asistencias", s.asistencias)}
      </div>
      <div className="stats-grid-2col">
        {mini("purple", ICONOS.promGoles, "Prom. Goles / Partido", s.promedioGoles, true)}
        {mini("yellow", ICONOS.promAsist, "Prom. Asist. / Partido", s.promedioAsistencias, true)}
      </div>
      <div className="stat-card-premium" style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div className="stat-icon-wrapper blue">{ICONOS.correr}</div>
          <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "#ffffff" }}>Compromiso y Presencia</h3>
        </div>
        <div style={{ marginBottom: 20 }}>{barra("Convocatorias", s.convocatoriasPorcentaje)}</div>
        <div>{barra("Asistencia a Clases", s.asistenciaClasesPorcentaje)}</div>
      </div>
      <div className="stats-footer-info">
        <span style={{ fontSize: 14, color: "#718096", position: "relative", top: -1 }}>ⓘ</span>
        <span>Las estadísticas se actualizan después de cada partido.</span>
      </div>
    </>
  );
}

export default function MisEstadisticas() {
  const router = useRouter();
  const { sesion, conCarga } = useSesion();
  const [datos, setDatos] = useState<{ sports: DeporteId[]; stats: Partial<Record<DeporteId, EstadisticasDeporte>> } | null>(null);
  const [deporte, setDeporte] = useState<DeporteId | null>(null);

  useEffect(() => {
    if (!sesion.dni) {
      alert("Error: DNI no detectado. Vuelve a iniciar sesión.");
      router.push("/");
      return;
    }
    conCarga(obtenerEstadisticasJugadorCompleto(sesion.dni)).then((r) => {
      if (!r.success) {
        alert(r.msg || "No se pudieron obtener tus estadísticas.");
        router.push("/jugador");
        return;
      }
      setDatos(r.data);
      setDeporte(r.data.sports[0]);
    });
  }, [sesion.dni, conCarga, router]);

  const s = datos && deporte ? datos.stats[deporte] : undefined;

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/jugador")}>
          ← Volver
        </button>
        <span style={{ fontWeight: "bold", color: "var(--primary)" }}>Mis Estadísticas</span>
      </div>
      {datos && datos.sports.length > 1 && deporte && (
        <GrupoOpciones
          opciones={datos.sports.map((d) => ({ valor: d, texto: datos.stats[d]?.deporteLabel ?? d }))}
          valor={deporte}
          onChange={setDeporte}
          style={{ marginBottom: 20 }}
        />
      )}
      <h2>Mis Estadísticas</h2>
      <p className="subtitle" style={{ marginBottom: 24 }}>
        {s ? `Historial y rendimiento personal - ${s.deporteLabel} (${s.categoria})` : "Historial y rendimiento personal"}
      </p>
      {s && <Tarjetas s={s} />}
    </div>
  );
}
