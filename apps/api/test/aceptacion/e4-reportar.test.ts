import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { nuevaApp } from '../../src/arnes';

type Db = ReturnType<typeof nuevaApp>['db'];

const RELOJ = '2026-12-01T09:10:00+01:00';

function reportar(
  app: ReturnType<typeof nuevaApp>['app'],
  vehiculo: string,
  cuerpo: Record<string, unknown>,
  usuario: string | null = 'u1',
  reloj: string = RELOJ,
) {
  let r = request(app).post(`/api/vehiculos/${vehiculo}/incidencias`).set('X-Reloj', reloj);
  if (usuario !== null) r = r.set('X-Usuario', usuario);
  return r.send(cuerpo);
}

function estadoVehiculo(db: Db, id: string): string {
  return (db.prepare('SELECT estado FROM vehiculos WHERE id = ?').get(id) as { estado: string }).estado;
}

function totalIncidencias(db: Db): number {
  return (db.prepare('SELECT COUNT(*) AS n FROM incidencias').get() as { n: number }).n;
}

function dia(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date(iso));
}

function incidenciasDelDia(db: Db, usuario: string, diaMadrid: string): number {
  const filas = db.prepare('SELECT creada FROM incidencias WHERE usuario_id = ?').all(usuario) as { creada: string }[];
  return filas.filter((f) => dia(f.creada) === diaMadrid).length;
}

