import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

// 'YYYY-MM-DD HH:MM[:SS]' (hora de Madrid, CET en nov-dic) -> ISO con +01:00
const t = (s: string) => {
  const [d, h = ''] = s.split(' ');
  return `${d}T${h.length === 5 ? h + ':00' : h}+01:00`;
};
const ms = (s: string | undefined) => Date.parse(s as string);

const estadoVeh = (db: any, id: string) => (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as any)?.estado;
const prestamoBd = (db: any, id: number) => db.prepare('SELECT estado, excedido, importe_cent, recargo_cent FROM prestamos WHERE id = ?').get(id) as any;

let contador = 0;

// Préstamo EN_CURSO del usuario sobre `veh`, iniciado en `inicio`.
function prestar(db: any, usuario: string, veh: string, inicio: string): number {
  const origen = (db.prepare('SELECT estacion_id FROM vehiculos WHERE id = ?').get(veh) as any)?.estacion_id;
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(veh);
  const r = db
    .prepare("INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES (?, ?, ?, ?, ?, 'EN_CURSO')")
    .run(`BC-E3-${++contador}`, usuario, veh, origen ?? 'ST-01', t(inicio));
  return Number(r.lastInsertRowid);
}

// Préstamo FINALIZADO previo (cargos o excesos) con `fin` dado.
function finalizado(db: any, usuario: string, fin: string, importe = 0, recargo = 0, excedido = 0) {
  db.prepare(
    `INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado, excedido, importe_cent, recargo_cent)
     VALUES (?, ?, 'B-003', 'ST-01', 'ST-01', ?, ?, 'FINALIZADO', ?, ?, ?)`,
  ).run(`BC-E3-${++contador}`, usuario, t(fin), t(fin), excedido, importe, recargo);
}

function bono(db: any, usuario: string, tipo: string, desde: string, hasta: string) {
  db.prepare('INSERT INTO bonos (usuario_id, tipo, inicio, fin) VALUES (?, ?, ?, ?)').run(usuario, tipo, desde, hasta);
}

const devolver = (app: any, id: number, usuario: string, ahora: string) =>
  request(app)
    .post(`/api/prestamos/${id}/devolver`)
    .set('X-Reloj', t(ahora))
    .set('X-Usuario', usuario)
    .send({ estacionId: 'ST-05' });

// Prepara, devuelve y exige 200.
async function cobrar(o: { usuario?: string; veh?: string; inicio: string; ahora: string; prepara?: (db: any) => void }) {
  const { app, db } = nuevaApp();
  const usuario = o.usuario ?? 'u1';
  o.prepara?.(db);
  const id = prestar(db, usuario, o.veh ?? 'B-001', o.inicio);
  const res = await devolver(app, id, usuario, o.ahora);
  expect(res.status).toBe(200);
  return { res, db, id };
}

function esperaCobro(res: any, e: { min?: number; imp: number; rec: number; bono: string | null; tot: number }) {
  const p = res.body.prestamo;
  if (e.min !== undefined) expect(p.minutos).toBe(e.min);
  expect(p.importeCent).toBe(e.imp);
  expect(p.recargoCent).toBe(e.rec);
  expect(p.bonoAplicado).toBe(e.bono);
  expect(p.totalCent).toBe(e.tot);
}

const post = (app: any, ruta: string, usuario: string, ahora: string) =>
  request(app).post(ruta).set('X-Reloj', t(ahora)).set('X-Usuario', usuario);

async function desbloqueoBloqueado(usuario: string, ahora: string, accion = 'desbloquear', prepara?: (db: any) => void) {
  const { app, db } = nuevaApp();
  prepara?.(db);
  const res = await post(app, `/api/vehiculos/B-002/${accion}`, usuario, ahora);
  expect(res.status).toBe(409);
  expect(res.body.code).toBe('USUARIO_BLOQUEADO');
  expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
}

