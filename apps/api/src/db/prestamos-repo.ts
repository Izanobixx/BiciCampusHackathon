import type { Db } from "./conexion.js";

export interface VehiculoFila {
  id: string;
  estado: string;
  bateria: number | null;
  estacion_id: string | null;
}

export function leerVehiculo(db: Db, id: string): VehiculoFila | undefined {
  return db.prepare("SELECT id, estado, bateria, estacion_id FROM vehiculos WHERE id = ?").get(id) as
    | VehiculoFila
    | undefined;
}

export interface PrestamoFila {
  id: number;
  codigo: string;
  estado: string;
  usuario_id: string;
  vehiculo_id: string;
  origen_id: string;
  inicio: string;
  excedido: number;
}

export function leerPrestamo(db: Db, id: number): PrestamoFila | undefined {
  return db
    .prepare("SELECT id, codigo, estado, usuario_id, vehiculo_id, origen_id, inicio, excedido FROM prestamos WHERE id = ?")
    .get(id) as PrestamoFila | undefined;
}

export function finalizarPrestamo(
  db: Db,
  p: { id: number; vehiculoId: string; destinoId: string; fin: Date; excedido: boolean; bateria: number | null },
) {
  db.prepare("UPDATE prestamos SET estado = 'FINALIZADO', fin = ?, destino_id = ?, excedido = ? WHERE id = ?").run(
    p.fin.toISOString(),
    p.destinoId,
    p.excedido ? 1 : 0,
    p.id,
  );
  db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE', estacion_id = ?, bateria = ? WHERE id = ?").run(
    p.destinoId,
    p.bateria,
    p.vehiculoId,
  );
}

export function reservasActivas(db: Db, usuarioId: string) {
  const filas = db
    .prepare("SELECT id, vehiculo_id, expira FROM reservas WHERE usuario_id = ? AND estado = 'ACTIVA'")
    .all(usuarioId) as { id: number; vehiculo_id: string; expira: string }[];
  return filas.map((f) => ({ id: f.id, vehiculoId: f.vehiculo_id, expira: new Date(f.expira) }));
}

export function tienePrestamoEnCurso(db: Db, usuarioId: string): boolean {
  return !!db.prepare("SELECT 1 FROM prestamos WHERE usuario_id = ? AND estado = 'EN_CURSO'").get(usuarioId);
}

export function excesosDe(db: Db, usuarioId: string): Date[] {
  const filas = db
    .prepare("SELECT fin FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND excedido = 1 AND fin IS NOT NULL")
    .all(usuarioId) as { fin: string }[];
  return filas.map((f) => new Date(f.fin));
}

export function prestamosFinalizadosDe(db: Db, usuarioId: string) {
  return db
    .prepare(
      "SELECT id, codigo, vehiculo_id, fin FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND fin IS NOT NULL",
    )
    .all(usuarioId) as { id: number; codigo: string; vehiculo_id: string; fin: string }[];
}

export function crearReserva(db: Db, usuarioId: string, vehiculoId: string, creada: Date, expira: Date) {
  const r = db
    .prepare("INSERT INTO reservas (usuario_id, vehiculo_id, creada, expira, estado) VALUES (?, ?, ?, ?, 'ACTIVA')")
    .run(usuarioId, vehiculoId, creada.toISOString(), expira.toISOString());
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(vehiculoId);
  return Number(r.lastInsertRowid);
}

export function crearPrestamo(
  db: Db,
  usuarioId: string,
  vehiculoId: string,
  origenId: string,
  inicio: Date,
  reservaId: number | undefined,
) {
  const { sig } = db.prepare("SELECT COALESCE(MAX(id), 0) + 1 AS sig FROM prestamos").get() as { sig: number };
  const codigo = `BC-${String(sig).padStart(4, "0")}`;
  const r = db
    .prepare(
      "INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES (?, ?, ?, ?, ?, 'EN_CURSO')",
    )
    .run(codigo, usuarioId, vehiculoId, origenId, inicio.toISOString());
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(vehiculoId);
  if (reservaId !== undefined) db.prepare("UPDATE reservas SET estado = 'CONSUMIDA' WHERE id = ?").run(reservaId);
  return { id: Number(r.lastInsertRowid), codigo };
}
