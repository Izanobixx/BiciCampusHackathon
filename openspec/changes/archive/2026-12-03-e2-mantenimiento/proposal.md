# Propuesta e2-mantenimiento

## Por qué
e2-reservar deja la caducidad de la reserva y el exceso de 4 horas fuera de alcance: una reserva vencida sigue ocupando el vehículo y el préstamo largo nunca se marca como excedido salvo al devolver. Este change añade el proceso de mantenimiento (D-068) y el trato de la reserva caducada (D-073).

## Qué cambia
- Nuevo POST /api/mantenimiento/ejecutar: caduca las reservas con `now >= expiraEn` (vehículo a DISPONIBLE) y marca `excedido` en los préstamos EN_CURSO de más de `excesoMin` minutos, sin cerrarlos. Responde `{ reservasCaducadas, prestamosExcedidos }` y es idempotente.
- Desbloquear devuelve 409 `RESERVA_CADUCADA` cuando la reserva propia está vencida (con o sin mantenimiento previo); tras ese aviso sobre una reserva CADUCADA, el siguiente desbloqueo funciona. Otro usuario recibe `VEHICULO_NO_DISPONIBLE` hasta el mantenimiento.
- Nueva columna `reservas.avisada` para recordar el aviso.

## Historias y reglas
- US-31 y US-32 (E2-R6), US-39 (E2-R12). Escenarios: 8, 7 y 5.
- Decisiones: D-068, D-073, D-077.

## Impacto en otras capacidades
- prestamos: sustituye el `VEHICULO_NO_DISPONIBLE` provisional de e2-reservar al desbloquear una reserva propia vencida. Los tests de e2-reservar no lo cubren, así que no se retira ningún escenario.
- E3-R4 y E3-R5 (recargo y bloqueo) leen `excedido`, que ahora también marca el mantenimiento; no se implementan aquí.
- Sin pantallas (D-078).
