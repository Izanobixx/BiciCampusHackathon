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
