## 1. Dominio
- [ ] 1.1 En `apps/api/src/domain/incidencias.ts`: `estadoAlDevolver(gravesSinResolver)` que da AVERIADO si es mayor que 0 y DISPONIBLE si no (sustituye el stub de `extensiones.ts`) [E4-R5]
- [ ] 1.2 En `incidencias.ts`: `debeLiberarse(estadoVehiculo, gravesSinResolver)` que da true solo si el vehículo está AVERIADO y no quedan GRAVE sin resolver [E4-R11]
- [ ] 1.3 En `incidencias.ts`: `anulaCobro(incidenciasTitular, inicio)` que da true si alguna GRAVE del titular sobre el vehículo del préstamo tiene `creada` >= `inicio` (comparando `Date`, cualquier estado) [E4-R7]

## 2. Persistencia
- [ ] 2.1 En `apps/api/src/db/incidencias-repo.ts`: `gravesSinResolver(db, vehiculoId)` (ABIERTA o EN_REPARACION, cualquier usuario) y `gravesDeUsuarioSobre(db, usuarioId, vehiculoId)` con sus `creada` [E4-R5] [E4-R7]
- [ ] 2.2 En `incidencias-repo.ts`: `liberarVehiculo(db, id)` (AVERIADO a DISPONIBLE, `estacion_id` intacto) y `recargarBateria(db, id)` con `bateriaCompletaPct` solo si el vehículo es patinete [E4-R11]
- [ ] 2.3 En `apps/api/src/db/prestamos-repo.ts`: `finalizarPrestamo` recibe el estado final del vehículo (DISPONIBLE o AVERIADO) en vez de fijar DISPONIBLE [E4-R5]

## 3. API
- [ ] 3.1 En PATCH /api/incidencias/:id, tras `cambiarEstado` y en la misma transacción, si el nuevo estado es RESUELTA: recargar si es BATERIA y liberar si `debeLiberarse`; EN_REPARACION no toca el vehículo [E4-R11]
- [ ] 3.2 En POST /api/prestamos/:id/devolver, tras validar: calcular el estado final con `estadoAlDevolver`, pasarlo a `finalizarPrestamo` y devolver `vehiculo.estado` real [E4-R5]
- [ ] 3.3 En devolver, con el cobro de e3-tarifas ya calculado: si `anulaCobro`, poner `importeCent`, `recargoCent` y `totalCent` a 0 y `bonoAplicado` a null, y guardar los ceros; `excedido` y `bloqueo` no cambian [E4-R7]
- [ ] 3.4 Confirmar con una prueba manual que una GRAVE tras devolver no toca `importe_cent` del préstamo FINALIZADO y que el mantenimiento no cambia una reserva ANULADA [E4-R7] [E4-R5]

## 4. Pruebas unitarias de lógica pura
- [ ] 4.1 `estadoAlDevolver`, `debeLiberarse` y `anulaCobro` (GRAVE de otro usuario, de otro vehículo, LEVE, anterior a `inicio`, RESUELTA) en `apps/api/test/unit/efectos.test.ts`
