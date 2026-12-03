# Propuesta: e2-web

## Por qué
E2 ya tiene API para reservar, desbloquear, devolver y caducar (e2-reservar, e2-mantenimiento y e2-devolver), pero el usuario no ve la ficha del vehículo, la cuenta atrás de la reserva ni su préstamo. Por D-015, la épica con wireframe cierra con su change `-web` en la última ola.

## Qué cambia
- Capacidad `web`: ficha del vehículo en `/vehiculos/:id` con Reservar y Desbloquear, panel global de la reserva activa con cuenta atrás, panel `Tu préstamo` con cronómetro y selector `Devolver en`, avisos con el `code` entre paréntesis y resumen tras devolver.
- Dos rutas de lectura en la API, dentro de este change (D-079): `GET /api/vehiculos/:id` y `GET /api/prestamos/actual`.
- Cliente de la API con `message` en los errores y usuario desde `localStorage` (tests de u2); hora de la pantalla desde `GET /api/salud`.
- Pendientes de e1-web: "Batería baja" en cualquier estado (D-013) y andén escalado por debajo de 1000 px.

## Historias y reglas
- US-137 (E2-R2), US-138 (E2-R2, E2-R5), US-139 (E2-R5), US-140 (E2-R6), US-141 (E2-R7) y US-142 (E2-R7 a E2-R10): 36 escenarios en 10 requisitos.
- Decisiones: D-001, D-003, D-005, D-013, D-015, D-020 a D-029, D-073 a D-075, D-078, D-079, D-080.

## Impacto
- Depende de e2-reservar, e2-mantenimiento, e2-devolver, e1-web (ficha enlazada desde `TarjetaVehiculo`, `FilaDocks`, tokens) y de `GET /api/salud` y `GET /api/estaciones` ya construidos.
- API: dos rutas nuevas de solo lectura; los endpoints existentes no cambian. Las rutas no tienen escenario de historia.
- Capacidad `prestamos`: sin cambios en su spec.
