"use client";
// screen-convocar + abrirMenuConvocatoria(), cargarListaConvocatoria(), verPlantelLectura(), guardarConvocatoria().
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GrupoOpciones, Interruptor } from "@/components/ui";
import {
  guardarConvocatoriaBD,
  obtenerJugadoresParaConvocatoria,
  obtenerPartidosFiltrados,
  obtenerPlantelConfirmado,
  type JugadorConvocatoria,
  type OpcionPartido,
} from "@/lib/data/profesor";
import { useSesion } from "@/lib/sesion";
import { DEPORTES, type Confirmacion, type EstadoPartido } from "@/lib/types";

function colorPunto(convocado: boolean, confirmado: Confirmacion) {
  if (!convocado) return "#555555";
  if (confirmado === "Si") return "#10b981";
  if (confirmado === "No") return "#ef4444";
  return "#ffffff";
}

export default function Convocatoria() {
  const router = useRouter();
  const { deporteAdmin, conCarga } = useSesion();
  const [estado, setEstado] = useState<EstadoPartido>("Pendiente");
  const [partidos, setPartidos] = useState<OpcionPartido[] | null>(null);
  const [idp, setIdp] = useState("");
  const [jugadores, setJugadores] = useState<JugadorConvocatoria[]>([]);
  const [plantel, setPlantel] = useState<{ nombre: string; titular: boolean }[] | null>(null);

  useEffect(() => {
    setIdp("");
    setJugadores([]);
    setPlantel(null);
    setPartidos(null);
    conCarga(obtenerPartidosFiltrados(deporteAdmin, estado)).then(setPartidos);
  }, [deporteAdmin, estado, conCarga]);

  const elegirPartido = async (nuevo: string) => {
    setIdp(nuevo);
    setPlantel(null);
    setJugadores([]);
    if (!nuevo || estado === "Finalizado") return;
    setJugadores(await conCarga(obtenerJugadoresParaConvocatoria(nuevo)));
  };

  const cambiar = (i: number, campo: "convocado" | "titular", v: boolean) =>
    setJugadores(jugadores.map((j, k) => (k === i ? { ...j, [campo]: v } : j)));

  const guardar = async () => {
    if (!idp) return;
    const r = await conCarga(guardarConvocatoriaBD(idp, jugadores.map(({ id, convocado, titular }) => ({ id, convocado, titular }))));
    if (!r.success) return alert(r.msg);
    alert("Plantel guardado.");
    router.push("/admin");
  };

  const verPlantel = async () => {
    if (!idp) return alert("Selecciona un partido");
    setPlantel(await conCarga(obtenerPlantelConfirmado(idp)));
  };

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/admin")}>
          ← Volver
        </button>
        <span id="header-deporte-convocar" style={{ fontWeight: "bold", color: "var(--primary)" }}>
          {DEPORTES[deporteAdmin]} ({deporteAdmin})
        </span>
      </div>
      <h2>Convocatoria</h2>
      <GrupoOpciones
        opciones={[
          { valor: "Pendiente", texto: "Pendientes" },
          { valor: "Finalizado", texto: "Finalizados" },
        ]}
        valor={estado}
        onChange={setEstado}
      />
      <div className="input-group">
        <label>Selecciona Partido:</label>
        <select id="select-partido-convocar" className="selector" style={{ width: "100%" }} value={idp} onChange={(e) => elegirPartido(e.target.value)}>
          {partidos === null && <option value="">Cargando...</option>}
          {partidos?.length === 0 && <option value="">No hay partidos {estado.toLowerCase()}s</option>}
          {partidos && partidos.length > 0 && <option value="">Elige un partido...</option>}
          {partidos?.map((p) => (
            <option key={p.idp} value={p.idp}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div id="convocatoria-list" style={{ marginBottom: 24 }}>
        {jugadores.map((j, i) => (
          <div
            key={j.id}
            className="player-row"
            style={{ flexDirection: "column", alignItems: "flex-start", borderBottom: "1px solid #333", padding: "12px 0" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: "bold", fontSize: 16 }}>{j.nombreCompleto}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: "#aaa" }}>Confirmación:</span>
                <span
                  id={`dot-${i}`}
                  style={{
                    display: "inline-block",
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    backgroundColor: colorPunto(j.convocado, j.confirmado),
                    border: "1px solid #555",
                  }}
                />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ fontSize: 13, marginBottom: 0, color: "#aaa" }}>Convocado</label>
                <Interruptor id={`conv-${i}`} checked={j.convocado} onChange={(v) => cambiar(i, "convocado", v)} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ fontSize: 13, marginBottom: 0, color: "#aaa" }}>Titular</label>
                <Interruptor id={`tit-${i}`} checked={j.titular} onChange={(v) => cambiar(i, "titular", v)} />
              </div>
            </div>
          </div>
        ))}

        {plantel && (
          <div style={{ background: "#1e293b", padding: 15, borderRadius: 10, marginTop: 10 }}>
            <h3 style={{ color: "var(--primary)", marginTop: 0 }}>Plantel Utilizado</h3>
            {plantel.length === 0 && <p>No se encontró registro de plantel.</p>}
            {plantel.map((j, i) => (
              <p key={i} style={{ margin: "8px 0", display: "flex", alignItems: "center", gap: 10 }}>
                <span>{j.titular ? "⭐" : "🏃"}</span>
                <span>{j.nombre}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      <div id="area-botones-convocar">
        {estado === "Pendiente" ? (
          <button id="btn-guardar-plantel" className="btn btn-primary" onClick={guardar}>
            Guardar Plantel
          </button>
        ) : (
          <button id="btn-ver-plantel" className="btn btn-outline" onClick={verPlantel}>
            Ver Plantel
          </button>
        )}
      </div>
    </div>
  );
}
