# Diseño del change e1-estaciones

## Endpoints
- GET /api/estaciones: sin entrada. 200 `{ total, estaciones: [{ id, nombre, capacidad, bicisDisponibles, patinetesDisponibles, docksLibres, semaforo }] }`, solo activas.
- GET /api/estaciones/:id: params zod `{ id: string no vacío }`. 200 con los campos anteriores más `vehiculos: [{ id, tipo, estacionId, estado, bateria }]` (los presentes). 404 `NO_ENCONTRADO` si no existe o está inactiva.
- GET /api/vehiculos (lo crea e1-busqueda, con `{ total, vehiculos: [...] }`): este change añade que excluye los vehículos de estaciones inactivas y que `estacionId` inactiva da 404 `NO_ENCONTRADO`.
- `semaforo` (D-030): `LLENA` si docksLibres = 0; si no, `VACIA` si no hay DISPONIBLES; si no, `NORMAL`. Se implementa completo aquí porque US-1 CA1 lo lee; sus escenarios propios son de e1-derivados.

## Orden de validación
- Parámetros inválidos (422) antes que el recurso (404), según D-013. Aquí solo hay 404; el 422 de /api/vehiculos es de e1-busqueda y e1-contrato.

## Parámetros
- Ninguno de `negocio.ts`: `bateriaMinimaPct` no interviene en los contadores (D-008).

## Decisiones
- D-003, D-007, D-008, D-030, D-032, D-033, D-034, D-013 (orden), D-001 (formato de error).

## Arnés de test
- Ya existe `nuevaApp()` en `src/arnes.ts`: `{ app, db }` sobre `:memory:` sembrada; no hace falta ampliarlo.
- Cada test crea su app, usa `X-Usuario: u1` (no hay dependencia horaria, no hace falta `X-Reloj`) y prepara los datos con SQL sobre `db`: `UPDATE vehiculos SET estado=... WHERE id=...`, `UPDATE vehiculos SET estacion_id=NULL` (EN_USO), `UPDATE estaciones SET activa=0 WHERE id='ST-01'`, `UPDATE vehiculos SET estacion_id='ST-09' WHERE id='B-001'`.
- Estaciones llenas (US-2 CA6): `INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria)` con ids nuevos (B-901, B-902) DISPONIBLES en ST-01.
- Reservas: US-2 CA4 basta con el estado RESERVADO (E2 no existe aún).
- Sin orden garantizado en las listas: los tests comparan conjuntos. El orden (E1-R7) lo añade e1-contrato.

## Fuera de alcance
- Filtros, validación de parámetros y orden de /api/vehiculos (e1-busqueda, e1-contrato), `reservable` y `bateriaBaja` (e1-derivados), pantallas (e1-web), cambios de CR1 (D-034).
