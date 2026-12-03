# Propuesta: e1-derivados

## Por qué
Las estaciones y la búsqueda (e1-estaciones, e1-busqueda) ya dan conteos y filtros. Faltan los datos derivados que el usuario necesita para decidir de un vistazo: el semáforo de cada estación y si un vehículo se puede reservar.

## Qué cambia
- Capacidad `estaciones`, solo requisitos nuevos (ADDED):
  - `semaforo` (VACIA, NORMAL, LLENA) en la ficha y el listado, con LLENA por encima de VACIA (D-030).
  - `bateriaBaja` y `reservable` en cada vehículo de GET /api/vehiculos y de la ficha de estación (D-005, D-010, D-013).
- Funciones puras de dominio para `bateriaBaja` y `reservable`, que usan `bateriaMinimaPct`. E2-R5 las reutilizará.

## Historias y reglas
- US-4 (E1-R4): 7 escenarios.
- US-10 y US-11 (E1-R6): 5 y 7 escenarios.
- Total: 3 requisitos y 19 escenarios.

## Impacto
- Respuestas de GET /api/vehiculos y GET /api/estaciones/:id: dos campos nuevos por vehículo. Es aditivo y no rompe los escenarios de e1-estaciones ni de e1-busqueda.
- e1-contrato (orden y 422) y e1-web (US-13 a US-15) se apoyan en estos campos. E2-R5 compartirá el umbral y la función.
- Sin cambios en `negocio.ts`: `bateriaMinimaPct` ya existe con la etiqueta [E1-R6].
