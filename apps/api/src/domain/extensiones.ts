// Puntos de extensión: implementación por defecto; las épicas las sustituyen.
import { negocio } from "./negocio.js";

const DIA_MS = 86_400_000;

/** [E3-R5] Cada exceso con otro anterior a menos de ventanaExcesosDias bloquea bloqueoDias desde su fin (D-104). */
export function politicaBloqueo(
  excesos: readonly Date[],
  now: Date,
): { bloqueado: boolean; hasta: Date | null } {
  let hasta: number | null = null;
  for (const e of excesos) {
    const hayAnterior = excesos.some((o) => o < e && e.getTime() - o.getTime() < negocio.ventanaExcesosDias * DIA_MS);
    if (!hayAnterior) continue;
    const fin = e.getTime() + negocio.bloqueoDias * DIA_MS;
    if (hasta === null || fin > hasta) hasta = fin;
  }
  if (hasta === null) return { bloqueado: false, hasta: null };
  return { bloqueado: now.getTime() < hasta, hasta: new Date(hasta) };
}

/** E4-R5 la implementa. Por defecto el vehículo queda DISPONIBLE. */
export function estadoAlDevolver(
  _vehiculo: unknown,
  _incidenciasGravesAbiertas: number,
): "DISPONIBLE" | "AVERIADO" {
  return "DISPONIBLE";
}
