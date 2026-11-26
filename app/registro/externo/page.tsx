"use client";
// screen-registro-externo + crearCuentaExterno().
import { useRouter } from "next/navigation";
import { useState } from "react";
import { registrarExterno } from "@/lib/data/acceso";
import { useSesion } from "@/lib/sesion";

export default function RegistroExterno() {
  const router = useRouter();
  const { conCarga } = useSesion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const registrar = async () => {
    if (!email || !password) return alert("Completa todos los campos");
    const r = await conCarga(registrarExterno(email, password));
    if (!r.success) return alert(r.msg);
    // En la etapa 1 no se envían correos: el enlace de confirmación queda en /dev.
    alert("¡Registro exitoso! Revisa tu email.\n\n(Modo prueba: el enlace de confirmación está en /dev)");
    router.push("/");
  };

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/")}>
          ← Volver
        </button>
      </div>
      <h2>Registro Padres</h2>
      <div className="input-group">
        <label>Email</label>
        <input type="text" id="reg-ext-email" placeholder="correo@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="input-group">
        <label>Contraseña</label>
        <input type="password" id="reg-ext-pass" style={{ width: "100%" }} placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <button className="btn btn-primary" onClick={registrar}>
        Registrarme
      </button>
    </div>
  );
}
