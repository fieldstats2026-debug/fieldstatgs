"use client";
// screen-añadir-partido + crearPartidos().
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Interruptor } from "@/components/ui";
import { crearPartidosBD } from "@/lib/data/profesor";
import { useSesion } from "@/lib/sesion";
import { CATEGORIAS, type Categoria } from "@/lib/types";

export default function NuevoPartido() {
  const router = useRouter();
  const { deporteAdmin, conCarga } = useSesion();
  const [visitante, setVisitante] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const alternar = (c: Categoria, v: boolean) => setCategorias(v ? [...categorias, c] : categorias.filter((x) => x !== c));

  const agendar = async () => {
    if (!visitante || !fecha || categorias.length === 0) return alert("Faltan datos para el partido.");
    const ordenadas = CATEGORIAS.filter((c) => categorias.includes(c));
    const r = await conCarga(crearPartidosBD({ visitante, fecha, hora, deporte: deporteAdmin, categorias: ordenadas }));
    if (!r.success) return alert(r.msg);
    alert("Partidos agendados correctamente.");
    router.push("/admin/partidos");
  };

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/admin/partidos")}>
          ← Volver
        </button>
      </div>
      <h2>Nuevo Partido</h2>
      <div className="input-group">
        <label>Visitante</label>
        <input type="text" id="partido-visita" placeholder="Ej: Neumann" value={visitante} onChange={(e) => setVisitante(e.target.value)} />
      </div>
      <div className="input-group">
        <label>Fecha</label>
        <input type="date" id="partido-fecha" style={{ width: "100%" }} value={fecha} onChange={(e) => setFecha(e.target.value)} />
      </div>
      <div className="input-group">
        <label>Hora</label>
        <input type="time" id="partido-hora" style={{ width: "100%" }} value={hora} onChange={(e) => setHora(e.target.value)} />
      </div>
      <div className="input-group">
        <label>Categorías que juegan:</label>
        <div style={{ marginTop: 10 }}>
          {CATEGORIAS.map((c) => (
            <div className="player-row" key={c}>
              <span>{c}</span>
              <Interruptor checked={categorias.includes(c)} onChange={(v) => alternar(c, v)} />
            </div>
          ))}
        </div>
      </div>
      <button className="btn btn-primary" onClick={agendar}>
        Agendar Partido/s
      </button>
    </div>
  );
}
