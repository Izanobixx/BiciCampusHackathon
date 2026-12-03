# Dependencias entre épicas

La ola 0 es el change nucleo

| Acoplamiento | Consecuencia entre épicas |
|---|---|
| E1 es la fuente de verdad de estaciones, vehículos y datos semilla (E0) | E2, E3, E4 y E5 se apoyan en los datos de E1: se construyen después de E1 |
| E1 R2 (`docksLibres`) | E2 R9 (`ESTACION_LLENA`) usa la misma cuenta de docks libres |
| E1 R6 (batería menor que 20 % no es reservable) y E2 R5 (patinete necesita batería mayor o igual que 20 %) | Umbral de batería compartido (D-005): un único parámetro para las dos reglas |
| E2, historia de reservar | Incluir los escenarios de umbral de batería compartido con E1 (D-014) |
| E1 `estado` del vehículo (`DISPONIBLE`, `RESERVADO`, `EN_USO`, `AVERIADO`) | Lo gestionan E2 (reservar, desbloquear, devolver) y E4 (avería); E1 solo lo muestra |
| E2 R11 (la batería baja al devolver un patinete) | Cambia lo que E1 muestra como `reservable` y batería baja |
| E2 R10 (minutos usados al devolver) | E3 R1 calcula el importe con esos `minutos` |
| E2 R12 (`excedido` al superar 4 h) | E3 R4 (recargo) y E3 R5 (penalización) parten de `excedido` |
| E3 R5 (bloqueo por dos excesos) | E2 R3 (`USUARIO_BLOQUEADO`) lo consulta al reservar y desbloquear |
| E4 R5 (incidencia `GRAVE` pone el vehículo en `AVERIADO`) | E2 R2 impide reservar o desbloquear un vehículo `AVERIADO`; si estaba `RESERVADO`, la reserva de E2 se anula; si estaba `EN_USO`, la devolución de E2 R10 lo deja `AVERIADO` |
| E4 R7 (incidencia `GRAVE` del titular en un préstamo en curso) | E3 no cobra el viaje: `importeCent = 0` y sin recargo |
| E4 R11 (resolver incidencia de `BATERIA`) | Deja la batería del patinete en 100 %, lo que E1 y E2 R5 leen después |
| E4 `GET /panel` | Usa vehículos de E1, préstamos de E2 e `importeCent` y `recargoCent` de E3 |
| E5 (exportar viajes a CSV) | Usa los préstamos `FINALIZADO` de E2 con los importes de E3, y su botón va en "Mi cuenta" de E3 |
| E2 wireframe, selector "Devolver en [ETSA]" (D-078) | Lista las estaciones activas de E1; una estación llena se elige igual y da `ESTACION_LLENA` al devolver |
| E2 wireframe, cuenta atrás de la reserva (D-078) | Necesita `expiraEn` de la reserva, que E2 devuelve al reservar; no hay requisito propio en E2 |
| E2 wireframe, "Tu préstamo" en curso (D-078) | Necesita consultar el préstamo en curso del usuario: ningún endpoint de E2 lo cubre, queda trasladado a la épica que lo asuma |
| Orden de construcción recomendado en E0 | E1, luego E2, luego E3, luego E4 (E5 es stretch) |
| CR1-C4 (D-061): incidencia GRAVE sobre un FUERA_DE_ESTACION lo deja AVERIADO con `zonaId` y `estacionId` null; al resolverla (PATCH /api/incidencias/{id}, D-066) vuelve a FUERA_DE_ESTACION | Trasladado a E4 (D-014): casos B-99 y B-100 de requisitos-CR1 |
| CR1-C4 (D-060): la devolución libre deja `zonaId` en el préstamo y `destino` del CSV lo muestra | Trasladado a E5 (D-014): caso B-105 de requisitos-CR1 (GET /api/usuarios/u1/viajes.csv, destino=Z-01) |
