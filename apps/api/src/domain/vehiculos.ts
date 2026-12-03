import { z } from "zod";
import type { VehiculoPresente } from "./estaciones.js";
import { negocio } from "./negocio.js";

/** Filtros de GET /api/vehiculos [E1-R5]; lo reutiliza e1-contrato. */
export const filtrosVehiculos = z.object({
  tipo: z.enum(["BICI", "PATINETE"]).optional(),
  estacionId: z.string().min(1).optional(),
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

export type VehiculoVista = VehiculoPresente & { reservable: boolean; bateriaBaja: boolean };

export function conMarcas(v: VehiculoPresente): VehiculoVista {
  return { ...v, reservable: reservable(v), bateriaBaja: bateriaBaja(v) };
}
