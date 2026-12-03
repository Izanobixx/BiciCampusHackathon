# Diseño del change e2-mantenimiento

## Endpoints
- POST /api/mantenimiento/ejecutar, sin cuerpo (se ignora). Zod: `req.usuario` presente; si no, 422 `PARAMETRO_INVALIDO` (como los demás endpoints; ningún usuario autenticado queda excluido por rol, D-068). No tiene otros errores ni codes nuevos y no comprueba el horario.
- 200: `{ reservasCaducadas, prestamosExcedidos }`, solo lo que cambia esa ejecución (una segunda seguida da 0 y 0). Todo en una transacción de SQLite.
- Caducar: reservas `ACTIVA` con `expira <= now` pasan a `CADUCADA`; su vehículo, si está `RESERVADO`, pasa a `DISPONIBLE`. Excedido: préstamos `EN_CURSO` con `excedido = 0` y `minutosViaje(inicio, now) > excesoMin` pasan a `excedido = 1` (no se cierra ni se toca el vehículo).
- POST /api/vehiculos/:id/desbloquear cambia: añade 409 `RESERVA_CADUCADA` (ya en `errors.ts`). `reservar` no cambia.
- Aviso: nueva columna `reservas.avisada INTEGER NOT NULL DEFAULT 0` en el esquema de `db/conexion.ts`. El rechazo `RESERVA_CADUCADA` sobre una reserva `CADUCADA` pone `avisada = 1`; la marca MUST persistir aunque la respuesta sea 409, así que se escribe fuera de la transacción que revierte (la ruta captura el error, confirma y lo lanza después).

## Orden de validación
- Desbloquear: 422 (id, usuario) y 404 como hasta ahora; luego R1 horario, R2 disponibilidad, `RESERVA_CADUCADA`, R3 bloqueo, R4, R5.
- R2 deja pasar el vehículo RESERVADO con reserva propia ACTIVA ya vencida (hoy da `VEHICULO_NO_DISPONIBLE`, provisional según e2-reservar) para que llegue a `RESERVA_CADUCADA`. Otro usuario sigue recibiendo `VEHICULO_NO_DISPONIBLE`.
- `RESERVA_CADUCADA` salta si, siendo el vehículo del desbloqueo, la reserva propia está ACTIVA vencida (nunca marca nada, se repite) o si la más reciente de ese usuario sobre ese vehículo está `CADUCADA` con `avisada = 0` (el vehículo es DISPONIBLE por R2). Una reserva vencida de otro vehículo no cuenta para R4 (D-073, ya hecho).

## Parámetros
- De `negocio.ts`: reservaMin, excesoMin. No falta ninguno.

## Decisiones
- D-001, D-013, D-016, D-068, D-073, D-077.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj (+01:00, 2026-12-01) y X-Usuario bastan: no hay que ampliar el arnés. La semilla no tiene reservas ACTIVA ni préstamos EN_CURSO, así que los contadores de la respuesta son exactos.
- Reserva de partida: POST reservar con X-Reloj 09:10, o INSERT en `reservas` (`creada`, `expira`, `estado='ACTIVA'`) con `vehiculos.estado='RESERVADO'`, como e2-reservar. "CADUCADA tras el mantenimiento": llamar antes a POST /api/mantenimiento/ejecutar con X-Reloj 09:21.
- US-32 CA7: tras el mantenimiento, u1 desbloquea una vez (409 `RESERVA_CADUCADA`) y repite (201); no usar la columna `avisada` en el test.
- Préstamo de partida: POST desbloquear B-001 con X-Reloj 09:10, o INSERT en `prestamos` (`codigo`, `origen_id`, `inicio`, `estado='EN_CURSO'`) con `vehiculos.estado='EN_USO', estacion_id=NULL`, como e2-devolver. `excedido` se lee de `prestamos.excedido`; la reserva, de `reservas.estado`.

## Fuera de alcance
- Pantallas, cuenta atrás de la reserva y aviso en pantalla (D-078); programar el proceso (solo se llama a mano), roles del endpoint (D-068).
- Penalización y bloqueo por excedido (E3-R4, E3-R5); anulación de reservas por avería (E4-R5).
