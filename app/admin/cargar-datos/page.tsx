"use client";
// screen-cargar-datos + modal-goles: wizard de carga de goles y finalización del partido.
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GrupoOpciones, Iconos } from "@/components/ui";
import {
  guardarPartidoFinalizadoBD,
  obtenerJugadoresParaConvocatoria,
  obtenerPartidosFiltrados,
  resetearEstadisticasPartido,
  type Gol,
  type JugadorConvocatoria,
  type OpcionPartido,
} from "@/lib/data/profesor";
import { useSesion } from "@/lib/sesion";
import { DEPORTES, type EstadoPartido } from "@/lib/types";

interface Evento {
  texto: string;
  goethe: boolean;
}

export default function CargarDatos() {
  const router = useRouter();
  const { deporteAdmin, conCarga } = useSesion();
  const [estado, setEstado] = useState<EstadoPartido>("Pendiente");
  const [partidos, setPartidos] = useState<OpcionPartido[] | null>(null);
  const [idp, setIdp] = useState("");
  const [convocados, setConvocados] = useState<JugadorConvocatoria[]>([]);
  const [marcadorGoethe, setMarcadorGoethe] = useState(0);
  const [marcadorRival, setMarcadorRival] = useState(0);
  const [goles, setGoles] = useState<Gol[]>([]);
  const [historial, setHistorial] = useState<Evento[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [goleador, setGoleador] = useState("");
  const [asistidor, setAsistidor] = useState("");

  useEffect(() => {
    setIdp("");
    setPartidos(null);
    conCarga(obtenerPartidosFiltrados(deporteAdmin, estado)).then(setPartidos);
  }, [deporteAdmin, estado, conCarga]);

  const iniciarWizard = async (nuevo: string) => {
    setIdp(nuevo);
    if (!nuevo) return;
    setMarcadorGoethe(0);
    setMarcadorRival(0);
    setGoles([]);
    setHistorial([]);
    const jugadores = await conCarga(obtenerJugadoresParaConvocatoria(nuevo));
    setConvocados(jugadores.filter((j) => j.convocado));
  };

  const nombre = (id: string) => convocados.find((j) => j.id === id)?.nombreCompleto ?? id;

  const golRival = () => {
    setMarcadorRival((m) => m + 1);
    setHistorial((h) => [...h, { texto: "⚽ Gol Rival", goethe: false }]);
  };

  const abrirModal = () => {
    setGoleador("");
    setAsistidor("");
    setModalAbierto(true);
  };

  const confirmarGol = () => {
    if (!goleador) return alert("Selecciona quién metió el gol");
    let texto = `⚽ Gol de ${nombre(goleador)}`;
    if (asistidor) texto += ` (Asis: ${nombre(asistidor)})`;
    setMarcadorGoethe((m) => m + 1);
    setGoles((g) => [...g, { idGoleador: goleador, idAsistidor: asistidor }]);
    setHistorial((h) => [...h, { texto, goethe: true }]);
    setModalAbierto(false);
  };

  const finalizar = async () => {
    if (!idp) return;
    if (!confirm("¿Deseas guardar los resultados finales?")) return;
    const r = await conCarga(
      (async () => {
        if (estado === "Finalizado") await resetearEstadisticasPartido(idp);
        return guardarPartidoFinalizadoBD(idp, marcadorGoethe, marcadorRival, goles);
      })(),
    );
    if (!r.success) return alert(r.msg);
    alert("¡Guardado!");
    router.push("/admin");
  };

  return (
    <>
      <div id="modal-goles" className="modal" style={{ display: modalAbierto ? "flex" : "none" }}>
        <div className="modal-content">
          <h3>
            <span className="menu-icon" style={{ width: 30, height: 30 }}>
              {Iconos.pelota(16)}
            </span>{" "}
            Cargar Gol
          </h3>
          <div className="input-group">
            <label>¿Quién metió el gol?</label>
            <select id="select-goleador" className="selector" style={{ width: "100%" }} value={goleador} onChange={(e) => setGoleador(e.target.value)}>
              <option value="">Selecciona Goleador</option>
              {convocados.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nombreCompleto}
                </option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>Asistencia (Opcional)</label>
            <select id="select-asistidor" className="selector" style={{ width: "100%" }} value={asistidor} onChange={(e) => setAsistidor(e.target.value)}>
              <option value="">Sin asistencia</option>
              {convocados.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nombreCompleto}
                </option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={confirmarGol}>
            Guardar Gol
          </button>
          <button className="btn btn-outline" style={{ marginTop: 10 }} onClick={() => setModalAbierto(false)}>
            Cancelar
          </button>
        </div>
      </div>

      <div className="screen active">
        <div className="nav-bar">
          <button className="nav-btn" onClick={() => router.push("/admin/partidos")}>
            ← Volver
          </button>
          <span id="header-deporte-datos" style={{ fontWeight: "bold", color: "var(--primary)" }}>
            {DEPORTES[deporteAdmin]} ({deporteAdmin})
          </span>
        </div>
        <h2>Cargar Resultado</h2>
        <GrupoOpciones
          opciones={[
            { valor: "Pendiente", texto: "Por Cargar" },
            { valor: "Finalizado", texto: "Editar Finalizados" },
          ]}
          valor={estado}
          onChange={setEstado}
        />
        <div className="input-group">
          <label>Partido:</label>
          <select id="select-partido-datos" className="selector" style={{ width: "100%" }} value={idp} onChange={(e) => iniciarWizard(e.target.value)}>
            {partidos === null ? <option value="">Cargando...</option> : <option value="">Elige un partido...</option>}
            {partidos?.map((p) => (
              <option key={p.idp} value={p.idp}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {idp && (
          <div id="wizard-zona">
            {estado === "Finalizado" && (
              <div id="info-edicion" style={{ color: "#ef4444", fontSize: 12, marginBottom: 10, textAlign: "center" }}>
                {Iconos.alerta} Estás editando un partido finalizado. Al guardar se reescribirán las estadísticas.
              </div>
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <div
                className="action-card"
                style={{ flex: 1, textAlign: "center", padding: 20, background: "var(--success)", color: "white", border: "none" }}
                onClick={abrirModal}
                role="button"
              >
                <h3 style={{ color: "white", margin: 0 }}>Gol Goethe</h3>
              </div>
              <div
                className="action-card"
                style={{ flex: 1, textAlign: "center", padding: 20, border: "none", background: "#ef4444", color: "white" }}
                onClick={golRival}
                role="button"
              >
                <h3 style={{ color: "white", margin: 0 }}>Gol Rival</h3>
              </div>
            </div>
            <div style={{ marginTop: 20, padding: 15, background: "#f1f5f9", borderRadius: 10 }}>
              <h4 style={{ textAlign: "center" }}>Historial</h4>
              <ul id="historial-goles" style={{ listStyle: "none", padding: 0, fontSize: 14 }}>
                {historial.map((e, i) => (
                  <li key={i}>{e.goethe ? <span style={{ color: "var(--success)" }}>{e.texto}</span> : e.texto}</li>
                ))}
              </ul>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, fontSize: 24, fontWeight: "bold" }}>
              <span>
                Goethe <span id="marcador-goethe">{marcadorGoethe}</span>
              </span>
              <span>-</span>
              <span>
                <span id="marcador-rival">{marcadorRival}</span> Rival
              </span>
            </div>
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={finalizar}>
              Finalizar y Guardar
            </button>
          </div>
        )}
      </div>
    </>
  );
}
