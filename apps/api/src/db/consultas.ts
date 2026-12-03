import type { Db } from "./conexion.js";
import type { VehiculoPresente } from "../domain/estaciones.js";

export type EstacionFila = { id: string; nombre: string; capacidad: number };

const presentes = "estado IN ('DISPONIBLE','RESERVADO','AVERIADO')";
const columnas = "id, tipo, estacion_id AS estacionId, estado, bateria";

export function estacionesActivas(db: Db): EstacionFila[] {
  return db.prepare("SELECT id, nombre, capacidad FROM estaciones WHERE activa = 1 ORDER BY id").all() as EstacionFila[];
}

export function estacionActiva(db: Db, id: string): EstacionFila | undefined {
  return db.prepare("SELECT id, nombre, capacidad FROM estaciones WHERE id = ? AND activa = 1").get(id) as
    | EstacionFila
    | undefined;
}

/** Estación activa o no; undefined si no existe. */
export function leerEstacion(db: Db, id: string): { capacidad: number; activa: boolean } | undefined {
  const f = db.prepare("SELECT capacidad, activa FROM estaciones WHERE id = ?").get(id) as
    | { capacidad: number; activa: number }
    | undefined;
  return f && { capacidad: f.capacidad, activa: f.activa === 1 };
}

export function vehiculosPresentes(db: Db, estacionId: string): VehiculoPresente[] {
  return db
    .prepare(`SELECT ${columnas} FROM vehiculos WHERE estacion_id = ? AND ${presentes} ORDER BY id`)
    .all(estacionId) as VehiculoPresente[];
}

/** Vehículos presentes en estaciones activas, o solo en la indicada. */
export function vehiculosEnEstacionesActivas(db: Db, estacionId?: string): VehiculoPresente[] {
  const sql = `SELECT ${columnas} FROM vehiculos WHERE ${presentes}
    AND estacion_id IN (SELECT id FROM estaciones WHERE activa = 1)`;
  return (
    estacionId
      ? db.prepare(`${sql} AND estacion_id = ? ORDER BY id`).all(estacionId)
      : db.prepare(`${sql} ORDER BY id`).all()
  ) as VehiculoPresente[];
}
