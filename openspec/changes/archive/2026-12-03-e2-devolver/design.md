# Diseño del change e2-devolver

## Endpoints
- POST /api/prestamos/:id/devolver. Zod: `:id` entero positivo (`/^\d+$/`); cuerpo `{ estacionId }` con `/^ST-\d{2}$/` (ST-99 es válido y da 409); `req.usuario` presente. Si no, 422 `PARAMETRO_INVALIDO`. Cuerpo ausente se trata como `{}`.
- 200: `{ prestamo: { id, codigo, estado: "FINALIZADO", vehiculoId, usuarioId, estacionOrigenId, estacionDestinoId, inicio, fin, minutos, excedido }, vehiculo: { id, estado: "DISPONIBLE", estacionId, bateria } }`. `fin` = now ISO UTC; `bateria` es null en una bici. `minutos` no se guarda: sale de `inicio` y `fin`.
- Errores `{ code, message }`: 404 `NO_ENCONTRADO`, 409 `NO_ES_TITULAR`, `ESTACION_NO_OPERATIVA`, `ESTACION_LLENA` (ya en `errors.ts`).
- Se escribe en una transacción de SQLite y solo tras validar: un rechazo no deja ningún cambio. Éxito: `prestamos.estado='FINALIZADO'`, `fin`, `destino_id`, `excedido`; `vehiculos.estado='DISPONIBLE'`, `estacion_id`, `bateria`.

## Orden de validación
- 1) 422 (id, cuerpo, usuario), D-013. 2) 404 si el id no existe. 3) 409 `NO_ES_TITULAR` si el préstamo existe y es de otro usuario, en cualquier estado. 4) 404 si es del titular y está FINALIZADO (D-074). 5) R8 estación existente y activa (ST-99 da 409, épica R8 y D-074). 6) R9 docks libres.
- R9 usa `docksLibres(capacidad, presentes)` de `domain/estaciones.ts` con `vehiculosPresentes` (DISPONIBLE, RESERVADO, AVERIADO); el vehículo devuelto es EN_USO sin estación y no cuenta. Devolver no comprueba el horario (E2-R1).

## Parámetros
- De `negocio.ts`: descargaMinPorPunto, excesoMin (y bateriaMinimaPct, ya usado). No falta ninguno.
- `minutos = ⌈(fin - inicio) / 60 s⌉` (0 si no hay segundos). Batería `max(0, b - ⌊minutos / descargaMinPorPunto⌋)`. `excedido = ya excedido || minutos > excesoMin`.

## Decisiones
- D-001, D-003, D-013, D-016, D-056 (solo la precedencia de NO_ES_TITULAR), D-071, D-074, D-075, D-076, D-077, D-078.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj y X-Usuario bastan: no hay que ampliar el arnés. Tiempos con X-Reloj en +01:00 (Europe/Madrid, diciembre).
- Préstamo de partida: llamar antes a POST /api/vehiculos/:id/desbloquear con X-Reloj = inicio y usar `prestamo.id`, o INSERT en `prestamos` con `codigo`, `origen_id`, `inicio`, `estado='EN_CURSO'` y `vehiculos.estado='EN_USO', estacion_id=NULL`. Batería de partida: la semilla (P-017 en ST-06 al 20, P-002 en ST-01 al 96).
- Estaciones por SQL sobre `vehiculos.estacion_id/estado`: ST-05 (8 de 12) y ST-07 (6 de 12) de semilla; llenar ST-07 hasta 12 o 11 moviendo vehículos; ST-09 ya es activa=0, y docksLibres=0 se logra con `UPDATE estaciones SET capacidad`. ST-99 no existe.
- Préstamo FINALIZADO (US-33 CA7, titular) y excedido=1 previo (US-38 CA5): por SQL `UPDATE prestamos`; no depende de e2-mantenimiento. US-36 CA6 devuelve P-017 por la API y reserva con u2.

## Fuera de alcance
- Mantenimiento y caducidad (e2-mantenimiento): `POST /api/mantenimiento/ejecutar`, `RESERVA_CADUCADA`.
- Importe y recargo (E3), incidencia GRAVE que deja AVERIADO al devolver (E4-R5), devolución en zona libre (CR1), selector de estaciones y consulta del préstamo en curso (D-078).
