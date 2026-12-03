import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Nueva = ReturnType<typeof nuevaApp>;
type Db = Nueva['db'];
type App = Nueva['app'];

const reloj = (hora: string) => `2026-12-01T${hora.length === 5 ? hora + ':00' : hora}+01:00`;

const reportar = (app: App, veh: string, usuario: string, tipo: string, descripcion: string, hora: string) =>
  request(app)
    .post(`/api/vehiculos/${veh}/incidencias`)
    .set('X-Reloj', reloj(hora))
    .set('X-Usuario', usuario)
    .send({ tipo, descripcion });

async function reportarOk(app: App, veh: string, usuario: string, tipo: string, hora: string) {
  const res = await reportar(app, veh, usuario, tipo, 'Incidencia de prueba', hora);
  expect(res.status).toBe(201);
}

const devolver = (app: App, id: number, usuario: string, hora: string, estacionId: string) =>
  request(app)
    .post(`/api/prestamos/${id}/devolver`)
    .set('X-Reloj', reloj(hora))
    .set('X-Usuario', usuario)
    .send({ estacionId });

const reservar = (app: App, veh: string, usuario: string, hora: string) =>
  request(app).post(`/api/vehiculos/${veh}/reservar`).set('X-Reloj', reloj(hora)).set('X-Usuario', usuario);

const panel = (app: App, usuario: string, hora = '09:10') =>
  request(app).get('/api/panel').set('X-Reloj', reloj(hora)).set('X-Usuario', usuario);

const cambiar = (app: App, usuario: string, id: string, estado: string, hora = '09:10') =>
  request(app)
    .patch(`/api/incidencias/${id}`)
    .set('X-Reloj', reloj(hora))
    .set('X-Usuario', usuario)
    .send({ estado });

const veh = (db: Db, id: string) =>
  db.prepare('SELECT estado, estacion_id AS estacion, bateria FROM vehiculos WHERE id = ?').get(id) as {
    estado: string;
    estacion: string | null;
    bateria: number | null;
  };
const estadoPrestamo = (db: Db, id: number): string =>
  (db.prepare('SELECT estado FROM prestamos WHERE id = ?').get(id) as { estado: string }).estado;
const importeDb = (db: Db, id: number): number =>
  (db.prepare('SELECT importe_cent AS i FROM prestamos WHERE id = ?').get(id) as { i: number }).i;
const estadoInc = (db: Db, v: string, tipo: string, usuario?: string): string =>
  (
    db
      .prepare(`SELECT estado FROM incidencias WHERE vehiculo_id = ? AND tipo = ?${usuario ? ' AND usuario_id = ?' : ''}`)
      .get(...(usuario ? [v, tipo, usuario] : [v, tipo])) as { estado: string }
  ).estado;
const idInc = (db: Db, v: string, tipo: string): string => {
  const n = (db.prepare('SELECT id FROM incidencias WHERE vehiculo_id = ? AND tipo = ?').get(v, tipo) as { id: number }).id;
  return `INC-${String(n).padStart(3, '0')}`;
};

