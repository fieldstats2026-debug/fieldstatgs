"use client";
// screen-mis-convocatorias + renderMisConvocatorias() / guardarConfirmacionJugador().
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GrupoOpciones, Interruptor } from "@/components/ui";
import { obtenerMisConvocatorias, responderConvocatoria, type MiConvocatoria } from "@/lib/data/jugador";
import { useSesion } from "@/lib/sesion";
import type { DeporteId } from "@/lib/types";

export default function MisConvocatorias() {
  const router = useRouter();
  const { sesion, conCarga } = useSesion();
  const [deporte, setDeporte] = useState<DeporteId>("DEP1");
  const [convocatorias, setConvocatorias] = useState<MiConvocatoria[] | null>(null);
  const [asiste, setAsiste] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!sesion.dni) {
      alert("Error: DNI no detectado. Vuelve a iniciar sesión.");
      router.push("/");
      return;
    }
    conCarga(obtenerMisConvocatorias(sesion.dni)).then((c) => {
      setConvocatorias(c);
      setAsiste(Object.fromEntries(c.map((x) => [x.idp, x.confirmado === "Si"])));
    });
  }, [sesion.dni, conCarga, router]);

  const confirmar = async (idp: string) => {
    const valor = asiste[idp] ?? false;
    const r = await conCarga(responderConvocatoria(idp, sesion.dni, valor));
    if (!r.success) return alert(`Error al confirmar: ${r.msg}`);
    alert("¡Asistencia confirmada!");
    setConvocatorias((cs) => cs?.map((c) => (c.idp === idp ? { ...c, confirmado: valor ? "Si" : "No" } : c)) ?? null);
  };

  const filtradas = convocatorias?.filter((c) => c.deporte === deporte) ?? [];

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/jugador")}>
          ← Volver
        </button>
        <span style={{ fontWeight: "bold", color: "var(--primary)" }}>Mis Citaciones</span>
      </div>
      <h2>Mis Convocatorias</h2>
      <p className="subtitle" style={{ marginBottom: 20 }}>
        Confirma tu asistencia a los próximos encuentros agendados
      </p>
      <GrupoOpciones
        opciones={[
          { valor: "DEP1", texto: "Fútbol" },
          { valor: "DEP2", texto: "Handball" },
        ]}
        valor={deporte}
        onChange={setDeporte}
        style={{ marginBottom: 20 }}
      />
      <div id="mis-convocatorias-list" style={{ marginBottom: 24 }}>
        {convocatorias && filtradas.length === 0 && (
          <p style={{ textAlign: "center", color: "#aaa", marginTop: 20 }}>No tienes convocatorias pendientes para este deporte.</p>
        )}
        {filtradas.map((c) => {
          const color = c.confirmado === "Si" ? "#10b981" : c.confirmado === "No" ? "#ef4444" : "#ffffff";
          const texto = c.confirmado === "Si" ? "Confirmado (Asisto)" : c.confirmado === "No" ? "Confirmado (No Asisto)" : "Sin confirmar";
          return (
            <div key={c.idp} className="action-card" style={{ cursor: "default", marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontWeight: "bold", fontSize: 15, color: "var(--primary)" }}>{c.titular ? "⭐ Titular" : "🏃 Suplente"}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: "50%", backgroundColor: color, border: "1px solid #555" }} />
                  <span style={{ fontSize: 12, color: "#aaa", fontStyle: "italic" }}>{texto}</span>
                </div>
              </div>
              <h3 style={{ fontSize: 16, marginBottom: 12, wordBreak: "break-word" }}>{c.label}</h3>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid #333" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13, color: "#ccc" }}>¿Asistes?</span>
                  <Interruptor checked={asiste[c.idp] ?? false} onChange={(v) => setAsiste({ ...asiste, [c.idp]: v })} />
                </div>
                <button
                  className="btn btn-primary"
                  style={{ width: "auto", padding: "6px 16px", fontSize: 13, borderRadius: 6 }}
                  onClick={() => confirmar(c.idp)}
                >
                  Confirmar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
