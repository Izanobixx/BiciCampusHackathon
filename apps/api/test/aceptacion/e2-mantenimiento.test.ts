import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const DIA = '2026-12-01';
const reloj = (hora: string) => `${DIA}T${hora.length === 5 ? hora + ':00' : hora}+01:00`;
const ms = (s: string | undefined) => Date.parse(s as string);

const post = (app: any, ruta: string, usuario: string, hora: string) =>
  request(app).post(ruta).set('X-Reloj', reloj(hora)).set('X-Usuario', usuario);

const estadoVeh = (db: any, id: string) => (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as any)?.estado;
const reservaDe = (db: any, veh: string) =>
  db.prepare('SELECT estado, expira FROM reservas WHERE vehiculo_id = ? ORDER BY id DESC').get(veh) as any;
const prestamoDe = (db: any, veh: string) =>
  db.prepare('SELECT estado, excedido FROM prestamos WHERE vehiculo_id = ? ORDER BY id DESC').get(veh) as any;

// u1 reserva `veh` a las 09:10 por la API (debe dar 201).
async function reservar09_10(app: any, veh = 'P-002', usuario = 'u1') {
  const r = await post(app, `/api/vehiculos/${veh}/reservar`, usuario, '09:10');
  expect(r.status).toBe(201);
}

const mantener = (app: any, hora: string, usuario = 'u1') => post(app, '/api/mantenimiento/ejecutar', usuario, hora);

// Préstamo EN_CURSO de B-001 para u1 desde 09:10 (desbloqueo por la API).
async function prestamoB001(app: any) {
  const r = await post(app, '/api/vehiculos/B-001/desbloquear', 'u1', '09:10');
  expect(r.status).toBe(201);
}