function insertar(db: Db, usuario: string, v: string, tipo: string, estado: string, creada = reloj('09:00')) {
  const gravedad = tipo === 'FRENOS' || tipo === 'PINCHAZO' ? 'GRAVE' : 'LEVE';
  db.prepare(
    'INSERT INTO incidencias (vehiculo_id, usuario_id, tipo, gravedad, estado, descripcion, creada) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(v, usuario, tipo, gravedad, estado, 'Incidencia de prueba', creada);
}

// Préstamo EN_CURSO del usuario sobre el vehículo, iniciado a la hora dada.
let contador = 0;
function prestar(db: Db, usuario: string, v: string, inicio: string): number {
  const origen = veh(db, v).estacion;
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(v);
  const r = db
    .prepare("INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES (?, ?, ?, ?, ?, 'EN_CURSO')")
    .run(`BC-E${++contador}`, usuario, v, origen, reloj(inicio));
  return Number(r.lastInsertRowid);
}

// u1 reporta PINCHAZO a las 09:03 y u4 la deja RESUELTA a las 09:05 (pasando por EN_REPARACION).
async function pinchazoResuelto(app: App, db: Db) {
  await reportarOk(app, 'P-002', 'u1', 'PINCHAZO', '09:03');
  const id = idInc(db, 'P-002', 'PINCHAZO');
  expect((await cambiar(app, 'u4', id, 'EN_REPARACION', '09:05')).status).toBe(200);
  expect((await cambiar(app, 'u4', id, 'RESUELTA', '09:05')).status).toBe(200);
}

async function devolverOk(app: App, id: number, hora: string, estacion: string) {
  const res = await devolver(app, id, 'u1', hora, estacion);
  expect(res.status).toBe(200);
  return res;
}

async function parcheaOk(app: App, db: Db, v: string, tipo: string, estado: string) {
  const res = await cambiar(app, 'u4', idInc(db, v, tipo), estado);
  expect(res.status).toBe(200);
  return res;
}

describe('e4-efectos', () => {
  it('[US-70] CA1 [E4-R5] GRAVE del titular sobre B-006 EN_USO no cambia el estado', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'B-006', '09:00');
    const res = await reportar(app, 'B-006', 'u1', 'FRENOS', 'Freno trasero sin respuesta', '09:05');
    expect(res.status).toBe(201);
    expect(veh(db, 'B-006').estado).toBe('EN_USO');
    expect(estadoPrestamo(db, id)).toBe('EN_CURSO');
  });
  it('[US-70] CA3 [E4-R5] GRAVE de u2 sobre P-002 EN_USO no cambia el estado', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    const res = await reportar(app, 'P-002', 'u2', 'PINCHAZO', 'Rueda trasera pinchada', '09:05');
    expect(res.status).toBe(201);
    expect(veh(db, 'P-002').estado).toBe('EN_USO');
    expect(estadoPrestamo(db, id)).toBe('EN_CURSO');
  });
  it('[US-70] CA5 [E4-R5] LEVE de u2 sobre P-002 EN_USO no cambia el estado', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    const res = await reportar(app, 'P-002', 'u2', 'LUCES', 'Luz trasera apagada', '09:05');
    expect(res.status).toBe(201);
    expect(veh(db, 'P-002').estado).toBe('EN_USO');
    expect(estadoPrestamo(db, id)).toBe('EN_CURSO');
  });
  it('[US-70] CA8 [E4-R5] GRAVE del titular sobre B-008 no afecta a su préstamo de P-002', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    const res = await reportar(app, 'B-008', 'u1', 'FRENOS', 'Freno trasero sin respuesta', '09:05');
    expect(res.status).toBe(201);
    expect(veh(db, 'B-008').estado).toBe('AVERIADO');
    expect(veh(db, 'P-002').estado).toBe('EN_USO');
    expect(estadoPrestamo(db, id)).toBe('EN_CURSO');
  });
  it('[US-70] CA2 [E4-R5] devolver B-006 con GRAVE abierta lo deja AVERIADO en ST-05', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'B-006', '09:00');
    insertar(db, 'u1', 'B-006', 'FRENOS', 'ABIERTA', reloj('09:05'));
    const res = await devolverOk(app, id, '09:12', 'ST-05');
    expect(res.body.vehiculo.estado).toBe('AVERIADO');
    expect(veh(db, 'B-006').estado).toBe('AVERIADO');
    expect(veh(db, 'B-006').estacion).toBe('ST-05');
    expect(estadoPrestamo(db, id)).toBe('FINALIZADO');
  });
  it('[US-70] CA4 [E4-R5] devolver P-002 con GRAVE de u2 abierta lo deja AVERIADO en ST-01', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    insertar(db, 'u2', 'P-002', 'PINCHAZO', 'ABIERTA', reloj('09:05'));
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.vehiculo.estado).toBe('AVERIADO');
    expect(veh(db, 'P-002').estado).toBe('AVERIADO');
    expect(veh(db, 'P-002').estacion).toBe('ST-01');
  });
  it('[US-70] CA6 [E4-R5] devolver P-002 con la GRAVE resuelta lo deja DISPONIBLE', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    await pinchazoResuelto(app, db);
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(veh(db, 'P-002').estado).toBe('DISPONIBLE');
    expect(veh(db, 'P-002').estacion).toBe('ST-01');
    expect(estadoPrestamo(db, id)).toBe('FINALIZADO');
  });
  it('[US-70] CA7 [E4-R5] devolver P-002 con otra GRAVE abierta lo deja AVERIADO', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    await pinchazoResuelto(app, db);
    await reportarOk(app, 'P-002', 'u2', 'FRENOS', '09:04');
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.vehiculo.estado).toBe('AVERIADO');
    expect(veh(db, 'P-002').estado).toBe('AVERIADO');
    expect(veh(db, 'P-002').estacion).toBe('ST-01');
    expect(estadoPrestamo(db, id)).toBe('FINALIZADO');
  });
  it('[US-72] CA1 [E4-R5] el mantenimiento no toca la reserva anulada por una GRAVE', async () => {
    const { app, db } = nuevaApp();
    expect((await reservar(app, 'B-007', 'u1', '09:10')).status).toBe(201);
    await reportarOk(app, 'B-007', 'u2', 'FRENOS', '09:12');
    const antes = (db.prepare('SELECT estado FROM reservas WHERE vehiculo_id = ?').get('B-007') as { estado: string }).estado;
    expect(antes).toBe('ANULADA');
    const res = await request(app)
      .post('/api/mantenimiento/ejecutar')
      .set('X-Reloj', reloj('09:25'))
      .set('X-Usuario', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(0);
    expect(veh(db, 'B-007').estado).toBe('AVERIADO');
    const despues = (db.prepare('SELECT estado FROM reservas WHERE vehiculo_id = ?').get('B-007') as { estado: string }).estado;
    expect(despues).toBe('ANULADA');
  });
  it('[US-72] CA2 [E4-R5] GRAVE sobre B-060 ya AVERIADO deja la incidencia de u1 ABIERTA', async () => {
    const { app, db } = nuevaApp();
    const res = await reportar(app, 'B-060', 'u1', 'FRENOS', 'Freno delantero flojo', '09:10');
    expect(res.status).toBe(201);
    expect(veh(db, 'B-060').estado).toBe('AVERIADO');
    expect(estadoInc(db, 'B-060', 'FRENOS', 'u1')).toBe('ABIERTA');
  });
  it('[US-72] CA3 [E4-R6] devolver B-006 con LEVE abierta lo deja DISPONIBLE en ST-05', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'B-006', '09:00');
    insertar(db, 'u1', 'B-006', 'LUCES', 'ABIERTA', reloj('09:05'));
    const res = await devolverOk(app, id, '09:12', 'ST-05');
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(veh(db, 'B-006').estado).toBe('DISPONIBLE');
    expect(veh(db, 'B-006').estacion).toBe('ST-05');
  });
  it('[US-71] CA1 [E4-R7] B-006 con GRAVE del titular a los 12 min se devuelve sin cobro', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'B-006', '09:00');
    await reportarOk(app, 'B-006', 'u1', 'FRENOS', '09:05');
    const res = await devolverOk(app, id, '09:12', 'ST-05');
    expect(res.body.prestamo.importeCent).toBe(0);
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(veh(db, 'B-006').estado).toBe('AVERIADO');
    expect(veh(db, 'B-006').estacion).toBe('ST-05');
  });
  it('[US-71] CA2 [E4-R7] P-002 con GRAVE del titular a los 10 min se devuelve sin cobro', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    await reportarOk(app, 'P-002', 'u1', 'PINCHAZO', '09:05');
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.prestamo.importeCent).toBe(0);
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(importeDb(db, id)).toBe(0);
  });
  it('[US-71] CA5 [E4-R7] un viaje excedido con GRAVE del titular sigue marcado excedido', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-001', '07:10');
    await reportarOk(app, 'P-001', 'u1', 'FRENOS', '09:00');
    const res = await devolverOk(app, id, '11:20', 'ST-01');
    expect(res.body.prestamo.importeCent).toBe(0);
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(res.body.prestamo.excedido).toBe(true);
  });
  it('[US-71] CA6 [E4-R7] un segundo exceso en 30 días bloquea a u1 aunque no se cobre', async () => {
    const { app, db } = nuevaApp();
    db.prepare(
      "INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado, excedido) VALUES ('BC-PREV', 'u1', 'B-002', 'ST-01', 'ST-01', '2026-11-20T06:00:00+01:00', '2026-11-20T12:00:00+01:00', 'FINALIZADO', 1)",
    ).run();
    const id = prestar(db, 'u1', 'P-001', '07:10');
    await reportarOk(app, 'P-001', 'u1', 'FRENOS', '09:00');
    const res = await devolverOk(app, id, '11:20', 'ST-01');
    expect(res.body.prestamo.importeCent).toBe(0);
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(res.body.prestamo.excedido).toBe(true);
    const bloqueo = await reservar(app, 'B-001', 'u1', '11:21');
    expect(bloqueo.status).toBe(409);
    expect(bloqueo.body.code).toBe('USUARIO_BLOQUEADO');
  });
  it('[US-71] CA7 [E4-R7] la GRAVE resuelta antes de devolver no restituye el cobro', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    await pinchazoResuelto(app, db);
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.prestamo.importeCent).toBe(0);
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(veh(db, 'P-002').estado).toBe('DISPONIBLE');
    expect(veh(db, 'P-002').estacion).toBe('ST-01');
  });
  it('[US-71] CA3 [E4-R7] una LEVE del titular no impide el cobro', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    await reportarOk(app, 'P-002', 'u1', 'LUCES', '09:05');
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.prestamo.importeCent).toBe(200);
    expect(res.body.prestamo.recargoCent).toBe(0);
  });
  it('[US-71] CA4 [E4-R7] una GRAVE de otro usuario no impide el cobro', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    await reportarOk(app, 'P-002', 'u2', 'PINCHAZO', '09:05');
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.prestamo.importeCent).toBe(200);
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(veh(db, 'P-002').estado).toBe('AVERIADO');
    expect(veh(db, 'P-002').estacion).toBe('ST-01');
  });
  it('[US-71] CA8 [E4-R7] una GRAVE del titular sobre otro vehículo no anula el cobro', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    await reportarOk(app, 'B-008', 'u1', 'FRENOS', '09:05');
    const res = await devolverOk(app, id, '09:10', 'ST-01');
    expect(res.body.prestamo.importeCent).toBe(200);
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(veh(db, 'B-008').estado).toBe('AVERIADO');
  });
  it('[US-72] CA4 [E4-R7] una GRAVE tras devolver no cambia el importe del préstamo finalizado', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    const dev = await devolverOk(app, id, '09:10', 'ST-01');
    expect(dev.body.prestamo.importeCent).toBe(200);
    const res = await reportar(app, 'P-002', 'u1', 'PINCHAZO', 'Rueda trasera pinchada', '09:11');
    expect(res.status).toBe(201);
    expect(veh(db, 'P-002').estado).toBe('AVERIADO');
    expect(importeDb(db, id)).toBe(200);
  });
  it('[US-72] CA5 [E4-PANEL] el panel cuenta 2 GRAVE y 78 de 78 disponibles tras PINCHAZO de u1', async () => {
    const { app } = nuevaApp();
    await reportarOk(app, 'B-003', 'u1', 'PINCHAZO', '09:05');
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.disponibilidad).toBe(100);
    expect(res.body.incidenciasAbiertas).toEqual({ total: 2, grave: 2, leve: 0 });
  });
  it('[US-72] CA6 [E4-PANEL] el panel cuenta 1 GRAVE y 1 LEVE tras LUCES de u1', async () => {
    const { app } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES', '09:05');
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.incidenciasAbiertas).toEqual({ total: 2, grave: 1, leve: 1 });
    expect(res.body.disponibilidad).toBe(100);
  });
  it('[US-72] CA7 [E4-PANEL] una incidencia EN_REPARACION sigue contando como abierta', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE incidencias SET estado = 'EN_REPARACION' WHERE vehiculo_id = 'B-060'").run();
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.incidenciasAbiertas).toEqual({ total: 1, grave: 1, leve: 0 });
  });
  it('[US-72] CA8 [E4-PANEL] una incidencia RESUELTA deja 0 abiertas y 80 de 80 disponibles', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE incidencias SET estado = 'RESUELTA' WHERE vehiculo_id = 'B-060'").run();
    db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = 'B-060'").run();
    const res = await panel(app, 'u5');
    expect(res.status).toBe(200);
    expect(res.body.incidenciasAbiertas).toEqual({ total: 0, grave: 0, leve: 0 });
    expect(res.body.disponibilidad).toBe(100);
  });
  it('[US-77] CA1 [E4-R9] u4 pasa la incidencia de B-060 a EN_REPARACION', async () => {
    const { app, db } = nuevaApp();
    const res = await parcheaOk(app, db, 'B-060', 'FRENOS', 'EN_REPARACION');
    expect(res.body.incidencia.estado).toBe('EN_REPARACION');
    expect(estadoInc(db, 'B-060', 'FRENOS')).toBe('EN_REPARACION');
    expect(veh(db, 'B-060').estado).toBe('AVERIADO');
  });
  it('[US-77] CA2 [E4-R9] u4 pasa la incidencia de B-060 a RESUELTA', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE incidencias SET estado = 'EN_REPARACION' WHERE vehiculo_id = 'B-060'").run();
    const res = await parcheaOk(app, db, 'B-060', 'FRENOS', 'RESUELTA');
    expect(res.body.incidencia.estado).toBe('RESUELTA');
    expect(estadoInc(db, 'B-060', 'FRENOS')).toBe('RESUELTA');
  });
  it('[US-77] CA3 [E4-R11] resolver la única GRAVE deja B-060 DISPONIBLE en ST-08', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE incidencias SET estado = 'EN_REPARACION' WHERE vehiculo_id = 'B-060'").run();
    await parcheaOk(app, db, 'B-060', 'FRENOS', 'RESUELTA');
    expect(veh(db, 'B-060').estado).toBe('DISPONIBLE');
    expect(veh(db, 'B-060').estacion).toBe('ST-08');
  });
  it('[US-77] CA4 [E4-R11] pasar a EN_REPARACION no libera el vehículo', async () => {
    const { app, db } = nuevaApp();
    await parcheaOk(app, db, 'B-060', 'FRENOS', 'EN_REPARACION');
    expect(veh(db, 'B-060').estado).toBe('AVERIADO');
  });
  it('[US-77] CA5 [E4-R11] con dos GRAVE, resolver FRENOS deja B-003 AVERIADO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-003'").run();
    insertar(db, 'u1', 'B-003', 'FRENOS', 'EN_REPARACION');
    insertar(db, 'u2', 'B-003', 'PINCHAZO', 'EN_REPARACION');
    await parcheaOk(app, db, 'B-003', 'FRENOS', 'RESUELTA');
    expect(veh(db, 'B-003').estado).toBe('AVERIADO');
  });
  it('[US-77] CA6 [E4-R11] resolver la última GRAVE deja B-003 DISPONIBLE en ST-01', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-003'").run();
    insertar(db, 'u1', 'B-003', 'FRENOS', 'RESUELTA');
    insertar(db, 'u2', 'B-003', 'PINCHAZO', 'EN_REPARACION');
    await parcheaOk(app, db, 'B-003', 'PINCHAZO', 'RESUELTA');
    expect(veh(db, 'B-003').estado).toBe('DISPONIBLE');
    expect(veh(db, 'B-003').estacion).toBe('ST-01');
  });
  it('[US-77] CA7 [E4-R11] una LEVE abierta no bloquea la vuelta a DISPONIBLE', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-003'").run();
    insertar(db, 'u2', 'B-003', 'PINCHAZO', 'EN_REPARACION');
    insertar(db, 'u1', 'B-003', 'LUCES', 'ABIERTA');
    await parcheaOk(app, db, 'B-003', 'PINCHAZO', 'RESUELTA');
    expect(veh(db, 'B-003').estado).toBe('DISPONIBLE');
    expect(veh(db, 'B-003').estacion).toBe('ST-01');
  });
  it('[US-77] CA8 [E4-R11] resolver la LEVE no libera B-003 con una GRAVE abierta', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-003'").run();
    insertar(db, 'u2', 'B-003', 'PINCHAZO', 'ABIERTA');
    insertar(db, 'u1', 'B-003', 'LUCES', 'EN_REPARACION');
    await parcheaOk(app, db, 'B-003', 'LUCES', 'RESUELTA');
    expect(veh(db, 'B-003').estado).toBe('AVERIADO');
  });
  it('[US-78] CA1 [E4-R11] resolver una LEVE en B-004 DISPONIBLE no cambia el estado', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'EN_REPARACION');
    await parcheaOk(app, db, 'B-004', 'LUCES', 'RESUELTA');
    expect(veh(db, 'B-004').estado).toBe('DISPONIBLE');
  });
  it('[US-78] CA2 [E4-R11] resolver BATERIA deja P-018 con batería 100', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'P-018', 'BATERIA', 'EN_REPARACION');
    await parcheaOk(app, db, 'P-018', 'BATERIA', 'RESUELTA');
    expect(veh(db, 'P-018').bateria).toBe(100);
    expect(veh(db, 'P-018').estado).toBe('DISPONIBLE');
  });
  it('[US-78] CA3 [E4-R11] pasar BATERIA a EN_REPARACION no cambia la batería', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'P-018', 'BATERIA', 'ABIERTA');
    await parcheaOk(app, db, 'P-018', 'BATERIA', 'EN_REPARACION');
    expect(veh(db, 'P-018').bateria).toBe(19);
  });
  it('[US-78] CA4 [E4-R11] u1 reserva P-018 tras resolver la BATERIA', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'P-018', 'BATERIA', 'EN_REPARACION');
    await parcheaOk(app, db, 'P-018', 'BATERIA', 'RESUELTA');
    const res = await reservar(app, 'P-018', 'u1', '09:10');
    expect(res.status).toBe(201);
    expect(veh(db, 'P-018').estado).toBe('RESERVADO');
  });
  it('[US-78] CA5 [E4-R11] resolver BATERIA con P-002 EN_USO sube la batería a 100', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-002', '09:00');
    insertar(db, 'u2', 'P-002', 'BATERIA', 'EN_REPARACION');
    await parcheaOk(app, db, 'P-002', 'BATERIA', 'RESUELTA');
    expect(veh(db, 'P-002').bateria).toBe(100);
    expect(veh(db, 'P-002').estado).toBe('EN_USO');
    expect(estadoPrestamo(db, id)).toBe('EN_CURSO');
  });
  it('[US-78] CA6 [E4-R11] resolver BATERIA con una GRAVE abierta sube la batería y deja AVERIADO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'P-018'").run();
    insertar(db, 'u2', 'P-018', 'FRENOS', 'ABIERTA');
    insertar(db, 'u1', 'P-018', 'BATERIA', 'EN_REPARACION');
    await parcheaOk(app, db, 'P-018', 'BATERIA', 'RESUELTA');
    expect(veh(db, 'P-018').bateria).toBe(100);
    expect(veh(db, 'P-018').estado).toBe('AVERIADO');
  });
  it('[US-78] CA7 [E4-R11] resolver LUCES no recarga la batería de P-018', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'P-018', 'LUCES', 'EN_REPARACION');
    await parcheaOk(app, db, 'P-018', 'LUCES', 'RESUELTA');
    expect(veh(db, 'P-018').bateria).toBe(19);
    expect(veh(db, 'P-018').estado).toBe('DISPONIBLE');
  });
});
