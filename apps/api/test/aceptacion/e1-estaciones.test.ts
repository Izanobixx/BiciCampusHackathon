import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const get = (app: Parameters<typeof request>[0], url: string) =>
  request(app).get(url).set('X-Usuario', 'u1');

type Est = { id: string; bicisDisponibles: number; patinetesDisponibles: number; docksLibres: number; semaforo: string };
const porId = (res: { body: { estaciones: Est[] } }, id: string) => res.body.estaciones.find((e) => e.id === id);

describe('e1-estaciones', () => {
  it('[US-1] CA1 [E1-R1] u1 lista 8 estaciones y ST-09 no aparece', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(8);
    expect(res.body.estaciones.map((e: Est) => e.id)).not.toContain('ST-09');
    const st01 = porId(res, 'ST-01');
    expect(st01?.bicisDisponibles).toBe(10);
    expect(st01?.patinetesDisponibles).toBe(4);
    expect(st01?.docksLibres).toBe(2);
    expect(st01?.semaforo).toBe('NORMAL');
  });
  it('[US-1] CA2 [E1-R1] u1 consulta ST-09 inactiva y da NO_ENCONTRADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-09');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
  it('[US-1] CA3 [E1-R1] u1 consulta ST-99 inexistente y da NO_ENCONTRADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-99');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
  it('[US-1] CA4 [E1-R1] u1 ve la ficha de ST-01 con 14 vehículos', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.vehiculos.length).toBe(14);
    const ids = res.body.vehiculos.map((v: { id: string }) => v.id).sort();
    const esperados = [
      'B-001', 'B-002', 'B-003', 'B-004', 'B-005', 'B-006', 'B-007', 'B-008', 'B-009', 'B-010',
      'P-001', 'P-002', 'P-003', 'P-004',
    ];
    expect(ids).toEqual(esperados);
  });
  it('[US-1] CA5 [E1-R1] u1 no ve B-001 en la lista si su estación ST-09 está inactiva', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estacion_id='ST-09' WHERE id='B-001'").run();
    const res = await get(app, '/api/vehiculos');
    expect(res.status).toBe(200);
    expect(res.body.vehiculos.map((v: { id: string }) => v.id)).not.toContain('B-001');
    expect(res.body.total).toBe(79);
  });
  it('[US-1] CA6 [E1-R1] u1 busca vehículos de ST-09 inactiva y da NO_ENCONTRADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?estacionId=ST-09');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
  it('[US-1] CA7 [E1-R1] u1 lista 7 estaciones cuando ST-01 pasa a inactiva', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE estaciones SET activa=0 WHERE id='ST-01'").run();
    const res = await get(app, '/api/estaciones');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(7);
    const ids = res.body.estaciones.map((e: Est) => e.id);
    expect(ids).not.toContain('ST-01');
    expect(ids).not.toContain('ST-09');
  });
  it('[US-2] CA1 [E1-R2] u1 ve 2 docks libres en ST-01 en la semilla', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(2);
  });
  it('[US-2] CA2 [E1-R2] u1 ve 9 docks libres en ST-08 con B-060 AVERIADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-08');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(9);
    expect(res.body.bicisDisponibles).toBe(4);
    expect(res.body.patinetesDisponibles).toBe(2);
  });
  it('[US-2] CA3 [E1-R2] u1 ve 6 docks libres en ST-07 en la semilla', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-07');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(6);
  });
  it('[US-2] CA4 [E1-R2] u1 ve B-001 RESERVADO ocupando dock en ST-01', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='B-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(2);
    expect(res.body.bicisDisponibles).toBe(9);
  });
  it('[US-2] CA5 [E1-R2] u1 ve un dock liberado en ST-01 con B-001 EN_USO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE id='B-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(3);
    expect(res.body.bicisDisponibles).toBe(9);
  });
  it('[US-2] CA6 [E1-R2] u1 ve 0 docks libres en ST-01 con 16 vehículos', async () => {
    const { app, db } = nuevaApp();
    const ins = db.prepare(
      "INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', 'ST-01', 'DISPONIBLE', NULL)",
    );
    ins.run('B-901');
    ins.run('B-902');
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(0);
  });
  it('[US-2] CA7 [E1-R2] u1 ve 6 docks libres en ST-01 con los 4 patinetes EN_USO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE id IN ('P-001','P-002','P-003','P-004')").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(6);
    expect(res.body.patinetesDisponibles).toBe(0);
    expect(res.body.bicisDisponibles).toBe(10);
  });
  it('[US-3] CA1 [E1-R3] u1 ve ST-08 con B-060 AVERIADO sin contarla', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-08');
    expect(res.status).toBe(200);
    expect(res.body.bicisDisponibles).toBe(4);
    expect(res.body.patinetesDisponibles).toBe(2);
  });
  it('[US-3] CA2 [E1-R3] u1 ve P-018 con batería 19 contado en ST-07', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/estaciones/ST-07');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(1);
    expect(res.body.bicisDisponibles).toBe(5);
  });
  it('[US-3] CA3 [E1-R3] u1 ve P-001 RESERVADO sin contarlo en ST-01', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(3);
    expect(res.body.docksLibres).toBe(2);
  });
  it('[US-3] CA4 [E1-R3] u1 ve P-001 AVERIADO sin contarlo en ST-01', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='AVERIADO' WHERE id='P-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(3);
    expect(res.body.docksLibres).toBe(2);
  });
  it('[US-3] CA5 [E1-R3] u1 ve P-001 EN_USO sin contarlo y con un dock más libre', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE id='P-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(3);
    expect(res.body.docksLibres).toBe(3);
  });
});