async function desbloqueoLibre(usuario: string, ahora: string, prepara?: (db: any) => void) {
  const { app, db } = nuevaApp();
  prepara?.(db);
  const res = await post(app, '/api/vehiculos/B-002/desbloquear', usuario, ahora);
  expect(res.status).toBe(201);
  expect(estadoVeh(db, 'B-002')).toBe('EN_USO');
}

const excesosU1 = (db: any) => {
  finalizado(db, 'u1', '2026-11-20 12:00', 0, 0, 1);
  finalizado(db, 'u1', '2026-12-01 13:30', 0, 0, 1);
};

describe('e3-tarifas', () => {
  it('[US-40] CA1 [E3-R1] u1 devuelve B-001 a los 30 min y paga 0', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:30', ahora: '2026-12-01 10:00' });
    esperaCobro(res, { min: 30, imp: 0, rec: 0, bono: null, tot: 0 });
  });
  it('[US-40] CA2 [E3-R1] u1 devuelve B-001 a los 31 min y paga 50', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:29', ahora: '2026-12-01 10:00' });
    esperaCobro(res, { min: 31, imp: 50, rec: 0, bono: null, tot: 50 });
  });
  it('[US-40] CA3 [E3-R1] u1 devuelve B-001 a los 45 min y paga 50', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:15', ahora: '2026-12-01 10:00' });
    esperaCobro(res, { min: 45, imp: 50, rec: 0, bono: null, tot: 50 });
  });
  it('[US-40] CA4 [E3-R1] u1 devuelve B-001 a los 46 min y paga 100', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:14', ahora: '2026-12-01 10:00' });
    esperaCobro(res, { min: 46, imp: 100, rec: 0, bono: null, tot: 100 });
  });
  it('[US-40] CA5 [E3-R1] u1 devuelve B-001 a los 30 min 01 s y paga 50', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:30:00', ahora: '2026-12-01 10:00:01' });
    esperaCobro(res, { min: 31, imp: 50, rec: 0, bono: null, tot: 50 });
  });
  it('[US-40] CA6 [E3-R1] u1 devuelve B-001 a los 0 min y paga 0', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 10:00:00', ahora: '2026-12-01 10:00:00' });
    esperaCobro(res, { min: 0, imp: 0, rec: 0, bono: null, tot: 0 });
  });
  it('[US-41] CA1 [E3-R1] u1 devuelve P-003 a los 10 min y paga 200', async () => {
    const { res, db, id } = await cobrar({ veh: 'P-003', inicio: '2026-12-01 10:50', ahora: '2026-12-01 11:00' });
    esperaCobro(res, { min: 10, imp: 200, rec: 0, bono: null, tot: 200 });
    expect(prestamoBd(db, id).importe_cent).toBe(200);
    expect(prestamoBd(db, id).recargo_cent).toBe(0);
  });
  it('[US-41] CA2 [E3-R1] u1 desbloquea B-002 y el importe queda sin calcular', async () => {
    const { app, db } = nuevaApp();
    const res = await post(app, '/api/vehiculos/B-002/desbloquear', 'u1', '2026-12-01 10:00');
    expect(res.status).toBe(201);
    expect(estadoVeh(db, 'B-002')).toBe('EN_USO');
    expect(res.body.prestamo.importeCent).toBeNull();
  });
  it('[US-41] CA3 [E3-R1] u1 devuelve P-003 a los 0 min y paga 50', async () => {
    const { res } = await cobrar({ veh: 'P-003', inicio: '2026-12-01 10:00:00', ahora: '2026-12-01 10:00:00' });
    esperaCobro(res, { min: 0, imp: 50, rec: 0, bono: null, tot: 50 });
  });
  it('[US-41] CA4 [E3-R1] u1 devuelve P-003 a 1 s y paga 65', async () => {
    const { res } = await cobrar({ veh: 'P-003', inicio: '2026-12-01 10:00:00', ahora: '2026-12-01 10:00:01' });
    esperaCobro(res, { min: 1, imp: 65, rec: 0, bono: null, tot: 65 });
  });
  it('[US-42] CA1 [E3-R2] u2 con BONO_PLUS paga 100 por 90 min en bici', async () => {
    const { res } = await cobrar({ usuario: 'u2', inicio: '2026-12-01 09:00', ahora: '2026-12-01 10:30' });
    esperaCobro(res, { min: 90, imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-42] CA2 [E3-R2] u2 con BONO_PLUS paga 100 por 10 min en patinete', async () => {
    const { res } = await cobrar({ usuario: 'u2', veh: 'P-003', inicio: '2026-12-01 10:50', ahora: '2026-12-01 11:00' });
    esperaCobro(res, { min: 10, imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-42] CA3 [E3-R2] u2 con BONO_PLUS paga 108 por 11 min en patinete', async () => {
    const { res } = await cobrar({ usuario: 'u2', veh: 'P-003', inicio: '2026-12-01 10:49', ahora: '2026-12-01 11:00' });
    esperaCobro(res, { min: 11, imp: 108, rec: 0, bono: 'PLUS', tot: 108 });
  });
  it('[US-42] CA4 [E3-R2] u3 con BONO_BASICO caducado paga 100 por 60 min', async () => {
    const { res } = await cobrar({ usuario: 'u3', inicio: '2026-12-01 09:00', ahora: '2026-12-01 10:00' });
    esperaCobro(res, { min: 60, imp: 100, rec: 0, bono: null, tot: 100 });
  });
  it('[US-42] CA5 [E3-R2] u1 con BONO_BASICO paga 0 por 60 min', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 09:00',
      ahora: '2026-12-01 10:00',
      prepara: (db) => bono(db, 'u1', 'BASICO', '2026-12-01', '2026-12-30'),
    });
    esperaCobro(res, { min: 60, imp: 0, rec: 0, bono: 'BASICO', tot: 0 });
  });
  it('[US-42] CA6 [E3-R2] u1 con BONO_BASICO paga 50 por 61 min', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 08:59',
      ahora: '2026-12-01 10:00',
      prepara: (db) => bono(db, 'u1', 'BASICO', '2026-12-01', '2026-12-30'),
    });
    esperaCobro(res, { min: 61, imp: 50, rec: 0, bono: 'BASICO', tot: 50 });
  });
  it('[US-42] CA7 [E3-R2] u1 con BONO_BASICO paga 200 en patinete sin descuento', async () => {
    const { res } = await cobrar({
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => bono(db, 'u1', 'BASICO', '2026-12-01', '2026-12-30'),
    });
    esperaCobro(res, { min: 10, imp: 200, rec: 0, bono: 'BASICO', tot: 200 });
  });
  it('[US-43] CA1 [E3-R2] u2 usa el bono el primer día de vigencia', async () => {
    const { res } = await cobrar({ usuario: 'u2', inicio: '2026-11-15 09:00', ahora: '2026-11-15 10:00' });
    esperaCobro(res, { min: 60, imp: 0, rec: 0, bono: 'PLUS', tot: 0 });
  });
  it('[US-43] CA2 [E3-R2] u2 sin bono el día antes de desde', async () => {
    const { res } = await cobrar({ usuario: 'u2', inicio: '2026-11-14 09:00', ahora: '2026-11-14 10:00' });
    esperaCobro(res, { min: 60, imp: 100, rec: 0, bono: null, tot: 100 });
  });
  it('[US-43] CA3 [E3-R2] u2 usa el bono el último día aunque devuelva el 15-dic', async () => {
    const { res } = await cobrar({ usuario: 'u2', inicio: '2026-12-14 21:50', ahora: '2026-12-15 00:10' });
    esperaCobro(res, { min: 140, imp: 300, rec: 0, bono: 'PLUS', tot: 300 });
  });
  it('[US-43] CA4 [E3-R2] u2 sin bono un día después de hasta', async () => {
    const { res } = await cobrar({ usuario: 'u2', inicio: '2026-12-15 09:00', ahora: '2026-12-15 10:00' });
    esperaCobro(res, { min: 60, imp: 100, rec: 0, bono: null, tot: 100 });
  });
  it('[US-43] CA5 [E3-R2] u3 usa el bono el último día aunque devuelva el 1-dic', async () => {
    const { res } = await cobrar({ usuario: 'u3', inicio: '2026-11-30 21:50', ahora: '2026-12-01 00:10' });
    esperaCobro(res, { min: 140, imp: 300, rec: 0, bono: 'BASICO', tot: 300 });
  });
  it('[US-43] CA6 [E3-R2] u1 sin bono si su BONO_PLUS aún no es vigente', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 09:00',
      ahora: '2026-12-01 10:00',
      prepara: (db) => bono(db, 'u1', 'PLUS', '2026-12-05', '2027-01-03'),
    });
    esperaCobro(res, { min: 60, imp: 100, rec: 0, bono: null, tot: 100 });
  });
  it('[US-44] CA1 [E3-R3] u1 con 500 pagados hoy paga solo 100 de una tarifa de 200', async () => {
    const { res } = await cobrar({
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 500),
    });
    esperaCobro(res, { imp: 100, rec: 0, bono: null, tot: 100 });
  });
  it('[US-44] CA2 [E3-R3] u1 con 400 pagados hoy paga 200 y alcanza el tope justo', async () => {
    const { res } = await cobrar({
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 400),
    });
    esperaCobro(res, { imp: 200, rec: 0, bono: null, tot: 200 });
  });
  it('[US-44] CA3 [E3-R3] u1 con el tope superado paga 0', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 09:14',
      ahora: '2026-12-01 10:00',
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 08:00', 600),
    });
    esperaCobro(res, { imp: 0, rec: 0, bono: null, tot: 0 });
  });
  it('[US-44] CA4 [E3-R3] el tope de u1 no afecta a u2', async () => {
    const { res } = await cobrar({
      usuario: 'u2',
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 600),
    });
    esperaCobro(res, { imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-44] CA5 [E3-R3] el día del tope es el de la devolución', async () => {
    const { res } = await cobrar({
      inicio: '2026-11-30 21:50',
      ahora: '2026-12-01 00:10',
      prepara: (db) => finalizado(db, 'u1', '2026-11-30 20:00', 600),
    });
    esperaCobro(res, { min: 140, imp: 400, rec: 0, bono: null, tot: 400 });
  });
  it('[US-45] CA1 [E3-R3] u2 con BONO_PLUS y 550 pagados paga 50 (no 25)', async () => {
    const { res } = await cobrar({
      usuario: 'u2',
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 550),
    });
    esperaCobro(res, { min: 10, imp: 50, rec: 0, bono: 'PLUS', tot: 50 });
  });
  it('[US-45] CA2 [E3-R3] u2 con BONO_PLUS y 500 pagados paga 100 hasta el tope justo', async () => {
    const { res } = await cobrar({
      usuario: 'u2',
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 500),
    });
    esperaCobro(res, { min: 10, imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-45] CA3 [E3-R3] u2 con BONO_PLUS y el tope alcanzado paga 0', async () => {
    const { res } = await cobrar({
      usuario: 'u2',
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 600),
    });
    esperaCobro(res, { min: 10, imp: 0, rec: 0, bono: 'PLUS', tot: 0 });
  });
  it('[US-45] CA4 [E3-R3] u2 con BONO_PLUS redondea 108 y el tope deja 50', async () => {
    const { res } = await cobrar({
      usuario: 'u2',
      veh: 'P-003',
      inicio: '2026-12-01 10:49',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 550),
    });
    esperaCobro(res, { min: 11, imp: 50, rec: 0, bono: 'PLUS', tot: 50 });
  });
  it('[US-45] CA5 [E3-R3] u1 con BONO_BASICO y 580 pagados paga 20', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 08:30',
      ahora: '2026-12-01 10:00',
      prepara: (db) => {
        bono(db, 'u1', 'BASICO', '2026-12-01', '2026-12-30');
        finalizado(db, 'u1', '2026-12-01 08:00', 580);
      },
    });
    esperaCobro(res, { min: 90, imp: 20, rec: 0, bono: 'BASICO', tot: 20 });
  });
  it('[US-45] CA6 [E3-R3] u2 con BONO_PLUS a 300 min limita a 600 y suma recargo 500', async () => {
    const { res } = await cobrar({ usuario: 'u2', inicio: '2026-12-01 08:00', ahora: '2026-12-01 13:00' });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 300, imp: 600, rec: 500, bono: 'PLUS', tot: 1100 });
  });
  it('[US-45] CA7 [E3-R3] el recargo de 500 ya pagado no cuenta para el tope', async () => {
    const { res } = await cobrar({
      usuario: 'u2',
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u2', '2026-12-01 09:00', 400, 500),
    });
    esperaCobro(res, { min: 10, imp: 100, rec: 0, bono: 'PLUS', tot: 100 });
  });
  it('[US-46] CA1 [E3-R4] u1 a 260 min paga 600 más recargo 500', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:10', ahora: '2026-12-01 13:30' });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 260, imp: 600, rec: 500, bono: null, tot: 1100 });
  });
  it('[US-46] CA2 [E3-R4] u1 a 240 min 01 s paga recargo', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:00:00', ahora: '2026-12-01 13:00:01' });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 241, imp: 600, rec: 500, bono: null, tot: 1100 });
  });
  it('[US-46] CA3 [E3-R4] u1 a exactamente 240 min no paga recargo', async () => {
    const { res } = await cobrar({ inicio: '2026-12-01 09:00', ahora: '2026-12-01 13:00' });
    expect(res.body.prestamo.excedido).toBe(false);
    esperaCobro(res, { min: 240, imp: 600, rec: 0, bono: null, tot: 600 });
  });
  it('[US-46] CA4 [E3-R4] u1 con tope alcanzado paga solo el recargo', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 09:00',
      ahora: '2026-12-01 13:01',
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 08:00', 600),
    });
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 241, imp: 0, rec: 500, bono: null, tot: 500 });
  });
  it('[US-46] CA5 [E3-R4] un recargo ya pagado no reduce el siguiente importe', async () => {
    const { res } = await cobrar({
      veh: 'P-003',
      inicio: '2026-12-01 10:50',
      ahora: '2026-12-01 11:00',
      prepara: (db) => finalizado(db, 'u1', '2026-12-01 09:00', 100, 500),
    });
    esperaCobro(res, { imp: 200, rec: 0, bono: null, tot: 200 });
  });
  it('[US-47] CA1 [E3-R5] u3 bloqueada no puede desbloquear B-002', async () => {
    await desbloqueoBloqueado('u3', '2026-11-25 10:00');
  });
  it('[US-47] CA2 [E3-R5] u3 bloqueada no puede reservar B-002', async () => {
    await desbloqueoBloqueado('u3', '2026-11-25 10:00', 'reservar');
  });
  it('[US-47] CA3 [E3-R5] u3 sigue bloqueada un segundo antes del fin', async () => {
    await desbloqueoBloqueado('u3', '2026-11-27 11:59:59');
  });
  it('[US-47] CA4 [E3-R5] u3 desbloquea B-002 al terminar el bloqueo', async () => {
    await desbloqueoLibre('u3', '2026-11-27 12:00:00');
  });
  it('[US-47] CA5 [E3-R5] u1 sigue bloqueada un segundo antes de 2026-12-08 13:30', async () => {
    await desbloqueoBloqueado('u1', '2026-12-08 13:29:59', 'desbloquear', excesosU1);
  });
  it('[US-47] CA6 [E3-R5] u1 desbloquea B-002 en el fin exacto del bloqueo', async () => {
    await desbloqueoLibre('u1', '2026-12-08 13:30:00', excesosU1);
  });
  it('[US-48] CA1 [E3-R5] u1 devuelve su segundo exceso en 11 días y queda bloqueada', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 09:10',
      ahora: '2026-12-01 13:30',
      prepara: (db) => finalizado(db, 'u1', '2026-11-20 12:00', 0, 0, 1),
    });
    expect(res.body.prestamo.excedido).toBe(true);
    expect(ms(res.body.bloqueo?.hasta)).toBe(ms(t('2026-12-08 13:30')));
  });
  it('[US-48] CA2 [E3-R5] u1 con un único exceso puede desbloquear', async () => {
    await desbloqueoLibre('u1', '2026-12-01 14:00', (db) => finalizado(db, 'u1', '2026-12-01 13:30', 0, 0, 1));
  });
  it('[US-48] CA3 [E3-R5] u1 con excesos separados 61 días puede desbloquear', async () => {
    await desbloqueoLibre('u1', '2026-12-01 14:00', (db) => {
      finalizado(db, 'u1', '2026-10-01 12:00', 0, 0, 1);
      finalizado(db, 'u1', '2026-12-01 13:30', 0, 0, 1);
    });
  });
  it('[US-48] CA4 [E3-R5] el mantenimiento marca el exceso sin bloquear', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-11-20 12:00', 0, 0, 1);
    const id = prestar(db, 'u1', 'B-001', '2026-12-01 09:10');
    const res = await post(app, '/api/mantenimiento/ejecutar', 'u1', '2026-12-01 13:30');
    expect(res.status).toBe(200);
    expect(res.body.prestamosExcedidos).toBe(1);
    expect(prestamoBd(db, id).estado).toBe('EN_CURSO');
    expect(prestamoBd(db, id).excedido).toBe(1);
    // el bloqueo nace al devolver, no al marcarlo: tras devolver a las 13:30 sí aparece
    const dev = await devolver(app, id, 'u1', '2026-12-01 13:30');
    expect(dev.status).toBe(200);
    expect(ms(dev.body.bloqueo?.hasta)).toBe(ms(t('2026-12-08 13:30')));
  });
  it('[US-48] CA5 [E3-R5] u1 devuelve un préstamo ya marcado y queda bloqueada', async () => {
    const { app, db } = nuevaApp();
    finalizado(db, 'u1', '2026-11-20 12:00', 0, 0, 1);
    const id = prestar(db, 'u1', 'B-001', '2026-12-01 09:10');
    db.prepare('UPDATE prestamos SET excedido = 1 WHERE id = ?').run(id);
    const res = await devolver(app, id, 'u1', '2026-12-01 14:00');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.excedido).toBe(true);
    esperaCobro(res, { min: 290, imp: 600, rec: 500, bono: null, tot: 1100 });
    expect(ms(res.body.bloqueo?.hasta)).toBe(ms(t('2026-12-08 14:00')));
  });
  it('[US-48] CA6 [E3-R5] u1 sin bloqueo con exceso previo a exactamente 720 h', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 09:10',
      ahora: '2026-12-01 13:30:00',
      prepara: (db) => finalizado(db, 'u1', '2026-11-01 13:30:00', 0, 0, 1),
    });
    expect(res.body.prestamo.excedido).toBe(true);
    expect(res.body.bloqueo).toBeNull();
  });
  it('[US-48] CA7 [E3-R5] u1 bloqueada con exceso previo a 719 h 59 min 59 s', async () => {
    const { res } = await cobrar({
      inicio: '2026-12-01 09:10',
      ahora: '2026-12-01 13:30:00',
      prepara: (db) => finalizado(db, 'u1', '2026-11-01 13:30:01', 0, 0, 1),
    });
    expect(res.body.prestamo.excedido).toBe(true);
    expect(ms(res.body.bloqueo?.hasta)).toBe(ms(t('2026-12-08 13:30')));
  });
  it('[US-48] CA8 [E3-R5] u3 con bloqueo ya terminado se bloquea de nuevo en el tercer exceso', async () => {
    const { res } = await cobrar({ usuario: 'u3', inicio: '2026-12-05 09:10', ahora: '2026-12-05 13:30' });
    expect(res.body.prestamo.excedido).toBe(true);
    expect(ms(res.body.bloqueo?.hasta)).toBe(ms(t('2026-12-12 13:30')));
  });
});
