"use client";
// Piezas de interfaz repetidas en index.html, portadas como componentes.
import type { ReactNode } from "react";

/** <label class="toggle-switch"><input type="checkbox"><span class="slider"></span></label> */
export function Interruptor({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  id?: string;
}) {
  return (
    <label className="toggle-switch">
      <input type="checkbox" id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="slider" />
    </label>
  );
}

/** Tarjeta de menú (.action-card) con ícono, título y subtítulo. */
export function TarjetaAccion({
  icono,
  titulo,
  subtitulo,
  onClick,
  dorada = false,
  style,
}: {
  icono: ReactNode;
  titulo: string;
  subtitulo?: string;
  onClick: () => void;
  dorada?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div className="action-card" onClick={onClick} style={style} role="button">
      <h3>
        <span className={dorada ? "menu-icon gold" : "menu-icon"}>{icono}</span> {titulo}
      </h3>
      {subtitulo && (
        <p className="subtitle" style={{ marginBottom: 0 }}>
          {subtitulo}
        </p>
      )}
    </div>
  );
}

/** .toggle-group con sus .toggle-option (pestañas y filtros del original). */
export function GrupoOpciones<T extends string>({
  opciones,
  valor,
  onChange,
  style,
}: {
  opciones: { valor: T; texto: string }[];
  valor: T;
  onChange: (v: T) => void;
  style?: React.CSSProperties;
}) {
  return (
    <div className="toggle-group" style={style}>
      {opciones.map((o) => (
        <div key={o.valor} className={o.valor === valor ? "toggle-option active" : "toggle-option"} onClick={() => onChange(o.valor)} role="tab">
          {o.texto}
        </div>
      ))}
    </div>
  );
}

const svg = (children: ReactNode, size = 20) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

// Íconos SVG de index.html.
export const Iconos = {
  ojo: svg(
    <>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </>,
    18,
  ),
  asistencia: svg(
    <>
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="m9 12 2 2 4-4" />
    </>,
  ),
  plantel: svg(
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>,
  ),
  pelota: (size = 20) =>
    svg(
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2c0 0-2 4.5-2 10s2 10 2 10" />
        <path d="M12 2c0 0 2 4.5 2 10s-2 10-2 10" />
        <path d="M2 12h20" />
      </>,
      size,
    ),
  altaAlumno: svg(
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="16" y1="11" x2="22" y2="11" />
    </>,
  ),
  calendario: svg(
    <>
      <path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="19" y1="16" x2="19" y2="22" />
      <line x1="16" y1="19" x2="22" y2="19" />
    </>,
  ),
  bandera: svg(
    <>
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </>,
  ),
  barras: svg(
    <>
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </>,
  ),
  campana: svg(
    <>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>,
  ),
  tendencia: svg(
    <>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </>,
  ),
  trofeo: svg(
    <>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2z" />
    </>,
  ),
  alerta: (
    <svg
      className="inline-icon"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ marginRight: 5, color: "#ef4444" }}
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
};
