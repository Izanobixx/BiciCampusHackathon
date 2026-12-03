## 1. Dominio
- [ ] 1.1 En apps/api/src/domain/prestamos.ts, `minutosViaje(inicio, fin)`: redondeo hacia arriba de la duración en minutos, 0 con 0 segundos [E2-R10]
- [ ] 1.2 `bateriaTrasViaje(bateria, minutos)`: null si no hay batería, si no `max(0, b - ⌊minutos / negocio.descargaMinPorPunto⌋)` [E2-R11]
- [ ] 1.3 `excedidoTrasViaje(minutos, yaExcedido)`: `yaExcedido || minutos > negocio.excesoMin` [E2-R12]
- [ ] 1.4 `validarDevolucion(ctx)`: lanza NO_ENCONTRADO (sin préstamo), NO_ES_TITULAR (de otro usuario, en cualquier estado), NO_ENCONTRADO (del titular y FINALIZADO), ESTACION_NO_OPERATIVA (inexistente o inactiva) y ESTACION_LLENA (`docksLibres === 0`) por ese orden [E2-R7] [E2-R8] [E2-R9]

## 2. Repositorio
- [ ] 2.1 En apps/api/src/db/prestamos-repo.ts, `leerPrestamo(db, id)`: fila con id, codigo, estado, usuario_id, vehiculo_id, origen_id, inicio, excedido, sea cual sea su estado; undefined si el id no existe
- [ ] 2.2 En apps/api/src/db/consultas.ts, `leerEstacion(db, id)` con capacidad y activa (activa o no), reutilizando `vehiculosPresentes` para contar docks
- [ ] 2.3 `finalizarPrestamo(db, ...)` en prestamos-repo.ts: actualiza `prestamos` (estado, fin, destino_id, excedido) y `vehiculos` (estado DISPONIBLE, estacion_id, bateria)

## 3. API
- [ ] 3.1 apps/api/src/routes/prestamos.ts: POST /api/prestamos/:id/devolver con zod (id, cuerpo, usuario), 422 antes que 404 y 409 `NO_ES_TITULAR`, en transacción y con la respuesta de design.md
- [ ] 3.2 Registrar el router en apps/api/src/app.ts bajo /api
