# Propuesta e1-contrato

## Por qué
La API de estaciones y búsqueda ya devuelve los datos correctos, pero su contrato queda abierto: un `bateriaMin` vacío se interpreta como 0, un error de validación acaba en 500 y las listas salen en el orden de la base de datos. La pantalla (e1-web) necesita errores claros y listas estables.

## Qué cambia
- GET /api/vehiculos rechaza con 422 `PARAMETRO_INVALIDO` los valores inválidos de `bateriaMin`, `tipo` y `soloDisponibles`, el `tipo` en minúsculas y los parámetros vacíos (`bateriaMin=`, `estacionId=`). El 422 gana al 404 (D-013).
- GET /api/estaciones, GET /api/vehiculos y la ficha de estación devuelven siempre el mismo orden: estaciones por nombre (`localeCompare` 'es', sensibilidad base) con desempate por id; vehículos por id natural.

## Historias y reglas
- US-8 (7 escenarios) y US-9 (3 escenarios): E1-R5, decisiones D-001, D-009, D-013, D-031.
- US-12 (6 escenarios): E1-R7, decisiones D-011, D-012.
- Total: 3 requisitos y 16 escenarios en la capacidad `estaciones`.

## Impacto
- Capacidad `estaciones`: se añaden requisitos nuevos (ADDED); no se modifica ninguno existente, porque los escenarios de e1-busqueda comparan conjuntos de ids y no dependen del orden.
- e1-web (Ola 4) depende de este change para el orden de listados y para el error de parámetro de US-15 CA6.
- CR1 modificará después los filtros (`estado`, `zonaId`) sobre este esquema (D-034).
