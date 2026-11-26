"use client";
// screen-admin: panel de control del profesor.
import { useRouter } from "next/navigation";
import { Iconos, TarjetaAccion } from "@/components/ui";
import { useSesion } from "@/lib/sesion";
import type { DeporteId } from "@/lib/types";

export default function PanelProfesor() {
  const router = useRouter();
  const { deporteAdmin, setDeporteAdmin, cerrarSesion } = useSesion();

  return (
    <div className="screen active">
      <div className="nav-bar">
        <span>Panel de Control</span>
        <button
          className="nav-btn"
          onClick={() => {
            cerrarSesion();
            router.push("/");
          }}
        >
          Salir
        </button>
      </div>
      <div className="input-group" style={{ marginBottom: 24 }}>
        <label>Deporte Activo:</label>
        <select id="selector-deporte" className="selector" value={deporteAdmin} onChange={(e) => setDeporteAdmin(e.target.value as DeporteId)}>
          <option value="DEP1">Fútbol (DEP1)</option>
          <option value="DEP2">Handball (DEP2)</option>
        </select>
      </div>
      <TarjetaAccion icono={Iconos.asistencia} titulo="1. Toma de Asistencia" subtitulo="Lista rápida de entrenamiento" onClick={() => router.push("/admin/asistencia")} />
      <TarjetaAccion icono={Iconos.plantel} titulo="2. Convocar Plantel" subtitulo="Citar jugadores para un partido" onClick={() => router.push("/admin/convocatoria")} />
      <TarjetaAccion icono={Iconos.pelota()} titulo="3. Partidos y Estadísticas" subtitulo="Crear fechas y cargar goles" onClick={() => router.push("/admin/partidos")} />
      <TarjetaAccion
        icono={Iconos.altaAlumno}
        titulo="4. Dar de Alta Alumno"
        subtitulo="Registrar en BD del colegio"
        dorada
        onClick={() => router.push("/admin/alta-alumno")}
        style={{ borderColor: "var(--color-dorado)", marginTop: 20 }}
      />
    </div>
  );
}
