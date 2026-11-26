"use client";
// screen-dashboard-general-jugador: fixture y tabla (sin ranking de jugadores).
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DashboardEstadisticas } from "@/components/Dashboard";
import type { DeporteId } from "@/lib/types";

export default function DashboardJugador() {
  const router = useRouter();
  const [deporte, setDeporte] = useState<DeporteId>("DEP1");
  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/jugador")}>
          ← Volver
        </button>
        <span style={{ fontWeight: "bold", color: "var(--primary)" }}>Dashboard General</span>
      </div>
      <h2>Dashboard General</h2>
      <p className="subtitle" style={{ marginBottom: 20 }}>
        Estadísticas globales del colegio
      </p>
      <div className="input-group" style={{ marginBottom: 16 }}>
        <label>Deporte:</label>
        <select id="jugador-selector-deporte" className="selector" value={deporte} onChange={(e) => setDeporte(e.target.value as DeporteId)}>
          <option value="DEP1">Fútbol</option>
          <option value="DEP2">Handball</option>
        </select>
      </div>
      <DashboardEstadisticas deporte={deporte} conRanking={false} />
    </div>
  );
}
