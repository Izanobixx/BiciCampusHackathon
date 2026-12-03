import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const DIA = '2026-12-01';
const reloj = (hora: string) => `${DIA}T${hora.length === 5 ? hora + ':00' : hora}+01:00`;

const estadoVeh = (db: any, id: string) => (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as any)?.estado;
const estacionVeh = (db: any, id: string) => (db.prepare('SELECT estacion_id FROM vehiculos WHERE id = ?').get(id) as any)?.estacion_id;
const bateriaVeh = (db: any, id: string) => (db.prepare('SELECT bateria FROM vehiculos WHERE id = ?').get(id) as any)?.bateria;
const estadoPrestamo = (db: any, id: number) => (db.prepare('SELECT estado FROM prestamos WHERE id = ?').get(id) as any)?.estado;
const excedidoDb = (db: any, id: number) => (db.prepare('SELECT excedido FROM prestamos WHERE id = ?').get(id) as any)?.excedido;

// Estado de partida: préstamo EN_CURSO del usuario, iniciado a las '09:10:00 por defecto.
let contador = 0;
function prestar(db: any, usuario: string, veh: string, inicio = '09:10:00'): number {
  const origen = estacionVeh(db, veh);
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(veh);
  const r = db
    .prepare("INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES (?, ?, ?, ?, ?, 'EN_CURSO')")
    .run(`BC-T${++contador}`, usuario, veh, origen, reloj(inicio));
  return Number(r.lastInsertRowid);
}

// Mueve bicis de ST-01 a ST-07 hasta que tenga `total` vehículos (semilla: 6 de 12).
function llenarST07(db: any, total = 12) {
  const extra = ['B-002', 'B-003', 'B-004', 'B-005', 'B-006', 'B-007'].slice(0, total - 6);
  for (const v of extra) db.prepare("UPDATE vehiculos SET estacion_id = 'ST-07' WHERE id = ?").run(v);
}

const devolver = (app: any, id: number, usuario: string, ahora: string, cuerpo?: object) =>
  request(app)
    .post(`/api/prestamos/${id}/devolver`)
    .set('X-Reloj', reloj(ahora))
    .set('X-Usuario', usuario)
    .send(cuerpo ?? {});

// u1 devuelve con éxito (200) un préstamo de `veh` iniciado a las 09:10:00.
async function devolverOk(o: { veh?: string; ahora: string; estacion?: string; prepara?: (db: any, id: number) => void }) {
  const { app, db } = nuevaApp();
  const veh = o.veh ?? 'B-001';
  o.prepara?.(db, 0);
  const id = prestar(db, 'u1', veh);
  o.prepara?.(db, id);
  const res = await devolver(app, id, 'u1', o.ahora, { estacionId: o.estacion ?? 'ST-05' });
  expect(res.status).toBe(200);
  return { res, db, id };
}

// Rechazo: status y code esperados, y el préstamo, el vehículo y su batería no cambian.
async function rechazoSinCambio(o: {
  usuario: string;
  veh?: string;
  ahora?: string;
  estacion?: string;
  cuerpo?: object;
  status: number;
  code: string;
  bateria?: number | null;
  prepara?: (db: any) => void;
}) {
  const { app, db } = nuevaApp();
  const veh = o.veh ?? 'B-001';
  o.prepara?.(db);
  const id = prestar(db, 'u1', veh);
  const bateriaAntes = bateriaVeh(db, veh);
  const res = await devolver(app, id, o.usuario, o.ahora ?? '09:50', o.cuerpo ?? { estacionId: o.estacion });
  expect(res.status).toBe(o.status);
  expect(res.body.code).toBe(o.code);
  expect(estadoPrestamo(db, id)).toBe('EN_CURSO');
  expect(estadoVeh(db, veh)).toBe('EN_USO');
  expect(bateriaVeh(db, veh)).toBe(o.bateria === undefined ? bateriaAntes : o.bateria);
}

