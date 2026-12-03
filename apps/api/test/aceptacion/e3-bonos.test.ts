import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const R_10 = '2026-12-01T10:00:00+01:00';

const contratar = (app: any, usuario: string, cuerpo: any, reloj = R_10) =>
  request(app).post(`/api/usuarios/${usuario}/bonos`).set('X-Reloj', reloj).set('X-Usuario', usuario).send(cuerpo);

const bonosDe = (db: any, usuario: string) =>
  db.prepare('SELECT tipo, inicio, fin FROM bonos WHERE usuario_id = ? ORDER BY inicio').all(usuario) as {
    tipo: string;
    inicio: string;
    fin: string;
  }[];

const esperaCreado = (res: any, tipo: string, desde: string, hasta: string) => {
  expect(res.status).toBe(201);
  expect(res.body.bono.tipo).toBe(tipo);
  expect(res.body.bono.desde).toBe(desde);
  expect(res.body.bono.hasta).toBe(hasta);
};

const esperaError = (res: any, status: number, code: string) => {
  expect(res.status).toBe(status);
  expect(res.body.code).toBe(code);
};

const esperaSinBono = (db: any, usuario: string) => {
  expect(bonosDe(db, usuario)).toEqual([]);
};

const esperaPlusSemilla = (db: any) => {
  const b = bonosDe(db, 'u2');
  expect(b.length).toBe(1);
  expect(b[0]!.tipo).toContain('PLUS');
  expect(b[0]!.inicio).toBe('2026-11-15');
  expect(b[0]!.fin).toBe('2026-12-14');
};

describe('e3-bonos', () => {
  it('[US-50] CA1 [E3-R6] u1 contrata PLUS desde 2026-12-01', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' });
    esperaCreado(res, 'PLUS', '2026-12-01', '2026-12-30');
  });
  it('[US-50] CA2 [E3-R6] u1 contrata PLUS desde 2026-12-02', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-02' });
    esperaCreado(res, 'PLUS', '2026-12-02', '2026-12-31');
  });
  it('[US-50] CA3 [E3-R6] u1 contrata PLUS desde 2026-12-15 y acaba en 2027', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-15' });
    esperaCreado(res, 'PLUS', '2026-12-15', '2027-01-13');
  });
  it('[US-50] CA4 [E3-R6] u1 no puede contratar con desde anterior a hoy', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-11-30' });
    esperaError(res, 422, 'FECHA_NO_PERMITIDA');
    esperaSinBono(db, 'u1');
  });
  it('[US-50] CA5 [E3-R6] u1 contrata con desde igual a hoy a las 23:59', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' }, '2026-12-01T23:59:00+01:00');
    esperaCreado(res, 'PLUS', '2026-12-01', '2026-12-30');
  });
  it('[US-50] CA6 [E3-R6] u1 contrata con desde igual a hoy a las 00:00', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' }, '2026-12-01T00:00:00+01:00');
    esperaCreado(res, 'PLUS', '2026-12-01', '2026-12-30');
  });
  it('[US-50] CA7 [E3-R6] u1 no puede contratar con desde de ayer tras el cambio de día', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-12-01' }, '2026-12-02T00:00:00+01:00');
    esperaError(res, 422, 'FECHA_NO_PERMITIDA');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA1 [E3-R6] u1 no contrata con tipo BONO_PLUS', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'BONO_PLUS', desde: '2026-12-01' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA2 [E3-R6] u1 no contrata con tipo ANUAL', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'ANUAL', desde: '2026-12-01' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA3 [E3-R6] u1 no contrata sin tipo', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { desde: '2026-12-01' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA4 [E3-R6] u1 no contrata sin desde', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA5 [E3-R6] u1 no contrata con fecha 01/12/2026', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '01/12/2026' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA6 [E3-R6] u1 no contrata con fecha inexistente 2026-02-30', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { tipo: 'PLUS', desde: '2026-02-30' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA7 [E3-R6] gana PARAMETRO_INVALIDO sobre FECHA_NO_PERMITIDA', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u1', { desde: '2026-11-30' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaSinBono(db, 'u1');
  });
  it('[US-51] CA8 [E3-R6] gana PARAMETRO_INVALIDO sobre solape y fecha pasada', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'ANUAL', desde: '2026-11-30' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaPlusSemilla(db);
  });
  it('[US-52] CA1 [E3-R7] u2 no contrata BASICO desde 2026-12-10 con PLUS vigente', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'BASICO', desde: '2026-12-10' });
    esperaError(res, 409, 'BONO_YA_ACTIVO');
    esperaPlusSemilla(db);
  });
  it('[US-52] CA2 [E3-R7] u2 no contrata BASICO desde el último día del bono vigente', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'BASICO', desde: '2026-12-14' });
    esperaError(res, 409, 'BONO_YA_ACTIVO');
    esperaPlusSemilla(db);
  });
  it('[US-52] CA3 [E3-R7] u2 contrata BASICO desde el día siguiente al fin del bono', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'BASICO', desde: '2026-12-15' });
    esperaCreado(res, 'BASICO', '2026-12-15', '2027-01-13');
  });
  it('[US-52] CA4 [E3-R7] u3 contrata PLUS con el BONO_BASICO caducado', async () => {
    const { app } = nuevaApp();
    const res = await contratar(app, 'u3', { tipo: 'PLUS', desde: '2026-12-01' });
    esperaCreado(res, 'PLUS', '2026-12-01', '2026-12-30');
  });
  it('[US-52] CA5 [E3-R7] u1 no contrata si su periodo solapa con un bono futuro', async () => {
    const { app, db } = nuevaApp();
    db.prepare("INSERT INTO bonos (usuario_id, tipo, inicio, fin) VALUES ('u1','PLUS','2026-12-20','2027-01-18')").run();
    const res = await contratar(app, 'u1', { tipo: 'BASICO', desde: '2026-12-01' });
    esperaError(res, 409, 'BONO_YA_ACTIVO');
    const b = bonosDe(db, 'u1');
    expect(b.length).toBe(1);
    expect(b[0]!.tipo).toContain('PLUS');
    expect(b[0]!.inicio).toBe('2026-12-20');
    expect(b[0]!.fin).toBe('2027-01-18');
  });
  it('[US-52] CA6 [E3-R7] gana FECHA_NO_PERMITIDA sobre BONO_YA_ACTIVO', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'BASICO', desde: '2026-11-30' });
    esperaError(res, 422, 'FECHA_NO_PERMITIDA');
    esperaPlusSemilla(db);
  });
  it('[US-52] CA7 [E3-R7] gana PARAMETRO_INVALIDO sobre BONO_YA_ACTIVO', async () => {
    const { app, db } = nuevaApp();
    const res = await contratar(app, 'u2', { tipo: 'ANUAL', desde: '2026-12-10' });
    esperaError(res, 422, 'PARAMETRO_INVALIDO');
    esperaPlusSemilla(db);
  });
});
