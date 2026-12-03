import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type V = { id: string; reservable: boolean; bateriaBaja: boolean };

function get(app: Parameters<typeof request>[0], url: string) {
  return request(app).get(url).set('X-Usuario', 'u1');
}

function porId(vehiculos: V[], id: string): V | undefined {
  return vehiculos.find((v) => v.id === id);
}

describe('e1-derivados', () => {
  it('[US-4] CA1 [E1-R4] u1 ve ST-01 NORMAL en la semilla', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.semaforo).toBe('NORMAL');
  });

  it('[US-4] CA2 [E1-R4] u1 ve ST-05 VACIA con sus 8 vehículos EN_USO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE estacion_id='ST-05'").run();
    const res = await get(app, '/api/estaciones/ST-05');
    expect(res.status).toBe(200);
    expect(res.body.semaforo).toBe('VACIA');
    expect(res.body.docksLibres).toBe(12);
    expect(res.body.bicisDisponibles).toBe(0);
    expect(res.body.patinetesDisponibles).toBe(0);
  });

  it('[US-4] CA3 [E1-R4] u1 ve ST-07 VACIA sin vehículos DISPONIBLES', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='AVERIADO' WHERE id IN ('B-051','B-052','B-053','B-054','B-055')").run();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-018'").run();
    const res = await get(app, '/api/estaciones/ST-07');
    expect(res.status).toBe(200);
    expect(res.body.semaforo).toBe('VACIA');
    expect(res.body.docksLibres).toBe(6);
  });

  it('[US-4] CA4 [E1-R4] u1 ve ST-07 NORMAL con una sola bici DISPONIBLE', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE id IN ('B-052','B-053','B-054','B-055','P-018')").run();
    const res = await get(app, '/api/estaciones/ST-07');
    expect(res.status).toBe(200);
    expect(res.body.semaforo).toBe('NORMAL');
    expect(res.body.bicisDisponibles).toBe(1);
    expect(res.body.patinetesDisponibles).toBe(0);
    expect(res.body.docksLibres).toBe(11);
  });

  it('[US-4] CA5 [E1-R4] u1 ve ST-01 LLENA con 16 vehículos presentes', async () => {
    const { app, db } = nuevaApp();
    const ins = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', 'ST-01', 'DISPONIBLE', NULL)");
    ins.run('B-901');
    ins.run('B-902');
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.semaforo).toBe('LLENA');
    expect(res.body.docksLibres).toBe(0);
  });

  it('[US-4] CA6 [E1-R4] u1 ve ST-01 NORMAL con 15 vehículos y 1 dock libre', async () => {
    const { app, db } = nuevaApp();
    db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES ('B-901', 'BICI', 'ST-01', 'DISPONIBLE', NULL)").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.semaforo).toBe('NORMAL');
    expect(res.body.docksLibres).toBe(1);
  });

  it('[US-4] CA7 [E1-R4] u1 ve ST-08 LLENA sin vehículos DISPONIBLES', async () => {
    const { app, db } = nuevaApp();
    const ins = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', 'ST-08', 'AVERIADO', NULL)");
    for (let i = 1; i <= 9; i++) ins.run('B-90' + i);
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id IN ('B-056','B-057','B-058','B-059','P-019','P-020')").run();
    const res = await get(app, '/api/estaciones/ST-08');
    expect(res.status).toBe(200);
    expect(res.body.semaforo).toBe('LLENA');
    expect(res.body.docksLibres).toBe(0);
    expect(res.body.bicisDisponibles).toBe(0);
    expect(res.body.patinetesDisponibles).toBe(0);
  });

  it('[US-10] CA1 [E1-R6] u1 ve P-018 con batería 19 no reservable y con bateriaBaja', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-07');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-018');
    expect(v?.id).toBe('P-018');
    expect(v?.reservable).toBe(false);
    expect(v?.bateriaBaja).toBe(true);
  });

  it('[US-10] CA2 [E1-R6] u1 ve P-017 con batería 20 reservable en el límite', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-06');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-017');
    expect(v?.reservable).toBe(true);
    expect(v?.bateriaBaja).toBe(false);
  });

  it('[US-10] CA3 [E1-R6] u1 ve P-016 con batería 40 reservable', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-06');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-016');
    expect(v?.reservable).toBe(true);
    expect(v?.bateriaBaja).toBe(false);
  });

  it('[US-10] CA4 [E1-R6] u1 ve P-019 y P-020 con batería baja en la ficha de ST-08', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-08');
    expect(res.status).toBe(200);
    const a = porId(res.body.vehiculos, 'P-019');
    const b = porId(res.body.vehiculos, 'P-020');
    expect(a?.reservable).toBe(false);
    expect(a?.bateriaBaja).toBe(true);
    expect(b?.reservable).toBe(false);
    expect(b?.bateriaBaja).toBe(true);
  });

  it('[US-10] CA5 [E1-R6] u1 ve P-018, P-019 y P-020 con batería baja al filtrar bateriaMin=0', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?bateriaMin=0');
    expect(res.status).toBe(200);
    for (const id of ['P-018', 'P-019', 'P-020']) {
      const v = porId(res.body.vehiculos, id);
      expect(v?.id, id + ' presente').toBe(id);
      expect(v?.reservable, id + ' reservable').toBe(false);
      expect(v?.bateriaBaja, id + ' bateriaBaja').toBe(true);
    }
  });

  it('[US-11] CA1 [E1-R6] u1 ve B-001 DISPONIBLE reservable sin batería baja', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=BICI');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'B-001');
    expect(v?.reservable).toBe(true);
    expect(v?.bateriaBaja).toBe(false);
  });

  it('[US-11] CA2 [E1-R6] u1 ve B-060 AVERIADO no reservable', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=BICI');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'B-060');
    expect(v?.reservable).toBe(false);
    expect(v?.bateriaBaja).toBe(false);
  });

  it('[US-11] CA3 [E1-R6] u1 ve P-001 RESERVADO con batería 100 no reservable', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-001'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-001');
    expect(v?.reservable).toBe(false);
    expect(v?.bateriaBaja).toBe(false);
  });

  it('[US-11] CA4 [E1-R6] u1 ve P-018 AVERIADO con batería 19 no reservable y con bateriaBaja', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='AVERIADO' WHERE id='P-018'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-07');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-018');
    expect(v?.reservable).toBe(false);
    expect(v?.bateriaBaja).toBe(true);
  });

  it('[US-11] CA5 [E1-R6] u1 ve P-018 RESERVADO con batería 19 no reservable y con bateriaBaja', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-018'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-07');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-018');
    expect(v?.reservable).toBe(false);
    expect(v?.bateriaBaja).toBe(true);
  });

  it('[US-11] CA6 [E1-R6] u1 ve P-018 reservable tras resolver incidencia BATERIA', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET bateria=100, estado='DISPONIBLE' WHERE id='P-018'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-07');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-018');
    expect(v?.reservable).toBe(true);
    expect(v?.bateriaBaja).toBe(false);
  });

  it('[US-11] CA7 [E1-R6] u1 ve P-017 no reservable tras devolverse con batería 19', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET bateria=19, estado='DISPONIBLE' WHERE id='P-017'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-06');
    expect(res.status).toBe(200);
    const v = porId(res.body.vehiculos, 'P-017');
    expect(v?.reservable).toBe(false);
    expect(v?.bateriaBaja).toBe(true);
  });
});
