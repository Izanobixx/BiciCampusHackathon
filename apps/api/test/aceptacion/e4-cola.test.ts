import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Nueva = ReturnType<typeof nuevaApp>;
type Db = Nueva['db'];
type App = Nueva['app'];

const RELOJ = '2026-12-01T09:10:00+01:00';
const reloj = (hora: string) => `2026-12-01T${hora}:00+01:00`;

function reportar(app: App, vehiculo: string, usuario: string, tipo: string, descripcion: string, r: string = RELOJ) {
  return request(app)
    .post(`/api/vehiculos/${vehiculo}/incidencias`)
    .set('X-Reloj', r)
    .set('X-Usuario', usuario)
    .send({ tipo, descripcion });
}

async function reportarOk(app: App, vehiculo: string, usuario: string, tipo: string, hora = '09:10') {
  const res = await reportar(app, vehiculo, usuario, tipo, 'Incidencia de prueba', reloj(hora));
  expect(res.status).toBe(201);
}

function cola(app: App, usuario: string, query = '', r: string = RELOJ) {
  return request(app).get(`/api/incidencias${query}`).set('X-Reloj', r).set('X-Usuario', usuario);
}

function cambiar(app: App, usuario: string, id: string, cuerpo: Record<string, unknown>) {
  return request(app)
    .patch(`/api/incidencias/${id}`)
    .set('X-Reloj', RELOJ)
    .set('X-Usuario', usuario)
    .send(cuerpo);
}

