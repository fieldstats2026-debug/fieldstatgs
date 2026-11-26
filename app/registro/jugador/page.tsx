"use client";
// screen-registro-jugador + crearCuentaJugador().
import { useRouter } from "next/navigation";
import { useState } from "react";
import { registrarCuentaJugador } from "@/lib/data/acceso";
import { useSesion } from "@/lib/sesion";

export default function RegistroJugador() {
  const router = useRouter();
  const { conCarga } = useSesion();
  const [dni, setDni] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");

  const activar = async () => {
    if (!dni || !token || !password) return alert("Completa todos los campos");
    const r = await conCarga(registrarCuentaJugador(dni, token, password));
    if (!r.success) return alert(r.msg);
    alert("¡Activada!");
    router.push("/");
  };

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/")}>
          ← Volver
        </button>
      </div>
      <h2>Activar Cuenta de Jugador</h2>
      <div className="input-group">
        <label>Tu DNI</label>
        <input type="number" id="reg-jugador-dni" style={{ width: "100%" }} placeholder="Ej: 50123456" value={dni} onChange={(e) => setDni(e.target.value)} />
      </div>
      <div className="input-group">
        <label>Token</label>
        <input type="text" id="reg-jugador-token" placeholder="Ej: JUGADOR2026" value={token} onChange={(e) => setToken(e.target.value)} />
      </div>
      <div className="input-group">
        <label>Contraseña</label>
        <input type="password" id="reg-jugador-pass" style={{ width: "100%" }} placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <button className="btn btn-primary" onClick={activar}>
        Activar
      </button>
    </div>
  );
}
