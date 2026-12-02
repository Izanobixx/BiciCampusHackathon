// SUPUESTO-ARNÉS: nuevaApp(): { app, db } en src/arnes.ts; app = crearApp(db) sobre una base :memory: sembrada con sembrar(db); db es better-sqlite3 (db.prepare(sql).get()/all()).
// SUPUESTO-ARNÉS: tablas `estaciones` (columnas id, activa 0/1) y `vehiculos` (columnas id, estado, bateria); db.exec/prepare disponibles. Una base vacía se crea con nuevaApp() y se vacían las tablas, luego se llama a sembrar importado de src/db/seed.
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';
import { sembrar } from '../../src/db/seed';

describe('nucleo', () => {
  it('[NUCLEO-1] GET /api/salud responde 200', async () => {
    const { app } = nuevaApp();
    const res = await request(app).get('/api/salud');
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('ok');
  });
  it('[NUCLEO-2] un error responde con code y message', async () => {
    const { app } = nuevaApp();
    const res = await request(app).get('/api/ruta-inexistente');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
    expect(typeof res.body.message).toBe('string');
    expect(res.body.message.length).toBeGreaterThan(0);
  });
  it('[NUCLEO-3] X-Reloj llega al dominio', async () => {
    const { app } = nuevaApp();
    const res = await request(app)
      .get('/api/salud')
      .set('X-Reloj', '2026-12-01T09:10:00+01:00');
    expect(res.status).toBe(200);
    expect(res.body.ahora).toBe('2026-12-01T08:10:00.000Z');
  });
  it('[NUCLEO-4] la semilla carga 9 estaciones (8 activas), 80 vehículos y B-060 AVERIADO', () => {
    const { db } = nuevaApp();
    db.exec('DELETE FROM incidencias');
    db.exec('DELETE FROM prestamos');
    db.exec('DELETE FROM reservas');
    db.exec('DELETE FROM bonos');
    db.exec('DELETE FROM vehiculos');
    db.exec('DELETE FROM estaciones');
    db.exec('DELETE FROM usuarios');
    sembrar(db);
    const est = db.prepare('SELECT COUNT(*) AS n FROM estaciones').get() as { n: number };
    const act = db.prepare('SELECT COUNT(*) AS n FROM estaciones WHERE activa = 1').get() as { n: number };
    const veh = db.prepare('SELECT COUNT(*) AS n FROM vehiculos').get() as { n: number };
    const b60 = db.prepare("SELECT estado FROM vehiculos WHERE id = 'B-060'").get() as { estado: string };
    expect(est.n).toBe(9);
    expect(act.n).toBe(8);
    expect(veh.n).toBe(80);
    expect(b60.estado).toBe('AVERIADO');
  });
  it('[NUCLEO-5] P-018 tiene batería 19 y P-017 batería 20', () => {
    const { db } = nuevaApp();
    const p18 = db.prepare("SELECT bateria FROM vehiculos WHERE id = 'P-018'").get() as { bateria: number };
    const p17 = db.prepare("SELECT bateria FROM vehiculos WHERE id = 'P-017'").get() as { bateria: number };
    expect(p18.bateria).toBe(19);
    expect(p17.bateria).toBe(20);
  });
});
