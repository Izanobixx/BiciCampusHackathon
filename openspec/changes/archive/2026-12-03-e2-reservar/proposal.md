# Change e2-reservar

## Por qué
Es la primera mitad de E2 (ola 0): sin reservar y desbloquear no hay préstamos, y devolver (e2-devolver), caducar reservas (e2-mantenimiento) y las tarifas de E3 se apoyan en ellos.

## Qué cambia
- `POST /api/vehiculos/:id/reservar` y `POST /api/vehiculos/:id/desbloquear` en la capacidad `prestamos`.
- Cinco comprobaciones previas con orden fijo: horario, disponibilidad, bloqueo, préstamo o reserva activos y batería.
- Reservar crea una reserva ACTIVA con `expiraEn`; desbloquear crea el préstamo EN_CURSO y consume la reserva propia.
- Ampliación del arnés: `crearApp` y `nuevaApp` aceptan inyectar `politicaBloqueo`.

## Historias y reglas
US-20 a US-30 (67 escenarios). Cubre E2-R1, E2-R2, E2-R3, E2-R4 y E2-R5. Aplica D-001, D-005, D-013, D-016, D-050 y D-070 a D-073. No cubre E2-R6 (US-31, US-32) ni E2-R7 a R12 (US-33 en adelante).

## Impacto
- Depende de `nucleo`: catálogo de errores, X-Reloj, X-Usuario, semilla, `negocio.ts` y `politicaBloqueo`.
- E3 implementa `politicaBloqueo` (E3-R5) sin tocar las rutas; hasta entonces no bloquea a nadie en producción.
- e2-mantenimiento añade `RESERVA_CADUCADA` y el proceso de caducidad sobre las reservas que crea este change; e2-devolver cierra los préstamos EN_CURSO.
- E1 verá los vehículos RESERVADO y EN_USO; al desbloquear, el vehículo deja de tener estación.
