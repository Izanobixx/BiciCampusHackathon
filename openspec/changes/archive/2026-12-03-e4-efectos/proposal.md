# Propuesta: e4-efectos

## Por qué
e4-reportar, e4-cola y e4-panel permiten reportar, listar y cambiar el estado de una incidencia, pero las incidencias aún no tienen efecto completo sobre el vehículo y el cobro: un EN_USO con GRAVE se devuelve como DISPONIBLE, el viaje se cobra aunque el vehículo se estropeara, resolver una incidencia no libera el vehículo y resolver BATERIA no recarga el patinete.

## Qué cambia
- Devolver: el vehículo queda AVERIADO si le quedan GRAVE sin resolver y DISPONIBLE si no (R5, R6).
- Devolver: el viaje cuyo titular reportó una GRAVE sobre ese vehículo durante el préstamo se cobra a 0, aunque la GRAVE se resuelva antes (R7, D-041, D-047).
- Cambio de estado a RESUELTA: el vehículo AVERIADO sin GRAVE pendientes vuelve a DISPONIBLE en su estación y una incidencia BATERIA deja el patinete al 100 % (R11, D-044).
- Se fijan con tests los casos límite que ya cumplen e4-panel y e2-mantenimiento (EN_USO no cambia, reserva anulada, panel).

## Historias y reglas
- US-70, US-71, US-72, US-77 y US-78: 39 escenarios. Reglas E4-R5, E4-R6, E4-R7, E4-R9, E4-R11 y E4-PANEL.

## Impacto en otras capacidades
- prestamos: `POST /api/prestamos/:id/devolver` cambia el estado final del vehículo y, con E3, el importe; no cambian su entrada ni sus errores.
- tarifas (e3-tarifas): US-71 necesita que devolver ya devuelva `importeCent`, `recargoCent` y la `politicaBloqueo` real. Integrar e3-tarifas antes de construir este change. Ambos tocan `finalizarPrestamo` y `routes/prestamos.ts`.
- estaciones y web: leen `estado` y `bateria` del vehículo; ven los nuevos valores sin cambio de contrato.
