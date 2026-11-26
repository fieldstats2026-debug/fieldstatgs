"use client";
// Estado global de la app, equivalente a las variables globales de funcionees.html:
// rol y DNI del usuario logueado, deporte activo del panel del profesor y overlay de carga.
// Copia 1:1: la sesión vive en el navegador, sin autenticación real (etapa 2: Supabase Auth).
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { DeporteId, Rol } from "./types";

interface Sesion {
  rol: Rol | null;
  dni: string; // dniJugadorActual del original
}

interface Contexto {
  sesion: Sesion;
  lista: boolean; // true cuando ya se leyó la sesión guardada
  iniciarSesion: (rol: Rol, dni?: string) => void;
  cerrarSesion: () => void;
  deporteAdmin: DeporteId; // selector-deporte del panel del profesor
  setDeporteAdmin: (d: DeporteId) => void;
  /** Muestra el overlay "Cargando..." mientras corre la promesa (showLoading del original). */
  conCarga: <T>(p: Promise<T>) => Promise<T>;
}

const CLAVE = "fieldstats-sesion";
const SIN_SESION: Sesion = { rol: null, dni: "" };
const Ctx = createContext<Contexto | null>(null);

interface Guardado {
  sesion: Sesion;
  deporteAdmin: DeporteId;
}

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion>(SIN_SESION);
  const [deporteAdmin, setDeporte] = useState<DeporteId>("DEP1");
  const [lista, setLista] = useState(false);
  const [pendientes, setPendientes] = useState(0);

  useEffect(() => {
    try {
      const g = window.sessionStorage.getItem(CLAVE);
      if (g) {
        const datos = JSON.parse(g) as Guardado;
        setSesion(datos.sesion);
        setDeporte(datos.deporteAdmin);
      }
    } catch {
      // sin sessionStorage: la sesión dura hasta recargar
    }
    setLista(true);
  }, []);

  const guardar = useCallback((s: Sesion, d: DeporteId) => {
    try {
      window.sessionStorage.setItem(CLAVE, JSON.stringify({ sesion: s, deporteAdmin: d } satisfies Guardado));
    } catch {
      // ignorar
    }
  }, []);

  const iniciarSesion = useCallback(
    (rol: Rol, dni = "") => {
      const s = { rol, dni };
      setSesion(s);
      guardar(s, deporteAdmin);
    },
    [guardar, deporteAdmin],
  );

  const cerrarSesion = useCallback(() => {
    setSesion(SIN_SESION);
    guardar(SIN_SESION, deporteAdmin);
  }, [guardar, deporteAdmin]);

  const setDeporteAdmin = useCallback(
    (d: DeporteId) => {
      setDeporte(d);
      guardar(sesion, d);
    },
    [guardar, sesion],
  );

  const conCarga = useCallback(async <T,>(p: Promise<T>): Promise<T> => {
    setPendientes((n) => n + 1);
    try {
      return await p;
    } finally {
      setPendientes((n) => n - 1);
    }
  }, []);

  return (
    <Ctx.Provider value={{ sesion, lista, iniciarSesion, cerrarSesion, deporteAdmin, setDeporteAdmin, conCarga }}>
      {children}
      <div id="loading-overlay" style={{ display: pendientes > 0 ? "flex" : "none" }}>
        Cargando...
      </div>
    </Ctx.Provider>
  );
}

export function useSesion(): Contexto {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSesion debe usarse dentro de ProveedorSesion");
  return ctx;
}

/**
 * Devuelve true cuando el usuario logueado tiene el rol pedido; si no, vuelve al login.
 * En el original no hacía falta: las pantallas solo se alcanzaban después del login.
 */
export function useRequiereRol(rol: Rol): boolean {
  const { sesion, lista } = useSesion();
  const router = useRouter();
  const autorizado = lista && sesion.rol === rol;
  useEffect(() => {
    if (lista && sesion.rol !== rol) router.replace("/");
  }, [lista, sesion.rol, rol, router]);
  return autorizado;
}