describe('e2-devolver', () => {
  it('[US-33] CA1 [E2-R7] u2 no titular no puede devolver el préstamo de u1', async () => {
    await rechazoSinCambio({ usuario: "u2", estacion: "ST-05", status: 409, code: "NO_ES_TITULAR" });
  });
  it('[US-33] CA2 [E2-R7] u4 OPERARIO no puede devolver el préstamo de u1', async () => {
    await rechazoSinCambio({ usuario: "u4", estacion: "ST-05", status: 409, code: "NO_ES_TITULAR" });
  });
  it('[US-33] CA3 [E2-R7] u1 titular devuelve B-001 en ST-05 y el préstamo pasa a FINALIZADO', async () => {
    const { res, db, id } = await devolverOk({ ahora: "09:50" });
    expect(res.body.prestamo.estado).toBe("FINALIZADO");
    expect(estadoPrestamo(db, id)).toBe("FINALIZADO");
  });
  it('[US-33] CA4 [E2-R7] u2 no titular recibe NO_ES_TITULAR antes que ESTACION_NO_OPERATIVA con ST-09', async () => {
    await rechazoSinCambio({ usuario: "u2", estacion: "ST-09", status: 409, code: "NO_ES_TITULAR" });
  });
  it('[US-33] CA5 [E2-R7] u2 no titular recibe NO_ES_TITULAR antes que ESTACION_LLENA con ST-07', async () => {
    await rechazoSinCambio({ usuario: "u2", estacion: "ST-07", status: 409, code: "NO_ES_TITULAR", prepara: llenarST07 });
  });
  it('[US-33] CA6 [E2-R7] u1 no puede devolver el préstamo 99999 inexistente', async () => {
    const { app } = nuevaApp();
    const res = await devolver(app, 99999, "u1", "09:50", { estacionId: "ST-05" });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("NO_ENCONTRADO");
  });
  it('[US-33] CA7 [E2-R7] u1 no puede devolver otra vez un préstamo FINALIZADO', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, "u1", "B-001");
    db.prepare("UPDATE prestamos SET estado = 'FINALIZADO', fin = ?, destino_id = 'ST-05' WHERE id = ?").run(reloj("09:50"), id);
    db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE', estacion_id = 'ST-05' WHERE id = 'B-001'").run();
    const res = await devolver(app, id, "u1", "09:50", { estacionId: "ST-05" });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("NO_ENCONTRADO");
    expect(estadoPrestamo(db, id)).toBe("FINALIZADO");
    expect(estadoVeh(db, "B-001")).toBe("DISPONIBLE");
  });
  it('[US-33] CA8 [E2-R7] u1 devuelve sin estacionId', async () => {
    await rechazoSinCambio({ usuario: "u1", cuerpo: {}, status: 422, code: "PARAMETRO_INVALIDO" });
  });
  it('[US-34] CA1 [E2-R7] u1 devuelve el préstamo 99999 inexistente sin estacionId', async () => {
    const { app } = nuevaApp();
    const res = await devolver(app, 99999, "u1", "09:50", {});
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
  });
  it('[US-34] CA7 [E2-R1] u1 devuelve B-001 a las 22:30 con 800 minutos', async () => {
    const { res, db } = await devolverOk({ ahora: "22:30" });
    expect(res.body.prestamo.minutos).toBe(800);
    expect(estadoVeh(db, "B-001")).toBe("DISPONIBLE");
  });
  it('[US-34] CA2 [E2-R8] u1 no puede devolver en ST-09 inactiva', async () => {
    await rechazoSinCambio({ usuario: "u1", estacion: "ST-09", status: 409, code: "ESTACION_NO_OPERATIVA" });
  });
  it('[US-34] CA3 [E2-R8] u1 no puede devolver en ST-99 inexistente', async () => {
    await rechazoSinCambio({ usuario: "u1", estacion: "ST-99", status: 409, code: "ESTACION_NO_OPERATIVA" });
  });
  it('[US-34] CA4 [E2-R8] u1 devuelve B-001 en ST-05 con 8 vehículos de 12', async () => {
    const { res, db } = await devolverOk({ ahora: "09:50" });
    expect(estadoVeh(db, "B-001")).toBe("DISPONIBLE");
    expect(estacionVeh(db, "B-001")).toBe("ST-05");
    expect(res.body.vehiculo.estacionId).toBe("ST-05");
  });
  it('[US-34] CA5 [E2-R8] u1 con P-017 no pierde batería al devolver en ST-99 inexistente', async () => {
    await rechazoSinCambio({ usuario: "u1", veh: "P-017", ahora: "09:20", estacion: "ST-99", status: 409, code: "ESTACION_NO_OPERATIVA", bateria: 20 });
  });
  it('[US-34] CA6 [E2-R8] u1 recibe ESTACION_NO_OPERATIVA en ST-09 inactiva y sin docks', async () => {
    await rechazoSinCambio({ usuario: "u1", estacion: "ST-09", status: 409, code: "ESTACION_NO_OPERATIVA", prepara: (db) => db.prepare("UPDATE estaciones SET capacidad = 0 WHERE id = 'ST-09'").run() });
  });
  it('[US-35] CA1 [E2-R9] u1 no puede devolver en ST-07 con 12 vehículos de 12', async () => {
    await rechazoSinCambio({ usuario: "u1", estacion: "ST-07", status: 409, code: "ESTACION_LLENA", prepara: llenarST07 });
  });
  it('[US-35] CA2 [E2-R9] u1 devuelve en ST-07 con 11 vehículos de 12 y docksLibres=1', async () => {
    const { res, db } = await devolverOk({ ahora: "09:50", estacion: "ST-07", prepara: (db) => llenarST07(db, 11) });
    expect(estadoVeh(db, "B-001")).toBe("DISPONIBLE");
    expect(estacionVeh(db, "B-001")).toBe("ST-07");
    expect(res.body.vehiculo.estacionId).toBe("ST-07");
  });
  it('[US-35] CA3 [E2-R9] u1 no puede devolver en ST-07 llena con vehículos DISPONIBLE, RESERVADO y AVERIADO', async () => {
    await rechazoSinCambio({ usuario: "u1", estacion: "ST-07", status: 409, code: "ESTACION_LLENA", prepara: (db) => {
      llenarST07(db);
      db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id IN ('B-002', 'B-003')").run();
      db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-004'").run();
    } });
  });
  it('[US-35] CA4 [E2-R9] u1 con P-017 no pierde batería al devolver en ST-07 llena', async () => {
    await rechazoSinCambio({ usuario: "u1", veh: "P-017", ahora: "09:20", estacion: "ST-07", status: 409, code: "ESTACION_LLENA", bateria: 20, prepara: llenarST07 });
  });
  it('[US-35] CA5 [E2-R10] u1 devuelve a los 0 segundos con minutos=0', async () => {
    const { res, db, id } = await devolverOk({ ahora: "09:10:00" });
    expect(res.body.prestamo.minutos).toBe(0);
    expect(estadoPrestamo(db, id)).toBe("FINALIZADO");
    expect(estadoVeh(db, "B-001")).toBe("DISPONIBLE");
  });
  it('[US-35] CA6 [E2-R10] u1 devuelve a 1 segundo con minutos=1', async () => {
    const { res, db, id } = await devolverOk({ ahora: "09:10:01" });
    expect(res.body.prestamo.minutos).toBe(1);
    expect(estadoPrestamo(db, id)).toBe("FINALIZADO");
  });
  it('[US-35] CA7 [E2-R10] u1 devuelve a los 60 segundos con minutos=1', async () => {
    const { res, db, id } = await devolverOk({ ahora: "09:11:00" });
    expect(res.body.prestamo.minutos).toBe(1);
    expect(estadoPrestamo(db, id)).toBe("FINALIZADO");
  });
  it('[US-35] CA8 [E2-R10] u1 devuelve a los 61 segundos con minutos=2', async () => {
    const { res, db, id } = await devolverOk({ ahora: "09:11:01" });
    expect(res.body.prestamo.minutos).toBe(2);
    expect(estadoPrestamo(db, id)).toBe("FINALIZADO");
  });
  it('[US-36] CA1 [E2-R11] u1 devuelve P-017 tras 10 minutos y queda con batería 17', async () => {
    const { res, db } = await devolverOk({ veh: "P-017", ahora: "09:20" });
    expect(res.body.prestamo.minutos).toBe(10);
    expect(bateriaVeh(db, "P-017")).toBe(17);
    expect(res.body.vehiculo.bateria).toBe(17);
  });
  it('[US-36] CA2 [E2-R11] u1 devuelve P-017 tras 2 minutos y conserva batería 20', async () => {
    const { res, db } = await devolverOk({ veh: "P-017", ahora: "09:12" });
    expect(res.body.prestamo.minutos).toBe(2);
    expect(bateriaVeh(db, "P-017")).toBe(20);
    expect(res.body.vehiculo.bateria).toBe(20);
  });
  it('[US-36] CA3 [E2-R11] u1 devuelve P-017 tras 3 minutos y queda con batería 19', async () => {
    const { res, db } = await devolverOk({ veh: "P-017", ahora: "09:13" });
    expect(res.body.prestamo.minutos).toBe(3);
    expect(bateriaVeh(db, "P-017")).toBe(19);
    expect(res.body.vehiculo.bateria).toBe(19);
  });
  it('[US-36] CA4 [E2-R11] u1 devuelve P-002 tras 9 minutos y queda con batería 93', async () => {
    const { res, db } = await devolverOk({ veh: "P-002", ahora: "09:18:01" });
    expect(res.body.prestamo.minutos).toBe(9);
    expect(bateriaVeh(db, "P-002")).toBe(93);
    expect(res.body.vehiculo.bateria).toBe(93);
  });
  it('[US-36] CA5 [E2-R11] u1 devuelve la bici B-001 tras 40 minutos sin cambio de batería', async () => {
    const { res, db } = await devolverOk({ ahora: "09:50" });
    expect(res.body.prestamo.minutos).toBe(40);
    expect(bateriaVeh(db, "B-001")).toBe(null);
    expect(res.body.vehiculo.bateria).toBe(null);
  });
  it('[US-36] CA6 [E2-R11] u2 no puede reservar P-017 devuelto con batería 17', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, "u1", "P-017");
    const dev = await devolver(app, id, "u1", "09:20", { estacionId: "ST-05" });
    expect(dev.status).toBe(200);
    const res = await request(app).post("/api/vehiculos/P-017/reservar").set("X-Reloj", reloj("09:20")).set("X-Usuario", "u2");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("BATERIA_INSUFICIENTE");
    expect(estadoVeh(db, "P-017")).toBe("DISPONIBLE");
  });
  it('[US-37] CA1 [E2-R11] u1 devuelve P-017 tras 60 minutos y queda con batería 0', async () => {
    const { res, db } = await devolverOk({ veh: "P-017", ahora: "10:10" });
    expect(res.body.prestamo.minutos).toBe(60);
    expect(bateriaVeh(db, "P-017")).toBe(0);
    expect(res.body.vehiculo.bateria).toBe(0);
  });
  it('[US-37] CA2 [E2-R11] u1 devuelve P-017 tras 70 minutos y queda con batería 0', async () => {
    const { res, db } = await devolverOk({ veh: "P-017", ahora: "10:20" });
    expect(res.body.prestamo.minutos).toBe(70);
    expect(bateriaVeh(db, "P-017")).toBe(0);
    expect(res.body.vehiculo.bateria).toBe(0);
  });
  it('[US-37] CA3 [E2-R11] u1 devuelve P-002 tras 287 minutos y queda con batería 1', async () => {
    const { res, db } = await devolverOk({ veh: "P-002", ahora: "13:57" });
    expect(res.body.prestamo.minutos).toBe(287);
    expect(bateriaVeh(db, "P-002")).toBe(1);
    expect(res.body.vehiculo.bateria).toBe(1);
  });
  it('[US-37] CA4 [E2-R11] u1 devuelve P-002 tras 288 minutos y queda con batería 0', async () => {
    const { res, db } = await devolverOk({ veh: "P-002", ahora: "13:58" });
    expect(res.body.prestamo.minutos).toBe(288);
    expect(bateriaVeh(db, "P-002")).toBe(0);
    expect(res.body.vehiculo.bateria).toBe(0);
  });
  it('[US-37] CA5 [E2-R11] u1 devuelve P-002 tras 291 minutos y queda con batería 0', async () => {
    const { res, db } = await devolverOk({ veh: "P-002", ahora: "14:01" });
    expect(res.body.prestamo.minutos).toBe(291);
    expect(bateriaVeh(db, "P-002")).toBe(0);
    expect(res.body.vehiculo.bateria).toBe(0);
  });
  it('[US-38] CA1 [E2-R12] u1 devuelve B-001 tras 260 minutos y excedido=true', async () => {
    const { res, db, id } = await devolverOk({ ahora: "13:30" });
    expect(res.body.prestamo.minutos).toBe(260);
    expect(res.body.prestamo.excedido).toBe(true);
    expect(excedidoDb(db, id)).toBe(1);
  });
  it('[US-38] CA2 [E2-R12] u1 devuelve B-001 tras 240 minutos y excedido=false', async () => {
    const { res, db, id } = await devolverOk({ ahora: "13:10" });
    expect(res.body.prestamo.minutos).toBe(240);
    expect(res.body.prestamo.excedido).toBe(false);
    expect(excedidoDb(db, id)).toBe(0);
  });
  it('[US-38] CA3 [E2-R12] u1 devuelve B-001 tras 241 minutos y excedido=true', async () => {
    const { res, db, id } = await devolverOk({ ahora: "13:10:01" });
    expect(res.body.prestamo.minutos).toBe(241);
    expect(res.body.prestamo.excedido).toBe(true);
    expect(excedidoDb(db, id)).toBe(1);
  });
  it('[US-38] CA4 [E2-R12] u1 devuelve B-001 tras 40 minutos y excedido=false', async () => {
    const { res, db, id } = await devolverOk({ ahora: "09:50" });
    expect(res.body.prestamo.minutos).toBe(40);
    expect(res.body.prestamo.excedido).toBe(false);
    expect(excedidoDb(db, id)).toBe(0);
  });
  it('[US-38] CA5 [E2-R12] u1 devuelve B-001 ya marcado por el mantenimiento y sigue excedido=true', async () => {
    const { res, db, id } = await devolverOk({ ahora: "13:30", prepara: (db, id) => db.prepare("UPDATE prestamos SET excedido = 1 WHERE id = ?").run(id) });
    expect(res.body.prestamo.minutos).toBe(260);
    expect(res.body.prestamo.excedido).toBe(true);
    expect(excedidoDb(db, id)).toBe(1);
  });
});
