import { z } from "zod";
import type { VehiculoPresente } from "./estaciones.js";

/** Filtros de GET /api/vehiculos [E1-R5]; lo reutiliza e1-contrato. */
export const filtrosVehiculos = z.object({
  tipo: z.enum(["BICI", "PATINETE"]).optional(),
  estacionId: z.string().optional(),
  bateriaMin: z.coerce.number().int().min(0).max(100).optional(),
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
