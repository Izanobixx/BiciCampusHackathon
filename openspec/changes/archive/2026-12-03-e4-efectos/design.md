# Diseño del change e4-efectos

## Endpoints
- PATCH /api/incidencias/:id (ya existe, e4-cola): misma entrada y 200 `{ incidencia }`. Tras una transición válida y en la misma transacción, solo al pasar a RESUELTA: (1) si `tipo = BATERIA` y el vehículo es patinete, `bateria = bateriaCompletaPct` en cualquier estado (D-044); (2) si el vehículo está AVERIADO y no tiene incidencias GRAVE ABIERTA o EN_REPARACION (la recién resuelta ya no cuenta), pasa a DISPONIBLE con `estacion_id` intacto. EN_REPARACION no toca el vehículo. EN_USO y DISPONIBLE conservan su estado.
- POST /api/prestamos/:id/devolver (ya existe, e2-devolver): misma entrada, errores y orden. Tras validar, antes de escribir: `graves` = incidencias GRAVE del vehículo ABIERTA o EN_REPARACION, de cualquier usuario. Estado final del vehículo: AVERIADO si `graves > 0`, si no DISPONIBLE; `estacion_id` = destino. `vehiculo.estado` del 200 lo refleja. `finalizarPrestamo` recibe el estado en vez de fijar DISPONIBLE.
- Cobro cero (R7): si hay una GRAVE con `usuario_id` = titular, `vehiculo_id` = vehículo del préstamo y `creada` >= `inicio` del préstamo (cualquier estado, también RESUELTA), `importeCent = recargoCent = totalCent = 0` y `bonoAplicado` null; se guardan en el préstamo. `excedido` y el bloqueo (E3-R5) se calculan como siempre (D-041). Comparar `creada` e `inicio` como `Date`, nunca como texto.
- POST /api/vehiculos/:id/incidencias, GET /api/panel y POST /api/mantenimiento/ejecutar: sin cambios de código; US-70 CA1, CA3, CA5, CA8, US-72 CA1, CA2 y CA5 a CA8 fijan con tests lo que ya hacen e4-panel y e2-mantenimiento.

## Orden de validación
- PATCH y devolver: sin cambios (PATCH: usuario, rol, entrada, existencia, transición; devolver: 422, 404, NO_ES_TITULAR, estación, docks). Los efectos solo ocurren si se llega al 200; un rechazo no cambia nada.

## Parámetros
- De `negocio.ts`: `bateriaCompletaPct` [E4-R11] (ya existe), `bateriaMinimaPct` (US-78 CA4, ya usado por reservar). No falta ninguno.

## Decisiones
- D-040, D-041, D-044, D-047, D-042, D-066, D-045, D-036, D-013.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` ({ app, db } sembrada), X-Reloj en +01:00 y X-Usuario bastan. No hace falta ampliarlo.
- Préstamos: desbloquear por HTTP con X-Reloj = inicio y usar `prestamo.id`, o INSERT en `prestamos` + `vehiculos.estado='EN_USO', estacion_id=NULL`. Reportar por HTTP; incidencias de partida y estados (B-003 con dos GRAVE, B-004 LEVE, P-018 BATERIA) por SQL: INSERT en `incidencias` (`vehiculo_id`, `usuario_id`, `tipo`, `gravedad`, `estado`, `descripcion`, `creada`) y UPDATE de `vehiculos.estado`.
- PATCH: id = `INC-` + número de fila con 3 dígitos (`SELECT id FROM incidencias WHERE vehiculo_id = ? AND tipo = ?`). Batería de semilla: P-018 = 19, P-002 = 96. Excedido previo de u1 (US-71 CA6) por INSERT de un FINALIZADO con `excedido=1`.
- DEPENDENCIA: US-71 lee `importeCent` y `recargoCent` de la respuesta de devolver y `USUARIO_BLOQUEADO` real: los añade e3-tarifas (importes, `politicaBloqueo` real, `calcularImporte`). Debe estar integrado antes de construir y de probar US-71 y US-72 CA4; sin él devolver no devuelve importes.

## Fuera de alcance
- GRAVE sobre FUERA_DE_ESTACION y devolución en zona libre (D-061, CR1); recargo de devolución libre (D-053).
- Cálculo de tarifas, bonos y bloqueo (E3). Pantallas (e4-web).
