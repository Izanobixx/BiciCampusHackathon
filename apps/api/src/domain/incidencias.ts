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
