import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

// 'YYYY-MM-DD HH:MM[:SS]' (hora de Madrid, CET en nov-dic) -> ISO con +01:00
const t = (s: string) => {
  const [d, h = ''] = s.split(' ');
  return `${d}T${h.length === 5 ? h + ':00' : h}+01:00`;
};

let contador = 0;

// Préstamo EN_CURSO del usuario sobre `veh`, iniciado en `inicio`; batería opcional.
function prestar(db: any, usuario: string, veh: string, inicio: string, bateria?: number): number {
  const origen = (db.prepare('SELECT estacion_id FROM vehiculos WHERE id = ?').get(veh) as any)?.estacion_id;
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(veh);
  if (bateria !== undefined) db.prepare('UPDATE vehiculos SET bateria = ? WHERE id = ?').run(bateria, veh);
  const r = db
    .prepare("INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES (?, ?, ?, ?, ?, 'EN_CURSO')")
    .run(`BC-CR1R-${++contador}`, usuario, veh, origen ?? 'ST-01', t(inicio));
  return Number(r.lastInsertRowid);
}

// Préstamo FINALIZADO previo con `fin` dado.
function finalizado(db: any, usuario: string, fin: string, importe = 0, recargo = 0) {
  db.prepare(
    `INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado, importe_cent, recargo_cent)
     VALUES (?, ?, 'B-003', 'ST-01', 'ST-01', ?, ?, 'FINALIZADO', ?, ?)`,
  ).run(`BC-CR1R-${++contador}`, usuario, t(fin), t(fin), importe, recargo);
}

const filaVeh = (db: any, id: string) => db.prepare('SELECT estado, estacion_id, zona_id FROM vehiculos WHERE id = ?').get(id) as any;

const devolver = (app: any, id: number, usuario: string, ahora: string, cuerpo: object) =>
  request(app).post(`/api/prestamos/${id}/devolver`).set('X-Reloj', t(ahora)).set('X-Usuario', usuario).send(cuerpo);

const reportar = (app: any, veh: string, usuario: string, cuerpo: object) =>
  request(app).post(`/api/vehiculos/${veh}/incidencias`).set('X-Reloj', t('2026-12-01 09:45')).set('X-Usuario', usuario).send(cuerpo);

// Prepara, devuelve y exige 200.
async function cobrar(o: {
  usuario?: string;
  veh: string;
  inicio: string;
  ahora: string;
  destino: object;
  bateria?: number;
  prepara?: (db: any) => void;
}) {
  const { app, db } = nuevaApp();
  const usuario = o.usuario ?? 'u1';
  o.prepara?.(db);
  const id = prestar(db, usuario, o.veh, o.inicio, o.bateria);
  const res = await devolver(app, id, usuario, o.ahora, o.destino);
  expect(res.status).toBe(200);
  return { res, db, app, id };
}

function esperaCobro(res: any, e: { min?: number; imp: number; rec: number; bono?: string | null; tot?: number }) {
  const p = res.body.prestamo;
  if (e.min !== undefined) expect(p.minutos).toBe(e.min);
  expect(p.importeCent).toBe(e.imp);
  expect(p.recargoCent).toBe(e.rec);
  if (e.bono !== undefined) expect(p.bonoAplicado).toBe(e.bono);
  if (e.tot !== undefined) expect(p.totalCent).toBe(e.tot);
}

const Z01 = { zonaId: 'Z-01' };
const Z03 = { zonaId: 'Z-03' };
const ST05 = { estacionId: 'ST-05' };
const DIA10 = { inicio: '2026-12-01 09:40', ahora: '2026-12-01 09:50' };
const EST10 = { inicio: '2026-12-01 10:50', ahora: '2026-12-01 11:00' };

