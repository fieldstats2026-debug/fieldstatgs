"use client";
// doGet(e) con ?confirmar=<email>: el enlace que el original enviaba por correo.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { confirmarCorreo } from "@/lib/data/acceso";

function Confirmacion() {
  const email = useSearchParams().get("email") ?? "";
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);

  useEffect(() => {
    confirmarCorreo(email).then((r) =>
      setMensaje(r.success ? { ok: true, texto: "" } : { ok: false, texto: r.msg ?? "Error confirmando correo." }),
    );
  }, [email]);

  if (!mensaje) return <p className="subtitle">Cargando...</p>;
  if (!mensaje.ok) return <p>{mensaje.texto}</p>;
  return (
    <>
      <h2>¡Correo confirmado con éxito!</h2>
      <p>Ya puedes iniciar sesión en FieldStats.</p>
    </>
  );
}

export default function Confirmar() {
  return (
    <div className="screen active">
      <Suspense fallback={<p className="subtitle">Cargando...</p>}>
        <Confirmacion />
      </Suspense>
      <Link className="btn btn-outline" href="/" style={{ marginTop: 24, display: "block", textAlign: "center", textDecoration: "none" }}>
        Ir a iniciar sesión
      </Link>
    </div>
  );
}
