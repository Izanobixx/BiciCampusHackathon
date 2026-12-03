## 1. Dominio
- [x] 1.1 Funciones puras en apps/api/src/domain/vehiculos.ts: `bateriaBaja(vehiculo)` (PATINETE con batería menor que `bateriaMinimaPct`, en cualquier estado) y `reservable(vehiculo)` (DISPONIBLE y no `bateriaBaja`), con `bateriaMinimaPct` de negocio.ts.
- [x] 1.2 Función `conMarcas(vehiculo)` que devuelve el vehículo con `reservable` y `bateriaBaja`; tipo `VehiculoVista`.
- [x] 1.3 Tests unitarios de `bateriaBaja` y `reservable`: batería 19, 20 y 21; bici (batería null); RESERVADO y AVERIADO con batería 19 (bateriaBaja=true y reservable=false).

## 2. API
- [x] 2.1 En GET /api/vehiculos (routes/vehiculos.ts) devolver cada vehículo con `reservable` y `bateriaBaja`, sin cambiar filtros ni 404.
- [x] 2.2 En GET /api/estaciones/:id (routes/estaciones.ts) devolver `vehiculos` con `reservable` y `bateriaBaja`; el listado GET /api/estaciones sigue sin `vehiculos`.
- [x] 2.3 Comprobar que `semaforo` aparece en ficha y listado con los valores VACIA, NORMAL y LLENA (D-030) y que LLENA gana a VACIA; corregir solo si falla.
