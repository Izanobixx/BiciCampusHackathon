// SUPUESTO-ARNÉS: nuevaApp(opciones?: { politicaBloqueo?: (excesos: readonly Date[], now: Date) => { bloqueado: boolean; hasta: Date | null } }) devuelve { app, db } (task 2.1 de design.md)
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Accion = 'reservar' | 'desbloquear';

// Doble de política de bloqueo (design.md): >= 2 excesos => bloqueado hasta último exceso + 7 días.
const dobleBloqueo = (excesos: readonly Date[], _now: Date) =>
  excesos.length >= 2
    ? { bloqueado: true, hasta: new Date(Math.max(...excesos.map((d) => d.getTime())) + 7 * 86400000) }
    : { bloqueado: false, hasta: null };
const appConBloqueo = () => nuevaApp({ politicaBloqueo: dobleBloqueo } as any);

const DIA = '2026-12-01';
const reloj = (hora: string, dia = DIA) => `${dia}T${hora.length === 5 ? hora + ':00' : hora}+01:00`;
const ms = (v: unknown) => (v == null ? null : new Date(v as string).getTime());

const pedir = (app: any, accion: Accion, veh: string, usuario: string, hora = '09:10', dia = DIA) =>
  request(app)
    .post(`/api/vehiculos/${veh}/${accion}`)
    .set('X-Reloj', reloj(hora, dia))
    .set('X-Usuario', usuario);

const estadoVeh = (db: any, id: string) => (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as any)?.estado;
const reservaDe = (db: any, veh: string) =>
  db.prepare('SELECT estado, expira, usuario_id FROM reservas WHERE vehiculo_id = ? ORDER BY id DESC').get(veh) as any;

// Estado de partida: reserva ACTIVA del usuario sobre el vehículo.
function reservarPorSql(db: any, usuario: string, veh: string, creada: string, expira: string) {
  db.prepare("INSERT INTO reservas (usuario_id, vehiculo_id, creada, expira, estado) VALUES (?, ?, ?, ?, 'ACTIVA')").run(
    usuario, veh, new Date(creada).toISOString(), new Date(expira).toISOString());
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(veh);
}
// Estado de partida: préstamo EN_CURSO del usuario sobre el vehículo.
function prestamoPorSql(db: any, usuario: string, veh: string, estacion = 'ST-01') {
  db.prepare("INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES ('BC-9001', ?, ?, ?, ?, 'EN_CURSO')").run(
    usuario, veh, estacion, new Date(reloj('09:00')).toISOString());
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(veh);
}
const averiado = (db: any, veh: string) => db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = ?").run(veh);

function rechazo(res: any, code: string) {
  expect(res.status).toBe(409);
  expect(res.body.code).toBe(code);
}
function okReserva(res: any, db: any, veh: string) {
  expect(res.status).toBe(201);
  expect(res.body.reserva?.estado).toBe('ACTIVA');
  expect(res.body.vehiculo?.estado).toBe('RESERVADO');
  expect(estadoVeh(db, veh)).toBe('RESERVADO');
}
function okDesbloqueo(res: any, db: any, veh: string) {
  expect(res.status).toBe(201);
  expect(res.body.prestamo?.estado).toBe('EN_CURSO');
  expect(res.body.vehiculo?.estado).toBe('EN_USO');
  expect(estadoVeh(db, veh)).toBe('EN_USO');
}
// Rechazo por horario/estado: el vehículo conserva su estado.
async function fuera(accion: Accion, veh: string, usuario: string, hora: string, dia = DIA) {
  const { app, db } = nuevaApp();
  const res = await pedir(app, accion, veh, usuario, hora, dia);
  rechazo(res, 'FUERA_DE_SERVICIO');
  expect(estadoVeh(db, veh)).toBe('DISPONIBLE');
}
async function dentro(accion: Accion, veh: string, hora: string, dia = DIA) {
  const { app, db } = nuevaApp();
  const res = await pedir(app, accion, veh, 'u1', hora, dia);
  if (accion === 'reservar') okReserva(res, db, veh);
  else okDesbloqueo(res, db, veh);
}
async function bateria(accion: Accion, veh: string) {
  const { app, db } = nuevaApp();
  const res = await pedir(app, accion, veh, 'u1');
  rechazo(res, 'BATERIA_INSUFICIENTE');
  expect(estadoVeh(db, veh)).toBe('DISPONIBLE');
}

