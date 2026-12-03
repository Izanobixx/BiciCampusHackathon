export type Semaforo = "LLENA" | "VACIA" | "NORMAL";

export type VehiculoPresente = {
  id: string;
  tipo: string;
  estacionId: string | null;
  zonaId: string | null;
  estado: string;
  bateria: number | null;
};

/** Docks libres: capacidad menos vehículos presentes, nunca negativo (D-032). */
export function docksLibres(capacidad: number, presentes: number): number {
  return Math.max(0, capacidad - presentes);
}

/** LLENA gana a VACIA (D-030). */
export function semaforo(libres: number, disponibles: number): Semaforo {
  if (libres === 0) return "LLENA";
  if (disponibles === 0) return "VACIA";
  return "NORMAL";
}

export function contarDisponibles(vehiculos: VehiculoPresente[]) {
  const disp = vehiculos.filter((v) => v.estado === "DISPONIBLE");
  return {
    bicisDisponibles: disp.filter((v) => v.tipo === "BICI").length,
    patinetesDisponibles: disp.filter((v) => v.tipo === "PATINETE").length,
    total: disp.length,
  };
}