describe('e2-mantenimiento', () => {
  it('[US-31] CA1 [E2-R6] u1 reserva P-002 con expiraEn 09:20', async () => {
    const { app, db } = nuevaApp();
    const res = await post(app, '/api/vehiculos/P-002/reservar', 'u1', '09:10');
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
    expect(res.body.reserva?.estado).toBe('ACTIVA');
    expect(ms(res.body.reserva?.expiraEn)).toBe(Date.parse(reloj('09:20')));
  });

  async function desbloqueoEnTiempo(hora: string) {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await post(app, '/api/vehiculos/P-002/desbloquear', 'u1', hora);
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'P-002')).toBe('EN_USO');
    expect(reservaDe(db, 'P-002').estado).toBe('CONSUMIDA');
  }

  it('[US-31] CA3 [E2-R6] u1 desbloquea P-002 a las 09:19 y la reserva pasa a CONSUMIDA', async () => {
    await desbloqueoEnTiempo('09:19');
  });

  it('[US-31] CA4 [E2-R6] u1 desbloquea P-002 a las 09:19:59 y la reserva pasa a CONSUMIDA', async () => {
    await desbloqueoEnTiempo('09:19:59');
  });

  async function mantenimientoNoCaduca(hora: string) {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await mantener(app, hora);
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(0);
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
    expect(reservaDe(db, 'P-002').estado).toBe('ACTIVA');
  }

  it('[US-31] CA2 [E2-R6] el mantenimiento a las 09:19 no caduca la reserva de P-002', async () => {
    await mantenimientoNoCaduca('09:19');
  });

  it('[US-31] CA5 [E2-R6] el mantenimiento a las 09:19:59 no caduca la reserva de P-002', async () => {
    await mantenimientoNoCaduca('09:19:59');
  });

  it('[US-31] CA6 [E2-R6] el mantenimiento a las 09:21 caduca la reserva de P-002', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await mantener(app, '09:21');
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(1);
    expect(res.body.prestamosExcedidos).toBe(0);
    expect(estadoVeh(db, 'P-002')).toBe('DISPONIBLE');
    expect(reservaDe(db, 'P-002').estado).toBe('CADUCADA');
  });

  it('[US-31] CA7 [E2-R6] el mantenimiento a las 09:20:00 caduca la reserva de P-002', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await mantener(app, '09:20:00');
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(1);
    expect(estadoVeh(db, 'P-002')).toBe('DISPONIBLE');
    expect(reservaDe(db, 'P-002').estado).toBe('CADUCADA');
  });

  it('[US-31] CA8 [E2-R6] el mantenimiento no toca P-003 EN_USO con reserva CONSUMIDA', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app, 'P-003');
    const d = await post(app, '/api/vehiculos/P-003/desbloquear', 'u1', '09:15');
    expect(d.status).toBe(201);
    const res = await mantener(app, '09:25');
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(0);
    expect(estadoVeh(db, 'P-003')).toBe('EN_USO');
    expect(reservaDe(db, 'P-003').estado).toBe('CONSUMIDA');
  });

  it('[US-32] CA1 [E2-R6] u1 recibe RESERVA_CADUCADA al desbloquear P-002 tras el mantenimiento de las 09:21', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    expect((await mantener(app, '09:21')).status).toBe(200);
    expect(reservaDe(db, 'P-002').estado).toBe('CADUCADA');
    const res = await post(app, '/api/vehiculos/P-002/desbloquear', 'u1', '09:21');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('RESERVA_CADUCADA');
    expect(estadoVeh(db, 'P-002')).toBe('DISPONIBLE');
  });

  it('[US-32] CA2 [E2-R6] u1 recibe RESERVA_CADUCADA a las 09:21 sin mantenimiento previo', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await post(app, '/api/vehiculos/P-002/desbloquear', 'u1', '09:21');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('RESERVA_CADUCADA');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });

  it('[US-32] CA4 [E2-R6] u1 recibe RESERVA_CADUCADA a las 09:20:00 sin mantenimiento previo', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await post(app, '/api/vehiculos/P-002/desbloquear', 'u1', '09:20:00');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('RESERVA_CADUCADA');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });

  it('[US-32] CA7 [E2-R6] u1 desbloquea P-002 tras recibir RESERVA_CADUCADA y ejecutarse el mantenimiento', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    expect((await mantener(app, '09:21')).status).toBe(200);
    const aviso = await post(app, '/api/vehiculos/P-002/desbloquear', 'u1', '09:21');
    expect(aviso.status).toBe(409);
    expect(aviso.body.code).toBe('RESERVA_CADUCADA');
    const res = await post(app, '/api/vehiculos/P-002/desbloquear', 'u1', '09:21');
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'P-002')).toBe('EN_USO');
    expect(res.body.prestamo?.estado).toBe('EN_CURSO');
  });

  it('[US-32] CA3 [E2-R6] u2 reserva P-002 a las 09:22 tras la caducidad por mantenimiento', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    expect((await mantener(app, '09:21')).status).toBe(200);
    const res = await post(app, '/api/vehiculos/P-002/reservar', 'u2', '09:22');
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });

  it('[US-32] CA5 [E2-R6] u2 no puede reservar P-002 a las 09:21 sin mantenimiento previo', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await post(app, '/api/vehiculos/P-002/reservar', 'u2', '09:21');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });

  it('[US-32] CA6 [E2-R6] u2 no puede desbloquear P-002 a las 09:21 sin mantenimiento previo', async () => {
    const { app, db } = nuevaApp();
    await reservar09_10(app);
    const res = await post(app, '/api/vehiculos/P-002/desbloquear', 'u2', '09:21');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('VEHICULO_NO_DISPONIBLE');
    expect(estadoVeh(db, 'P-002')).toBe('RESERVADO');
  });

  async function excedido(hora: string, esperados: number, marcado: boolean) {
    const { app, db } = nuevaApp();
    await prestamoB001(app);
    const res = await mantener(app, hora);
    expect(res.status).toBe(200);
    expect(res.body.prestamosExcedidos).toBe(esperados);
    expect(prestamoDe(db, 'B-001').excedido).toBe(marcado ? 1 : 0);
    expect(prestamoDe(db, 'B-001').estado).toBe('EN_CURSO');
    expect(estadoVeh(db, 'B-001')).toBe('EN_USO');
  }

  it('[US-39] CA1 [E2-R12] el mantenimiento a las 13:11 marca excedido el préstamo de B-001', async () => {
    await excedido('13:11', 1, true);
  });

  it('[US-39] CA2 [E2-R12] el mantenimiento a las 13:10 no marca excedido el préstamo de B-001', async () => {
    await excedido('13:10', 0, false);
  });

  it('[US-39] CA3 [E2-R12] el mantenimiento a las 13:10:01 marca excedido el préstamo de B-001', async () => {
    await excedido('13:10:01', 1, true);
  });

  it('[US-39] CA4 [E2-R12] un segundo mantenimiento a las 13:20 mantiene excedido=true', async () => {
    const { app, db } = nuevaApp();
    await prestamoB001(app);
    const primero = await mantener(app, '13:11');
    expect(primero.status).toBe(200);
    expect(prestamoDe(db, 'B-001').excedido).toBe(1);
    const res = await mantener(app, '13:20');
    expect(res.status).toBe(200);
    expect(res.body.prestamosExcedidos).toBe(0);
    expect(prestamoDe(db, 'B-001').excedido).toBe(1);
    expect(prestamoDe(db, 'B-001').estado).toBe('EN_CURSO');
    expect(estadoVeh(db, 'B-001')).toBe('EN_USO');
  });

  it('[US-39] CA5 [E2-R12] el mantenimiento a las 13:10:00 no marca excedido con exactamente 240 minutos', async () => {
    await excedido('13:10:00', 0, false);
  });
});
