## 1. Dominio
- [ ] 1.1 En `apps/api/src/domain/panel.ts`: `disponibilidadPct(disponibles, operativos)` con enteros, half-up a 1 decimal y 0 si `operativos` es 0 [E4-PANEL]
- [ ] 1.2 `calcularTop3(salidas, now)` con la constante de 168 h: solo `inicio` posterior a reloj − 168 h, orden por salidas desc y id asc, máximo 3 [E4-PANEL]
- [ ] 1.3 `exigirGestor(rol)` que lanza `ROL_NO_AUTORIZADO` (409) si no es GESTOR [E4-PANEL]
- [ ] 1.4 En `apps/api/src/domain/incidencias.ts`: `estadoTrasGrave(estado)` que devuelve AVERIADO para DISPONIBLE, RESERVADO y AVERIADO, y deja EN_USO como está [E4-R5]

## 2. Persistencia
- [ ] 2.1 En `apps/api/src/db/panel-repo.ts`: conteo de vehículos DISPONIBLE, AVERIADO y totales; préstamos con `inicio`, `fin`, `importe_cent`, `recargo_cent`, `estado` y `origen_id`; incidencias abiertas por gravedad; nombre de estación [E4-PANEL]
- [ ] 2.2 En `apps/api/src/db/incidencias-repo.ts`: `averiarVehiculo(db, id)` (estado AVERIADO, `estacion_id` intacto) y `anularReservaActiva(db, vehiculoId)` (ACTIVA a `ANULADA`) [E4-R5]

## 3. API
- [ ] 3.1 `apps/api/src/routes/panel.ts`: GET /api/panel con usuario (422), rol GESTOR (409) y 200 con la forma de design.md; reutilizar `diaNatural`; registrarla en `apps/api/src/app.ts` [E4-PANEL]
- [ ] 3.2 En POST /api/vehiculos/:id/incidencias, tras R1 a R4 y en la misma transacción: si la gravedad es GRAVE aplicar `estadoTrasGrave`, `averiarVehiculo` y, si estaba RESERVADO, `anularReservaActiva`; devolver `vehiculo.estado` actualizado [E4-R5]
- [ ] 3.3 Confirmar con una prueba manual que reservar y desbloquear de un AVERIADO ya dan `VEHICULO_NO_DISPONIBLE` y que u1 puede reservar otro vehículo tras anularse su reserva [E4-R7]

## 4. Pruebas unitarias de lógica pura
- [ ] 4.1 `disponibilidadPct` (79 de 80 da 98.8; 78 de 79 da 98.7; 0 de 0 da 0) y `calcularTop3` (empate y límite de 168 h) en `apps/api/test/unit/panel.test.ts`
