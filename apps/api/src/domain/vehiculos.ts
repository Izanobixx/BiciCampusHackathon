import { z } from "zod";
import type { VehiculoPresente } from "./estaciones.js";
import { negocio } from "./negocio.js";

/** Filtros de GET /api/vehiculos [E1-R5]; lo reutiliza e1-contrato. */
export const filtrosVehiculos = z.object({
  tipo: z.enum(["BICI", "PATINETE"]).optional(),
  estacionId: z.string().min(1).optional(),
  estado: z.enum(["DISPONIBLE", "RESERVADO", "AVERIADO", "FUERA_DE_ESTACION"]).optional(),
  bateriaMin: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().max(100))
    .optional(),
  soloDisponibles: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
});

export type FiltrosVehiculos = z.output<typeof filtrosVehiculos>;

/** Filtros combinados con AND; bateriaMin inclusivo y excluye bicis (bateria null). */
export function filtrarVehiculos(vehiculos: VehiculoPresente[], f: Partial<FiltrosVehiculos>): VehiculoPresente[] {
  return vehiculos.filter(
    (v) =>
      (f.tipo === undefined || v.tipo === f.tipo) &&
      (f.estado === undefined || v.estado === f.estado) &&
      (f.bateriaMin === undefined || (v.bateria !== null && v.bateria >= f.bateriaMin)) &&
      (!f.soloDisponibles || v.estado === "DISPONIBLE"),
  );
}

/** Patinete con batería por debajo del mínimo, en cualquier estado [E1-R6]. */
export function bateriaBaja(v: Pick<VehiculoPresente, "tipo" | "bateria">): boolean {
  return v.tipo === "PATINETE" && v.bateria !== null && v.bateria < negocio.bateriaMinimaPct;
}

/** Reservable: DISPONIBLE y sin batería baja [E1-R6]. */
export function reservable(v: VehiculoPresente): boolean {
  return v.estado === "DISPONIBLE" && !bateriaBaja(v);
}

export type VehiculoVista<T = VehiculoPresente> = T & { reservable: boolean; bateriaBaja: boolean };

/** Admite vehículos en uso (estacionId null) al ser genérica sobre la entrada. */
export function conMarcas<T extends Omit<VehiculoPresente, "estacionId" | "zonaId">>(v: T): VehiculoVista<T> {
  const base = v as unknown as VehiculoPresente;
  return { ...v, reservable: reservable(base), bateriaBaja: bateriaBaja(base) };
}