describe('cr1-recargo-libre', () => {
  it('[US-135] CA1 [CR1-C5] u1 devuelve P-017 en Z-01 tras 10 min y paga 300', async () => {
    const { res } = await cobrar({ veh: 'P-017', ...DIA10, destino: Z01, bateria: 20 });
    esperaCobro(res, { min: 10, imp: 200, rec: 100, tot: 300 });
    expect(res.body.vehiculo.bateria).toBe(17);
  });
  it('[US-135] CA2 [CR1-C5] u2 con BONO_PLUS devuelve P-004 en Z-03 y paga 200', async () => {
    const { res, db } = await cobrar({ usuario: 'u2', veh: 'P-004', ...DIA10, destino: Z03, bateria: 88 });
    esperaCobro(res, { min: 10, imp: 100, rec: 100, bono: 'PLUS', tot: 200 });
    expect(res.body.vehiculo.bateria).toBe(85);
    expect(filaVeh(db, 'P-004').estado).toBe('FUERA_DE_ESTACION');
  });
  it('[US-135] CA3 [CR1-C5] u1 con incidencia LEVE propia paga el recargo libre', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-017', DIA10.inicio, 20);
    const inc = await reportar(app, 'P-017', 'u1', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(inc.status).toBe(201);
    const res = await devolver(app, id, 'u1', DIA10.ahora, Z01);
    expect(res.status).toBe(200);
    esperaCobro(res, { imp: 200, rec: 100, tot: 300 });
    expect(filaVeh(db, 'P-017').estado).toBe('FUERA_DE_ESTACION');
  });
  it('[US-135] CA6 [CR1-C5] u1 excedido en devolución libre paga recargo 600 y total 1200', async () => {
    const { res } = await cobrar({ veh: 'P-017', inicio: '2026-12-01 09:10', ahora: '2026-12-01 13:30', destino: Z01, bateria: 100 });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { imp: 600, rec: 600, tot: 1200 });
  });
  it('[US-135] CA5 [CR1-C5] u1 con GRAVE propia no paga ni recargo libre', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-017', DIA10.inicio, 20);
    const inc = await reportar(app, 'P-017', 'u1', { tipo: 'FRENOS', descripcion: 'Frenos sin respuesta' });
    expect(inc.status).toBe(201);
    const res = await devolver(app, id, 'u1', DIA10.ahora, Z01);
    expect(res.status).toBe(200);
    esperaCobro(res, { imp: 0, rec: 0, tot: 0 });
    const v = filaVeh(db, 'P-017');
    expect(v.estado).toBe('AVERIADO');
    expect(v.zona_id).toBe('Z-01');
    expect(v.estacion_id).toBe(null);
  });
  it('[US-135] CA4 [CR1-C4] u1 con GRAVE de u2 sobre P-017 paga 300 y P-017 queda AVERIADO', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-017', DIA10.inicio, 20);
    const inc = await reportar(app, 'P-017', 'u2', { tipo: 'FRENOS', descripcion: 'Frenos sin respuesta' });
    expect(inc.status).toBe(201);
    const res = await devolver(app, id, 'u1', DIA10.ahora, Z01);
    expect(res.status).toBe(200);
    esperaCobro(res, { imp: 200, rec: 100, tot: 300 });
    const v = filaVeh(db, 'P-017');
    expect(v.estado).toBe('AVERIADO');
    expect(v.zona_id).toBe('Z-01');
    expect(v.estacion_id).toBe(null);
  });
  it('[US-136] CA1 [CR1-C5] u1 con 5,00 € pagados hoy paga 100 de tarifa y 100 de recargo', async () => {
    const { res } = await cobrar({
      veh: 'P-017', ...DIA10, destino: Z01, bateria: 20,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 500),
    });
    esperaCobro(res, { imp: 100, rec: 100, tot: 200 });
  });
  it('[US-136] CA2 [CR1-C5] u1 con 5,00 € de tarifa y 1,00 € de recargo previo paga 100 y 100', async () => {
    const { res } = await cobrar({
      veh: 'P-017', ...DIA10, destino: Z01, bateria: 20,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 500, 100),
    });
    esperaCobro(res, { imp: 100, rec: 100 });
  });
  it('[US-136] CA3 [CR1-C5] u1 con 4,00 € pagados hoy alcanza el tope justo', async () => {
    const { res } = await cobrar({
      veh: 'P-017', ...DIA10, destino: Z01, bateria: 20,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 400),
    });
    esperaCobro(res, { imp: 200, rec: 100 });
  });
  it('[US-136] CA4 [CR1-C5] u1 con 6,00 € pagados hoy paga 0 de tarifa y 100 de recargo', async () => {
    const { res } = await cobrar({
      veh: 'P-017', ...DIA10, destino: Z01, bateria: 20,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 600),
    });
    esperaCobro(res, { imp: 0, rec: 100 });
  });
  it('[US-136] CA5 [CR1-C5] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-004', ...DIA10, destino: Z03, bateria: 88,
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 550),
    });
    esperaCobro(res, { min: 10, imp: 50, rec: 100, bono: 'PLUS', tot: 150 });
  });
  it('[US-44] CA1 [E3-R3] u1 con 500 pagados hoy paga solo 100 de una tarifa de 200', async () => {
    const { res } = await cobrar({
      veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 500),
    });
    esperaCobro(res, { imp: 100, rec: 0, bono: null, tot: 100 });
  });
  it('[US-44] CA2 [E3-R3] u1 con 400 pagados hoy paga 200 y alcanza el tope justo', async () => {
    const { res } = await cobrar({
      veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 400),
    });
    esperaCobro(res, { imp: 200, rec: 0, bono: null, tot: 200 });
  });
  it('[US-44] CA3 [E3-R3] u1 con el tope superado paga 0', async () => {
    const { res } = await cobrar({
      veh: 'B-001', inicio: '2026-12-01 09:14', ahora: '2026-12-01 10:00', destino: ST05,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 08:00', 600),
    });
    esperaCobro(res, { imp: 0, rec: 0, bono: null, tot: 0 });
  });
  it('[US-44] CA4 [E3-R3] el tope de u1 no afecta a u2', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 600),
    });
    esperaCobro(res, { imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-44] CA5 [E3-R3] el día del tope es el de la devolución', async () => {
    const { res } = await cobrar({
      veh: 'B-001', inicio: '2026-11-30 21:50', ahora: '2026-12-01 00:10', destino: ST05,
      prepara: (db) => finalizado(db, 'u1', '2026-11-30 20:00', 600),
    });
    esperaCobro(res, { min: 140, imp: 400, rec: 0, bono: null, tot: 400 });
  });
  it('[US-44] CA6 [E3-R3] u1 con 5,00 € pagados hoy alcanza el tope y paga 100 más 100 de recargo', async () => {
    const { res } = await cobrar({
      veh: 'P-017', ...DIA10, destino: Z01, bateria: 20,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 500),
    });
    esperaCobro(res, { imp: 100, rec: 100 });
  });
  it('[US-44] CA7 [E3-R3] u1 con 6,00 € y recargo previo paga 0 de tarifa y 100 de recargo', async () => {
    const { res } = await cobrar({
      veh: 'P-017', ...DIA10, destino: Z01, bateria: 20,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 600, 100),
    });
    esperaCobro(res, { imp: 0, rec: 100 });
  });
  it('[US-45] CA1 [E3-R3] u2 con BONO_PLUS y 550 pagados paga 50 (no 25)', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 550),
    });
    esperaCobro(res, { min: 10, imp: 50, rec: 0, bono: 'PLUS', tot: 50 });
  });
  it('[US-45] CA2 [E3-R3] u2 con BONO_PLUS y 500 pagados paga 100 hasta el tope justo', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 500),
    });
    esperaCobro(res, { min: 10, imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-45] CA3 [E3-R3] u2 con BONO_PLUS y el tope alcanzado paga 0', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 600),
    });
    esperaCobro(res, { min: 10, imp: 0, rec: 0, bono: 'PLUS', tot: 0 });
  });
  it('[US-45] CA4 [E3-R3] u2 con BONO_PLUS redondea 108 y el tope deja 50', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-003', inicio: '2026-12-01 10:49', ahora: '2026-12-01 11:00', destino: ST05,
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 550),
    });
    esperaCobro(res, { min: 11, imp: 50, rec: 0, bono: 'PLUS', tot: 50 });
  });
  it('[US-45] CA5 [E3-R3] u1 con BONO_BASICO y 580 pagados paga 20', async () => {
    const { res } = await cobrar({
      veh: 'B-001', inicio: '2026-12-01 08:30', ahora: '2026-12-01 10:00', destino: ST05,
      prepara: (db) => {
        db.prepare('INSERT INTO bonos (usuario_id, tipo, inicio, fin) VALUES (?, ?, ?, ?)').run('u1', 'BASICO', '2026-12-01', '2026-12-30');
        finalizado(db, 'u1', '2026-12-01 08:00', 580);
      },
    });
    esperaCobro(res, { min: 90, imp: 20, rec: 0, bono: 'BASICO', tot: 20 });
  });
  it('[US-45] CA6 [E3-R3] u2 con BONO_PLUS a 300 min limita a 600 y suma recargo 500', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'B-001', inicio: '2026-12-01 08:00', ahora: '2026-12-01 13:00', destino: ST05,
    });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 300, imp: 600, rec: 500, bono: 'PLUS', tot: 1100 });
  });
  it('[US-45] CA7 [E3-R3] el recargo de 500 ya pagado no cuenta para el tope', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 400, 500),
    });
    esperaCobro(res, { min: 10, imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-45] CA8 [E3-R3] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo', async () => {
    const { res } = await cobrar({
      usuario: 'u2', veh: 'P-004', ...DIA10, destino: Z03, bateria: 88,
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 550),
    });
    esperaCobro(res, { imp: 50, rec: 100 });
  });
  it('[US-46] CA1 [E3-R4] u1 a 260 min paga 600 más recargo 500', async () => {
    const { res } = await cobrar({ veh: 'B-001', inicio: '2026-12-01 09:10', ahora: '2026-12-01 13:30', destino: ST05 });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 260, imp: 600, rec: 500, bono: null, tot: 1100 });
  });
  it('[US-46] CA2 [E3-R4] u1 a 240 min 01 s paga recargo', async () => {
    const { res } = await cobrar({ veh: 'B-001', inicio: '2026-12-01 09:00:00', ahora: '2026-12-01 13:00:01', destino: ST05 });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 241, imp: 600, rec: 500, bono: null, tot: 1100 });
  });
  it('[US-46] CA3 [E3-R4] u1 a exactamente 240 min no paga recargo', async () => {
    const { res } = await cobrar({ veh: 'B-001', inicio: '2026-12-01 09:00', ahora: '2026-12-01 13:00', destino: ST05 });
    expect(res.body.prestamo.excedido).toBe(false);
    esperaCobro(res, { min: 240, imp: 600, rec: 0, bono: null, tot: 600 });
  });
  it('[US-46] CA4 [E3-R4] u1 con tope alcanzado paga solo el recargo', async () => {
    const { res } = await cobrar({
      veh: 'B-001', inicio: '2026-12-01 09:00', ahora: '2026-12-01 13:01', destino: ST05,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 08:00', 600),
    });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 241, imp: 0, rec: 500, bono: null, tot: 500 });
  });
  it('[US-46] CA5 [E3-R4] un recargo ya pagado no reduce el siguiente importe', async () => {
    const { res } = await cobrar({
      veh: 'P-003', ...EST10, destino: ST05,
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 100, 500),
    });
    esperaCobro(res, { imp: 200, rec: 0, bono: null, tot: 200 });
  });
  it('[US-46] CA6 [E3-R4] u1 excedido devuelve P-017 en Z-01 y paga recargo 600', async () => {
    const { res } = await cobrar({ veh: 'P-017', inicio: '2026-12-01 09:10', ahora: '2026-12-01 13:30', destino: Z01, bateria: 100 });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { imp: 600, rec: 600, tot: 1200 });
  });
  it('[US-46] CA7 [E3-R4] u1 excedido devuelve B-001 en ST-05 y paga recargo 500', async () => {
    const { res } = await cobrar({ veh: 'B-001', inicio: '2026-12-01 09:10', ahora: '2026-12-01 13:30', destino: ST05 });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { imp: 600, rec: 500, tot: 1100 });
  });
  it('[US-46] CA8 [E3-R4] u1 excedido devuelve P-017 en ST-06 sin recargo libre', async () => {
    const { res } = await cobrar({
      veh: 'P-017', inicio: '2026-12-01 09:10', ahora: '2026-12-01 13:30', destino: { estacionId: 'ST-06' }, bateria: 100,
    });
    expect(res.body.prestamo.excedido).toBe(true);
    expect(res.body.prestamo.recargoCent).toBe(500);
  });
});
