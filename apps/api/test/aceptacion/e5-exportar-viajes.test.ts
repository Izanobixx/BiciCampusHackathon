import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

const CABECERA = 'codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur';

type Db = ReturnType<typeof nuevaApp>['db'];

function insertar(db: Db, codigo: string, usuario: string, vehiculo: string, inicio: string, fin: string | null, estado: string) {
  db.prepare(
    `INSERT INTO prestamos(codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado)
     VALUES (?, ?, ?, 'ST-01', ?, ?, ?, ?)`,
  ).run(codigo, usuario, vehiculo, fin === null ? null : 'ST-01', inicio, fin, estado);
}

async function pedir(app: ReturnType<typeof nuevaApp>['app'], id: string, usuario?: string) {
  let r = request(app)
    .get(`/api/usuarios/${id}/viajes.csv`)
    .buffer(true)
    .parse((res, cb) => {
      const trozos: Buffer[] = [];
      res.on('data', (t: Buffer) => trozos.push(t));
      res.on('end', () => cb(null, Buffer.concat(trozos)));
    });
  if (usuario !== undefined) r = r.set('X-Usuario', usuario);
  const res = await r;
  const bytes: Buffer = Buffer.isBuffer(res.body) ? res.body : Buffer.alloc(0);
  const texto = bytes.toString('utf8');
  const sinBom = texto.replace(/^﻿/, '');
  let json: any = {};
  if ((res.headers['content-type'] ?? '').includes('json')) {
    try { json = JSON.parse(texto); } catch { json = {}; }
  }
  return { res, bytes, texto, sinBom, json };
}

function filas(sinBom: string): string[][] {
  const lineas = sinBom.split('\r\n');
  if (lineas[lineas.length - 1] === '') lineas.pop();
  return lineas.slice(1).map((l) => l.split(';'));
}

