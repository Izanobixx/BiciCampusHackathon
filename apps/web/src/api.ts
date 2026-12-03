// Único cliente HTTP de la web. Usuario demo fijo hasta E3.
export type Semaforo = "VACIA" | "NORMAL" | "LLENA";

export type Estacion = {
  id: string;
  nombre: string;
  capacidad: number;
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: Semaforo;
};

export type Vehiculo = {
  id: string;
  tipo: "BICI" | "PATINETE";
  estacionId: string;
  estado: "DISPONIBLE" | "RESERVADO" | "AVERIADO" | "EN_USO";
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
};

export type EstacionDetalle = Estacion & { vehiculos: Vehiculo[] };

export class ErrorApi extends Error {
  constructor(public code: string) {
    super(code);
  }
}

async function pedir<T>(ruta: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(ruta, { headers: { "X-Usuario": "u1" } });
  } catch {
    throw new ErrorApi("ERROR_INTERNO");
  }
  const cuerpo = await res.json().catch(() => null);
  if (!res.ok) throw new ErrorApi(cuerpo?.code ?? "ERROR_INTERNO");
  return cuerpo as T;
}

export const pedirEstaciones = () => pedir<{ total: number; estaciones: Estacion[] }>("/api/estaciones");

export const pedirEstacion = (id: string) => pedir<EstacionDetalle>(`/api/estaciones/${encodeURIComponent(id)}`);

export const pedirVehiculos = (consulta: string) =>
  pedir<{ total: number; vehiculos: Vehiculo[] }>(`/api/vehiculos${consulta ? `?${consulta}` : ""}`);
