// MODULO JUGADORES y MODULO PARTIDOS Y CONVOCATORIAS de Code.gs: funciones del profesor.
// Copia 1:1 del comportamiento original, incluidas sus limitaciones conocidas (ver docs/migracion.md).
import type { Categoria, Confirmacion, DeporteId, EstadoPartido } from "../types";
import { calcularCategoria, formatearFecha, hoyIso } from "../formato";
import { demora, guardarDb, obtenerDb } from "./almacen";
import { error, mensajeError, ok, type Resultado } from "./resultado";

const igual = (a: string, b: string) => a.trim().toUpperCase() === b.trim().toUpperCase();

// ----------------- ALTA DE ALUMNO -----------------

export interface AltaAlumno {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  fnac: string; // YYYY-MM-DD
  deportes: DeporteId[];
  camisetas: Partial<Record<DeporteId, string>>;
}

export async function registrarJugadorBackend(datos: AltaAlumno): Promise<Resultado> {
  try {
    const db = obtenerDb();
    const dni = String(datos.dni).trim();

    // 1-2. Alta en la base general y en USUARIOS si no existe.
    const existeEnGeneral = db.jugadoresGeneral.some((j) => j.dni.trim() === dni);
    if (!existeEnGeneral) {
      db.jugadoresGeneral.push({ dni, nombre: datos.nombre, apellido: datos.apellido, email: datos.email, fnac: datos.fnac, colegio: "Goethe" });
      db.usuarios.push({ id: dni, passwordHash: "", rol: "jugador", confirmado: true, activado: false, email: datos.email });
    }

    // 3. Deportes. Como en el original, las validaciones usan la hoja leída antes del bucle
    // y un error a mitad de camino deja agregados los deportes anteriores.
    const previos = [...db.jugadoresDeportes];
    const categoria = calcularCategoria(datos.fnac);
    for (const deporte of datos.deportes) {
      const camiseta = String(datos.camisetas[deporte] ?? "");
      const idj = `${dni}-${deporte}`;
      for (const fila of previos) {
        if (fila.idj === idj) {
          guardarDb();
          return demora(error(`El alumno ya está registrado en ${deporte}.`));
        }
        if (fila.deporte === deporte && fila.categoria === categoria && fila.camiseta === camiseta) {
          guardarDb();
          return demora(error(`La camiseta ${camiseta} ya está ocupada en ${deporte} - ${categoria}.`));
        }
      }
      db.jugadoresDeportes.push({ idj, dni, deporte, categoria, camiseta });
    }
    guardarDb();
    return demora(ok(existeEnGeneral ? "Deporte agregado a alumno existente." : "Alumno registrado con éxito."));
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}

// ----------------- JUGADORES Y ASISTENCIA -----------------

export interface JugadorLista {
  id: string; // DNI
  nombreCompleto: string;
  idd: DeporteId;
}

/** Jugadores ACTIVADOS de un deporte, opcionalmente de una categoría. */
export function listarJugadores(deporte: DeporteId, categoria?: Categoria): JugadorLista[] {
  const db = obtenerDb();
  const activados = new Set(db.usuarios.filter((u) => u.rol === "jugador" && u.activado).map((u) => u.id));
  const nombres = new Map(db.jugadoresGeneral.map((j) => [j.dni, j]));
  const lista: JugadorLista[] = [];
  for (const fila of db.jugadoresDeportes) {
    if (fila.deporte !== deporte) continue;
    if (categoria && fila.categoria !== categoria) continue;
    const info = nombres.get(fila.dni);
    if (activados.has(fila.dni) && info) {
      lista.push({ id: fila.dni, nombreCompleto: `${info.nombre} ${info.apellido}`, idd: deporte });
    }
  }
  return lista;
}

export const obtenerJugadores = (deporte: DeporteId, categoria?: Categoria) => demora(listarJugadores(deporte, categoria));

export interface RegistroPresente extends JugadorLista {
  presente: boolean;
}

export async function guardarAsistenciaBD(registros: RegistroPresente[]): Promise<Resultado> {
  try {
    const db = obtenerDb();
    const hoy = hoyIso();
    for (const r of registros) {
      const existente = [...db.asistencia]
        .reverse()
        .find((a) => a.fecha === hoy && a.deporte === r.idd && a.dni === r.id);
      if (existente) existente.asistio = r.presente;
      else db.asistencia.push({ fecha: hoy, deporte: r.idd, dni: r.id, nombre: r.nombreCompleto, asistio: r.presente });
    }
    guardarDb();
    return demora(ok());
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}

// ----------------- PARTIDOS Y CONVOCATORIAS -----------------

export interface OpcionPartido {
  idp: string;
  label: string;
}

export function obtenerPartidosFiltrados(deporte: DeporteId, estado: EstadoPartido): Promise<OpcionPartido[]> {
  const lista = obtenerDb()
    .partidos.filter((p) => igual(p.deporte, deporte) && igual(p.estado, estado))
    .map((p) => ({ idp: p.idp.trim(), label: `${p.local} vs ${p.visitante} (${formatearFecha(p.fecha)}) - ${p.categoria}` }));
  return demora(lista);
}

export function obtenerPlantelConfirmado(idp: string): Promise<{ nombre: string; titular: boolean }[]> {
  const db = obtenerDb();
  const nombres = new Map(db.jugadoresGeneral.map((j) => [j.dni, `${j.nombre} ${j.apellido}`]));
  const plantel = db.convocatorias
    .filter((c) => c.idp === idp && c.convocado)
    .map((c) => ({ nombre: nombres.get(c.dni) ?? "Desconocido", titular: c.titular }));
  return demora(plantel);
}

export async function resetearEstadisticasPartido(idp: string): Promise<Resultado> {
  const db = obtenerDb();
  db.estadisticasPartidos = db.estadisticasPartidos.filter((e) => e.idp !== idp);
  guardarDb();
  return demora(ok());
}

export interface NuevoPartido {
  visitante: string;
  fecha: string; // YYYY-MM-DD
  hora: string;
  deporte: DeporteId;
  categorias: Categoria[];
}

/** Crea un partido por categoría. Como en el original, no controla IDP duplicados. */
export async function crearPartidosBD(datos: NuevoPartido): Promise<Resultado> {
  try {
    const db = obtenerDb();
    const fechaLimpia = datos.fecha.replace(/-/g, "");
    for (const categoria of datos.categorias) {
      db.partidos.push({
        idp: `PAR-${datos.deporte}-${categoria}-${fechaLimpia}`,
        local: "Goethe",
        visitante: datos.visitante,
        deporte: datos.deporte,
        categoria,
        fecha: datos.fecha,
        hora: datos.hora,
        golesLocal: 0,
        golesVisitante: 0,
        estado: "Pendiente",
      });
    }
    guardarDb();
    return demora(ok());
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}

export interface JugadorConvocatoria extends JugadorLista {
  convocado: boolean;
  titular: boolean;
  confirmado: Confirmacion;
}

/** Jugadores activos de la categoría del partido, con su convocatoria previa si existe. */
export function obtenerJugadoresParaConvocatoria(idp: string): Promise<JugadorConvocatoria[]> {
  const db = obtenerDb();
  const partido = db.partidos.find((p) => p.idp === idp);
  if (!partido) return demora([]);
  const base = listarJugadores(partido.deporte, partido.categoria);
  const lista = base.map((j) => {
    const previa = [...db.convocatorias].reverse().find((c) => c.idp === idp && c.dni === j.id);
    return previa
      ? { ...j, convocado: previa.convocado, titular: previa.titular, confirmado: previa.confirmado }
      : { ...j, convocado: true, titular: false, confirmado: "" as Confirmacion };
  });
  return demora(lista);
}

export async function guardarConvocatoriaBD(
  idp: string,
  jugadores: { id: string; convocado: boolean; titular: boolean }[],
): Promise<Resultado> {
  try {
    const db = obtenerDb();
    for (const j of jugadores) {
      const existente = [...db.convocatorias].reverse().find((c) => c.idp === idp && c.dni === j.id);
      if (existente) {
        existente.convocado = j.convocado;
        existente.titular = j.titular;
      } else {
        db.convocatorias.push({ idp, dni: j.id, convocado: j.convocado, titular: j.titular, confirmado: "" });
      }
    }
    guardarDb();
    return demora(ok());
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}

export interface Gol {
  idGoleador: string;
  idAsistidor: string;
}

export async function guardarPartidoFinalizadoBD(idp: string, golesGoethe: number, golesRival: number, goles: Gol[]): Promise<Resultado> {
  try {
    const db = obtenerDb();
    const partido = db.partidos.find((p) => p.idp === idp);
    if (partido) {
      partido.golesLocal = golesGoethe;
      partido.golesVisitante = golesRival;
      partido.estado = "Finalizado";
    }
    for (const g of goles) db.estadisticasPartidos.push({ idp, idGoleador: g.idGoleador, idAsistidor: g.idAsistidor || "" });
    guardarDb();
    return demora(ok());
  } catch (e) {
    return demora(error(mensajeError(e)));
  }
}