describe('e2-reservar', () => {
  it('[US-20] CA1 [E2-R1] u1 no puede desbloquear B-003 a las 22:05', async () => {
    await fuera('desbloquear', 'B-003', 'u1', '22:05');
  });
  it('[US-20] CA2 [E2-R1] u1 no puede reservar B-003 a las 22:05', async () => {
    await fuera('reservar', 'B-003', 'u1', '22:05');
  });
  it('[US-20] CA3 [E2-R1] u1 no puede desbloquear B-003 a las 06:59', async () => {
    await fuera('desbloquear', 'B-003', 'u1', '06:59');
  });
  it('[US-20] CA4 [E2-R1] u1 no puede reservar B-003 a las 06:59', async () => {
    await fuera('reservar', 'B-003', 'u1', '06:59');
  });
  it('[US-20] CA5 [E2-R1] u1 desbloquea B-003 a las 21:59', async () => {
    await dentro('desbloquear', 'B-003', '21:59');
  });
  it('[US-20] CA6 [E2-R1] u1 reserva B-003 a las 21:59', async () => {
    await dentro('reservar', 'B-003', '21:59');
  });
  it('[US-20] CA7 [E2-R1] u1 desbloquea B-003 en domingo 2026-12-06 a las 10:00', async () => {
    await dentro('desbloquear', 'B-003', '10:00', '2026-12-06');
  });
  it('[US-21] CA1 [E2-R1] u1 desbloquea B-003 a las 07:00:00', async () => {
    await dentro('desbloquear', 'B-003', '07:00:00');
  });
  it('[US-21] CA2 [E2-R1] u1 reserva B-003 a las 07:00:00', async () => {
    await dentro('reservar', 'B-003', '07:00:00');
  });
  it('[US-21] CA3 [E2-R1] u1 no puede desbloquear B-003 a las 06:59:59', async () => {
    await fuera('desbloquear', 'B-003', 'u1', '06:59:59');
  });
  it('[US-21] CA4 [E2-R1] u1 desbloquea B-003 a las 22:00:00', async () => {
    await dentro('desbloquear', 'B-003', '22:00:00');
  });
  it('[US-21] CA5 [E2-R1] u1 reserva B-003 a las 22:00:00 con expiraEn 22:10', async () => {
    const { app, db } = nuevaApp();
    const res = await pedir(app, 'reservar', 'B-003', 'u1', '22:00:00');
    okReserva(res, db, 'B-003');
    expect(ms(res.body.reserva?.expiraEn)).toBe(Date.parse('2026-12-01T22:10:00+01:00'));
  });
  it('[US-21] CA6 [E2-R1] u1 no puede desbloquear B-003 a las 22:00:01', async () => {
    await fuera('desbloquear', 'B-003', 'u1', '22:00:01');
  });
  it('[US-21] CA7 [E2-R1] u1 no puede reservar B-003 a las 22:00:01', async () => {
    await fuera('reservar', 'B-003', 'u1', '22:00:01');
  });
  it('[US-22] CA1 [E2-R1] u1 recibe FUERA_DE_SERVICIO y no BATERIA_INSUFICIENTE al desbloquear P-018 a las 22:05', async () => {
    await fuera('desbloquear', 'P-018', 'u1', '22:05');
  });
  it('[US-22] CA2 [E2-R1] u1 recibe FUERA_DE_SERVICIO y no BATERIA_INSUFICIENTE al reservar P-018 a las 22:05', async () => {
    await fuera('reservar', 'P-018', 'u1', '22:05');
  });
  it('[US-22] CA3 [E2-R1] u1 no puede desbloquear P-002 reservado a las 21:55 cuando son las 22:03', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('21:55'), reloj('22:05'));
    const res = await pedir(app, 'desbloquear', 'P-002', 'u1', '22:03');
    rechazo(res, 'FUERA_DE_SERVICIO');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });
  it('[US-22] CA4 [E2-R1] u2 recibe FUERA_DE_SERVICIO al desbloquear B-060 AVERIADO a las 22:05', async () => {
    const { app, db } = nuevaApp();
    const res = await pedir(app, 'desbloquear', 'B-060', 'u2', '22:05');
    rechazo(res, 'FUERA_DE_SERVICIO');
    expect(estadoVeh(db, 'B-060')).toBe('AVERIADO');
  });
  it('[US-22] CA5 [E2-R1] u3 bloqueado recibe FUERA_DE_SERVICIO al reservar B-002 a las 22:05', async () => {
    const { app, db } = appConBloqueo();
    const res = await pedir(app, 'reservar', 'B-002', 'u3', '22:05', '2026-11-25');
    rechazo(res, 'FUERA_DE_SERVICIO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-23] CA1 [E2-R2] u2 no puede desbloquear B-060 AVERIADO', async () => {
    const { app, db } = nuevaApp();
    const res = await pedir(app, 'desbloquear', 'B-060', 'u2');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-060')).toBe('AVERIADO');
  });
  it('[US-23] CA2 [E2-R2] u2 no puede reservar B-060 AVERIADO', async () => {
    const { app, db } = nuevaApp();
    const res = await pedir(app, 'reservar', 'B-060', 'u2');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-060')).toBe('AVERIADO');
  });
  it('[US-23] CA3 [E2-R2] u2 no puede desbloquear P-003 RESERVADO por u1', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'desbloquear', 'P-003', 'u2');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'P-003')).toBe('RESERVADO');
  });
  it('[US-23] CA4 [E2-R2] u2 no puede reservar P-003 RESERVADO por u1', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'reservar', 'P-003', 'u2');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'P-003')).toBe('RESERVADO');
  });
  it('[US-23] CA5 [E2-R2] u2 no puede desbloquear B-001 EN_USO por u1', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    const res = await pedir(app, 'desbloquear', 'B-001', 'u2');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-001')).toBe('EN_USO');
  });
  it('[US-23] CA6 [E2-R2] u2 no puede reservar B-001 EN_USO por u1', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    const res = await pedir(app, 'reservar', 'B-001', 'u2');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-001')).toBe('EN_USO');
  });
  it('[US-23] CA7 [E2-R2] u1 no puede reservar P-003 que ya tiene reservado', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'reservar', 'P-003', 'u1');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'P-003')).toBe('RESERVADO');
  });
  it('[US-23] CA8 [E2-R2] u1 con préstamo EN_CURSO recibe VEHICULO_NO_DISPONIBLE al reservar B-060 AVERIADO', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    const res = await pedir(app, 'reservar', 'B-060', 'u1');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-060')).toBe('AVERIADO');
  });
  it('[US-24] CA1 [E2-R2] u1 desbloquea B-001 DISPONIBLE y se crea el préstamo', async () => {
    const { app, db } = nuevaApp();
    const res = await pedir(app, 'desbloquear', 'B-001', 'u1');
    okDesbloqueo(res, db, 'B-001');
    expect(res.body.prestamo.codigo).toMatch(/^BC-\d{4}$/);
    expect(res.body.prestamo.estacionOrigenId).toBe('ST-01');
  });
  it('[US-24] CA2 [E2-R2] u1 desbloquea P-003 que tenía reservado y la reserva pasa a CONSUMIDA', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'desbloquear', 'P-003', 'u1', '09:15');
    okDesbloqueo(res, db, 'P-003');
    expect(reservaDe(db, 'P-003').estado).toBe('CONSUMIDA');
  });
  it('[US-24] CA3 [E2-R2] u4 OPERARIO reserva B-002', async () => {
    const { app, db } = nuevaApp();
    okReserva(await pedir(app, 'reservar', 'B-002', 'u4'), db, 'B-002');
  });
  it('[US-24] CA4 [E2-R2] u4 OPERARIO desbloquea B-002', async () => {
    const { app, db } = nuevaApp();
    okDesbloqueo(await pedir(app, 'desbloquear', 'B-002', 'u4'), db, 'B-002');
  });
  it('[US-24] CA5 [E2-R2] u5 GESTOR reserva B-003', async () => {
    const { app, db } = nuevaApp();
    okReserva(await pedir(app, 'reservar', 'B-003', 'u5'), db, 'B-003');
  });
  it('[US-24] CA6 [E2-R2] u5 GESTOR desbloquea B-003', async () => {
    const { app, db } = nuevaApp();
    okDesbloqueo(await pedir(app, 'desbloquear', 'B-003', 'u5'), db, 'B-003');
  });
  it('[US-25] CA1 [E2-R2] u3 bloqueado recibe VEHICULO_NO_DISPONIBLE al desbloquear B-060 AVERIADO', async () => {
    const { app, db } = appConBloqueo();
    const res = await pedir(app, 'desbloquear', 'B-060', 'u3', '10:00', '2026-11-25');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-060')).toBe('AVERIADO');
  });
  it('[US-25] CA2 [E2-R2] u1 no puede reservar P-002 que ya tiene reservado desde las 09:10', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'reservar', 'P-002', 'u1', '09:12');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
    expect(ms(reservaDe(db, 'P-002').expira)).toBe(Date.parse('2026-12-01T09:20:00+01:00'));
  });
  it('[US-25] CA3 [E2-R2] u4 OPERARIO no puede desbloquear P-003 reservado por u1', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'desbloquear', 'P-003', 'u4');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'P-003')).toBe('RESERVADO');
  });
  it('[US-25] CA4 [E2-R2] u1 no puede desbloquear B-001 que ya tiene EN_USO', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    const res = await pedir(app, 'desbloquear', 'B-001', 'u1');
    rechazo(res, 'VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'B-001')).toBe('EN_USO');
  });
  it('[US-28] CA1 [E2-R3] u3 bloqueado no puede desbloquear B-002', async () => {
    const { app, db } = appConBloqueo();
    const res = await pedir(app, 'desbloquear', 'B-002', 'u3', '10:00', '2026-11-25');
    rechazo(res, 'USUARIO_BLOQUEADO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-28] CA2 [E2-R3] u3 bloqueado no puede reservar B-002', async () => {
    const { app, db } = appConBloqueo();
    const res = await pedir(app, 'reservar', 'B-002', 'u3', '10:00', '2026-11-25');
    rechazo(res, 'USUARIO_BLOQUEADO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-28] CA3 [E2-R3] u3 sigue bloqueado a las 11:59 del 27-nov', async () => {
    const { app, db } = appConBloqueo();
    const res = await pedir(app, 'desbloquear', 'B-002', 'u3', '11:59', '2026-11-27');
    rechazo(res, 'USUARIO_BLOQUEADO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-28] CA4 [E2-R3] u3 bloqueado no puede desbloquear P-018 con batería 19', async () => {
    const { app, db } = appConBloqueo();
    const res = await pedir(app, 'desbloquear', 'P-018', 'u3', '10:00', '2026-11-25');
    rechazo(res, 'USUARIO_BLOQUEADO');
    expect(estadoVeh(db, 'P-018')).toBe('DISPONIBLE');
  });
  it('[US-28] CA5 [E2-R3] u3 sigue bloqueado a las 11:59:59 del 27-nov', async () => {
    const { app, db } = appConBloqueo();
    const res = await pedir(app, 'desbloquear', 'B-002', 'u3', '11:59:59', '2026-11-27');
    rechazo(res, 'USUARIO_BLOQUEADO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-28] CA6 [E2-R3] u3 desbloquea B-002 a las 12:01 del 27-nov', async () => {
    const { app, db } = appConBloqueo();
    okDesbloqueo(await pedir(app, 'desbloquear', 'B-002', 'u3', '12:01', '2026-11-27'), db, 'B-002');
  });
  it('[US-28] CA7 [E2-R3] u3 desbloquea B-002 a las 12:00:00 del 27-nov', async () => {
    const { app, db } = appConBloqueo();
    okDesbloqueo(await pedir(app, 'desbloquear', 'B-002', 'u3', '12:00:00', '2026-11-27'), db, 'B-002');
  });
  it('[US-28] CA8 [E2-R3] u3 reserva B-002 a las 12:00:00 del 27-nov', async () => {
    const { app, db } = appConBloqueo();
    okReserva(await pedir(app, 'reservar', 'B-002', 'u3', '12:00:00', '2026-11-27'), db, 'B-002');
  });
  it('[US-30] CA6 [E2-R3] u3 reserva B-002 el 2026-12-01 con el bloqueo terminado', async () => {
    const { app, db } = appConBloqueo();
    okReserva(await pedir(app, 'reservar', 'B-002', 'u3', '09:10'), db, 'B-002');
  });
  it('[US-29] CA1 [E2-R4] u1 con préstamo EN_CURSO no puede reservar B-002', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    const res = await pedir(app, 'reservar', 'B-002', 'u1');
    rechazo(res, 'PRESTAMO_ACTIVO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-29] CA2 [E2-R4] u1 con préstamo EN_CURSO no puede desbloquear B-002', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    const res = await pedir(app, 'desbloquear', 'B-002', 'u1');
    rechazo(res, 'PRESTAMO_ACTIVO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-29] CA3 [E2-R4] u1 con reserva ACTIVA de P-002 no puede reservar P-003', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'reservar', 'P-003', 'u1');
    rechazo(res, 'PRESTAMO_ACTIVO');
    expect(estadoVeh(db, 'P-003')).toBe('DISPONIBLE');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });
  it('[US-29] CA4 [E2-R4] u1 con reserva ACTIVA de P-002 no puede desbloquear B-002', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'desbloquear', 'B-002', 'u1');
    rechazo(res, 'PRESTAMO_ACTIVO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });
  it('[US-29] CA5 [E2-R4] u1 con préstamo EN_CURSO no puede desbloquear P-018 con batería 19', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    const res = await pedir(app, 'desbloquear', 'P-018', 'u1');
    rechazo(res, 'PRESTAMO_ACTIVO');
    expect(estadoVeh(db, 'P-018')).toBe('DISPONIBLE');
  });
  it('[US-29] CA6 [E2-R4] u1 sigue con reserva activa a las 09:19:59', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'reservar', 'B-002', 'u1', '09:19:59');
    rechazo(res, 'PRESTAMO_ACTIVO');
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });
  it('[US-30] CA1 [E2-R4] u2 sin préstamo reserva B-002 aunque u1 tenga préstamo', async () => {
    const { app, db } = nuevaApp();
    prestamoPorSql(db, 'u1', 'B-001');
    okReserva(await pedir(app, 'reservar', 'B-002', 'u2'), db, 'B-002');
  });
  it('[US-30] CA2 [E2-R4] u1 reserva B-002 tras devolver B-001', async () => {
    const { app, db } = nuevaApp();
    db.prepare(
      "INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado) VALUES ('BC-9002', 'u1', 'B-001', 'ST-01', 'ST-01', ?, ?, 'FINALIZADO')",
    ).run(new Date(reloj('08:00')).toISOString(), new Date(reloj('08:30')).toISOString());
    okReserva(await pedir(app, 'reservar', 'B-002', 'u1'), db, 'B-002');
  });
  it('[US-30] CA3 [E2-R4] u1 reserva B-002 a las 09:21 con la reserva de P-002 caducada sin mantenimiento', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('09:10'), reloj('09:20'));
    okReserva(await pedir(app, 'reservar', 'B-002', 'u1', '09:21'), db, 'B-002');
  });
  it('[US-30] CA4 [E2-R4] u1 desbloquea B-002 a las 09:21 con la reserva de P-002 caducada sin mantenimiento', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('09:10'), reloj('09:20'));
    okDesbloqueo(await pedir(app, 'desbloquear', 'B-002', 'u1', '09:21'), db, 'B-002');
  });
  it('[US-30] CA5 [E2-R4] u1 reserva B-002 a las 09:20:00 con la reserva de P-002 ya caducada', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-002', reloj('09:10'), reloj('09:20'));
    okReserva(await pedir(app, 'reservar', 'B-002', 'u1', '09:20:00'), db, 'B-002');
  });
  it('[US-26] CA1 [E2-R5] u1 no puede desbloquear P-018 con batería 19', async () => {
    await bateria('desbloquear', 'P-018');
  });
  it('[US-26] CA2 [E2-R5] u1 no puede reservar P-018 con batería 19', async () => {
    await bateria('reservar', 'P-018');
  });
  it('[US-26] CA3 [E2-R5] u1 recibe BATERIA_INSUFICIENTE al desbloquear P-018 con 19 en el caso de borde', async () => {
    await bateria('desbloquear', 'P-018');
  });
  it('[US-26] CA4 [E2-R5] u1 recibe BATERIA_INSUFICIENTE al reservar P-018 con 19 en el caso de borde', async () => {
    await bateria('reservar', 'P-018');
  });
  it('[US-26] CA5 [E2-R5] u1 no puede desbloquear P-019 con batería 10', async () => {
    await bateria('desbloquear', 'P-019');
  });
  it('[US-27] CA1 [E2-R5] u1 desbloquea P-017 con batería 20', async () => {
    const { app, db } = nuevaApp();
    okDesbloqueo(await pedir(app, 'desbloquear', 'P-017', 'u1'), db, 'P-017');
  });
  it('[US-27] CA2 [E2-R5] u1 reserva P-002 con batería 96 y expiraEn 09:20', async () => {
    const { app, db } = nuevaApp();
    const res = await pedir(app, 'reservar', 'P-002', 'u1');
    okReserva(res, db, 'P-002');
    expect(ms(res.body.reserva?.expiraEn)).toBe(Date.parse('2026-12-01T09:20:00+01:00'));
  });
  it('[US-27] CA3 [E2-R5] u1 desbloquea P-017 con batería 20 en el límite', async () => {
    const { app, db } = nuevaApp();
    okDesbloqueo(await pedir(app, 'desbloquear', 'P-017', 'u1'), db, 'P-017');
  });
  it('[US-27] CA4 [E2-R5] u1 reserva P-017 con batería 20 en el límite', async () => {
    const { app, db } = nuevaApp();
    okReserva(await pedir(app, 'reservar', 'P-017', 'u1'), db, 'P-017');
  });
  it('[US-27] CA5 [E2-R5] u1 desbloquea P-018 con batería ajustada a 21', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET bateria = 21 WHERE id = 'P-018'").run();
    okDesbloqueo(await pedir(app, 'desbloquear', 'P-018', 'u1'), db, 'P-018');
  });
});
