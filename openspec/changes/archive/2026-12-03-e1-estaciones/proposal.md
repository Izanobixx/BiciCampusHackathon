# Propuesta: e1-estaciones

## Por qué
Es la primera pieza del catálogo: saber qué estaciones hay y cuánto hueco y flota disponible tienen. E2 a E5 se apoyan en estos datos.

## Qué cambia
- Capacidad `estaciones`: GET /api/estaciones (solo activas) y GET /api/estaciones/:id (ficha con vehículos y 404 para inexistente o inactiva).
- Contadores `bicisDisponibles`, `patinetesDisponibles`, `docksLibres` y campo `semaforo`.
- GET /api/vehiculos (creado por e1-busqueda) excluye vehículos de estaciones inactivas y da 404 con `estacionId` inactiva.

## Historias y reglas
- US-1 (E1-R1), US-2 (E1-R2), US-3 (E1-R3): 19 escenarios.
- Decisiones: D-003, D-007, D-008, D-030, D-032, D-033, D-034.

## Impacto
- Depende de e1-busqueda (ola 0) para el endpoint /api/vehiculos; se modifica su consulta.
- e1-derivados añade `reservable` y `bateriaBaja` y los escenarios del semáforo; e1-contrato añade el orden. E2 reutiliza `docksLibres` para `ESTACION_LLENA`.
- CR1 ampliará D-007 y D-009 después, como MODIFIED (D-034).
