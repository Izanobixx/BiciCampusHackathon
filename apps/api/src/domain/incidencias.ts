import { ErrorNegocio } from "../errors.js";
import { negocio } from "./negocio.js";

export const TIPOS = ["FRENOS", "PINCHAZO", "BATERIA", "LUCES", "CADENA", "OTRO"] as const;
export type TipoIncidencia = (typeof TIPOS)[number];
export type Gravedad = "GRAVE" | "LEVE";

export function gravedadDeTipo(tipo: TipoIncidencia): Gravedad {
  return tipo === "FRENOS" || tipo === "PINCHAZO" ? "GRAVE" : "LEVE";
}

// [E4-R1]
export function validarDescripcion(valor: unknown): string {
  const texto = typeof valor === "string" ? valor.trim() : "";
  const largo = Array.from(texto).length;
  if (typeof valor !== "string" || largo < negocio.descripcionMin || largo > negocio.descripcionMax) {
    throw new ErrorNegocio(
      "DESCRIPCION_INVALIDA",
      `La descripción debe tener entre ${negocio.descripcionMin} y ${negocio.descripcionMax} caracteres`,
    );
  }
  return texto;
}

// [E4-R4]
export function diaNatural(fecha: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(fecha);
}

export interface ContextoReporte {
  vehiculoId: string;
  tipo: TipoIncidencia;
  duplicada: boolean;
  fechasUsuario: Date[];
}

const validadores: ((c: ContextoReporte, now: Date) => void)[] = [
  // [E4-R2]
  (c) => {
    if (c.tipo === "BATERIA" && c.vehiculoId.startsWith("B-"))
      throw new ErrorNegocio("TIPO_NO_APLICABLE", "BATERIA solo aplica a un patinete");
  },
  // [E4-R3]
  (c) => {
    if (c.duplicada) throw new ErrorNegocio("INCIDENCIA_DUPLICADA", "Ya hay una incidencia abierta igual");
  },
  // [E4-R4]
  (c, now) => {
    const hoy = diaNatural(now);
    if (c.fechasUsuario.filter((f) => diaNatural(f) === hoy).length >= negocio.incidenciasDiaMax)
      throw new ErrorNegocio("LIMITE_INCIDENCIAS", "Límite diario de incidencias alcanzado");
  },
];

export function validarReporte(c: ContextoReporte, now: Date): void {
  for (const v of validadores) v(c, now);
}

export const ESTADOS_INCIDENCIA = ["ABIERTA", "EN_REPARACION", "RESUELTA"] as const;
export type EstadoIncidencia = (typeof ESTADOS_INCIDENCIA)[number];

// [E4-R9]
export function idPublico(n: number): string {
  return `INC-${String(n).padStart(3, "0")}`;
}

// [E4-R9]
export function parsearId(texto: string): number | null {
  const m = /^INC-(\d{3,})$/.exec(texto);
  const n = m ? Number(m[1]) : 0;
  return n > 0 ? n : null;
}

// [E4-R10]
export function ordenarCola<T extends { gravedad: string; creada: string; id: number }>(lista: T[]): T[] {
  return [...lista].sort(
    (a, b) =>
      Number(b.gravedad === "GRAVE") - Number(a.gravedad === "GRAVE") ||
      new Date(a.creada).getTime() - new Date(b.creada).getTime() ||
      a.id - b.id,
  );
}

// [E4-R9]
export function transicionValida(de: EstadoIncidencia, a: EstadoIncidencia): void {
  const ok = (de === "ABIERTA" && a === "EN_REPARACION") || (de === "EN_REPARACION" && a === "RESUELTA");
  if (!ok) throw new ErrorNegocio("TRANSICION_INVALIDA", `No se puede pasar de ${de} a ${a}`);
}

// [E4-R5]
export function estadoTrasGrave(estado: string): string {
  return estado === "EN_USO" ? estado : "AVERIADO";
}

// [E4-R5]
export function estadoAlDevolver(gravesSinResolver: number): "DISPONIBLE" | "AVERIADO" {
  return gravesSinResolver > 0 ? "AVERIADO" : "DISPONIBLE";
}

// [E4-R11]
export function debeLiberarse(estadoVehiculo: string, gravesSinResolver: number): boolean {
  return estadoVehiculo === "AVERIADO" && gravesSinResolver === 0;
}

// [E4-R7]
export function anulaCobro(gravesTitular: readonly { creada: string }[], inicio: Date): boolean {
  return gravesTitular.some((g) => new Date(g.creada).getTime() >= inicio.getTime());
}

// [E4-R8]
export function exigirOperario(rol: string | undefined): void {
  if (rol !== "OPERARIO") throw new ErrorNegocio("ROL_NO_AUTORIZADO", "Solo un operario puede gestionar la cola");
}

// [CR1-C5] D-061
export function estadoAlDevolverLibre(gravesSinResolver: number): "FUERA_DE_ESTACION" | "AVERIADO" {
  return gravesSinResolver > 0 ? "AVERIADO" : "FUERA_DE_ESTACION";
}
