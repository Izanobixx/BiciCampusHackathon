import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const rango = (p: string, a: number, b: number): string[] =>
  Array.from({ length: b - a + 1 }, (_, i) => `${p}-${String(a + i).padStart(3, '0')}`);

const idsDe = (lista: any[]): string[] => (lista ?? []).map((x: any) => x.id);

async function get(url: string) {
  const { app } = nuevaApp();
  return request(app).get(url).set('X-Usuario', 'u1');
}

async function esperaInvalido(url: string) {
  const res = await get(url);
  expect(res.status).toBe(422);
  expect(res.body.code).toBe('PARAMETRO_INVALIDO');
}

describe('e1-contrato', () => {
  it('[US-8] CA1 [E1-R5] u1 usa bateriaMin=101 y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?bateriaMin=101');
  });
  it('[US-8] CA2 [E1-R5] u1 usa bateriaMin=-1 y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?bateriaMin=-1');
  });
  it('[US-8] CA3 [E1-R5] u1 usa bateriaMin=abc y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?bateriaMin=abc');
  });
  it('[US-8] CA4 [E1-R5] u1 usa bateriaMin=50.5 y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?bateriaMin=50.5');
  });
  it('[US-8] CA5 [E1-R5] u1 usa tipo=DRON y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?tipo=DRON');
  });
  it('[US-8] CA6 [E1-R5] u1 usa soloDisponibles=si y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?soloDisponibles=si');
  });
  it('[US-8] CA7 [E1-R5] u1 usa tipo=DRON con ST-99 y gana PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?tipo=DRON&estacionId=ST-99');
  });
  it('[US-9] CA1 [E1-R5] u1 usa tipo=bici en minúsculas y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?tipo=bici');
  });
  it('[US-9] CA2 [E1-R5] u1 usa bateriaMin vacío y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?bateriaMin=');
  });
  it('[US-9] CA3 [E1-R5] u1 usa estacionId vacío y da PARAMETRO_INVALIDO', async () => {
    await esperaInvalido('/api/vehiculos?estacionId=');
  });
  it('[US-12] CA1 [E1-R7] u1 ve las estaciones ordenadas por nombre con Acceso Camino de Vera primero', async () => {
    const res = await get('/api/estaciones');
    expect(res.status).toBe(200);
    expect(idsDe(res.body.estaciones)).toEqual([
      'ST-08', 'ST-01', 'ST-06', 'ST-02', 'ST-07', 'ST-05', 'ST-04', 'ST-03',
    ]);
  });
  it('[US-12] CA2 [E1-R7] u1 ve los vehículos de B-001 a B-060 y después P-001 a P-020', async () => {
    const res = await get('/api/vehiculos');
    expect(res.status).toBe(200);
    expect(idsDe(res.body.vehiculos)).toEqual([...rango('B', 1, 60), ...rango('P', 1, 20)]);
  });
  it('[US-12] CA3 [E1-R7] u1 ve los vehículos de la ficha de ST-01 en orden', async () => {
    const res = await get('/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(idsDe(res.body.vehiculos)).toEqual([...rango('B', 1, 10), ...rango('P', 1, 4)]);
  });
  it('[US-12] CA4 [E1-R7] u1 ve los vehículos de ST-07 en orden', async () => {
    const res = await get('/api/vehiculos?estacionId=ST-07');
    expect(res.status).toBe(200);
    expect(idsDe(res.body.vehiculos)).toEqual(['B-051', 'B-052', 'B-053', 'B-054', 'B-055', 'P-018']);
  });
  it('[US-12] CA5 [E1-R7] u1 ve ST-01 antes que ST-10 con el mismo nombre Ágora', async () => {
    const { app, db } = nuevaApp();
    db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES ('ST-10','Ágora',16,1)").run();
    const res = await request(app).get('/api/estaciones').set('X-Usuario', 'u1');
    expect(res.status).toBe(200);
    const ids = idsDe(res.body.estaciones);
    expect(ids.indexOf('ST-10')).toBeGreaterThan(-1);
    expect(ids.indexOf('ST-01')).toBeLessThan(ids.indexOf('ST-10'));
    expect(ids.slice(0, 3)).toEqual(['ST-08', 'ST-01', 'ST-10']);
  });
  it('[US-12] CA6 [E1-R7] u1 ve los patinetes filtrados de P-001 a P-017 en orden', async () => {
    const res = await get('/api/vehiculos?tipo=PATINETE&bateriaMin=20');
    expect(res.status).toBe(200);
    expect(idsDe(res.body.vehiculos)).toEqual(rango('P', 1, 17));
  });
});
