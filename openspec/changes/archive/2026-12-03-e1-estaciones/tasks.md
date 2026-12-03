## 1. Dominio
- [x] 1.1 Funciones puras en apps/api/src/domain/estaciones.ts: `docksLibres(capacidad, presentes)` con `max(0, ...)`, `semaforo(docksLibres, disponibles)` y el conteo de bicis y patinetes DISPONIBLES de una lista de vehículos.
- [x] 1.2 Tests unitarios de `docksLibres` con sobrecapacidad (devuelve 0, D-032) y de `semaforo` con `LLENA` y `VACIA` a la vez (gana `LLENA`).

## 2. Datos
- [x] 2.1 Consultas en apps/api/src/db: estaciones activas, estación activa por id y vehículos presentes (estado DISPONIBLE, RESERVADO o AVERIADO) de una estación.

## 3. API
- [x] 3.1 GET /api/estaciones en apps/api/src/routes/estaciones.ts, montado en `crearApp(db)` (usar `db`, hoy `_db`).
- [x] 3.2 GET /api/estaciones/:id con zod en el parámetro y 404 `NO_ENCONTRADO` si no existe o está inactiva.
- [x] 3.3 En GET /api/vehiculos (e1-busqueda): excluir vehículos de estaciones inactivas y responder 404 `NO_ENCONTRADO` con `estacionId` de una estación inactiva.
