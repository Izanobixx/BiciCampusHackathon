## 1. Datos y arnés
- [x] 1.1 Esquema en `apps/api/src/db/conexion.ts`: tabla `zonas (id, nombre, tipo)`, columna `zona_id` en `vehiculos` y en `prestamos`
- [x] 1.2 `sembrar(db)` en `apps/api/src/db/seed.ts`: Z-01 Explanada del Ágora LIBRE, Z-02 Paseo peatonal del Rectorado PROHIBIDA, Z-03 Aparcamiento ETSID LIBRE
- [x] 1.3 `apps/api/src/domain/negocio.ts`: recargoLibreCent [CR1-C5], devolucionesLibresMax [CR1-C6], ventanaDevolucionesLibresDias [CR1-C6]
- [x] 1.4 `apps/api/src/errors.ts`: 409 `ZONA_PROHIBIDA`, `DEVOLUCION_LIBRE_NO_PERMITIDA` y `DEVOLUCION_LIBRE_BLOQUEADA`

## 2. Dominio
- [x] 2.1 `apps/api/src/domain/estaciones.ts`: `docksLibres` y los contadores de disponibles ignoran los FUERA_DE_ESTACION
- [x] 2.2 `apps/api/src/domain/prestamos.ts`: función pura `devolucionesLibresEnVentana(finales, now)` (fin > now - ventana, límite exclusivo) y `libreBloqueada(...)`
- [x] 2.3 `apps/api/src/domain/prestamos.ts`: `puedeDevolverLibre(vehiculo, zona, finalesUsuario, now)` con el orden bici, zona inexistente, PROHIBIDA, BLOQUEADA
- [x] 2.4 `apps/api/src/domain/prestamos.ts`: `puedeRecoger(usuario, vehiculo, estacion, presentes)` con el orden rol, estado, estación operativa, estación llena
- [x] 2.5 `apps/api/src/domain/vehiculos.ts`: `reservable` false y `estacionId` null en FUERA_DE_ESTACION; el estado no disponible gana a la batería en reservar y desbloquear

## 3. API
- [x] 3.1 `apps/api/src/routes/zonas.ts`: GET y POST /api/zonas con zod, rol GESTOR antes de validar, id `Z-nn` siguiente libre; registrar en `app.ts`
- [x] 3.2 `POST /api/prestamos/:id/devolver`: validar cuerpo con exactamente uno de `zonaId` o `estacionId`; NO_ES_TITULAR antes que el cuerpo; el orden de design.md
- [x] 3.3 Devolución con `zonaId`: transacción que cierra el préstamo (`zona_id`, `destino_id` null), deja el vehículo FUERA_DE_ESTACION con `zona_id` y suma recargoLibreCent a `recargoCent`; 200 con `zonaId` en `prestamo` y `vehiculo`
- [x] 3.4 `apps/api/src/routes/vehiculos.ts`: `POST /api/vehiculos/:id/recoger` (200 DISPONIBLE, `zona_id` null, batería intacta, sin horario)
- [x] 3.5 `GET /api/vehiculos`: filtro `estado` (enum exacto, 422 si no), lista FUERA_DE_ESTACION, AVERIADO sin estación solo con `estado=AVERIADO`, `zonaId` en cada vehículo
- [x] 3.6 Comprobar que `GET /api/estaciones` y `GET /api/estaciones/:id` calculan `docksLibres`, `bicisDisponibles` y `patinetesDisponibles` sin los FUERA_DE_ESTACION
