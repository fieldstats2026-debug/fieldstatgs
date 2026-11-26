"use client";
// screen-asistencia + iniciarTomaAsistencia() / guardarAsistencia().
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Interruptor } from "@/components/ui";
import { guardarAsistenciaBD, obtenerJugadores, type JugadorLista } from "@/lib/data/profesor";
import { useSesion } from "@/lib/sesion";

export default function Asistencia() {
  const router = useRouter();
  const { deporteAdmin, conCarga } = useSesion();
  const [jugadores, setJugadores] = useState<JugadorLista[] | null>(null);
  const [presentes, setPresentes] = useState<boolean[]>([]);

  useEffect(() => {
    conCarga(obtenerJugadores(deporteAdmin)).then((j) => {
      setJugadores(j);
      setPresentes(j.map(() => true));
    });
  }, [deporteAdmin, conCarga]);

  const guardar = async () => {
    if (!jugadores) return;
    const r = await conCarga(guardarAsistenciaBD(jugadores.map((j, i) => ({ ...j, presente: presentes[i] }))));
    if (!r.success) return alert(r.msg);
    alert("¡Guardado!");
    router.push("/admin");
  };

  return (
    <div className="screen active">
      <div className="nav-bar">
        <button className="nav-btn" onClick={() => router.push("/admin")}>
          ← Volver
        </button>
      </div>
      <h2 id="titulo-asistencia">Asistencia</h2>
      <div id="asistencia-list" style={{ marginBottom: 24 }}>
        {jugadores?.length === 0 && <p>No hay jugadores ACTIVADOS.</p>}
        {jugadores?.map((j, i) => (
          <div className="player-row" key={j.id}>
            <span>{j.nombreCompleto}</span>
            <Interruptor id={`check-asis-${i}`} checked={presentes[i]} onChange={(v) => setPresentes(presentes.map((p, k) => (k === i ? v : p)))} />
          </div>
        ))}
      </div>
      <button className="btn btn-primary" onClick={guardar}>
        Guardar Lista
      </button>
    </div>
  );
}
