import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const rango = (pref: string, de: number, a: number): string[] => {
  const r: string[] = [];
  for (let i = de; i <= a; i++) r.push(`${pref}-${String(i).padStart(i < 100 ? 3 : 3, '0')}`);
  return r;
};
const bicis = (de: number, a: number) => rango('B', de, a);
const pats = (de: number, a: number) => rango('P', de, a);

async function buscar(app: any, query: string) {
  return request(app).get(`/api/vehiculos${query}`).set('X-Usuario', 'u1');
}
const ids = (res: any): string[] => (res.body.vehiculos ?? []).map((v: any) => v.id).sort();

describe('e1-busqueda', () => {
  it('[US-5] CA1 [E1-R5] u1 lista 80 vehículos incluido B-060 AVERIADO', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(80);
    const b60 = (res.body.vehiculos ?? []).find((v: any) => v.id === 'B-060');
    expect(b60?.estado).toBe('AVERIADO');
  });
  it('[US-5] CA2 [E1-R5] u1 filtra 60 bicis por tipo BICI', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=BICI');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(60);
    expect(ids(res)).toEqual(bicis(1, 60));
  });
  it('[US-5] CA3 [E1-R5] u1 filtra 20 patinetes por tipo PATINETE', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=PATINETE');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(20);
    expect(ids(res)).toEqual(pats(1, 20));
  });
  it('[US-5] CA4 [E1-R5] u1 filtra 6 vehículos de ST-07', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?estacionId=ST-07');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(6);
    expect(ids(res)).toEqual([...bicis(51, 55), 'P-018']);
  });
  it('[US-5] CA5 [E1-R5] u1 busca en ST-99 inexistente y da NO_ENCONTRADO', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?estacionId=ST-99');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
  it('[US-5] CA6 [E1-R5] u1 combina tipo, estación y batería 90 en ST-01', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=PATINETE&estacionId=ST-01&bateriaMin=90');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(ids(res)).toEqual(['P-001', 'P-002', 'P-003']);
  });
  it('[US-5] CA7 [E1-R5] u1 no encuentra patinetes con batería 20 en ST-07', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=PATINETE&estacionId=ST-07&bateriaMin=20');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.vehiculos).toEqual([]);
  });
  it('[US-6] CA1 [E1-R5] u1 excluye B-060 AVERIADO con soloDisponibles=true', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(79);
    expect(ids(res)).not.toContain('B-060');
  });
  it('[US-6] CA2 [E1-R5] u1 incluye B-060 AVERIADO con soloDisponibles=false', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?soloDisponibles=false');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(80);
    expect(ids(res)).toContain('B-060');
  });
  it('[US-6] CA3 [E1-R5] u1 excluye P-002 RESERVADO con soloDisponibles=true', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-002'").run();
    const res = await buscar(app, '?tipo=PATINETE&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(19);
    expect(ids(res)).not.toContain('P-002');
  });
  it('[US-6] CA4 [E1-R5] u1 incluye P-002 RESERVADO sin soloDisponibles', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-002'").run();
    const res = await buscar(app, '?tipo=PATINETE');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(20);
    expect(ids(res)).toContain('P-002');
  });
  it('[US-6] CA5 [E1-R5] u1 no ve P-001 EN_USO sin estación', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='EN_USO', estacion_id=NULL WHERE id='P-001'").run();
    const res = await buscar(app, '?tipo=PATINETE');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(19);
    expect(ids(res)).not.toContain('P-001');
  });
  it('[US-6] CA6 [E1-R5] u1 busca disponibles en ST-08 sin B-060 AVERIADO', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?estacionId=ST-08&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(6);
    expect(ids(res)).toEqual([...bicis(56, 59), 'P-019', 'P-020']);
  });
  it('[US-6] CA7 [E1-R5] u1 busca bicis disponibles en ST-08 sin B-060 AVERIADO', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=BICI&estacionId=ST-08&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(4);
    expect(ids(res)).toEqual(bicis(56, 59));
  });
  it('[US-6] CA8 [E1-R5] u1 excluye P-017 RESERVADO con batería 20 y soloDisponibles=true', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-017'").run();
    const res = await buscar(app, '?tipo=PATINETE&bateriaMin=20&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(16);
    expect(ids(res)).toEqual(pats(1, 16));
  });
  it('[US-7] CA1 [E1-R5] u1 filtra patinetes con batería 20 y obtiene 17', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=PATINETE&bateriaMin=20');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(17);
    expect(ids(res)).toEqual(pats(1, 17));
  });
  it('[US-7] CA2 [E1-R5] u1 filtra bicis con batería 50 y obtiene lista vacía', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=BICI&bateriaMin=50');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.vehiculos).toEqual([]);
  });
  it('[US-7] CA3 [E1-R5] u1 filtra con bateriaMin=19 y entra P-018', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=PATINETE&bateriaMin=19');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(18);
    expect(ids(res)).toEqual(pats(1, 18));
  });
  it('[US-7] CA4 [E1-R5] u1 filtra con bateriaMin=20 y entra P-017', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=PATINETE&bateriaMin=20');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(17);
    const p17 = (res.body.vehiculos ?? []).find((v: any) => v.id === 'P-017');
    expect(p17?.bateria).toBe(20);
  });
  it('[US-7] CA5 [E1-R5] u1 filtra con bateriaMin=21 y sale P-017', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?tipo=PATINETE&bateriaMin=21');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(16);
    expect(ids(res)).toEqual(pats(1, 16));
  });
  it('[US-7] CA6 [E1-R5] u1 filtra con bateriaMin=0 y solo salen patinetes', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?bateriaMin=0');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(20);
    expect(ids(res)).toEqual(pats(1, 20));
  });
  it('[US-7] CA7 [E1-R5] u1 filtra con bateriaMin=100 y solo sale P-001', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?bateriaMin=100');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(ids(res)).toEqual(['P-001']);
  });
  it('[US-7] CA8 [E1-R5] u1 filtra con bateriaMin=50 y salen 13 patinetes', async () => {
    const { app } = nuevaApp();
    const res = await buscar(app, '?bateriaMin=50');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(13);
    expect(ids(res)).toEqual(pats(1, 13));
  });
});