function insertar(
  db: Db,
  usuario: string,
  vehiculo: string,
  tipo: string,
  estado = 'ABIERTA',
  creada = '2026-12-01T08:00:00+01:00',
) {
  const gravedad = tipo === 'FRENOS' || tipo === 'PINCHAZO' ? 'GRAVE' : 'LEVE';
  db.prepare(
    'INSERT INTO incidencias (vehiculo_id, usuario_id, tipo, gravedad, estado, descripcion, creada) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(vehiculo, usuario, tipo, gravedad, estado, 'Incidencia previa de prueba', creada);
}

async function rechazoDescripcion(descripcion: unknown, omitir = false) {
  const { app, db } = nuevaApp();
  const antes = totalIncidencias(db);
  const cuerpo: Record<string, unknown> = { tipo: 'OTRO' };
  if (!omitir) cuerpo.descripcion = descripcion;
  const res = await reportar(app, 'B-005', cuerpo);
  expect(res.status).toBe(422);
  expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
  expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
  expect(totalIncidencias(db)).toBe(antes);
}

async function aceptada(descripcion: string, esperada: string) {
  const { app, db } = nuevaApp();
  const antes = totalIncidencias(db);
  const res = await reportar(app, 'B-005', { tipo: 'OTRO', descripcion });
  expect(res.status).toBe(201);
  expect(res.body.incidencia.estado).toBe('ABIERTA');
  expect(res.body.incidencia.descripcion).toBe(esperada);
  expect(res.body.incidencia.vehiculoId).toBe('B-005');
  expect(res.body.incidencia.usuarioId).toBe('u1');
  expect(res.body.incidencia.tipo).toBe('OTRO');
  expect(res.body.incidencia.gravedad).toBe('LEVE');
  expect(res.body.incidencia.creadaEn).toBe('2026-12-01T08:10:00.000Z');
  expect(res.body.vehiculo.estado).toBe('DISPONIBLE');
  expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
  expect(totalIncidencias(db)).toBe(antes + 1);
  const fila = db
    .prepare("SELECT estado, descripcion FROM incidencias WHERE vehiculo_id = 'B-005' AND usuario_id = 'u1'")
    .get() as { estado: string; descripcion: string };
  expect(fila.estado).toBe('ABIERTA');
  expect(fila.descripcion).toBe(esperada);
}

describe('e4-reportar', () => {
  it('[US-63] CA1 [E4-R1] u1 no puede reportar con descripción de 3 caracteres', async () => {
    await rechazoDescripcion('mal');
  });
  it('[US-63] CA2 [E4-R1] u1 no puede reportar con descripción de 4 caracteres', async () => {
    await rechazoDescripcion('malo');
  });
  it('[US-63] CA3 [E4-R1] u1 reporta con descripción de 5 caracteres', async () => {
    await aceptada('falla', 'falla');
  });
  it('[US-63] CA4 [E4-R1] u1 reporta con descripción de 200 caracteres', async () => {
    await aceptada('a'.repeat(200), 'a'.repeat(200));
  });
  it('[US-63] CA5 [E4-R1] u1 no puede reportar con descripción de 201 caracteres', async () => {
    await rechazoDescripcion('a'.repeat(201));
  });
  it('[US-63] CA6 [E4-R1] u1 no puede reportar con descripción vacía', async () => {
    await rechazoDescripcion('');
  });
  it('[US-63] CA7 [E4-R1] u1 no puede reportar sin descripción', async () => {
    await rechazoDescripcion(undefined, true);
  });
  it('[US-63] CA8 [E4-R1] u1 no puede reportar con 5 espacios', async () => {
    await rechazoDescripcion('     ');
  });
  it('[US-64] CA1 [E4-R1] u1 no puede reportar con ab y 3 espacios', async () => {
    await rechazoDescripcion('ab   ');
  });
  it('[US-64] CA2 [E4-R1] u1 reporta con falla rodeada de espacios', async () => {
    await aceptada('  falla  ', 'falla');
  });
  it('[US-64] CA3 [E4-R1] u1 reporta con 200 caracteres y 3 espacios finales', async () => {
    await aceptada('a'.repeat(200) + '   ', 'a'.repeat(200));
  });
  it('[US-64] CA4 [E4-R1] u1 no puede reportar con una descripción numérica', async () => {
    await rechazoDescripcion(12345);
  });
  it('[US-64] CA5 [E4-R1] u1 reporta con 5 eñes (10 bytes)', async () => {
    await aceptada('ñññññ', 'ñññññ');
  });
  it('[US-64] CA6 [E4-R1] u1 reporta con 200 eñes (400 bytes)', async () => {
    await aceptada('ñ'.repeat(200), 'ñ'.repeat(200));
  });
  it('[US-64] CA7 [E4-R1] u1 no puede reportar con 201 eñes', async () => {
    await rechazoDescripcion('ñ'.repeat(201));
  });
  it('[US-65] CA1 [E4-R1] entrada inválida gana sobre descripción corta', async () => {
    const { app, db } = nuevaApp();
    const res = await reportar(app, 'B-005', { tipo: 'RUEDA', descripcion: 'mal' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
  });
  it('[US-65] CA2 [E4-R1] u1 no puede reportar sin tipo', async () => {
    const { app, db } = nuevaApp();
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-005', { descripcion: 'Sillín flojo' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-65] CA3 [E4-R1] u1 no puede reportar con tipo desconocido', async () => {
    const { app, db } = nuevaApp();
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-005', { tipo: 'RUEDA', descripcion: 'Sillín flojo' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-65] CA4 [E4-R1] u1 no puede reportar sobre B-999 inexistente', async () => {
    const { app, db } = nuevaApp();
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-999', { tipo: 'OTRO', descripcion: 'Sillín flojo' });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NO_ENCONTRADO');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-65] CA5 [E4-R1] 422 de entrada gana sobre 404 en B-999 sin tipo', async () => {
    const { app } = nuevaApp();
    const res = await reportar(app, 'B-999', { descripcion: 'Sillín flojo' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
  });
  it('[US-65] CA6 [E4-R1] no se puede reportar sin cabecera X-Usuario', async () => {
    const { app, db } = nuevaApp();
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-005', { tipo: 'OTRO', descripcion: 'Sillín flojo' }, null);
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('PARAMETRO_INVALIDO');
    expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-65] CA7 [E4-R1] u4 operario reporta LUCES en B-004', async () => {
    const { app, db } = nuevaApp();
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' }, 'u4');
    expect(res.status).toBe(201);
    expect(res.body.incidencia.usuarioId).toBe('u4');
    expect(res.body.incidencia.estado).toBe('ABIERTA');
    expect(res.body.incidencia.gravedad).toBe('LEVE');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
    const fila = db
      .prepare("SELECT estado FROM incidencias WHERE usuario_id = 'u4' AND vehiculo_id = 'B-004' AND tipo = 'LUCES'")
      .get() as { estado: string } | undefined;
    expect(fila?.estado).toBe('ABIERTA');
  });
  it('[US-65] CA8 [E4-R1] u5 gestor reporta LUCES en B-004', async () => {
    const { app, db } = nuevaApp();
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' }, 'u5');
    expect(res.status).toBe(201);
    expect(res.body.incidencia.usuarioId).toBe('u5');
    expect(res.body.incidencia.estado).toBe('ABIERTA');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
    const fila = db
      .prepare("SELECT estado FROM incidencias WHERE usuario_id = 'u5' AND vehiculo_id = 'B-004' AND tipo = 'LUCES'")
      .get() as { estado: string } | undefined;
    expect(fila?.estado).toBe('ABIERTA');
  });
  it('[US-64] CA8 [E4-R1] descripción corta gana sobre TIPO_NO_APLICABLE en una bici', async () => {
    const { app, db } = nuevaApp();
    const res = await reportar(app, 'B-005', { tipo: 'BATERIA', descripcion: 'mal' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
  });
  it('[US-66] CA8 [E4-R1] descripción corta gana sobre INCIDENCIA_DUPLICADA', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES');
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'mal' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('DESCRIPCION_INVALIDA');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-68] CA7 [E4-R2] TIPO_NO_APLICABLE gana sobre el límite diario', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES');
    insertar(db, 'u1', 'B-004', 'CADENA');
    insertar(db, 'u1', 'B-004', 'OTRO');
    insertar(db, 'u1', 'B-005', 'LUCES');
    insertar(db, 'u1', 'B-005', 'CADENA');
    const res = await reportar(app, 'B-005', { tipo: 'BATERIA', descripcion: 'Sin batería' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('TIPO_NO_APLICABLE');
    expect(estadoVehiculo(db, 'B-005')).toBe('DISPONIBLE');
    expect(incidenciasDelDia(db, 'u1', '2026-12-01')).toBe(5);
  });
  it('[US-66] CA1 [E4-R3] u1 no puede repetir LUCES en B-004 ABIERTA', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'ABIERTA');
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('INCIDENCIA_DUPLICADA');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-66] CA2 [E4-R3] u1 no puede repetir LUCES en B-004 EN_REPARACION', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'EN_REPARACION');
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'Luz trasera sigue sin encender' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('INCIDENCIA_DUPLICADA');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-66] CA3 [E4-R3] u1 repite LUCES en B-004 tras resolverse', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'RESUELTA');
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'Luz trasera vuelve a fallar' });
    expect(res.status).toBe(201);
    expect(res.body.incidencia.estado).toBe('ABIERTA');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
    expect(totalIncidencias(db)).toBe(antes + 1);
  });
  it('[US-66] CA4 [E4-R3] u2 reporta LUCES en B-004 aunque u1 ya lo hizo', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'ABIERTA');
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' }, 'u2');
    expect(res.status).toBe(201);
    expect(res.body.incidencia.usuarioId).toBe('u2');
    expect(res.body.incidencia.estado).toBe('ABIERTA');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
  });
  it('[US-66] CA5 [E4-R3] u1 reporta CADENA en B-004 con LUCES abierta', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'ABIERTA');
    const res = await reportar(app, 'B-004', { tipo: 'CADENA', descripcion: 'Cadena suelta' });
    expect(res.status).toBe(201);
    expect(res.body.incidencia.tipo).toBe('CADENA');
    expect(res.body.incidencia.estado).toBe('ABIERTA');
    expect(estadoVehiculo(db, 'B-004')).toBe('DISPONIBLE');
  });
  it('[US-66] CA6 [E4-R3] u1 reporta LUCES en B-005 con LUCES abierta en B-004', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'ABIERTA');
    const res = await reportar(app, 'B-005', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(res.status).toBe(201);
    expect(res.body.incidencia.vehiculoId).toBe('B-005');
    expect(res.body.incidencia.estado).toBe('ABIERTA');
  });
  it('[US-66] CA7 [E4-R3] u1 no puede repetir FRENOS en B-006 AVERIADO', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-006', 'FRENOS', 'ABIERTA');
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-006'").run();
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-006', { tipo: 'FRENOS', descripcion: 'Frenos sin respuesta' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('INCIDENCIA_DUPLICADA');
    expect(estadoVehiculo(db, 'B-006')).toBe('AVERIADO');
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-68] CA8 [E4-R3] INCIDENCIA_DUPLICADA gana sobre el límite diario', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES', 'ABIERTA');
    insertar(db, 'u1', 'B-004', 'CADENA');
    insertar(db, 'u1', 'B-004', 'OTRO');
    insertar(db, 'u1', 'B-005', 'LUCES');
    insertar(db, 'u1', 'B-005', 'CADENA');
    const res = await reportar(app, 'B-004', { tipo: 'LUCES', descripcion: 'Luz trasera no enciende' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('INCIDENCIA_DUPLICADA');
    expect(incidenciasDelDia(db, 'u1', '2026-12-01')).toBe(5);
  });
  it('[US-68] CA1 [E4-R4] u1 reporta su 5.ª incidencia del día', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES');
    insertar(db, 'u1', 'B-004', 'CADENA');
    insertar(db, 'u1', 'B-004', 'OTRO');
    insertar(db, 'u1', 'B-005', 'LUCES');
    expect(incidenciasDelDia(db, 'u1', '2026-12-01')).toBe(4);
    const res = await reportar(app, 'B-005', { tipo: 'CADENA', descripcion: 'Cadena floja' });
    expect(res.status).toBe(201);
    expect(res.body.incidencia.estado).toBe('ABIERTA');
    expect(incidenciasDelDia(db, 'u1', '2026-12-01')).toBe(5);
  });
  it('[US-68] CA2 [E4-R4] u1 no puede reportar la 6.ª del día', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES');
    insertar(db, 'u1', 'B-004', 'CADENA');
    insertar(db, 'u1', 'B-004', 'OTRO');
    insertar(db, 'u1', 'B-005', 'LUCES');
    insertar(db, 'u1', 'B-005', 'CADENA');
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-005', { tipo: 'OTRO', descripcion: 'Ruido al frenar' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('LIMITE_INCIDENCIAS');
    expect(incidenciasDelDia(db, 'u1', '2026-12-01')).toBe(5);
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-68] CA3 [E4-R4] u2 reporta aunque u1 haya llegado al límite', async () => {
    const { app, db } = nuevaApp();
    insertar(db, 'u1', 'B-004', 'LUCES');
    insertar(db, 'u1', 'B-004', 'CADENA');
    insertar(db, 'u1', 'B-004', 'OTRO');
    insertar(db, 'u1', 'B-005', 'LUCES');
    insertar(db, 'u1', 'B-005', 'CADENA');
    const res = await reportar(app, 'B-005', { tipo: 'OTRO', descripcion: 'Ruido al frenar' }, 'u2');
    expect(res.status).toBe(201);
    expect(res.body.incidencia.usuarioId).toBe('u2');
    expect(res.body.incidencia.estado).toBe('ABIERTA');
  });
  it('[US-68] CA4 [E4-R4] u1 reporta tras el cambio de día natural', async () => {
    const { app, db } = nuevaApp();
    const horas = ['23:10', '23:20', '23:30', '23:40', '23:50'];
    const tipos = ['LUCES', 'CADENA', 'OTRO', 'FRENOS', 'PINCHAZO'];
    horas.forEach((h, i) => insertar(db, 'u1', 'B-004', tipos[i]!, 'ABIERTA', `2026-12-01T${h}:00+01:00`));
    const res = await reportar(
      app,
      'B-005',
      { tipo: 'CADENA', descripcion: 'Cadena floja' },
      'u1',
      '2026-12-02T00:00:00+01:00',
    );
    expect(res.status).toBe(201);
    expect(res.body.incidencia.estado).toBe('ABIERTA');
    expect(incidenciasDelDia(db, 'u1', '2026-12-02')).toBe(1);
  });
  it('[US-68] CA5 [E4-R4] u1 no puede reportar a las 23:59:59 del mismo día', async () => {
    const { app, db } = nuevaApp();
    const tipos = ['LUCES', 'CADENA', 'OTRO', 'FRENOS', 'PINCHAZO'];
    tipos.forEach((t) => insertar(db, 'u1', 'B-004', t, 'ABIERTA', '2026-12-01T00:05:00+01:00'));
    const antes = totalIncidencias(db);
    const res = await reportar(
      app,
      'B-005',
      { tipo: 'CADENA', descripcion: 'Cadena floja' },
      'u1',
      '2026-12-01T23:59:59+01:00',
    );
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('LIMITE_INCIDENCIAS');
    expect(incidenciasDelDia(db, 'u1', '2026-12-01')).toBe(5);
    expect(totalIncidencias(db)).toBe(antes);
  });
  it('[US-68] CA6 [E4-R4] el día se cuenta en Europe/Madrid', async () => {
    const { app, db } = nuevaApp();
    const tipos = ['LUCES', 'CADENA', 'OTRO', 'FRENOS', 'PINCHAZO'];
    tipos.forEach((t) => insertar(db, 'u1', 'B-004', t, 'ABIERTA', '2026-11-30T23:30:00Z'));
    const antes = totalIncidencias(db);
    const res = await reportar(app, 'B-005', { tipo: 'CADENA', descripcion: 'Cadena floja' });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('LIMITE_INCIDENCIAS');
    expect(incidenciasDelDia(db, 'u1', '2026-12-01')).toBe(5);
    expect(totalIncidencias(db)).toBe(antes);
  });
});
