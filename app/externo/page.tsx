"use client";
// screen-externo: en el original es solo un acceso con el módulo "en desarrollo".
import { useRouter } from "next/navigation";
import { Iconos, TarjetaAccion } from "@/components/ui";
import { useRequiereRol, useSesion } from "@/lib/sesion";

export default function Externo() {
  const router = useRouter();
  const { cerrarSesion } = useSesion();
  if (!useRequiereRol("externo")) return null;
  return (
    <div className="screen active">
      <div className="nav-bar">
        <span>Sesión Activa</span>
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
      <h2>Dashboard Público</h2>
      <TarjetaAccion icono={Iconos.trofeo} dorada titulo="Dashboard General" onClick={() => alert("Módulo en desarrollo...")} />
    </div>
  );
}
