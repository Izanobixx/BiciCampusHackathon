// Puntos de extensión: implementación por defecto; las épicas las sustituyen.

/** E3-R5 la implementa; E2-R3 la usa. Por defecto no bloquea a nadie. */
export function politicaBloqueo(
  _excesos: readonly Date[],
  _now: Date,
): { bloqueado: boolean; hasta: Date | null } {
  return { bloqueado: false, hasta: null };
}

/** E3-R1 a E3-R4 y E4-R7 la implementan. Por defecto 0 y 0. */
export function calcularImporte(
  _prestamo: unknown,
  _contexto: unknown,
  _now: Date,
): { importeCent: number; recargoCent: number } {
  return { importeCent: 0, recargoCent: 0 };
}

/** E4-R5 la implementa. Por defecto el vehículo queda DISPONIBLE. */
export function estadoAlDevolver(
  _vehiculo: unknown,
  _incidenciasGravesAbiertas: number,
): "DISPONIBLE" | "AVERIADO" {
  return "DISPONIBLE";
}
