"use client";
// screen-jugador: menú principal del jugador.
import { useRouter } from "next/navigation";
import { Iconos, TarjetaAccion } from "@/components/ui";
import { useSesion } from "@/lib/sesion";

export default function PanelJugador() {
  const router = useRouter();
  const { cerrarSesion } = useSesion();
  return (
    <div className="screen active">
      <div className="nav-bar">
        <span>Panel del Jugador</span>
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
      <h2>Panel del Jugador</h2>
      <p className="subtitle" style={{ marginBottom: 24 }}>
        Selecciona una sección para gestionar tu actividad deportiva
      </p>
      <TarjetaAccion icono={Iconos.campana} titulo="Mis Convocatorias" subtitulo="Ver citaciones y confirmar asistencia" onClick={() => router.push("/jugador/convocatorias")} />
      <TarjetaAccion icono={Iconos.tendencia} titulo="Mis Estadísticas" subtitulo="Historial y rendimiento personal" onClick={() => router.push("/jugador/estadisticas")} />
      <TarjetaAccion icono={Iconos.trofeo} dorada titulo="Dashboard General" subtitulo="Estadísticas globales del colegio" onClick={() => router.push("/jugador/dashboard")} />
    </div>
  );
}
