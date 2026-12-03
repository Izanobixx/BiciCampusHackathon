# Propuesta e2-devolver

## Por qué
E2 permite reservar y desbloquear (change e2-reservar), pero un préstamo EN_CURSO no se puede cerrar. Devolver completa el ciclo: libera el vehículo en una estación y fija los datos que E3 y E1 leen después (minutos, batería, excedido).

## Qué cambia
- Nuevo POST /api/prestamos/:id/devolver con cuerpo `{ estacionId }` (capacidad prestamos, requisitos añadidos).
- Solo el titular devuelve (R7); la estación debe existir y estar activa (R8) y tener docks libres (R9). Devolver no depende del horario (R1).
- Al devolver: `minutos` redondeado hacia arriba (R10), descarga de batería del patinete con mínimo 0 (R11) y `excedido` si se superan 240 minutos (R12).

## Historias y reglas
- US-33 (E2-R7), US-34 (E2-R1, E2-R7, E2-R8), US-35 (E2-R9, E2-R10), US-36 y US-37 (E2-R11), US-38 (E2-R12). 39 escenarios.
- Decisiones: D-074, D-075, D-076, D-077.

## Impacto en otras capacidades
- E1: la batería devuelta cambia `reservable` y `bateriaBaja`; los docks usan la cuenta de E1-R2.
- E3: calcula el importe con `minutos` y parte de `excedido`.
- e2-mantenimiento (US-39): marca `excedido` con el proceso; esta devolución respeta una marca previa.
- E4-R5 (GRAVE que deja AVERIADO al devolver) y la devolución en zona libre (CR1) quedan fuera.
- El requisito [E2-R1] de este change se llama distinto al de e2-reservar para no chocar al archivar.
