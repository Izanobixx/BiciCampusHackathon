import { negocio } from "../domain/negocio.js";
import type { Db } from "./conexion.js";

export function hayDuplicada(db: Db, usuarioId: string, vehiculoId: string, tipo: string): boolean {
  return !!db
    .prepare(
      "SELECT 1 FROM incidencias WHERE usuario_id = ? AND vehiculo_id = ? AND tipo = ? AND estado IN ('ABIERTA','EN_REPARACION')",
    )
    .get(usuarioId, vehiculoId, tipo);
}

export function fechasDeUsuario(db: Db, usuarioId: string): Date[] {
  const filas = db.prepare("SELECT creada FROM incidencias WHERE usuario_id = ?").all(usuarioId) as {
    creada: string;
  }[];
  return filas.map((f) => new Date(f.creada));
}

export function crearIncidencia(
  db: Db,
  i: { vehiculoId: string; usuarioId: string; tipo: string; gravedad: string; descripcion: string; creada: Date },
): number {
  const r = db
    .prepare(
      "INSERT INTO incidencias (vehiculo_id, usuario_id, tipo, gravedad, estado, descripcion, creada) VALUES (?, ?, ?, ?, 'ABIERTA', ?, ?)",
    )
    .run(i.vehiculoId, i.usuarioId, i.tipo, i.gravedad, i.descripcion, i.creada.toISOString());
  return Number(r.lastInsertRowid);
}

export function averiarVehiculo(db: Db, id: string): void {
  db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = ?").run(id);
}

export function anularReservaActiva(db: Db, vehiculoId: string): void {
  db.prepare("UPDATE reservas SET estado = 'ANULADA' WHERE vehiculo_id = ? AND estado = 'ACTIVA'").run(vehiculoId);
}

export interface FilaIncidencia {
  id: number;
  vehiculoId: string;
  usuarioId: string;
  tipo: string;
  gravedad: string;
  descripcion: string;
  estado: string;
  creada: string;
}

const columnas =
  "id, vehiculo_id AS vehiculoId, usuario_id AS usuarioId, tipo, gravedad, descripcion, estado, creada";

export function rolDeUsuario(db: Db, id: string): string | undefined {
  return (db.prepare("SELECT rol FROM usuarios WHERE id = ?").get(id) as { rol: string } | undefined)?.rol;
}

export function listarIncidencias(db: Db, estado?: string): FilaIncidencia[] {
  const sql = `SELECT ${columnas} FROM incidencias` + (estado ? " WHERE estado = ?" : "");
  return (estado ? db.prepare(sql).all(estado) : db.prepare(sql).all()) as FilaIncidencia[];
}

export function leerIncidencia(db: Db, n: number): FilaIncidencia | undefined {
  return db.prepare(`SELECT ${columnas} FROM incidencias WHERE id = ?`).get(n) as FilaIncidencia | undefined;
}

export function gravesSinResolver(db: Db, vehiculoId: string): number {
  const f = db
    .prepare(
      "SELECT COUNT(*) AS n FROM incidencias WHERE vehiculo_id = ? AND gravedad = 'GRAVE' AND estado IN ('ABIERTA','EN_REPARACION')",
    )
    .get(vehiculoId) as { n: number };
  return f.n;
}

export function gravesDeUsuarioSobre(db: Db, usuarioId: string, vehiculoId: string): { creada: string }[] {
  return db
    .prepare("SELECT creada FROM incidencias WHERE usuario_id = ? AND vehiculo_id = ? AND gravedad = 'GRAVE'")
    .all(usuarioId, vehiculoId) as { creada: string }[];
}

export function liberarVehiculo(db: Db, id: string): void {
  db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = ? AND estado = 'AVERIADO'").run(id);
}

export function recargarBateria(db: Db, id: string): void {
  db.prepare("UPDATE vehiculos SET bateria = ? WHERE id = ? AND id LIKE 'P-%'").run(negocio.bateriaCompletaPct, id);
}

export function cambiarEstado(db: Db, n: number, estado: string): void {
  db.prepare("UPDATE incidencias SET estado = ? WHERE id = ?").run(estado, n);
}
