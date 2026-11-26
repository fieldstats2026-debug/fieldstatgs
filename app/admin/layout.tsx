"use client";
import type { ReactNode } from "react";
import { useRequiereRol } from "@/lib/sesion";

export default function LayoutProfesor({ children }: { children: ReactNode }) {
  return useRequiereRol("profesor") ? <>{children}</> : null;
}
