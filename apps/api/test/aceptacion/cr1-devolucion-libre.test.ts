import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const DIA = '2026-12-01';
const reloj = (hora: string, dia = DIA) => `${dia}T${hora.length === 5 ? hora + ':00' : hora}+01:00`;
// 'YYYY-MM-DD HH:MM' -> ISO con +01:00
const t = (s: string) => {
  const [d, h = '10:00'] = s.split(' ');
  return `${d}T${h.length === 5 ? h + ':00' : h}+01:00`;
};

// ---------- lectura de estado ----------
const estadoVeh = (db: any, id: string) => (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as any)?.estado;
const estacionVeh = (db: any, id: string) => (db.prepare('SELECT estacion_id FROM vehiculos WHERE id = ?').get(id) as any)?.estacion_id;
const zonaVeh = (db: any, id: string) => (db.prepare('SELECT zona_id FROM vehiculos WHERE id = ?').get(id) as any)?.zona_id;
const bateriaVeh = (db: any, id: string) => (db.prepare('SELECT bateria FROM vehiculos WHERE id = ?').get(id) as any)?.bateria;
const prestamoDb = (db: any, id: number) =>
  db.prepare('SELECT estado, destino_id, zona_id, fin, importe_cent, recargo_cent FROM prestamos WHERE id = ?').get(id) as any;
const numZonas = (db: any) => (db.prepare('SELECT COUNT(*) AS n FROM zonas').get() as any).n;
const reservaDe = (db: any, veh: string) => db.prepare('SELECT estado FROM reservas WHERE vehiculo_id = ? ORDER BY id DESC').get(veh) as any;

// ---------- estados de partida ----------
let contador = 0;
// Préstamo EN_CURSO del usuario sobre `veh`, iniciado a `inicio`.
function prestar(db: any, usuario: string, veh: string, inicio = '09:40:00'): number {
  const origen = estacionVeh(db, veh) ?? 'ST-01';
  db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(veh);
  const r = db
    .prepare("INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, inicio, estado) VALUES (?, ?, ?, ?, ?, 'EN_CURSO')")
    .run(`BC-C${++contador}`, usuario, veh, origen, reloj(inicio));
  return Number(r.lastInsertRowid);
}
// Devolución libre ya hecha por `usuario` con `fin` dado.
function libreHecha(db: any, usuario: string, fin: string) {
  db.prepare(
    `INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, zona_id, inicio, fin, estado)
     VALUES (?, ?, 'P-010', 'ST-03', NULL, 'Z-01', ?, ?, 'FINALIZADO')`,
  ).run(`BC-C${++contador}`, usuario, t(fin), t(fin));
}
// Vehículo FUERA_DE_ESTACION en una zona.
function fuera(db: any, veh = 'P-017', bateria?: number, zona = 'Z-01') {
  db.prepare("UPDATE vehiculos SET estado = 'FUERA_DE_ESTACION', estacion_id = NULL, zona_id = ? WHERE id = ?").run(zona, veh);
  if (bateria !== undefined) db.prepare('UPDATE vehiculos SET bateria = ? WHERE id = ?').run(bateria, veh);
}
function reservarPorSql(db: any, usuario: string, veh: string, creada: string, expira: string) {
  db.prepare("INSERT INTO reservas (usuario_id, vehiculo_id, creada, expira, estado) VALUES (?, ?, ?, ?, 'ACTIVA')").run(
    usuario, veh, new Date(creada).toISOString(), new Date(expira).toISOString());
  db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ?").run(veh);
}
// Mueve bicis a ST-07 hasta tener `total` vehículos (semilla: 6 de 12).
function llenarST07(db: any, total = 12) {
  for (const v of ['B-002', 'B-003', 'B-004', 'B-005', 'B-006', 'B-007'].slice(0, total - 6)) {
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-07' WHERE id = ?").run(v);
  }
}
// ST-09 (inactiva, capacidad 8) con 8 vehículos.
function llenarST09(db: any) {
  for (const v of ['B-002', 'B-003', 'B-004', 'B-005', 'B-006', 'B-007', 'B-008', 'B-009']) {
    db.prepare("UPDATE vehiculos SET estacion_id = 'ST-09' WHERE id = ?").run(v);
  }
}
const inactivarST09 = (db: any) => db.prepare('UPDATE estaciones SET activa = 0 WHERE id = ?').run('ST-09');

// ---------- acciones HTTP ----------
const get = (app: any, url: string, usuario = 'u1') => request(app).get(url).set('X-Reloj', reloj('09:50')).set('X-Usuario', usuario);
const postZona = (app: any, usuario: string, cuerpo: object) =>
  request(app).post('/api/zonas').set('X-Reloj', reloj('09:50')).set('X-Usuario', usuario).send(cuerpo);
const devolver = (app: any, id: number, usuario: string, cuerpo: object, ahora = '09:50') =>
  request(app).post(`/api/prestamos/${id}/devolver`).set('X-Reloj', reloj(ahora)).set('X-Usuario', usuario).send(cuerpo);
const recoger = (app: any, veh: string, usuario: string, cuerpo: object, hora = '09:50') =>
  request(app).post(`/api/vehiculos/${veh}/recoger`).set('X-Reloj', reloj(hora)).set('X-Usuario', usuario).send(cuerpo);
const pedir = (app: any, accion: 'reservar' | 'desbloquear', veh: string, usuario: string, hora = '09:10', dia = DIA) =>
  request(app).post(`/api/vehiculos/${veh}/${accion}`).set('X-Reloj', reloj(hora, dia)).set('X-Usuario', usuario);

const ids = (res: any): string[] => (res.body.vehiculos ?? []).map((v: any) => v.id).sort();
const vehDe = (res: any, id: string) => (res.body.vehiculos ?? []).find((v: any) => v.id === id);

// Rechazo al devolver: status y code; vehículo EN_USO, préstamo EN_CURSO, batería intacta, sin cobro.
async function rechazoDev(o: {
  veh: string;
  cuerpo: object;
  status: number;
  code: string;
  usuario?: string;
  titular?: string;
  inicio?: string;
  ahora?: string;
  prepara?: (db: any) => void;
}) {
  const { app, db } = nuevaApp();
  o.prepara?.(db);
  const titular = o.titular ?? 'u1';
  const id = prestar(db, titular, o.veh, o.inicio);
  const bateriaAntes = bateriaVeh(db, o.veh);
  const res = await devolver(app, id, o.usuario ?? titular, o.cuerpo, o.ahora);
  expect(res.status).toBe(o.status);
  expect(res.body.code).toBe(o.code);
  const p = prestamoDb(db, id);
  expect(p.estado).toBe('EN_CURSO');
  expect(p.fin).toBe(null);
  expect(p.importe_cent).toBe(0);
  expect(p.recargo_cent).toBe(0);
  expect(estadoVeh(db, o.veh)).toBe('EN_USO');
  expect(bateriaVeh(db, o.veh)).toBe(bateriaAntes);
  return { app, db, id, res };
}

// Devolución con éxito (200).
async function devolverOk(o: {
  veh: string;
  cuerpo: object;
  usuario?: string;
  inicio?: string;
  ahora?: string;
  prepara?: (db: any, id: number) => void;
}) {
  const { app, db } = nuevaApp();
  const usuario = o.usuario ?? 'u1';
  const id = prestar(db, usuario, o.veh, o.inicio);
  o.prepara?.(db, id);
  const res = await devolver(app, id, usuario, o.cuerpo, o.ahora);
  expect(res.status).toBe(200);
  return { app, db, id, res };
}

// u2 devuelve P-004 en Z-01 con devoluciones previas dadas; exige bloqueo o éxito.
async function libreP004(previas: string[], ahora = '09:50') {
  const { app, db } = nuevaApp();
  for (const f of previas) libreHecha(db, 'u2', f);
  const id = prestar(db, 'u2', 'P-004');
  const res = await devolver(app, id, 'u2', { zonaId: 'Z-01' }, ahora);
  return { app, db, id, res };
}
function bloqueada(r: { db: any; id: number; res: any }) {
  expect(r.res.status).toBe(409);
  expect(r.res.body.code).toBe('DEVOLUCION_LIBRE_BLOQUEADA');
  expect(estadoVeh(r.db, 'P-004')).toBe('EN_USO');
  expect(prestamoDb(r.db, r.id).estado).toBe('EN_CURSO');
}
function permitida(r: { db: any; id: number; res: any }) {
  expect(r.res.status).toBe(200);
  expect(r.res.body.vehiculo.estado).toBe('FUERA_DE_ESTACION');
  expect(estadoVeh(r.db, 'P-004')).toBe('FUERA_DE_ESTACION');
}

