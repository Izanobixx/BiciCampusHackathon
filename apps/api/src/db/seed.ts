import type { Db } from "./conexion.js";

const usuarios = [
  ["u1", "Laia Ferrer", "USUARIO"],
  ["u2", "Marc Soler", "USUARIO"],
  ["u3", "Nerea Climent", "USUARIO"],
  ["u4", "Pau Gisbert", "OPERARIO"],
  ["u5", "Joan Martí", "GESTOR"],
] as const;

const zonas = [
  ["Z-01", "Explanada del Ágora", "LIBRE"],
  ["Z-02", "Paseo peatonal del Rectorado", "PROHIBIDA"],
  ["Z-03", "Aparcamiento ETSID", "LIBRE"],
] as const;

const bonos = [
  ["u2", "PLUS", "2026-11-15", "2026-12-14"],
  ["u3", "BASICO", "2026-11-01", "2026-11-30"],
] as const;

// id, nombre, capacidad, activa, primera y última bici, primer y último patinete (0 = ninguno)
const estaciones: [string, string, number, number, number, number, number, number][] = [
  ["ST-01", "Ágora", 16, 1, 1, 10, 1, 4],
  ["ST-02", "Biblioteca General", 14, 1, 11, 18, 5, 7],
  ["ST-03", "ETSINF", 14, 1, 19, 27, 8, 10],
  ["ST-04", "ETSID", 12, 1, 28, 34, 11, 12],
  ["ST-05", "ETSA", 12, 1, 35, 40, 13, 14],
  ["ST-06", "Área Deportiva", 16, 1, 41, 50, 15, 17],
  ["ST-07", "CPI", 12, 1, 51, 55, 18, 18],
  ["ST-08", "Acceso Camino de Vera", 16, 1, 56, 60, 19, 20],
  ["ST-09", "Cubos (en obras)", 8, 0, 0, 0, 0, 0],
];

const bateriaPatinete = (n: number) => (n <= 16 ? 100 - 4 * (n - 1) : ({ 17: 20, 18: 19, 19: 10, 20: 5 } as Record<number, number>)[n]!);
const id3 = (p: string, n: number) => `${p}-${String(n).padStart(3, "0")}`;

/** Carga la semilla de E0 sobre una base con el esquema creado. */
export function sembrar(db: Db): void {
  db.transaction(() => {
    const insUsuario = db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
    for (const u of usuarios) insUsuario.run(...u);

    const insZona = db.prepare("INSERT OR REPLACE INTO zonas (id, nombre, tipo) VALUES (?, ?, ?)");
    for (const z of zonas) insZona.run(...z);

    const insBono = db.prepare("INSERT INTO bonos (usuario_id, tipo, inicio, fin) VALUES (?, ?, ?, ?)");
    for (const b of bonos) insBono.run(...b);

    const insEst = db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES (?, ?, ?, ?)");
    const insVeh = db.prepare(
      "INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, ?)",
    );
    for (const [id, nombre, cap, activa, b0, b1, p0, p1] of estaciones) {
      insEst.run(id, nombre, cap, activa);
      if (b0) for (let n = b0; n <= b1; n++) {
        insVeh.run(id3("B", n), "BICI", id, n === 60 ? "AVERIADO" : "DISPONIBLE", null);
      }
      if (p0) for (let n = p0; n <= p1; n++) {
        insVeh.run(id3("P", n), "PATINETE", id, "DISPONIBLE", bateriaPatinete(n));
      }
    }

    db.prepare(
      `INSERT INTO incidencias (vehiculo_id, usuario_id, tipo, gravedad, estado, descripcion, creada)
       VALUES ('B-060', 'u2', 'FRENOS', 'GRAVE', 'ABIERTA', 'Freno trasero sin respuesta', '2026-11-29T10:00:00+01:00')`,
    ).run();

    // D-050: excedidos de u3, inicio antes de las 08:00 y devolución a las 12:00 (Europe/Madrid, CET).
    const insPrest = db.prepare(
      `INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado, excedido)
       VALUES (?, 'u3', 'B-001', 'ST-01', 'ST-01', ?, ?, 'FINALIZADO', 1)`,
    );
    insPrest.run("BC-D050A", "2026-11-02T06:00:00+01:00", "2026-11-02T12:00:00+01:00");
    insPrest.run("BC-D050B", "2026-11-20T06:00:00+01:00", "2026-11-20T12:00:00+01:00");
  })();
}
