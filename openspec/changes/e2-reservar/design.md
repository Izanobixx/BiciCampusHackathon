# Diseño del change e2-reservar

## Endpoints
- POST /api/vehiculos/:id/reservar y POST /api/vehiculos/:id/desbloquear, sin cuerpo. Zod: `:id` con forma `B-nnn` o `P-nnn` y `req.usuario` presente; si no, 422 `PARAMETRO_INVALIDO`. Vehículo inexistente: 404 `NO_ENCONTRADO`.
- Reservar, 201: `{ reserva: { id, vehiculoId, usuarioId, estado: "ACTIVA", creadaEn, expiraEn }, vehiculo: { id, estado: "RESERVADO" } }`. `expiraEn = now + reservaMin` minutos.
- Desbloquear, 201: `{ prestamo: { id, codigo, estado: "EN_CURSO", vehiculoId, usuarioId, estacionOrigenId, inicio }, vehiculo: { id, estado: "EN_USO" } }`. `codigo` = `BC-` + id del préstamo con 4 cifras. `estacionOrigenId` es la estación del vehículo (`origen_id`); al desbloquear, `estacion_id` del vehículo pasa a NULL.
- Errores 409 con `{ code, message }`: FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE (ya en el catálogo de `errors.ts`).
- Cada operación va en una transacción de SQLite. Fechas guardadas y devueltas en ISO UTC (`toISOString()`) y leídas siempre con `new Date()`.

## Orden de validación
- 422 (id y usuario) antes que 404 (vehículo), D-013. Después, el orden de la tabla de reglas: R1 horario, R2 disponibilidad, R3 bloqueo, R4 préstamo o reserva activos, R5 batería. Los escenarios fijan R1 antes que todo, R2 antes que R3, R4 y R5, y R3 y R4 antes que R5.
- Hora local en Europe/Madrid (`Intl.DateTimeFormat`, sin dependencias nuevas): dentro si `horaApertura <= hora <= horaCierre:00`. Reserva vigente: `now < expira`.
- R2 al desbloquear: DISPONIBLE, o RESERVADO por el propio usuario con reserva ACTIVA vigente. R4 no cuenta la reserva del propio vehículo que se desbloquea. R4 solo cuenta reservas ACTIVA con `now < expira` (D-073).

## Parámetros
- De `negocio.ts`: horaApertura, horaCierre, reservaMin, bateriaMinimaPct, excesosBloqueo, bloqueoDias. No falta ninguno.

## Decisiones
- D-001, D-005, D-013, D-016, D-050, D-070, D-071, D-072, D-073.

## Arnés de test
- Existe `nuevaApp()` en `src/arnes.ts` (base `:memory:` sembrada, `{ app, db }`), X-Reloj y X-Usuario. Los tests escriben la hora con X-Reloj (sin fecha, 2026-12-01 en Europe/Madrid) y el usuario con X-Usuario.
- Estados de partida: creados en el propio test con SQL sobre `db` (tablas y columnas de `src/db/conexion.ts`: `reservas.creada/expira/estado`, `prestamos.codigo/origen_id/inicio/estado`, `vehiculos.estado/bateria`) o llamando antes a la API con otro X-Reloj. Los préstamos FINALIZADO (US-30 CA2) y la batería ajustada (US-27 CA5) van por SQL.
- Bloqueo: `politicaBloqueo` por defecto no bloquea, y su lógica real es de E3-R5. Hace falta ampliar el arnés (task 2.1): `crearApp(db, deps?)` y `nuevaApp(opciones?)` aceptan `{ politicaBloqueo }`, por defecto el de `extensiones.ts`. Los tests de u3 (US-22 CA5, US-25 CA1, US-28, US-30 CA6) inyectan un doble de prueba: si hay al menos `excesosBloqueo` excesos devuelve `{ bloqueado: true, hasta: último exceso + bloqueoDias días }` (27-nov 12:00 con la semilla D-050), y si no `{ bloqueado: false, hasta: null }`. El dominio trata como bloqueado solo si `bloqueado` y `now < hasta`.

## Fuera de alcance
- Caducidad y mantenimiento (E2-R6, e2-mantenimiento): `POST /api/mantenimiento/ejecutar` y `RESERVA_CADUCADA`. Desbloquear una reserva propia caducada devuelve provisionalmente `VEHICULO_NO_DISPONIBLE`, hasta que e2-mantenimiento lo cambie.
- Devolver (E2-R7 a R12, e2-devolver), la lógica real de `politicaBloqueo` (E3-R5), pantallas y endpoints de consulta (D-078).