// Rechazo al reservar/desbloquear: 409 y el estado del vehículo no cambia.
async function noDisponible(o: {
  accion: 'reservar' | 'desbloquear';
  veh: string;
  usuario: string;
  estado: string;
  hora?: string;
  dia?: string;
  prepara?: (db: any) => void;
  code?: string;
  app?: () => { app: any; db: any };
}) {
  const { app, db } = (o.app ?? nuevaApp)();
  o.prepara?.(db);
  const res = await pedir(app, o.accion, o.veh, o.usuario, o.hora, o.dia);
  expect(res.status).toBe(409);
  expect(res.body.code).toBe(o.code ?? 'VEHICULO_NO_DISPONIBLE');
  expect(estadoVeh(db, o.veh)).toBe(o.estado);
  return { app, db, res };
}
function okDesbloqueo(res: any, db: any, veh: string) {
  expect(res.status).toBe(201);
  expect(res.body.prestamo?.estado).toBe('EN_CURSO');
  expect(res.body.vehiculo?.estado).toBe('EN_USO');
  expect(estadoVeh(db, veh)).toBe('EN_USO');
}
function okReserva(res: any, db: any, veh: string) {
  expect(res.status).toBe(201);
  expect(res.body.reserva?.estado).toBe('ACTIVA');
  expect(estadoVeh(db, veh)).toBe('RESERVADO');
}

// Doble de política de bloqueo (como e2-reservar): >= 2 excesos => bloqueado 7 días.
const dobleBloqueo = (excesos: readonly Date[], _now: Date) =>
  excesos.length >= 2
    ? { bloqueado: true, hasta: new Date(Math.max(...excesos.map((d) => d.getTime())) + 7 * 86400000) }
    : { bloqueado: false, hasta: null };

// Rechazo al recoger: status y code; el vehículo conserva su estado y estación.
async function rechazoRecoger(o: {
  veh?: string;
  usuario: string;
  cuerpo: object;
  status: number;
  code: string;
  estado: string;
  prepara?: (db: any) => void;
}) {
  const { app, db } = nuevaApp();
  o.prepara?.(db);
  const veh = o.veh ?? 'P-017';
  const estacionAntes = estacionVeh(db, veh);
  const res = await recoger(app, veh, o.usuario, o.cuerpo);
  expect(res.status).toBe(o.status);
  expect(res.body.code).toBe(o.code);
  expect(estadoVeh(db, veh)).toBe(o.estado);
  expect(estacionVeh(db, veh)).toBe(estacionAntes);
  return { app, db, res };
}

