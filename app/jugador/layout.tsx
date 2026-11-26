"use client";
import type { ReactNode } from "react";
import { useRequiereRol } from "@/lib/sesion";

export default function LayoutJugador({ children }: { children: ReactNode }) {
  return useRequiereRol("jugador") ? <>{children}</> : null;
}
