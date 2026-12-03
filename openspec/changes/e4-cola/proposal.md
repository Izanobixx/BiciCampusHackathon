# Propuesta: e4-cola

## Por qué
El OPERARIO necesita ver las incidencias ordenadas por urgencia y moverlas por su ciclo de vida. e4-reportar ya permite crearlas; faltan la cola, el cambio de estado y los escenarios de R2 sobre patinete y R6 (LEVE) que las historias reparten a este change.

## Qué cambia
- Nuevo `GET /api/incidencias` solo para OPERARIO, con filtro `estado`, orden GRAVE primero y más antigua primero, desempate por id.
- Nuevo `PATCH /api/incidencias/:id` con `{ estado }`: solo OPERARIO, ciclo ABIERTA, EN_REPARACION, RESUELTA sin saltos ni vuelta atrás.
- Id público `INC-nnn` para las incidencias (también en el 201 del POST ya existente).
- R2 sobre patinete y R6: comportamiento ya presente, ahora con escenarios y tests.

## Historias y reglas
- US-67 (E4-R2, E4-R6), US-73 (E4-R8), US-74 (E4-R8, E4-R10), US-75 (E4-R8, E4-R9), US-76 (E4-R8, E4-R9): 40 escenarios.
- Decisiones: D-042, D-043, D-048, D-066 y D-093 entre otras.

## Impacto
- Capacidad incidencias: se añaden requisitos, no se modifica ninguno (R2 con su requisito de e4-reportar sigue igual).
- e4-efectos añade R11 (vehículo a DISPONIBLE, batería a 100) sobre este PATCH, y sus escenarios de éxito.
- e4-panel cuenta incidencias abiertas con los mismos estados.
- Cambia el tipo de `id` en la respuesta 201 del POST (número a `INC-nnn`); ningún test existente lo comprueba.
