# impl e1-estaciones
Tasks hechas: 1.1, 1.2, 2.1, 3.1, 3.2, 3.3
Ficheros: apps/api/src/domain/estaciones.ts, apps/api/src/db/consultas.ts, apps/api/src/routes/estaciones.ts, apps/api/src/routes/vehiculos.ts, apps/api/src/app.ts, apps/api/test/unit/estaciones.test.ts
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-001, D-003, D-007, D-008, D-013, D-030, D-032
Supuestos de arnés implementados: ninguno
Desviaciones: GET /api/vehiculos no existía (lo crea e1-busqueda); se crea una versión mínima (solo estaciones activas y estacionId inactiva da 404) que e1-busqueda ampliará.
vitest (change): Tests  19 passed (19)
npm test: # fail 0