describe('e5-exportar-viajes', () => {
  it('[US-80] CA1 [E5-R1] u3 descarga sus 2 viajes, el más reciente primero', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'BC-U2AA', 'u2', 'B-001', '2026-11-05T11:00:00+01:00', '2026-11-05T12:00:00+01:00', 'FINALIZADO');
    const r = await pedir(app, 'u3', 'u3');
    expect(r.res.status).toBe(200);
    const f = filas(r.sinBom);
    expect(f.length).toBe(2);
    expect(f[0]![6]).toBe('2026-11-20T12:00');
    expect(f[1]![6]).toBe('2026-11-02T12:00');
    expect(f[0]![0]).toBe('BC-D050B');
    expect(f[1]![0]).toBe('BC-D050A');
    expect(r.sinBom.includes('BC-U2AA')).toBe(false);
  });

  it('[US-80] CA2 [E5-R1] u1 no puede descargar los viajes de u3', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3', 'u1');
    expect(r.res.status).toBe(409);
    expect(r.json.code).toBe('NO_ES_TITULAR');
    expect(r.texto.includes('BC-D050')).toBe(false);
  });

  it('[US-80] CA3 [E5-R1] u4 OPERARIO no puede descargar los viajes de u3', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3', 'u4');
    expect(r.res.status).toBe(409);
    expect(r.json.code).toBe('NO_ES_TITULAR');
    expect(r.texto.includes('BC-D050')).toBe(false);
  });

  it('[US-80] CA4 [E5-R1] el préstamo EN_CURSO de P-002 no aparece', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'BC-T4FIN', 'u1', 'B-001', '2026-11-12T11:00:00+01:00', '2026-11-12T12:00:00+01:00', 'FINALIZADO');
    insertar(db, 'BC-T4CUR', 'u1', 'P-002', '2026-11-13T11:00:00+01:00', null, 'EN_CURSO');
    const r = await pedir(app, 'u1', 'u1');
    expect(r.res.status).toBe(200);
    const f = filas(r.sinBom);
    expect(f.length).toBe(1);
    expect(f[0]![1]).toBe('B-001');
    expect(r.sinBom.includes('P-002')).toBe(false);
  });

  it('[US-80] CA5 [E5-R1] sin cabecera X-Usuario da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u1');
    expect(r.res.status).toBe(422);
    expect(r.json.code).toBe('PARAMETRO_INVALIDO');
    expect(r.texto.includes(';')).toBe(false);
  });

  it('[US-80] CA6 [E5-R1] X-Usuario u9 da PARAMETRO_INVALIDO', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u1', 'u9');
    expect(r.res.status).toBe(422);
    expect(r.json.code).toBe('PARAMETRO_INVALIDO');
    expect(r.texto.includes(';')).toBe(false);
  });

  it('[US-80] CA7 [E5-R1] u1 pide los viajes de u9 que no existe', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u9', 'u1');
    expect(r.res.status).toBe(409);
    expect(r.json.code).toBe('NO_ES_TITULAR');
    expect(r.texto.includes(';')).toBe(false);
  });

  it('[US-80] CA8 [E5-R1] mismo fin 2026-11-10T12:00 desempata por id descendente', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'BC-T8AAA', 'u1', 'B-001', '2026-11-10T11:00:00+01:00', '2026-11-10T12:00:00+01:00', 'FINALIZADO');
    insertar(db, 'BC-T8BBB', 'u1', 'B-001', '2026-11-10T10:00:00+01:00', '2026-11-10T12:00:00+01:00', 'FINALIZADO');
    const r = await pedir(app, 'u1', 'u1');
    expect(r.res.status).toBe(200);
    const f = filas(r.sinBom);
    expect(f.length).toBe(2);
    expect(f[0]![0]).toBe('BC-T8BBB');
    expect(f[1]![0]).toBe('BC-T8AAA');
    expect(f[0]![6]).toBe('2026-11-10T12:00');
  });

  it('[US-81] CA1 [E5-R2] el cuerpo empieza con BOM UTF-8', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3', 'u3');
    expect(r.res.status).toBe(200);
    expect(r.bytes.subarray(0, 3).toString('hex')).toBe('efbbbf');
    expect(r.sinBom.startsWith(CABECERA)).toBe(true);
  });

  it('[US-81] CA2 [E5-R2] líneas con \\r\\n y campos con ;', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3', 'u3');
    expect(r.res.status).toBe(200);
    expect(r.sinBom.includes('\n')).toBe(true);
    expect(r.sinBom.replace(/\r\n/g, '').includes('\n')).toBe(false);
    expect(r.sinBom.replace(/\r\n/g, '').includes('\r')).toBe(false);
    const lineas = r.sinBom.split('\r\n').filter((l) => l !== '');
    for (const l of lineas) expect(l.split(';').length).toBe(11);
  });

  it('[US-81] CA3 [E5-R2] cabecera más 2 filas son 3 líneas', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3', 'u3');
    expect(r.res.status).toBe(200);
    const lineas = r.sinBom.split('\r\n');
    expect(lineas[0]).toBe(CABECERA);
    if (lineas[lineas.length - 1] === '') lineas.pop();
    expect(lineas.length).toBe(3);
  });

  it('[US-81] CA4 [E5-R2] el cuerpo termina con \\r\\n tras la última fila', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3', 'u3');
    expect(r.res.status).toBe(200);
    expect(r.sinBom.endsWith('\r\n')).toBe(true);
    expect(r.sinBom.endsWith('\r\n\r\n')).toBe(false);
    expect(r.sinBom.split('\r\n').length).toBe(4);
  });

  it('[US-81] CA5 [E5-R2] cabeceras Content-Type y Content-Disposition', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u3', 'u3');
    expect(r.res.status).toBe(200);
    expect(r.res.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(r.res.headers['content-disposition']).toBe('attachment; filename="viajes.csv"');
  });

  it('[US-81] CA6 [E5-R5] u1 sin préstamos FINALIZADO recibe solo la cabecera', async () => {
    const { app } = nuevaApp();
    const r = await pedir(app, 'u1', 'u1');
    expect(r.res.status).toBe(200);
    expect(r.bytes.subarray(0, 3).toString('hex')).toBe('efbbbf');
    expect(r.sinBom).toBe(CABECERA + '\r\n');
  });

  it('[US-81] CA7 [E5-R5] u1 solo con un préstamo EN_CURSO de B-001 recibe solo la cabecera', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'BC-T7CUR', 'u1', 'B-001', '2026-11-13T11:00:00+01:00', null, 'EN_CURSO');
    const r = await pedir(app, 'u1', 'u1');
    expect(r.res.status).toBe(200);
    expect(r.bytes.subarray(0, 3).toString('hex')).toBe('efbbbf');
    expect(r.sinBom).toBe(CABECERA + '\r\n');
  });
});
