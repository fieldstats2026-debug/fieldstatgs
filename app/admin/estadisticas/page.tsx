"use client";
// screen-estadisticas-profe: fixture, tabla de posiciones y ranking de jugadores.
import { useRouter } from "next/navigation";
import { DashboardEstadisticas } from "@/components/Dashboard";
import { useSesion } from "@/lib/sesion";
import { DEPORTES } from "@/lib/types";

export default function EstadisticasProfesor() {
  const router = useRouter();
  const { deporteAdmin } = useSesion();
  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/admin")}>
          ← Volver
        </button>
        <span style={{ fontWeight: "bold", color: "var(--primary)" }} id="profe-stats-deporte-label">
          {DEPORTES[deporteAdmin]} ({deporteAdmin})
        </span>
      </div>
      <DashboardEstadisticas deporte={deporteAdmin} conRanking />
    </div>
  );
}
