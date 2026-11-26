"use client";
// screen-registro + guardarNuevoJugador().
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Interruptor } from "@/components/ui";
import { registrarJugadorBackend, type AltaAlumno } from "@/lib/data/profesor";
import { useSesion } from "@/lib/sesion";
import { DEPORTES, type DeporteId } from "@/lib/types";

export default function AltaAlumnoPage() {
  const router = useRouter();
  const { conCarga } = useSesion();
  const [form, setForm] = useState({ nombre: "", apellido: "", dni: "", email: "", fnac: "" });
  const [deportes, setDeportes] = useState<Record<DeporteId, boolean>>({ DEP1: false, DEP2: false });
  const [camisetas, setCamisetas] = useState<Record<DeporteId, string>>({ DEP1: "", DEP2: "" });

  const campo = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value }),
  });

  const registrar = async () => {
    const datos: AltaAlumno = { ...form, deportes: [], camisetas: {} };
    for (const d of ["DEP1", "DEP2"] as DeporteId[]) {
      if (deportes[d]) {
        datos.deportes.push(d);
        datos.camisetas[d] = camisetas[d];
      }
    }
    if (!datos.nombre || !datos.dni || datos.deportes.length === 0) return alert("Faltan datos obligatorios.");
    const r = await conCarga(registrarJugadorBackend(datos));
    if (!r.success) return alert(r.msg);
    alert(r.msg || "¡Operación exitosa!");
    router.push("/admin");
  };

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/admin")}>
          ← Volver
        </button>
      </div>
      <h2>Alta de Alumno</h2>
      <div className="input-group">
        <label>Nombre</label>
        <input type="text" id="reg-nombre" placeholder="Ej: Juani" {...campo("nombre")} />
      </div>
      <div className="input-group">
        <label>Apellido</label>
        <input type="text" id="reg-apellido" placeholder="Ej: Muñoz" {...campo("apellido")} />
      </div>
      <div className="input-group">
        <label>DNI</label>
        <input type="number" id="reg-dni" style={{ width: "100%" }} placeholder="Ej: 50123456" {...campo("dni")} />
      </div>
      <div className="input-group">
        <label>Email</label>
        <input type="text" id="reg-email" placeholder="Ej: juani@gmail.com" {...campo("email")} />
      </div>
      <div className="input-group">
        <label>Fecha Nac.</label>
        <input type="date" id="reg-fnac" style={{ width: "100%" }} {...campo("fnac")} />
      </div>
      <div className="input-group">
        <label>Deportes:</label>
        <div style={{ marginTop: 10 }}>
          {(["DEP1", "DEP2"] as DeporteId[]).map((d) => (
            <div key={d}>
              <div className="player-row">
                <span>{DEPORTES[d]}</span>
                <Interruptor id={`reg-${d.toLowerCase()}`} checked={deportes[d]} onChange={(v) => setDeportes({ ...deportes, [d]: v })} />
              </div>
              {deportes[d] && (
                <div style={{ padding: "10px 0" }}>
                  <input
                    type="number"
                    id={`camiseta-${d}`}
                    placeholder="N° Camiseta"
                    style={{ width: "100%" }}
                    value={camisetas[d]}
                    onChange={(e) => setCamisetas({ ...camisetas, [d]: e.target.value })}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <button className="btn btn-primary" onClick={registrar}>
        Registrar
      </button>
    </div>
  );
}
