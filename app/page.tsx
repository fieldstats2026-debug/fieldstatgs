"use client";
// screen-login del original + login() de funcionees.html.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Iconos } from "@/components/ui";
import { verificarLogin } from "@/lib/data/acceso";
import { useSesion } from "@/lib/sesion";

export default function Login() {
  const router = useRouter();
  const { iniciarSesion, conCarga } = useSesion();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);

  const login = async () => {
    if (!usuario || !password) return alert("Por favor completa los campos");
    const r = await conCarga(verificarLogin(usuario, password));
    if (!r.success) return alert(r.msg);
    iniciarSesion(r.role, r.dni);
    if (r.role === "jugador") router.push("/jugador");
    else if (r.role === "externo") router.push("/externo");
    else router.push("/admin");
  };

  return (
    <div className="screen active">
      <h1>FieldStats</h1>
      <p className="subtitle">Gestión Deportiva K-12</p>
      <div className="input-group">
        <label>ID Usuario / Email</label>
        <input
          type="text"
          id="username"
          placeholder="Tu usuario, DNI o Email"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
      </div>
      <div className="input-group">
        <label>Contraseña</label>
        <div style={{ position: "relative" }}>
          <input
            type={verPassword ? "text" : "password"}
            id="password"
            placeholder="••••••••"
            style={{ width: "100%", paddingRight: 40 }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()}
          />
          <button
            type="button"
            aria-label="Mostrar contraseña"
            onClick={() => setVerPassword((v) => !v)}
            style={{
              position: "absolute",
              right: 10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--color-verde-energia)",
              display: "flex",
              alignItems: "center",
            }}
          >
            {Iconos.ojo}
          </button>
        </div>
      </div>
      <button className="btn btn-primary" onClick={login}>
        Iniciar Sesión
      </button>
      <div style={{ marginTop: 24, textAlign: "center" }}>
        <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 8 }}>¿No tienes cuenta o quieres activarla?</p>
        <button className="btn btn-outline" onClick={() => router.push("/registro/jugador")} style={{ marginBottom: 8 }}>
          Activar Cuenta de Jugador
        </button>
        <button className="btn btn-outline" onClick={() => router.push("/registro/externo")}>
          Registrarse como Externo (Padres)
        </button>
      </div>
    </div>
  );
}
