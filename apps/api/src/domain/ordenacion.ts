/** Orden natural de ids: prefijo alfabético y después la parte numérica como número [E1-R7]. */
export function compararIdsNatural(a: string, b: string): number {
  const [, pa = a, na = "0"] = /^(\D*)(\d*)/.exec(a) ?? [];
  const [, pb = b, nb = "0"] = /^(\D*)(\d*)/.exec(b) ?? [];
  if (pa !== pb) return pa < pb ? -1 : 1;
  return Number(na || 0) - Number(nb || 0);
}

/** Estaciones por nombre (es, sin distinguir tildes ni mayúsculas) y desempate por id natural [E1-R7]. */
export function ordenarEstaciones<T extends { id: string; nombre: string }>(lista: T[]): T[] {
  return [...lista].sort(
    (a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }) || compararIdsNatural(a.id, b.id),
  );
}

/** Vehículos por id natural [E1-R7]. */
export function ordenarVehiculos<T extends { id: string }>(lista: T[]): T[] {
  return [...lista].sort((a, b) => compararIdsNatural(a.id, b.id));
}
