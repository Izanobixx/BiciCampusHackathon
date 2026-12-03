# Proposal e1-busqueda

## Por qué
Un usuario necesita encontrar un vehículo sin recorrer las fichas de cada estación. La búsqueda `GET /api/vehiculos` filtra por tipo, estación, batería y disponibilidad. Es la regla E1-R5 y la base de la pantalla de búsqueda (US-15) y de la reserva de E2.

## Qué cambia
- `GET /api/vehiculos` admite los filtros `tipo`, `estacionId`, `bateriaMin` y `soloDisponibles`, combinables con AND.
- Solo lista vehículos en una estación activa (DISPONIBLE, RESERVADO, AVERIADO); un EN_USO no aparece (D-009, D-034).
- `bateriaMin` es inclusivo y excluye las bicis, que no tienen batería.
- `soloDisponibles=true` deja solo los DISPONIBLES; `false` u omitido, todos los listables.
- Amplía la versión mínima de `GET /api/vehiculos` que dejó e1-estaciones.

## Historias y reglas
- US-5 (tipo y estación, 7 escenarios), US-6 (soloDisponibles, 8) y US-7 (batería mínima, 8), todas de E1-R5. Total: 23 escenarios y 3 requisitos.
- Decisiones: D-009, D-034, D-013.

## Impacto en otras capacidades
- Capacidad `estaciones`: comparte ruta con e1-estaciones (404 de estación inactiva, exclusión de vehículos de estaciones inactivas); sus escenarios siguen valiendo.
- e1-contrato añade la validación 422 y el orden estable sobre el esquema zod de este change; e1-derivados añade `reservable` y `bateriaBaja` a la respuesta.
- e1-web (US-15) consume este endpoint.
- CR1 (D-051, D-034) lo modificará después con `estado`, `zonaId` y FUERA_DE_ESTACION; este change no lo anticipa.
