"use client";
// screen-partidos-menu.
import { useRouter } from "next/navigation";
import { Iconos, TarjetaAccion } from "@/components/ui";

export default function MenuPartidos() {
  const router = useRouter();
  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/admin")}>
          ← Volver
        </button>
      </div>
      <h2>Gestión de Partidos</h2>
      <TarjetaAccion icono={Iconos.calendario} titulo="Añadir Partidos" subtitulo="Agendar nuevos encuentros" onClick={() => router.push("/admin/partidos/nuevo")} />
      <TarjetaAccion icono={Iconos.bandera} titulo="Cargar Datos (Goles)" subtitulo="Finalizar partidos jugados" onClick={() => router.push("/admin/cargar-datos")} />
      <TarjetaAccion
        icono={Iconos.barras}
        titulo="Estadísticas Generales"
        subtitulo="Fixture, tabla de posiciones y ranking de jugadores"
        onClick={() => router.push("/admin/estadisticas")}
      />
    </div>
  );
}