describe('cr1-devolucion-libre', () => {
  it('[US-119] CA1 [CR1-C1] u5 ve Z-01 Explanada del Ágora de tipo LIBRE', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/zonas', 'u5');
    expect(res.status).toBe(200);
    const z = (res.body.zonas ?? []).find((x: any) => x.id === 'Z-01');
    expect(z?.nombre).toBe('Explanada del Ágora');
    expect(z?.tipo).toBe('LIBRE');
  });
  it('[US-119] CA2 [CR1-C1] u5 ve Z-02 Paseo peatonal del Rectorado de tipo PROHIBIDA', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/zonas', 'u5');
    expect(res.status).toBe(200);
    const z = (res.body.zonas ?? []).find((x: any) => x.id === 'Z-02');
    expect(z?.nombre).toBe('Paseo peatonal del Rectorado');
    expect(z?.tipo).toBe('PROHIBIDA');
  });
  it('[US-119] CA3 [CR1-C1] u5 ve Z-03 Aparcamiento ETSID de tipo LIBRE', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/zonas', 'u5');
    expect(res.status).toBe(200);
    const z = (res.body.zonas ?? []).find((x: any) => x.id === 'Z-03');
    expect(z?.nombre).toBe('Aparcamiento ETSID');
    expect(z?.tipo).toBe('LIBRE');
  });
  it('[US-119] CA4 [CR1-C1] u1 con rol USUARIO ve la lista Z-01, Z-02 y Z-03', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/zonas', 'u1');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect((res.body.zonas ?? []).map((z: any) => z.id)).toEqual(['Z-01', 'Z-02', 'Z-03']);
  });
  it('[US-119] CA5 [CR1-C1] u4 con rol OPERARIO ve la lista Z-01, Z-02 y Z-03', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/zonas', 'u4');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect((res.body.zonas ?? []).map((z: any) => z.id)).toEqual(['Z-01', 'Z-02', 'Z-03']);
  });
  it('[US-120] CA1 [CR1-C1] u5 crea Plaza Norte PROHIBIDA y se genera Z-04', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u5', { nombre: 'Plaza Norte', tipo: 'PROHIBIDA' });
    expect(res.status).toBe(201);
    expect(res.body.zona).toEqual({ id: 'Z-04', nombre: 'Plaza Norte', tipo: 'PROHIBIDA' });
    expect(numZonas(db)).toBe(4);
  });
  it('[US-120] CA2 [CR1-C1] u5 crea Plaza Sur LIBRE y se genera Z-04', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u5', { nombre: 'Plaza Sur', tipo: 'LIBRE' });
    expect(res.status).toBe(201);
    expect(res.body.zona).toEqual({ id: 'Z-04', nombre: 'Plaza Sur', tipo: 'LIBRE' });
    expect(numZonas(db)).toBe(4);
  });
  it('[US-120] CA3 [CR1-C1] u1 con rol USUARIO no puede crear Plaza Norte', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u1', { nombre: 'Plaza Norte', tipo: 'LIBRE' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-120] CA4 [CR1-C1] u4 con rol OPERARIO no puede crear Plaza Norte', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u4', { nombre: 'Plaza Norte', tipo: 'LIBRE' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-121] CA1 [CR1-C1] u5 usa tipo CERRADA y da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u5', { nombre: 'Plaza Norte', tipo: 'CERRADA' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-121] CA2 [CR1-C1] u5 usa nombre vacío y da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u5', { nombre: '', tipo: 'LIBRE' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-121] CA3 [CR1-C1] u5 repite el nombre Plaza Norte y se crea Z-05', async () => {
    const { app, db } = nuevaApp();
    const primera = await postZona(app, 'u5', { nombre: 'Plaza Norte', tipo: 'LIBRE' });
    expect(primera.status).toBe(201);
    expect(primera.body.zona.id).toBe('Z-04');
    const res = await postZona(app, 'u5', { nombre: 'Plaza Norte', tipo: 'LIBRE' });
    expect(res.status).toBe(201);
    expect(res.body.zona.id).toBe('Z-05');
    expect(res.body.zona.nombre).toBe('Plaza Norte');
    expect(numZonas(db)).toBe(5);
  });
  it('[US-121] CA4 [CR1-C1] u5 omite el nombre y da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u5', { tipo: 'LIBRE' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-121] CA5 [CR1-C1] u5 omite el tipo y da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u5', { nombre: 'Plaza Norte' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-121] CA6 [CR1-C1] u1 con tipo CERRADA recibe ROL_NO_AUTORIZADO antes que la validación', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u1', { nombre: 'Plaza Norte', tipo: 'CERRADA' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-121] CA7 [CR1-C1] u4 con cuerpo vacío recibe ROL_NO_AUTORIZADO antes que la validación', async () => {
    const { app, db } = nuevaApp();
    const res = await postZona(app, 'u4', {});
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ROL_NO_AUTORIZADO');
    expect(numZonas(db)).toBe(3);
  });
  it('[US-133] CA5 [CR1-C4] u1 ve P-017 FUERA_DE_ESTACION no reservable y con batería baja', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-017', 17);
    const res = await get(app, '/api/vehiculos?estado=FUERA_DE_ESTACION');
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual(['P-017']);
    expect(vehDe(res, 'P-017')?.reservable).toBe(false);
    expect(vehDe(res, 'P-017')?.bateriaBaja).toBe(true);
  });
  it('[US-133] CA1 [CR1-C8] u1 ve P-017 con zonaId=Z-01 al filtrar FUERA_DE_ESTACION', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=FUERA_DE_ESTACION');
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual(['P-017']);
    expect(vehDe(res, 'P-017')?.zonaId).toBe('Z-01');
  });
  it('[US-133] CA2 [CR1-C8] u1 ve P-017 FUERA_DE_ESTACION en el catálogo sin filtro', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos');
    expect(res.status).toBe(200);
    expect(vehDe(res, 'P-017')?.estado).toBe('FUERA_DE_ESTACION');
    expect(vehDe(res, 'P-017')?.zonaId).toBe('Z-01');
    expect(vehDe(res, 'P-017')?.estacionId).toBe(null);
  });
  it('[US-133] CA3 [CR1-C8] u1 filtra FUERA_DE_ESTACION y BICI y la lista sale vacía', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=FUERA_DE_ESTACION&tipo=BICI');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.vehiculos).toEqual([]);
  });
  it('[US-133] CA4 [CR1-C8] u1 no ve B-001 EN_USO pero sí P-017 FUERA_DE_ESTACION', async () => {
    const { app, db } = nuevaApp();
    prestar(db, 'u1', 'B-001', '09:10:00');
    fuera(db);
    const res = await get(app, '/api/vehiculos');
    expect(res.status).toBe(200);
    expect(ids(res)).not.toContain('B-001');
    expect(ids(res)).toContain('P-017');
  });
  it('[US-134] CA1 [CR1-C8] u1 usa estado=XYZ y da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=XYZ');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-134] CA2 [CR1-C8] u1 usa estado=EN_USO y da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    prestar(db, 'u1', 'B-001', '09:10:00');
    const res = await get(app, '/api/vehiculos?estado=EN_USO');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-134] CA3 [CR1-C8] u1 filtra RESERVADO y ve P-016 sin P-017', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-016', reloj('09:45'), reloj('09:55'));
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=RESERVADO');
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual(['P-016']);
  });
  it('[US-134] CA4 [CR1-C8] u1 filtra AVERIADO y ve B-060 sin P-017', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=AVERIADO');
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual(['B-060']);
  });
  it('[US-134] CA5 [CR1-C8] u1 usa estado=fuera_de_estacion en minúsculas y da PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=fuera_de_estacion');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-134] CA6 [CR1-C8] u1 combina FUERA_DE_ESTACION con soloDisponibles=true y la lista sale vacía', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=FUERA_DE_ESTACION&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.vehiculos).toEqual([]);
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
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(2);
    expect(res.body.bicisDisponibles).toBe(9);
  });
  it('[US-2] CA5 [E1-R2] u1 ve un dock liberado en ST-01 con B-001 EN_USO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(3);
    expect(res.body.bicisDisponibles).toBe(9);
  });
  it('[US-2] CA6 [E1-R2] u1 ve 0 docks libres en ST-01 con 16 vehículos', async () => {
    const { app, db } = nuevaApp();
    const ins = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', 'ST-01', 'DISPONIBLE', NULL)");
    ins.run('B-901');
    ins.run('B-902');
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(0);
  });
  it('[US-2] CA7 [E1-R2] u1 ve 6 docks libres en ST-01 con los 4 patinetes EN_USO', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id IN ('P-001', 'P-002', 'P-003', 'P-004')").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.docksLibres).toBe(6);
    expect(res.body.patinetesDisponibles).toBe(0);
    expect(res.body.bicisDisponibles).toBe(10);
  });
  it('[US-2] CA8 [E1-R2] u1 devuelve P-017 en Z-01 y ST-06 queda con 4 docks libres', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-017');
    const res = await devolver(app, id, 'u1', { zonaId: 'Z-01' });
    expect(res.status).toBe(200);
    const est = await get(app, '/api/estaciones/ST-06');
    expect(est.body.docksLibres).toBe(4);
  });
  it('[US-2] CA9 [E1-R2] u1 devuelve P-017 en ST-06 y queda con 3 docks libres', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-017');
    const res = await devolver(app, id, 'u1', { estacionId: 'ST-06' });
    expect(res.status).toBe(200);
    const est = await get(app, '/api/estaciones/ST-06');
    expect(est.body.docksLibres).toBe(3);
  });
  it('[US-2] CA10 [E1-R2] u4 recoge P-017 en ST-02 y queda con 2 docks libres', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await recoger(app, 'P-017', 'u4', { estacionId: 'ST-02' });
    expect(res.status).toBe(200);
    const est = await get(app, '/api/estaciones/ST-02');
    expect(est.body.docksLibres).toBe(2);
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
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'P-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(3);
    expect(res.body.docksLibres).toBe(2);
  });
  it('[US-3] CA4 [E1-R3] u1 ve P-001 AVERIADO sin contarlo en ST-01', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'P-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(3);
    expect(res.body.docksLibres).toBe(2);
  });
  it('[US-3] CA5 [E1-R3] u1 ve P-001 EN_USO sin contarlo y con un dock más libre', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'P-001'").run();
    const res = await get(app, '/api/estaciones/ST-01');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(3);
    expect(res.body.docksLibres).toBe(3);
  });
  it('[US-3] CA6 [E1-R3] u1 ve ST-06 con 2 patinetes disponibles tras la devolución libre de P-017', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/estaciones/ST-06');
    expect(res.status).toBe(200);
    expect(res.body.patinetesDisponibles).toBe(2);
  });
  it('[US-3] CA7 [E1-R3] u4 recoge P-017 y ST-02 cuenta 4 patinetes disponibles', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-017', 17);
    const res = await recoger(app, 'P-017', 'u4', { estacionId: 'ST-02' });
    expect(res.status).toBe(200);
    const est = await get(app, '/api/estaciones/ST-02');
    expect(est.body.patinetesDisponibles).toBe(4);
  });
  it('[US-5] CA1 [E1-R5] u1 lista 80 vehículos incluido B-060 AVERIADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(80);
    expect(vehDe(res, 'B-060')?.estado).toBe('AVERIADO');
  });
  it('[US-5] CA2 [E1-R5] u1 filtra 60 bicis por tipo BICI', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=BICI');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(60);
    const esperado = Array.from({ length: 60 }, (_, i) => `B-${String(i + 1).padStart(3, '0')}`);
    expect(ids(res)).toEqual(esperado);
  });
  it('[US-5] CA3 [E1-R5] u1 filtra 20 patinetes por tipo PATINETE', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(20);
    const esperado = Array.from({ length: 20 }, (_, i) => `P-${String(i + 1).padStart(3, '0')}`);
    expect(ids(res)).toEqual(esperado);
  });
  it('[US-5] CA4 [E1-R5] u1 filtra 6 vehículos de ST-07', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?estacionId=ST-07');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(6);
    expect(ids(res)).toEqual(['B-051', 'B-052', 'B-053', 'B-054', 'B-055', 'P-018']);
  });
  it('[US-5] CA5 [E1-R5] u1 busca en ST-99 inexistente y da NO_ENCONTRADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?estacionId=ST-99');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
  it('[US-5] CA6 [E1-R5] u1 combina tipo, estación y batería 90 en ST-01', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-01&bateriaMin=90');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(ids(res)).toEqual(['P-001', 'P-002', 'P-003']);
  });
  it('[US-5] CA7 [E1-R5] u1 no encuentra patinetes con batería 20 en ST-07', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estacionId=ST-07&bateriaMin=20');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.vehiculos).toEqual([]);
  });
  it('[US-5] CA8 [E1-R5] u1 filtra PATINETE y FUERA_DE_ESTACION y ve P-017', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&estado=FUERA_DE_ESTACION');
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual(['P-017']);
  });
  it('[US-5] CA9 [E1-R5] u1 filtra por estacionId=ST-06 y no ve P-017', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estacionId=ST-06');
    expect(res.status).toBe(200);
    expect(ids(res)).not.toContain('P-017');
    expect(res.body.total).toBe(12);
  });
  it('[US-6] CA1 [E1-R5] u1 excluye B-060 AVERIADO con soloDisponibles=true', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(79);
    expect(ids(res)).not.toContain('B-060');
  });
  it('[US-6] CA2 [E1-R5] u1 incluye B-060 AVERIADO con soloDisponibles=false', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?soloDisponibles=false');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(80);
    expect(ids(res)).toContain('B-060');
  });
  it('[US-6] CA3 [E1-R5] u1 excluye P-002 RESERVADO con soloDisponibles=true', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'P-002'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(19);
    expect(ids(res)).not.toContain('P-002');
  });
  it('[US-6] CA4 [E1-R5] u1 incluye P-002 RESERVADO sin soloDisponibles', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'P-002'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(20);
    expect(ids(res)).toContain('P-002');
  });
  it('[US-6] CA5 [E1-R5] u1 no ve P-001 EN_USO sin estación', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'P-001'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(19);
    expect(ids(res)).not.toContain('P-001');
  });
  it('[US-6] CA6 [E1-R5] u1 busca disponibles en ST-08 sin B-060 AVERIADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?estacionId=ST-08&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(6);
    expect(ids(res)).toEqual(['B-056', 'B-057', 'B-058', 'B-059', 'P-019', 'P-020']);
  });
  it('[US-6] CA7 [E1-R5] u1 busca bicis disponibles en ST-08 sin B-060 AVERIADO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=BICI&estacionId=ST-08&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(4);
    expect(ids(res)).toEqual(['B-056', 'B-057', 'B-058', 'B-059']);
  });
  it('[US-6] CA8 [E1-R5] u1 excluye P-017 RESERVADO con batería 20 y soloDisponibles=true', async () => {
    const { app, db } = nuevaApp();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'P-017'").run();
    const res = await get(app, '/api/vehiculos?tipo=PATINETE&bateriaMin=20&soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(16);
    expect(ids(res)).toEqual(Array.from({ length: 16 }, (_, i) => `P-${String(i + 1).padStart(3, '0')}`));
  });
  it('[US-6] CA9 [E1-R5] u1 filtra estado=DISPONIBLE y no ve P-017 FUERA_DE_ESTACION', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=DISPONIBLE');
    expect(res.status).toBe(200);
    expect(ids(res)).not.toContain('P-017');
    expect(res.body.total).toBe(78);
  });
  it('[US-6] CA10 [E1-R5] u1 usa soloDisponibles=true y no ve P-017 FUERA_DE_ESTACION', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?soloDisponibles=true');
    expect(res.status).toBe(200);
    expect(ids(res)).not.toContain('P-017');
    expect(res.body.total).toBe(78);
  });
  it('[US-8] CA1 [E1-R5] u1 usa bateriaMin=101 y da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?bateriaMin=101');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-8] CA2 [E1-R5] u1 usa bateriaMin=-1 y da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?bateriaMin=-1');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-8] CA3 [E1-R5] u1 usa bateriaMin=abc y da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?bateriaMin=abc');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-8] CA4 [E1-R5] u1 usa bateriaMin=50.5 y da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?bateriaMin=50.5');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-8] CA5 [E1-R5] u1 usa tipo=DRON y da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=DRON');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-8] CA6 [E1-R5] u1 usa soloDisponibles=si y da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?soloDisponibles=si');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-8] CA7 [E1-R5] u1 usa tipo=DRON con ST-99 y gana PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const res = await get(app, '/api/vehiculos?tipo=DRON&estacionId=ST-99');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-8] CA8 [E1-R5] u1 usa estado=XYZ con ST-99 y gana PARAMETRO_INVALIDO', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await get(app, '/api/vehiculos?estado=XYZ&estacionId=ST-99');
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-122] CA1 [CR1-C2] u1 devuelve P-017 en Z-01 y queda FUERA_DE_ESTACION', async () => {
    const { res, db, id } = await devolverOk({ veh: 'P-017', cuerpo: { zonaId: 'Z-01' } });
    expect(res.body.prestamo.estado).toBe('FINALIZADO');
    expect(res.body.vehiculo.estado).toBe('FUERA_DE_ESTACION');
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
    expect(estadoVeh(db, 'P-017')).toBe('FUERA_DE_ESTACION');
  });
  it('[US-122] CA2 [CR1-C4] u1 devuelve P-017 en Z-01 sin ocupar dock en ST-06', async () => {
    const { app, res, db, id } = await devolverOk({ veh: 'P-017', cuerpo: { zonaId: 'Z-01' } });
    expect(res.body.vehiculo.estado).toBe('FUERA_DE_ESTACION');
    expect(res.body.vehiculo.zonaId).toBe('Z-01');
    expect(res.body.vehiculo.estacionId).toBe(null);
    expect(res.body.prestamo.estacionDestinoId).toBe(null);
    expect(res.body.prestamo.zonaId).toBe('Z-01');
    expect(zonaVeh(db, 'P-017')).toBe('Z-01');
    expect(estacionVeh(db, 'P-017')).toBe(null);
    expect(prestamoDb(db, id).zona_id).toBe('Z-01');
    expect(prestamoDb(db, id).destino_id).toBe(null);
    const est = await get(app, '/api/estaciones/ST-06');
    expect(est.body.docksLibres).toBe(4);
  });
  it('[US-123] CA1 [CR1-C2] u1 no puede devolver B-001 en Z-01', async () => {
    await rechazoDev({ veh: 'B-001', inicio: '09:40:00', cuerpo: { zonaId: 'Z-01' }, status: 409, code: 'DEVOLUCION_LIBRE_NO_PERMITIDA' });
  });
  it('[US-123] CA2 [CR1-C2] u1 no puede devolver B-001 en Z-03', async () => {
    await rechazoDev({ veh: 'B-001', cuerpo: { zonaId: 'Z-03' }, status: 409, code: 'DEVOLUCION_LIBRE_NO_PERMITIDA' });
  });
  it('[US-123] CA3 [CR1-C2] u1 con B-001 en Z-02 PROHIBIDA recibe DEVOLUCION_LIBRE_NO_PERMITIDA', async () => {
    await rechazoDev({ veh: 'B-001', cuerpo: { zonaId: 'Z-02' }, status: 409, code: 'DEVOLUCION_LIBRE_NO_PERMITIDA' });
  });
  it('[US-123] CA4 [CR1-C2] u2 con 3 devoluciones libres y B-002 recibe DEVOLUCION_LIBRE_NO_PERMITIDA', async () => {
    await rechazoDev({
      veh: 'B-002',
      titular: 'u2',
      cuerpo: { zonaId: 'Z-03' },
      status: 409,
      code: 'DEVOLUCION_LIBRE_NO_PERMITIDA',
      prepara: (db) => {
        for (const f of ['2026-11-27', '2026-11-29', '2026-11-30']) libreHecha(db, 'u2', f);
      },
    });
  });
  it('[US-123] CA5 [CR1-C2] u1 con B-001 y Z-99 inexistente recibe DEVOLUCION_LIBRE_NO_PERMITIDA', async () => {
    await rechazoDev({ veh: 'B-001', cuerpo: { zonaId: 'Z-99' }, status: 409, code: 'DEVOLUCION_LIBRE_NO_PERMITIDA' });
  });
  it('[US-124] CA1 [CR1-C2] u2 no es titular del préstamo de u1 con B-001', async () => {
    await rechazoDev({ veh: 'B-001', usuario: 'u2', cuerpo: { zonaId: 'Z-01' }, status: 409, code: 'NO_ES_TITULAR' });
  });
  it('[US-124] CA2 [CR1-C2] u2 con Z-99 inexistente recibe NO_ES_TITULAR', async () => {
    await rechazoDev({ veh: 'P-017', usuario: 'u2', cuerpo: { zonaId: 'Z-99' }, status: 409, code: 'NO_ES_TITULAR' });
  });
  it('[US-124] CA3 [CR1-C2] u2 con cuerpo vacío recibe NO_ES_TITULAR', async () => {
    await rechazoDev({ veh: 'P-017', usuario: 'u2', cuerpo: {}, status: 409, code: 'NO_ES_TITULAR' });
  });
  it('[US-125] CA3 [CR1-C2] u1 devuelve en Z-99 inexistente y da NO_ENCONTRADO', async () => {
    await rechazoDev({ veh: 'P-017', cuerpo: { zonaId: 'Z-99' }, status: 404, code: 'NO_ENCONTRADO' });
  });
  it('[US-125] CA4 [CR1-C2] u1 envía zonaId y estacionId a la vez y da PARAMETRO_INVALIDO', async () => {
    await rechazoDev({ veh: 'P-017', cuerpo: { zonaId: 'Z-01', estacionId: 'ST-05' }, status: 422, code: 'PARAMETRO_INVALIDO' });
  });
  it('[US-125] CA5 [CR1-C2] u1 envía cuerpo vacío y da PARAMETRO_INVALIDO', async () => {
    await rechazoDev({ veh: 'P-017', cuerpo: {}, status: 422, code: 'PARAMETRO_INVALIDO' });
  });
  it('[US-125] CA1 [CR1-C3] u1 no puede devolver P-017 en Z-02 PROHIBIDA', async () => {
    const { db } = await rechazoDev({ veh: 'P-017', cuerpo: { zonaId: 'Z-02' }, status: 409, code: 'ZONA_PROHIBIDA' });
    const libres = db.prepare("SELECT COUNT(*) AS n FROM prestamos WHERE zona_id IS NOT NULL").get() as any;
    expect(libres.n).toBe(0);
  });
  it('[US-125] CA2 [CR1-C3] u1 repite la devolución en Z-02 y vuelve ZONA_PROHIBIDA', async () => {
    const { app, db, id } = await rechazoDev({ veh: 'P-017', cuerpo: { zonaId: 'Z-02' }, status: 409, code: 'ZONA_PROHIBIDA', ahora: '09:50' });
    const res = await devolver(app, id, 'u1', { zonaId: 'Z-02' }, '09:55');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('ZONA_PROHIBIDA');
    const p = prestamoDb(db, id);
    expect(p.estado).toBe('EN_CURSO');
    expect(p.importe_cent).toBe(0);
    expect(p.recargo_cent).toBe(0);
    expect(estadoVeh(db, 'P-017')).toBe('EN_USO');
    expect(bateriaVeh(db, 'P-017')).toBe(20);
  });
  it('[US-126] CA1 [CR1-C6] u2 con 3 devoluciones libres en 7 días recibe DEVOLUCION_LIBRE_BLOQUEADA', async () => {
    bloqueada(await libreP004(['2026-11-27', '2026-11-29', '2026-11-30']));
  });
  it('[US-126] CA2 [CR1-C6] u2 con 2 devoluciones libres hace la tercera', async () => {
    permitida(await libreP004(['2026-11-29', '2026-11-30']));
  });
  it('[US-126] CA3 [CR1-C6] u2 con 3 devoluciones libres fuera de 7 días devuelve en Z-01', async () => {
    permitida(await libreP004(['2026-11-20', '2026-11-22', '2026-11-23']));
  });
  it('[US-126] CA4 [CR1-C6] u1 sin devoluciones libres devuelve aunque u2 tenga 3', async () => {
    const { res, db } = await devolverOk({
      veh: 'P-017',
      cuerpo: { zonaId: 'Z-01' },
      prepara: (d) => {
        for (const f of ['2026-11-27', '2026-11-29', '2026-11-30']) libreHecha(d, 'u2', f);
      },
    });
    expect(res.body.vehiculo.estado).toBe('FUERA_DE_ESTACION');
    expect(estadoVeh(db, 'P-017')).toBe('FUERA_DE_ESTACION');
  });
  it('[US-126] CA5 [CR1-C6] u2 con 2 devoluciones y 2 intentos rechazados devuelve en Z-01', async () => {
    const { app, db } = nuevaApp();
    libreHecha(db, 'u2', '2026-11-29');
    libreHecha(db, 'u2', '2026-11-30');
    const idP = prestar(db, 'u2', 'P-004');
    const idB = prestar(db, 'u2', 'B-001');
    const r1 = await devolver(app, idP, 'u2', { zonaId: 'Z-02' }, '09:45');
    expect(r1.status).toBe(409);
    expect(r1.body.code).toBe('ZONA_PROHIBIDA');
    const r2 = await devolver(app, idB, 'u2', { zonaId: 'Z-01' }, '09:46');
    expect(r2.status).toBe(409);
    expect(r2.body.code).toBe('DEVOLUCION_LIBRE_NO_PERMITIDA');
    const res = await devolver(app, idP, 'u2', { zonaId: 'Z-01' }, '09:50');
    expect(res.status).toBe(200);
    expect(estadoVeh(db, 'P-004')).toBe('FUERA_DE_ESTACION');
  });
  it('[US-127] CA1 [CR1-C6] u2 con la devolución del 24-nov 09:51 dentro de 168 h recibe DEVOLUCION_LIBRE_BLOQUEADA', async () => {
    bloqueada(await libreP004(['2026-11-24 09:51', '2026-11-29', '2026-11-30']));
  });
  it('[US-127] CA2 [CR1-C6] u2 con la devolución del 24-nov 09:49 fuera de 168 h devuelve en Z-01', async () => {
    permitida(await libreP004(['2026-11-24 09:49', '2026-11-29', '2026-11-30']));
  });
  it('[US-127] CA3 [CR1-C6] u2 con la devolución del 24-nov 09:50 justo a 168 h devuelve en Z-01', async () => {
    permitida(await libreP004(['2026-11-24 09:50', '2026-11-29', '2026-11-30']));
  });
  it('[US-127] CA4 [CR1-C6] u2 con 3 devoluciones libres devuelve P-004 en ST-02', async () => {
    const { res, db } = await devolverOk({
      veh: 'P-004',
      usuario: 'u2',
      cuerpo: { estacionId: 'ST-02' },
      prepara: (d) => {
        for (const f of ['2026-11-27', '2026-11-29', '2026-11-30']) libreHecha(d, 'u2', f);
      },
    });
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(res.body.vehiculo.estacionId).toBe('ST-02');
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(estadoVeh(db, 'P-004')).toBe('DISPONIBLE');
  });
  it('[US-127] CA5 [CR1-C6] u2 con 3 devoluciones libres devuelve B-002 en ST-05', async () => {
    const { res, db } = await devolverOk({
      veh: 'B-002',
      usuario: 'u2',
      cuerpo: { estacionId: 'ST-05' },
      prepara: (d) => {
        for (const f of ['2026-11-27', '2026-11-29', '2026-11-30']) libreHecha(d, 'u2', f);
      },
    });
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(res.body.vehiculo.estacionId).toBe('ST-05');
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(estadoVeh(db, 'B-002')).toBe('DISPONIBLE');
  });
  it('[US-128] CA1 [CR1-C4] u1 no puede reservar P-017 FUERA_DE_ESTACION con batería 17', async () => {
    await noDisponible({ accion: 'reservar', veh: 'P-017', usuario: 'u1', hora: '10:00', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db, 'P-017', 17) });
  });
  it('[US-128] CA2 [CR1-C4] u1 no puede desbloquear P-017 FUERA_DE_ESTACION con batería 17', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'P-017', usuario: 'u1', hora: '10:00', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db, 'P-017', 17) });
  });
  it('[US-128] CA3 [CR1-C7] u1 no puede reservar P-017 recogido en ST-02 con batería 17', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-017', 17);
    const rec = await recoger(app, 'P-017', 'u4', { estacionId: 'ST-02' }, '09:50');
    expect(rec.status).toBe(200);
    const res = await pedir(app, 'reservar', 'P-017', 'u1', '10:00');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('BATERIA_INSUFICIENTE');
    expect(estadoVeh(db, 'P-017')).toBe('DISPONIBLE');
  });
  it('[US-129] CA1 [CR1-C7] u4 recoge P-017 hacia ST-02', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-017', 17);
    const res = await recoger(app, 'P-017', 'u4', { estacionId: 'ST-02' });
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.id).toBe('P-017');
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(res.body.vehiculo.estacionId).toBe('ST-02');
    expect(res.body.vehiculo.zonaId).toBe(null);
    expect(res.body.vehiculo.bateria).toBe(17);
    expect(estadoVeh(db, 'P-017')).toBe('DISPONIBLE');
    expect(estacionVeh(db, 'P-017')).toBe('ST-02');
    expect(zonaVeh(db, 'P-017')).toBe(null);
    expect(bateriaVeh(db, 'P-017')).toBe(17);
    const est = await get(app, '/api/estaciones/ST-02');
    expect(est.body.docksLibres).toBe(2);
  });
  it('[US-129] CA2 [CR1-C4] u4 recoge P-017 tras resolver su incidencia GRAVE', async () => {
    const { app, db } = nuevaApp();
    fuera(db, 'P-017');
    const res = await recoger(app, 'P-017', 'u4', { estacionId: 'ST-02' });
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(res.body.vehiculo.estacionId).toBe('ST-02');
    expect(estadoVeh(db, 'P-017')).toBe('DISPONIBLE');
    const est = await get(app, '/api/estaciones/ST-02');
    expect(est.body.docksLibres).toBe(2);
  });
  it('[US-129] CA3 [CR1-C7] u4 recoge P-017 a las 22:30 sin horario', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await recoger(app, 'P-017', 'u4', { estacionId: 'ST-02' }, '22:30');
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(res.body.vehiculo.estacionId).toBe('ST-02');
    expect(estadoVeh(db, 'P-017')).toBe('DISPONIBLE');
  });
  it('[US-129] CA4 [CR1-C7] u4 recoge P-017 a las 06:30 sin horario', async () => {
    const { app, db } = nuevaApp();
    fuera(db);
    const res = await recoger(app, 'P-017', 'u4', { estacionId: 'ST-02' }, '06:30');
    expect(res.status).toBe(200);
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(res.body.vehiculo.estacionId).toBe('ST-02');
    expect(estadoVeh(db, 'P-017')).toBe('DISPONIBLE');
  });
  it('[US-130] CA1 [CR1-C7] u1 con rol USUARIO no puede recoger P-017', async () => {
    await rechazoRecoger({ usuario: 'u1', cuerpo: { estacionId: 'ST-02' }, status: 409, code: 'ROL_NO_AUTORIZADO', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db) });
  });
  it('[US-130] CA2 [CR1-C7] u5 con rol GESTOR no puede recoger P-017', async () => {
    await rechazoRecoger({ usuario: 'u5', cuerpo: { estacionId: 'ST-02' }, status: 409, code: 'ROL_NO_AUTORIZADO', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db) });
  });
  it('[US-130] CA3 [CR1-C7] u1 con ST-09 inactiva recibe ROL_NO_AUTORIZADO', async () => {
    await rechazoRecoger({ usuario: 'u1', cuerpo: { estacionId: 'ST-09' }, status: 409, code: 'ROL_NO_AUTORIZADO', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db) });
  });
  it('[US-130] CA4 [CR1-C7] u4 recoge P-999 inexistente y da NO_ENCONTRADO', async () => {
    const { app } = nuevaApp();
    const res = await recoger(app, 'P-999', 'u4', { estacionId: 'ST-02' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
  });
  it('[US-130] CA5 [CR1-C7] u4 recoge hacia ST-99 inexistente y da NO_ENCONTRADO', async () => {
    await rechazoRecoger({ usuario: 'u4', cuerpo: { estacionId: 'ST-99' }, status: 404, code: 'NO_ENCONTRADO', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db) });
  });
  it('[US-130] CA6 [CR1-C7] u4 recoge sin estacionId y da PARAMETRO_INVALIDO', async () => {
    await rechazoRecoger({ usuario: 'u4', cuerpo: {}, status: 422, code: 'PARAMETRO_INVALIDO', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db) });
  });
  it('[US-131] CA1 [CR1-C7] u4 no puede recoger P-017 hacia ST-07 llena', async () => {
    await rechazoRecoger({ usuario: 'u4', cuerpo: { estacionId: 'ST-07' }, status: 409, code: 'ESTACION_LLENA', estado: 'FUERA_DE_ESTACION', prepara: (db) => { fuera(db); llenarST07(db); } });
  });
  it('[US-131] CA2 [CR1-C7] u4 no puede recoger P-017 hacia ST-09 inactiva', async () => {
    await rechazoRecoger({ usuario: 'u4', cuerpo: { estacionId: 'ST-09' }, status: 409, code: 'ESTACION_NO_OPERATIVA', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db) });
  });
  it('[US-131] CA3 [CR1-C7] u4 con ST-09 inactiva y llena recibe ESTACION_NO_OPERATIVA', async () => {
    await rechazoRecoger({ usuario: 'u4', cuerpo: { estacionId: 'ST-09' }, status: 409, code: 'ESTACION_NO_OPERATIVA', estado: 'FUERA_DE_ESTACION', prepara: (db) => { fuera(db); llenarST09(db); } });
  });
  it('[US-132] CA1 [CR1-C7] u4 no puede recoger P-015 DISPONIBLE en ST-06', async () => {
    const { db } = await rechazoRecoger({ veh: 'P-015', usuario: 'u4', cuerpo: { estacionId: 'ST-02' }, status: 409, code: 'VEHICULO_NO_DISPONIBLE', estado: 'DISPONIBLE' });
    expect(estacionVeh(db, 'P-015')).toBe('ST-06');
  });
  it('[US-132] CA2 [CR1-C7] u4 no puede recoger B-001 EN_USO', async () => {
    const { db } = await rechazoRecoger({
      veh: 'B-001',
      usuario: 'u4',
      cuerpo: { estacionId: 'ST-02' },
      status: 409,
      code: 'VEHICULO_NO_DISPONIBLE',
      estado: 'EN_USO',
      prepara: (d) => { prestar(d, 'u1', 'B-001', '09:10:00'); },
    });
    const p = db.prepare("SELECT estado FROM prestamos WHERE vehiculo_id = 'B-001' AND usuario_id = 'u1' AND estado = 'EN_CURSO'").get() as any;
    expect(p?.estado).toBe('EN_CURSO');
  });
  it('[US-132] CA3 [CR1-C7] u4 no puede recoger B-060 AVERIADO', async () => {
    await rechazoRecoger({ veh: 'B-060', usuario: 'u4', cuerpo: { estacionId: 'ST-02' }, status: 409, code: 'VEHICULO_NO_DISPONIBLE', estado: 'AVERIADO' });
  });
  it('[US-132] CA4 [CR1-C7] u4 no puede recoger P-016 RESERVADO por u1', async () => {
    await rechazoRecoger({
      veh: 'P-016',
      usuario: 'u4',
      cuerpo: { estacionId: 'ST-02' },
      status: 409,
      code: 'VEHICULO_NO_DISPONIBLE',
      estado: 'RESERVADO',
      prepara: (db) => reservarPorSql(db, 'u1', 'P-016', reloj('09:45'), reloj('09:55')),
    });
  });
  it('[US-132] CA5 [CR1-C7] u4 no puede recoger P-017 AVERIADO sin estación', async () => {
    await rechazoRecoger({
      usuario: 'u4',
      cuerpo: { estacionId: 'ST-02' },
      status: 409,
      code: 'VEHICULO_NO_DISPONIBLE',
      estado: 'AVERIADO',
      prepara: (db) => {
        fuera(db);
        db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'P-017'").run();
      },
    });
  });
  it('[US-132] CA6 [CR1-C7] u4 con P-015 DISPONIBLE y ST-07 llena recibe VEHICULO_NO_DISPONIBLE', async () => {
    await rechazoRecoger({ veh: 'P-015', usuario: 'u4', cuerpo: { estacionId: 'ST-07' }, status: 409, code: 'VEHICULO_NO_DISPONIBLE', estado: 'DISPONIBLE', prepara: (db) => llenarST07(db) });
  });
  it('[US-132] CA7 [CR1-C7] u4 con P-015 DISPONIBLE y ST-09 inactiva recibe VEHICULO_NO_DISPONIBLE', async () => {
    await rechazoRecoger({ veh: 'P-015', usuario: 'u4', cuerpo: { estacionId: 'ST-09' }, status: 409, code: 'VEHICULO_NO_DISPONIBLE', estado: 'DISPONIBLE' });
  });
  it('[US-23] CA1 [E2-R2] u2 no puede desbloquear B-060 AVERIADO', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'B-060', usuario: 'u2', estado: 'AVERIADO' });
  });
  it('[US-23] CA2 [E2-R2] u2 no puede reservar B-060 AVERIADO', async () => {
    await noDisponible({ accion: 'reservar', veh: 'B-060', usuario: 'u2', estado: 'AVERIADO' });
  });
  it('[US-23] CA3 [E2-R2] u2 no puede desbloquear P-003 RESERVADO por u1', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'P-003', usuario: 'u2', estado: 'RESERVADO', prepara: (db) => reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20')) });
  });
  it('[US-23] CA4 [E2-R2] u2 no puede reservar P-003 RESERVADO por u1', async () => {
    await noDisponible({ accion: 'reservar', veh: 'P-003', usuario: 'u2', estado: 'RESERVADO', prepara: (db) => reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20')) });
  });
  it('[US-23] CA5 [E2-R2] u2 no puede desbloquear B-001 EN_USO por u1', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'B-001', usuario: 'u2', estado: 'EN_USO', prepara: (db) => { prestar(db, 'u1', 'B-001', '09:00:00'); } });
  });
  it('[US-23] CA6 [E2-R2] u2 no puede reservar B-001 EN_USO por u1', async () => {
    await noDisponible({ accion: 'reservar', veh: 'B-001', usuario: 'u2', estado: 'EN_USO', prepara: (db) => { prestar(db, 'u1', 'B-001', '09:00:00'); } });
  });
  it('[US-23] CA7 [E2-R2] u1 no puede reservar P-003 que ya tiene reservado', async () => {
    await noDisponible({ accion: 'reservar', veh: 'P-003', usuario: 'u1', estado: 'RESERVADO', prepara: (db) => reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20')) });
  });
  it('[US-23] CA8 [E2-R2] u1 con préstamo EN_CURSO recibe VEHICULO_NO_DISPONIBLE al reservar B-060 AVERIADO', async () => {
    await noDisponible({ accion: 'reservar', veh: 'B-060', usuario: 'u1', estado: 'AVERIADO', prepara: (db) => { prestar(db, 'u1', 'B-001', '09:00:00'); } });
  });
  it('[US-23] CA9 [E2-R2] u1 no puede desbloquear P-017 FUERA_DE_ESTACION', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'P-017', usuario: 'u1', hora: '10:00', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db, 'P-017', 17) });
  });
  it('[US-23] CA10 [E2-R2] u1 no puede reservar P-017 FUERA_DE_ESTACION', async () => {
    await noDisponible({ accion: 'reservar', veh: 'P-017', usuario: 'u1', hora: '10:00', estado: 'FUERA_DE_ESTACION', prepara: (db) => fuera(db, 'P-017', 17) });
  });
  it('[US-23] CA11 [E2-R2] u2 no puede desbloquear B-060 AVERIADO a las 09:10', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'B-060', usuario: 'u2', hora: '09:10', estado: 'AVERIADO' });
  });
  it('[US-24] CA1 [E2-R2] u1 desbloquea B-001 DISPONIBLE y se crea el préstamo', async () => {
    const { app, db } = nuevaApp();
    const res = await pedir(app, 'desbloquear', 'B-001', 'u1');
    okDesbloqueo(res, db, 'B-001');
    expect(res.body.prestamo.codigo).toMatch(/^BC-[A-Z0-9]{4}$|^BC-\d{4}$/);
    expect(res.body.prestamo.estacionOrigenId).toBe('ST-01');
  });
  it('[US-24] CA2 [E2-R2] u1 desbloquea P-003 que tenía reservado y la reserva pasa a CONSUMIDA', async () => {
    const { app, db } = nuevaApp();
    reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20'));
    const res = await pedir(app, 'desbloquear', 'P-003', 'u1', '09:15');
    okDesbloqueo(res, db, 'P-003');
    expect(reservaDe(db, 'P-003').estado).toBe('CONSUMIDA');
  });
  it('[US-24] CA3 [E2-R2] u4 OPERARIO reserva B-002', async () => {
    const { app, db } = nuevaApp();
    okReserva(await pedir(app, 'reservar', 'B-002', 'u4'), db, 'B-002');
  });
  it('[US-24] CA4 [E2-R2] u4 OPERARIO desbloquea B-002', async () => {
    const { app, db } = nuevaApp();
    okDesbloqueo(await pedir(app, 'desbloquear', 'B-002', 'u4'), db, 'B-002');
  });
  it('[US-24] CA5 [E2-R2] u5 GESTOR reserva B-003', async () => {
    const { app, db } = nuevaApp();
    okReserva(await pedir(app, 'reservar', 'B-003', 'u5'), db, 'B-003');
  });
  it('[US-24] CA6 [E2-R2] u5 GESTOR desbloquea B-003', async () => {
    const { app, db } = nuevaApp();
    okDesbloqueo(await pedir(app, 'desbloquear', 'B-003', 'u5'), db, 'B-003');
  });
  it('[US-25] CA1 [E2-R2] u3 bloqueado recibe VEHICULO_NO_DISPONIBLE al desbloquear B-060 AVERIADO', async () => {
    await noDisponible({
      accion: 'desbloquear',
      veh: 'B-060',
      usuario: 'u3',
      hora: '10:00',
      dia: '2026-11-25',
      estado: 'AVERIADO',
      app: () => nuevaApp({ politicaBloqueo: dobleBloqueo } as any),
    });
  });
  it('[US-25] CA2 [E2-R2] u1 no puede reservar P-002 que ya tiene reservado desde las 09:10', async () => {
    const { db } = await noDisponible({
      accion: 'reservar',
      veh: 'P-002',
      usuario: 'u1',
      hora: '09:12',
      estado: 'RESERVADO',
      prepara: (d) => reservarPorSql(d, 'u1', 'P-002', reloj('09:10'), reloj('09:20')),
    });
    const r = db.prepare('SELECT expira FROM reservas WHERE vehiculo_id = ? ORDER BY id DESC').get('P-002') as any;
    expect(Date.parse(r.expira)).toBe(Date.parse('2026-12-01T09:20:00+01:00'));
  });
  it('[US-25] CA3 [E2-R2] u4 OPERARIO no puede desbloquear P-003 reservado por u1', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'P-003', usuario: 'u4', estado: 'RESERVADO', prepara: (db) => reservarPorSql(db, 'u1', 'P-003', reloj('09:10'), reloj('09:20')) });
  });
  it('[US-25] CA4 [E2-R2] u1 no puede desbloquear B-001 que ya tiene EN_USO', async () => {
    await noDisponible({ accion: 'desbloquear', veh: 'B-001', usuario: 'u1', estado: 'EN_USO', prepara: (db) => { prestar(db, 'u1', 'B-001', '09:00:00'); } });
  });
  it('[US-34] CA2 [E2-R8] u1 no puede devolver en ST-09 inactiva', async () => {
    await rechazoDev({ veh: 'B-001', inicio: '09:10:00', cuerpo: { estacionId: 'ST-09' }, status: 409, code: 'ESTACION_NO_OPERATIVA' });
  });
  it('[US-34] CA3 [E2-R8] u1 no puede devolver en ST-99 inexistente', async () => {
    await rechazoDev({ veh: 'B-001', inicio: '09:10:00', cuerpo: { estacionId: 'ST-99' }, status: 409, code: 'ESTACION_NO_OPERATIVA' });
  });
  it('[US-34] CA4 [E2-R8] u1 devuelve B-001 en ST-05 con 8 vehículos de 12', async () => {
    const { res, db } = await devolverOk({ veh: 'B-001', inicio: '09:10:00', cuerpo: { estacionId: 'ST-05' } });
    expect(estadoVeh(db, 'B-001')).toBe('DISPONIBLE');
    expect(estacionVeh(db, 'B-001')).toBe('ST-05');
    expect(res.body.vehiculo.estacionId).toBe('ST-05');
  });
  it('[US-34] CA5 [E2-R8] u1 con P-017 no pierde batería al devolver en ST-99 inexistente', async () => {
    const { db } = await rechazoDev({ veh: 'P-017', inicio: '09:10:00', ahora: '09:20', cuerpo: { estacionId: 'ST-99' }, status: 409, code: 'ESTACION_NO_OPERATIVA' });
    expect(bateriaVeh(db, 'P-017')).toBe(20);
  });
  it('[US-34] CA6 [E2-R8] u1 recibe ESTACION_NO_OPERATIVA en ST-09 inactiva y sin docks', async () => {
    await rechazoDev({
      veh: 'B-001',
      inicio: '09:10:00',
      cuerpo: { estacionId: 'ST-09' },
      status: 409,
      code: 'ESTACION_NO_OPERATIVA',
      prepara: (db) => db.prepare('UPDATE estaciones SET capacidad = 0 WHERE id = ?').run('ST-09'),
    });
  });
  it('[US-34] CA8 [E2-R8] u1 no puede devolver B-001 en ST-09 inactiva', async () => {
    await rechazoDev({ veh: 'B-001', inicio: '09:10:00', cuerpo: { estacionId: 'ST-09' }, status: 409, code: 'ESTACION_NO_OPERATIVA' });
  });
  it('[US-34] CA9 [E2-R8] u1 devuelve P-017 en Z-01 con ST-09 inactiva', async () => {
    const { res, db } = await devolverOk({ veh: 'P-017', cuerpo: { zonaId: 'Z-01' }, prepara: (d) => inactivarST09(d) });
    expect(res.body.vehiculo.estado).toBe('FUERA_DE_ESTACION');
    expect(estadoVeh(db, 'P-017')).toBe('FUERA_DE_ESTACION');
  });
  it('[US-35] CA1 [E2-R9] u1 no puede devolver en ST-07 con 12 vehículos de 12', async () => {
    await rechazoDev({ veh: 'B-001', inicio: '09:10:00', cuerpo: { estacionId: 'ST-07' }, status: 409, code: 'ESTACION_LLENA', prepara: (db) => llenarST07(db) });
  });
  it('[US-35] CA2 [E2-R9] u1 devuelve en ST-07 con 11 vehículos de 12 y docksLibres=1', async () => {
    const { res, db } = await devolverOk({ veh: 'B-001', inicio: '09:10:00', cuerpo: { estacionId: 'ST-07' }, prepara: (d) => llenarST07(d, 11) });
    expect(estadoVeh(db, 'B-001')).toBe('DISPONIBLE');
    expect(estacionVeh(db, 'B-001')).toBe('ST-07');
    expect(res.body.vehiculo.estacionId).toBe('ST-07');
  });
  it('[US-35] CA3 [E2-R9] u1 no puede devolver en ST-07 llena con vehículos DISPONIBLE, RESERVADO y AVERIADO', async () => {
    await rechazoDev({
      veh: 'B-001',
      inicio: '09:10:00',
      cuerpo: { estacionId: 'ST-07' },
      status: 409,
      code: 'ESTACION_LLENA',
      prepara: (db) => {
        llenarST07(db);
        db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id IN ('B-002', 'B-003')").run();
        db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-004'").run();
      },
    });
  });
  it('[US-35] CA4 [E2-R9] u1 con P-017 no pierde batería al devolver en ST-07 llena', async () => {
    const { db } = await rechazoDev({ veh: 'P-017', inicio: '09:10:00', ahora: '09:20', cuerpo: { estacionId: 'ST-07' }, status: 409, code: 'ESTACION_LLENA', prepara: (d) => llenarST07(d) });
    expect(bateriaVeh(db, 'P-017')).toBe(20);
  });
  it('[US-35] CA9 [E2-R9] u1 no puede devolver P-017 en ST-07 con 12 vehículos de 12', async () => {
    await rechazoDev({ veh: 'P-017', cuerpo: { estacionId: 'ST-07' }, status: 409, code: 'ESTACION_LLENA', prepara: (db) => llenarST07(db) });
  });
  it('[US-35] CA10 [E2-R9] u1 devuelve P-017 en Z-01 aunque ST-07 esté llena', async () => {
    const { res, db } = await devolverOk({ veh: 'P-017', cuerpo: { zonaId: 'Z-01' }, prepara: (d) => llenarST07(d) });
    expect(res.body.vehiculo.estado).toBe('FUERA_DE_ESTACION');
    expect(estadoVeh(db, 'P-017')).toBe('FUERA_DE_ESTACION');
  });
  it('[US-35] CA5 [E2-R10] u1 devuelve a los 0 segundos con minutos=0', async () => {
    const { res, db, id } = await devolverOk({ veh: 'B-001', inicio: '09:10:00', ahora: '09:10:00', cuerpo: { estacionId: 'ST-05' } });
    expect(res.body.prestamo.minutos).toBe(0);
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
    expect(estadoVeh(db, 'B-001')).toBe('DISPONIBLE');
  });
  it('[US-35] CA6 [E2-R10] u1 devuelve a 1 segundo con minutos=1', async () => {
    const { res, db, id } = await devolverOk({ veh: 'B-001', inicio: '09:10:00', ahora: '09:10:01', cuerpo: { estacionId: 'ST-05' } });
    expect(res.body.prestamo.minutos).toBe(1);
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
  });
  it('[US-35] CA7 [E2-R10] u1 devuelve a los 60 segundos con minutos=1', async () => {
    const { res, db, id } = await devolverOk({ veh: 'B-001', inicio: '09:10:00', ahora: '09:11:00', cuerpo: { estacionId: 'ST-05' } });
    expect(res.body.prestamo.minutos).toBe(1);
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
  });
  it('[US-35] CA8 [E2-R10] u1 devuelve a los 61 segundos con minutos=2', async () => {
    const { res, db, id } = await devolverOk({ veh: 'B-001', inicio: '09:10:00', ahora: '09:11:01', cuerpo: { estacionId: 'ST-05' } });
    expect(res.body.prestamo.minutos).toBe(2);
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
  });
  it('[US-35] CA11 [E2-R10] u1 devuelve B-001 en ST-05 con 40 minutos', async () => {
    const { res, db, id } = await devolverOk({ veh: 'B-001', inicio: '09:10:00', ahora: '09:50', cuerpo: { estacionId: 'ST-05' } });
    expect(res.body.prestamo.minutos).toBe(40);
    expect(res.body.prestamo.estado).toBe('FINALIZADO');
    expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
    expect(res.body.vehiculo.estacionId).toBe('ST-05');
    expect(res.body.prestamo.recargoCent).toBe(0);
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
    expect(estadoVeh(db, 'B-001')).toBe('DISPONIBLE');
  });
  it('[US-35] CA12 [E2-R10] u1 devuelve P-017 en Z-01 con 10 minutos', async () => {
    const { res, db, id } = await devolverOk({ veh: 'P-017', cuerpo: { zonaId: 'Z-01' } });
    expect(res.body.prestamo.minutos).toBe(10);
    expect(res.body.prestamo.estado).toBe('FINALIZADO');
    expect(res.body.vehiculo.estado).toBe('FUERA_DE_ESTACION');
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
    expect(estadoVeh(db, 'P-017')).toBe('FUERA_DE_ESTACION');
  });
  it('[US-35] CA13 [E2-R10] u1 devuelve P-017 en Z-01 tras un rechazo en Z-02 y paga 15 minutos', async () => {
    const { app, db } = nuevaApp();
    const id = prestar(db, 'u1', 'P-017');
    const rechazo = await devolver(app, id, 'u1', { zonaId: 'Z-02' }, '09:50');
    expect(rechazo.status).toBe(409);
    expect(rechazo.body.code).toBe('ZONA_PROHIBIDA');
    const res = await devolver(app, id, 'u1', { zonaId: 'Z-01' }, '09:55');
    expect(res.status).toBe(200);
    expect(res.body.prestamo.minutos).toBe(15);
    expect(res.body.prestamo.importeCent).toBe(275);
    expect(res.body.prestamo.recargoCent).toBe(100);
    expect(res.body.vehiculo.bateria).toBe(15);
    expect(res.body.prestamo.estado).toBe('FINALIZADO');
    expect(bateriaVeh(db, 'P-017')).toBe(15);
    expect(prestamoDb(db, id).estado).toBe('FINALIZADO');
  });
  it('[US-35] CA14 [E2-R10] u1 no puede devolver P-017 en Z-02 PROHIBIDA', async () => {
    const { res } = await rechazoDev({ veh: 'P-017', cuerpo: { zonaId: 'Z-02' }, status: 409, code: 'ZONA_PROHIBIDA' });
    expect(res.body.prestamo).toBe(undefined);
  });
});
