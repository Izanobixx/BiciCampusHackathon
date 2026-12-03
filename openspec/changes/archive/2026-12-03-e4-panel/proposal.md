# Propuesta: e4-panel

## Por qué
El gestor necesita ver la flota de un vistazo, y una incidencia GRAVE debe sacar el vehículo de circulación. Este change aporta el panel y el mecanismo de avería del que dependen los efectos de e4-efectos.

## Qué cambia
- Nuevo GET /api/panel, solo GESTOR: disponibilidad (1 decimal, half-up), viajes de hoy, ingresos de hoy en céntimos, incidencias abiertas con desglose GRAVE y LEVE, y top 3 de estaciones por salidas en 168 h.
- POST /api/vehiculos/:id/incidencias: una GRAVE deja AVERIADO un vehículo DISPONIBLE o RESERVADO y anula la reserva (estado nuevo `ANULADA`, D-040). Un EN_USO no cambia.
- Reservar y desbloquear un AVERIADO ya dan `VEHICULO_NO_DISPONIBLE`: se fija con tests.

## Historias y reglas
- US-60, US-61 y US-62: regla E4-PANEL (D-036, D-045, D-049).
- US-69: E4-R5 (GRAVE deja AVERIADO y anula la reserva) y E4-R7 (AVERIADO no se reserva ni se desbloquea).
- Capacidad: incidencias. 7 requisitos y 31 escenarios.

## Impacto en otras capacidades
- prestamos (E2): las reservas pueden quedar `ANULADA`; ninguna regla de E2 cambia. `GET /api/vehiculos` ya no lista como disponible un vehículo AVERIADO.
- tarifas (E3): el panel lee `importe_cent` y `recargo_cent`. E3 aún no los calcula ni `devolver` los guarda, así que los tests los preparan por SQL.
- e4-efectos y e4-web dependen de este change.
- Fuera de alcance: AVERIADO al devolver (US-70), cobro a cero (US-71), resolver (R11) y pantallas.