const estadoVeh = (db: Db, id: string): string =>
  (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;

const estadoInc = (db: Db, veh: string): string =>
  (db.prepare('SELECT estado FROM incidencias WHERE vehiculo_id = ?').get(veh) as { estado: string }).estado;

const ponerEstado = (db: Db, veh: string, estado: string) =>
  db.prepare('UPDATE incidencias SET estado = ? WHERE vehiculo_id = ?').run(estado, veh);

const idInc = (db: Db, veh: string): string => {
  const n = (db.prepare('SELECT id FROM incidencias WHERE vehiculo_id = ?').get(veh) as { id: number }).id;
  return `INC-${String(n).padStart(3, '0')}`;
};

const vehiculos = (res: { body: any }): string[] => (res.body.incidencias ?? []).map((i: any) => i.vehiculoId);

function insertar(db: Db, usuario: string, veh: string, tipo: string, creada: string, estado = 'ABIERTA') {
  const gravedad = tipo === 'FRENOS' || tipo === 'PINCHAZO' ? 'GRAVE' : 'LEVE';
  db.prepare(
    'INSERT INTO incidencias (vehiculo_id, usuario_id, tipo, gravedad, estado, descripcion, creada) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(veh, usuario, tipo, gravedad, estado, 'Incidencia de prueba', creada);
}

async function rechazoReporte(veh: string, tipo: string, descripcion: string) {
  const { app, db } = nuevaApp();
  const res = await reportar(app, veh, 'u1', tipo, descripcion);
  return { res, db };
}

async function leveOk(veh: string, tipo: string, descripcion: string) {
  const { app, db } = nuevaApp();
  const res = await reportar(app, veh, 'u1', tipo, descripcion);
  expect(res.status).toBe(201);
  expect(res.body.incidencia.gravedad).toBe('LEVE');
  expect(estadoVeh(db, veh)).toBe('DISPONIBLE');
}

async function rechazoRolCola(usuario: string, query: string) {
  const { app } = nuevaApp();
  const res = await cola(app, usuario, query);
  expect(res.status).toBe(409);
  expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
}

async function transicionInvalida(desde: string, hacia: string) {
  const { app, db } = nuevaApp();
  ponerEstado(db, 'B-060', desde);
  const res = await cambiar(app, 'u4', 'INC-001', { estado: hacia });
  expect(res.status).toBe(409);
  expect(res.body.code).toBe('TRANSICION_INVALIDA');
  expect(estadoInc(db, 'B-060')).toBe(desde);
}

async function rechazoRolCambio(usuario: string, hacia: string) {
  const { app, db } = nuevaApp();
  const res = await cambiar(app, usuario, 'INC-001', { estado: hacia });
  expect(res.status).toBe(409);
  expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
  expect(estadoInc(db, 'B-060')).toBe('ABIERTA');
}

async function entradaInvalida(estado: unknown) {
  const { app, db } = nuevaApp();
  const res = await cambiar(app, 'u4', 'INC-001', { estado });
  expect(res.status).toBe(422);
  expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  expect(estadoInc(db, 'B-060')).toBe('ABIERTA');
}

describe('e4-cola', () => {
  it('[US-67] CA1 [E4-R2] u1 no puede reportar BATERIA en la bici B-005', async () => {
    const { res, db } = await rechazoReporte('B-005', 'BATERIA', 'Sin batería');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('TIPO_NO_APLICABLE');
    expect(estadoVeh(db, 'B-005')).toBe('DISPONIBLE');
  });

  it('[US-67] CA2 [E4-R2] u1 reporta BATERIA en el patinete P-001', async () => {
    await leveOk('P-001', 'BATERIA', 'Batería se agota rápido');
  });

  it('[US-67] CA3 [E4-R2] u1 reporta LUCES en el patinete P-002', async () => {
    await leveOk('P-002', 'LUCES', 'Luz delantera apagada');
  });

  it('[US-67] CA4 [E4-R6] LUCES en B-004 es LEVE y no cambia el estado', async () => {
    await leveOk('B-004', 'LUCES', 'Luz trasera no enciende');
  });

  it('[US-67] CA5 [E4-R6] CADENA en B-002 es LEVE y no cambia el estado', async () => {
    await leveOk('B-002', 'CADENA', 'Cadena suelta');
  });

  it('[US-67] CA6 [E4-R6] OTRO en B-005 es LEVE y no cambia el estado', async () => {
    await leveOk('B-005', 'OTRO', 'Sillín flojo');
  });

  it('[US-67] CA7 [E4-R6] LEVE de u2 sobre B-007 RESERVADO no anula la reserva', async () => {
    const { app, db } = nuevaApp();
    const r = await request(app)
      .post('/api/vehiculos/B-007/reservar')
      .set('X-Reloj', RELOJ)
      .set('X-Usuario', 'u1');
    expect(r.status).toBe(201);
    expect(estadoVeh(db, 'B-007')).toBe('RESERVADO');
    const res = await reportar(app, 'B-007', 'u2', 'LUCES', 'Luz trasera apagada');
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'B-007')).toBe('RESERVADO');
    const reserva = db
      .prepare('SELECT usuario_id, estado FROM reservas WHERE vehiculo_id = ? ORDER BY id DESC')
      .get('B-007') as { usuario_id: string; estado: string };
    expect(reserva.usuario_id).toBe('u1');
    expect(reserva.estado).toBe('ACTIVA');
  });

  it('[US-67] CA8 [E4-R6] LEVE sobre B-006 EN_USO no cambia el estado', async () => {
    const { app, db } = nuevaApp();
    const d = await request(app)
      .post('/api/vehiculos/B-006/desbloquear')
      .set('X-Reloj', RELOJ)
      .set('X-Usuario', 'u1');
    expect(d.status).toBe(201);
    expect(estadoVeh(db, 'B-006')).toBe('EN_USO');
    const res = await reportar(app, 'B-006', 'u1', 'LUCES', 'Luz trasera apagada');
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'B-006')).toBe('EN_USO');
    const p = db.prepare('SELECT estado FROM prestamos WHERE vehiculo_id = ? ORDER BY id DESC').get('B-006') as {
      estado: string;
    };
    expect(p.estado).toBe('EN_CURSO');
  });

  it('[US-73] CA1 [E4-R8] u1 no puede consultar la cola', async () => {
    await rechazoRolCola('u1', '');
  });

  it('[US-73] CA2 [E4-R8] u5 no puede consultar la cola', async () => {
    await rechazoRolCola('u5', '?estado=ABIERTA');
  });

  it('[US-73] CA3 [E4-R8] u2 no puede consultar la cola aunque reportó la incidencia', async () => {
    const { app, db } = nuevaApp();
    expect((db.prepare('SELECT usuario_id FROM incidencias WHERE vehiculo_id = ?').get('B-060') as any).usuario_id).toBe('u2');
    const res = await cola(app, 'u2', '?estado=ABIERTA');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
  });

  it('[US-73] CA4 [E4-R8] u1 no puede consultar la cola con su incidencia EN_REPARACION', async () => {
    const { app, db } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES');
    ponerEstado(db, 'B-004', 'EN_REPARACION');
    const res = await cola(app, 'u1', '');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
  });

  it('[US-73] CA5 [E4-R8] el rol gana sobre el estado en minúsculas', async () => {
    await rechazoRolCola('u1', '?estado=abierta');
  });

  it('[US-73] CA6 [E4-R8] el rol gana sobre el estado CERRADA', async () => {
    await rechazoRolCola('u5', '?estado=CERRADA');
  });

  it('[US-73] CA7 [E4-R8] u4 ve las 2 incidencias ABIERTA', async () => {
    const { app } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES');
    const res = await cola(app, 'u4', '?estado=ABIERTA');
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-004']);
    expect(res.body.incidencias.map((i: any) => i.estado)).toEqual(['ABIERTA', 'ABIERTA']);
  });

  it('[US-73] CA8 [E4-R8] u4 filtra por EN_REPARACION y ve solo B-060', async () => {
    const { app, db } = nuevaApp();
    ponerEstado(db, 'B-060', 'EN_REPARACION');
    await reportarOk(app, 'B-004', 'u1', 'LUCES');
    const res = await cola(app, 'u4', '?estado=EN_REPARACION');
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060']);
  });

  it('[US-74] CA7 [E4-R8] sin estado u4 ve las 3 incidencias', async () => {
    const { app, db } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES', '09:10');
    await reportarOk(app, 'B-005', 'u2', 'CADENA', '09:20');
    ponerEstado(db, 'B-004', 'EN_REPARACION');
    ponerEstado(db, 'B-005', 'RESUELTA');
    const res = await cola(app, 'u4', '', reloj('09:30'));
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-004', 'B-005']);
    expect(res.body.incidencias.map((i: any) => i.estado)).toEqual(['ABIERTA', 'EN_REPARACION', 'RESUELTA']);
  });

  it('[US-74] CA8 [E4-R8] u4 no puede filtrar por CERRADA', async () => {
    const { app } = nuevaApp();
    const res = await cola(app, 'u4', '?estado=CERRADA');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });

  it('[US-76] CA8 [E4-R8] u4 no puede filtrar la cola por abierta en minúsculas', async () => {
    const { app } = nuevaApp();
    const res = await cola(app, 'u4', '?estado=abierta');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });

  it('[US-74] CA1 [E4-R10] la GRAVE del 29-nov va antes que la LEVE de hoy', async () => {
    const { app } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES', '09:10');
    const res = await cola(app, 'u4', '?estado=ABIERTA');
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-004']);
  });

  it('[US-74] CA2 [E4-R10] las GRAVE van antes que la LEVE', async () => {
    const { app } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES', '09:10');
    await reportarOk(app, 'B-003', 'u2', 'PINCHAZO', '09:30');
    const res = await cola(app, 'u4', '?estado=ABIERTA', reloj('09:40'));
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-003', 'B-004']);
  });

  it('[US-74] CA3 [E4-R10] entre GRAVE va primero la más antigua', async () => {
    const { app } = nuevaApp();
    await reportarOk(app, 'B-003', 'u2', 'PINCHAZO', '09:30');
    const res = await cola(app, 'u4', '?estado=ABIERTA', reloj('09:40'));
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-003']);
  });

  it('[US-74] CA4 [E4-R10] entre LEVE va primero la más antigua', async () => {
    const { app } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES', '09:10');
    await reportarOk(app, 'B-005', 'u2', 'CADENA', '09:20');
    const res = await cola(app, 'u4', '?estado=ABIERTA', reloj('09:30'));
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-004', 'B-005']);
  });

  it('[US-74] CA5 [E4-R10] el empate de creadaEn se desempata por id de incidencia', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', '2026-12-01T09:10:00+01:00');
    insertar(db, 'u2', 'B-005', 'CADENA', '2026-12-01T09:10:00+01:00');
    const res = await cola(app, 'u4', '?estado=ABIERTA', reloj('09:30'));
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-004', 'B-005']);
  });

  it('[US-74] CA6 [E4-R10] sin estado la RESUELTA entra en la cola', async () => {
    const { app, db } = nuevaApp();
    await reportarOk(app, 'B-004', 'u1', 'LUCES', '09:10');
    ponerEstado(db, 'B-004', 'RESUELTA');
    const res = await cola(app, 'u4', '', reloj('09:30'));
    expect(res.status).toBe(200);
    expect(vehiculos(res)).toEqual(['B-060', 'B-004']);
  });

  it('[US-75] CA1 [E4-R9] u4 no puede saltar de ABIERTA a RESUELTA', async () => {
    const { app, db } = nuevaApp();
    const res = await cambiar(app, 'u4', 'INC-001', { estado: 'RESUELTA' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('TRANSICION_INVALIDA');
    expect(estadoInc(db, 'B-060')).toBe('ABIERTA');
    expect(estadoVeh(db, 'B-060')).toBe('AVERIADO');
  });

  it('[US-75] CA2 [E4-R9] u4 no puede volver de EN_REPARACION a ABIERTA', async () => {
    await transicionInvalida('EN_REPARACION', 'ABIERTA');
  });

  it('[US-75] CA3 [E4-R9] u4 no puede volver de RESUELTA a EN_REPARACION', async () => {
    await transicionInvalida('RESUELTA', 'EN_REPARACION');
  });

  it('[US-75] CA4 [E4-R9] u4 no puede volver de RESUELTA a ABIERTA', async () => {
    await transicionInvalida('RESUELTA', 'ABIERTA');
  });

  it('[US-75] CA5 [E4-R9] u4 no puede pasar EN_REPARACION al mismo estado', async () => {
    await transicionInvalida('EN_REPARACION', 'EN_REPARACION');
  });

  it('[US-75] CA6 [E4-R9] u4 no puede pasar ABIERTA al mismo estado', async () => {
    await transicionInvalida('ABIERTA', 'ABIERTA');
  });

  it('[US-75] CA7 [E4-R9] u4 no puede pasar RESUELTA al mismo estado', async () => {
    await transicionInvalida('RESUELTA', 'RESUELTA');
  });

  it('[US-76] CA1 [E4-R8] u1 no puede cambiar el estado de la incidencia', async () => {
    await rechazoRolCambio('u1', 'EN_REPARACION');
  });

  it('[US-76] CA2 [E4-R8] u5 no puede cambiar el estado de la incidencia', async () => {
    await rechazoRolCambio('u5', 'EN_REPARACION');
  });

  it('[US-76] CA3 [E4-R8] u2 no puede cambiar el estado de la incidencia que reportó', async () => {
    const { db } = nuevaApp();
    expect((db.prepare('SELECT usuario_id FROM incidencias WHERE vehiculo_id = ?').get('B-060') as any).usuario_id).toBe('u2');
    await rechazoRolCambio('u2', 'EN_REPARACION');
  });

  it('[US-75] CA8 [E4-R8] el rol gana sobre la transición inválida', async () => {
    await rechazoRolCambio('u1', 'RESUELTA');
  });

  it('[US-76] CA4 [E4-R9] u4 no puede cambiar a CERRADA', async () => {
    await entradaInvalida('CERRADA');
  });

  it('[US-76] CA5 [E4-R9] u4 no encuentra la incidencia INC-999', async () => {
    const { app } = nuevaApp();
    const res = await cambiar(app, 'u4', 'INC-999', { estado: 'EN_REPARACION' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });

  it('[US-76] CA6 [E4-R9] u4 no puede cambiar a en_reparacion en minúsculas', async () => {
    await entradaInvalida('en_reparacion');
  });

  it('[US-76] CA7 [E4-R9] el rol gana sobre el estado fuera del enum', async () => {
    await rechazoRolCambio('u1', 'CERRADA');
  });
});
